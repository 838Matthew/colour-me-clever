import { store } from './store.js';
import { ease, makeEase } from './ease.js';
import { countdown, clockFace } from './timer.js';
import { Stage } from './stage.js';
import { CAST, castById } from './cast.js';
import { BANK } from './bank.js';
import { SPECIAL } from './special.js';
import { makeFront, QUIZ, PLAYS } from './front.js';
import { Wheel } from './wheel.js';
import { SUBJECTS, Subjects, ALL, WELLS, hue } from './subjects.js';
import { Antics } from './antics.js';
import { NUMBERS } from './numbers.js'; import { Voice } from './voice.js'; import { festive, cracker, makeYule, yuleSwitch } from './merry.js';
import { Sound } from './sound.js';
import { Five, DUE, score, inWords, pack, un64 } from './five.js';
import { makeTeams } from './teams.js';
import { makePhones, live, split } from './phones.js';
import { makeParty, TABLE } from './party.js';
import { Know } from './know.js';
import { makeFacing } from './facing.js';
import { Family } from './family.js';
import { card, winner } from './card.js';
import { hold } from './spoon.js';
import { verdict } from './verdict.js';
import { Dare } from './dare.js';
import { TONES } from './teams.js';
import { encode } from '../vendor/uqr.js';
import { HOME } from './live-config.js';

/* ------------------------------------------------------------------ bits */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
let epoch=0; // leaving a game starts a new one; whatever the old game was waiting for never comes back
const alive=p=>{ const e=epoch; return new Promise((ok,no)=>p.then(v=>{ e===epoch&&ok(v); },no)); };
const wait=ms=>alive(new Promise(r=>setTimeout(r,ms))), pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;

const COAT=['Primer','Undercoat','Gloss']; // easy, medium, hard
const nth=['first','second','third','fourth','fifth','sixth'];

const ui=$('#ui'), sheetEl=$('#sheet'), stage=new Stage($('#stage')); if(!reduced) { stage.antics=new Antics(stage); stage.antics.say=t=>Voice.chip(t); }
window.stage=stage; const five=new Five(store), yule=makeYule(store);

/* ------------------------------------------------------------------ colour */
function wash(id,o){ const c=id.c?id:castById[id], s=document.documentElement.style, light=c.on!=='#FFFFFF', bold=ease.big&&!light, C=bold?mix(c.c,'#0B0420',.38):c.c; // with bigger, bolder words the paint behind them goes a shade darker
  s.setProperty('--c',C); s.setProperty('--deep',c.deep); s.setProperty('--on',c.on); s.setProperty('--off',light?mix(c.c,'#ffffff',.55):c.deep);
  const n=parseInt(c.deep.slice(1),16); s.setProperty('--shade',`${n>>16&255} ${n>>8&255} ${n&255}`); s.setProperty('--gl',id==='ivory'||id==='silver'?'255 255 255':'255 255 255');
  const m=$('meta[name=theme-color]'); m&&(m.content=C); Sound.voice(Math.max(0,CAST.indexOf(c))+(c.key||0)); if(!o?.now&&stage.floodC!==C&&!o?.quiet) Sound.play('pour'); return stage.flood(C,c.deep,o); }
function mix(a,b,t){ const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), A=p(a),B=p(b); return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join(''); }

/* ------------------------------------------------------------------ touch: every press is felt, held a beat, then acted on */
let held=null;
function haptic(){ try{ navigator.vibrate&&navigator.vibrate(9); }catch{} }
addEventListener('pointerdown',e=>{ Sound.unlock(); const b=e.target.closest('.press'); if(!b||b.disabled) return; const r=b.getBoundingClientRect(); b.style.setProperty('--px',e.clientX-r.left+'px'); b.style.setProperty('--py',e.clientY-r.top+'px'); b.classList.add('down'); held={b,t:performance.now()}; haptic(); Sound.play(b.dataset.snd||'tap',+(b.dataset.n||0)); },{passive:true});
const letGo=()=>{ if(!held) return; const {b,t}=held; held=null; setTimeout(()=>b.classList.remove('down'),Math.max(0,150-(performance.now()-t))); };
addEventListener('pointerup',()=>{ letGo(); Sound.unlock(); },{passive:true}); addEventListener('click',()=>Sound.unlock(),{passive:true}); addEventListener('pointercancel',letGo,{passive:true});
stage.canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); const go=()=>document.hidden||location.reload(); go(); document.addEventListener('visibilitychange',go); }); // if the phone takes the picture away, start it again and carry on
document.addEventListener('dblclick',e=>e.preventDefault()); document.addEventListener('gesturestart',e=>e.preventDefault());
const onTap=(el,f)=>el.addEventListener('click',e=>{ const down=el.classList.contains('down'); setTimeout(()=>f(e),down?95:0); });

// while a game is on, the phone doesn't doze off
let lamp=null; async function awake(){ if(!leaveGame||document.hidden||(lamp&&!lamp.released)) return; try{ lamp=await navigator.wakeLock?.request('screen'); if(!leaveGame) doze(); }catch{} } function doze(){ try{ lamp?.release(); }catch{} lamp=null; }
document.addEventListener('visibilitychange',()=>document.hidden||awake());

/* ------------------------------------------------------------------ screens: draw one, wait for its answer */
let screenEl=null, spotOpt={};
const BACK=Symbol('back'), backBtn='<button class="round glass press back" data-back data-snd="swap" aria-label="Back"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 3.5L6 10l6.5 6.5"/></svg></button>';
let onEach=null; const onScreen=f=>onEach=f; // the big screen tells the phones what's on it
// a long name under a face is written smaller, never cut short
function fitNames(el){ const r=document.createRange(); $$('.crowd button',el).forEach(b=>{ const n=[...b.childNodes].reverse().find(n=>n.textContent.trim()); if(!n) return; r.selectNodeContents(n); const w=r.getBoundingClientRect().width, max=b.getBoundingClientRect().width; if(max>20&&w>max) b.style.fontSize=Math.max(9,parseFloat(getComputedStyle(b).fontSize)*max/w*.98)+'px'; }); }
function screen(cls,html,setup,{spot={},back=false,say=[]}={}){
  awake(); return alive(new Promise(done=>{
    stage.dressSet(spot.set??null); stage.merry=festive(); stage.snowy=spot.set==='shop'||spot.set==='win'||/^home/.test(cls); if(!spot.fir) stage.noTree(); Voice.stop(); navi?.hide(); const old=screenEl; if(old){ old.classList.add('leave'); setTimeout(()=>old.remove(),190); }
    const el=document.createElement('section'); el.className='screen '+cls+(onEach&&!/\btv\b/.test(cls)?' tv':''); el.innerHTML=html; let over=false; if(back){ const top=$('.top',el); (top||el).insertAdjacentHTML('afterbegin',backBtn); if(!top) el.classList.add('backs'); } if(!/^home/.test(cls)) stepIn();
    const finish=v=>{ if(over) return; over=true; done(v); }; if(back) onTap($('[data-back]',el),()=>finish(BACK));
    const arrive=()=>{ if(el.classList.contains('leave')) return; screenEl=el; ui.append(el); [...el.children].forEach((c,i)=>{ if(!c.style.getPropertyValue('--i')) c.style.setProperty('--i',i); }); $$('.cascade>*',el).forEach((c,i)=>c.style.setProperty('--i',i+2)); $$('.press',el).forEach(b=>{ if(!$('.lit',b)) b.insertAdjacentHTML('afterbegin','<span class="lit"></span>'); });
      spotOpt=spot; setup&&setup(el,finish); onEach?.(el,cls); Voice.meet(el,!!spot.arrange,say); refit(); fitNames(el); };
    screenEl=el; old?setTimeout(arrive,150):arrive();
    el.finish=finish;
  }));
}
// the phone's own back swipe or back button goes back a step here (or pauses a game), instead of leaving. The iPhone icon has no such button, so it's left alone
function stepIn(){ if(navigator.standalone||history.state?.in) return; try{ history.pushState({in:1},''); }catch{} }
addEventListener('popstate',()=>{ const el=screenEl; if(!el||el.matches('.home')) return; stepIn(); if(!$('#sheet').hidden) return; ($('[data-back]',el)||$('[data-pause]',el)||$('[data-v=home]',el))?.click(); });
// stand the piece in whatever room the words leave
const setSpot=s=>{ spotOpt=s; refit(); };
function refit(now=false){ const el=screenEl&&$('.spot',screenEl); if(!el) return; const r=el.getBoundingClientRect(), o=spotOpt; if(o.arrange){ if(innerWidth) o.arrange(r,now); return; } const tall=o.tall||2.2, wide=o.wide||1.9; if(r.height<30) return;
  stage.frame({u:Math.min((r.height-(o.pad??14))/tall,(r.width+(o.bleed??30))/wide,o.max||260),foot:r.bottom-(o.lift??10),cx:r.left+r.width/2-(innerWidth<560&&$('.chip.hear',el)?r.width*.11:0),x:o.x||0,now}); if(o.fir) stage.tree({top:r.top<60?18:Math.max(r.top+16,innerHeight>innerWidth?innerHeight*.248:0),z:-2.3,x:o.x||0,...o.fir}); }
// opened from its icon, an iPad or iPhone can count the strip under the clock twice and stop the page that much short of the bottom. Paint down to the real edge
function toTheEdge(){ const k=ease.scale, S=window.screen, is=v=>Math.abs(innerWidth*k-v)<3, full=is(S.width)?S.height/k:is(S.height)?S.width/k:0, gap=navigator.standalone&&navigator.maxTouchPoints>1&&full?Math.round(full-innerHeight):0; stage.big=k; stage.fill=gap>1&&gap<=70/k?gap:0; document.documentElement.style.setProperty('--fill',stage.fill+'px'); }
toTheEdge(); addEventListener('resize',()=>{ toTheEdge(); stage.resize(); refit(); });
if('ResizeObserver' in window) new ResizeObserver(()=>refit()).observe(ui);

const tk='<svg class="tk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 13l5 5L19.5 6.5"/></svg>'; // whatever is chosen wears a tick
const img=(id,alt='')=>`<img src="img/f-${id}.webp" alt="${alt}" draggable="false">`;
const dots=(n,goal)=>`<span class="coats" role="img" aria-label="${n} of ${goal} coats">${Array.from({length:goal},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
// the running score. Up to four get their face; more than that, a dab of their paint with the number on it
const tally=(L,goal)=>{ const many=L.length>4; return `<div class="tally ${many?'many':''}" role="img" aria-label="${L.map(p=>`${esc(p.name)} ${p.n}`).join(', ')}">${L.map(p=>`<span class="${p.me?'me':''}" style="--fc:${p.c};--fo:${p.on}">${many?'':p.id?`<i class="face">${img(p.id)}</i>`:'<i class="dab"></i>'}${p.n}${L.length===1?`<small>of ${goal}</small>`:''}</span>`).join('')}</div>`; };
const tallyOf=(P,cur)=>tally(P.map(p=>({id:p.id,name:p.name,n:p.coats,c:castById[p.id].c,on:castById[p.id].on,me:p===cur||p.id===cur?.id})),P[0].goal);
const points=(n,goal)=>`<em><strong>${n}</strong><span> of ${goal}</span></em>`;
const pauseBtn=`<button class="round glass press" data-pause aria-label="Pause"><svg viewBox="0 0 20 20" fill="currentColor"><rect x="4" y="3" width="4.4" height="14" rx="2.2"/><rect x="11.6" y="3" width="4.4" height="14" rx="2.2"/></svg></button>`;

/* ------------------------------------------------------------------ the pause sheet */
let leaveGame=null;
function sheet(html,setup){ return new Promise(done=>{ sheetEl.innerHTML=`<div class="glass">${html}</div>`; sheetEl.hidden=false; $$('.press',sheetEl).forEach(b=>b.insertAdjacentHTML('afterbegin','<span class="lit"></span>')); const close=v=>{ sheetEl.hidden=true; sheetEl.innerHTML=''; done(v); }; sheetEl.onclick=e=>{ if(e.target===sheetEl) close(null); }; setup(sheetEl,close); }); }
document.addEventListener('click',e=>{ if(e.target.closest('[data-pause]')) setTimeout(pause,95); });
// the 3, 2, 1 and the clock on every question, unless somebody would rather take their time
const clocks=()=>store.get('clocks',true);
async function pause(){ const v=await sheet(`<h2>Paused</h2><button class="go press" data-v="on"><span>Carry on</span></button><button class="alt glass press" data-v="snd"><span>${Sound.on?'Turn sound off':'Turn sound on'}</span></button><button class="alt glass press" data-v="clocks"><span>${clocks()?'Play without the clock':'Play against the clock'}</span></button>${Voice.can?`<button class="alt glass press" data-v="voice"><span>${Voice.on?'Stop reading questions out':'Read questions out'}</span></button>`:''}${store.get('flags',[]).length?`<button class="alt glass press" data-v="flags"><span>Copy the questions you doubted</span></button>`:''}${Know.people.length?'<button class="alt glass press" data-v="know"><span>What we’re good at</span></button>':''}<button class="alt glass press" data-v="quit"><span>Leave this game</span></button>`,(el,close)=>$$('[data-v]',el).forEach(b=>onTap(b,()=>close(b.dataset.v))));
  if(v==='snd'){ Sound.set(!Sound.on); store.set('sound',Sound.on); } if(v==='clocks'){ store.set('clocks',!clocks()); if(!clocks()) $('.timer',screenEl)?.remove(); } if(v==='voice'){ Voice.set(!Voice.on); const el=screenEl; if(el&&$('.hear',el)){ $('.hear',el).remove(); Voice.meet(el,!!spotOpt.arrange); } } if(v==='flags'){ const F=store.get('flags',[]); await copy('Please check these again\n'+BANK.filter(q=>F.includes(q.id)).map(q=>`${q.id}: ${q.q} (${q.o[0]})`).join('\n')); } if(v==='know') await knowSheet(); if(v==='quit'&&leaveGame) leaveGame(); }
async function copy(t){ try{ await navigator.clipboard.writeText(t); return true; }catch{} const a=document.createElement('textarea'); a.value=t; a.style.cssText='position:fixed;left:0;top:0;opacity:0;font-size:16px;-webkit-user-select:text;user-select:text'; document.body.append(a); a.focus(); a.select(); a.setSelectionRange(0,t.length); let ok=false; try{ ok=document.execCommand('copy'); }catch{} a.remove(); return ok; }

/* ---- putting it on the home screen: only on the public address, and only until it's there */
let offer=null; addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); offer=e; }); const apple=/iPhone|iPad/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const onIcon=()=>!!navigator.standalone||matchMedia('(display-mode:standalone)').matches, canKeep=()=>!!$('link[rel=manifest]')&&!onIcon()&&(apple||!!offer);
// On an iPhone the icon starts with an empty memory, so the address it's saved with says whose it is. In a browser that part of an address is ignored: it may have come from somebody else
if(apple&&$('link[rel=manifest]')) $('link[rel=manifest]').href='apple.webmanifest'; // the same, but it opens the address it was saved from
const handOn=()=>{ if(!live||!apple||onIcon()) return; const m=store.get('mine',[])[0], f=family.keys[0], q=`?app=${family.pairKey()}${m?`&me=${m.id}.${pack(m.name)}`:''}${f?`&f=${f}`:''}`; if(location.search!==q) history.replaceState(null,'',location.pathname+q); };
const takeOn=(app,me)=>{ if(!onIcon()) return; family.pair(app); const [id,n]=String(me||'').split('.'), name=n?un64(n).slice(0,14).trim():''; if(castById[id]&&name&&!store.get('mine',[]).length){ store.set('mine',[{id,name}]); store.set('names',[name,...store.get('names',[]).filter(x=>x!==name)].slice(0,12)); } };
const SHARE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 6.6 12 2.8l4 3.8M7 10H5.6v10.6h12.8V10H17"/></svg>', DOTS='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>', PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8M8 12h8"/></svg>';
const LINES=DOTS.replace(/<circle.*<\/svg>/,'<rect x="4" y="5" width="16" height="2.6" rx="1.3"/><rect x="4" y="10.7" width="16" height="2.6" rx="1.3"/><rect x="4" y="16.4" width="10" height="2.6" rx="1.3"/></svg>'), saf=+(/Version\/(\d+)/.exec(navigator.userAgent)||[])[1]||0, pad=apple&&!/iPhone/.test(navigator.userAgent); // an iPad has the arrow in plain sight
async function keepIt(){ if(offer){ const o=offer; offer=null; o.prompt(); return; } await sheet(`<div class="keep"><img src="icons/icon-180.png" alt=""><div><h2>Put it on your home screen</h2></div></div><ol class="how">${pad?'':`<li><i>${saf>26?LINES:DOTS}</i><span>Tap the three ${saf>26?'lines':'dots'} by the address. If you can already see the arrow below, skip this.</span></li>`}<li><i>${SHARE}</i><span>${pad?'Tap this arrow, at the top by the address.':'Tap Share.'}</span></li><li><i>${PLUS}</i><span>Tap View More or scroll down, then Add to Home Screen, then Add.</span></li></ol><p class="lede">Open it from there once while you’re online. After that it plays anywhere.</p><button class="go press" data-ok><span>Got it</span></button>`,(el,close)=>onTap($('[data-ok]',el),()=>close(1))); }

async function keepVoice(){ await sheet(`<h2>Take Jose with you</h2><p class="lede" data-say>The game already works without internet. This puts Jose’s voice on ${pad?'this iPad':'here'} too, for planes and bad wifi. It’s about 120 MB, so do it on wifi.</p><div class="haul" hidden><i></i></div><button class="go press" data-get><span>Get his voice</span></button><button class="alt glass press" data-no><span>Not now</span></button>`,(el,close)=>{ const say=$('[data-say]',el), bar=$('.haul',el), get=$('[data-get]',el), no=$('[data-no]',el); onTap(no,()=>close()); onTap(get,async()=>{ get.hidden=true; bar.hidden=false; no.lastElementChild.textContent='Carry on playing'; say.textContent='Getting him now. You can play while it finishes, as long as the game stays open.';
    const ok=await Voice.haul((n,of)=>bar.firstElementChild.style.width=n/of*100+'%'); if(!el.contains(say)) return; bar.hidden=true; no.lastElementChild.textContent='Done'; say.textContent=ok?'He’s all here. He’ll read every question, with or without internet.':'It stopped partway. Try again on good wifi, and it carries on from where it was.'; if(!ok){ get.hidden=false; get.lastElementChild.textContent='Try again'; no.lastElementChild.textContent='Not now'; } }); }); }

/* ------------------------------------------------------------------ who's playing */
// live = the other phones picking at the same time: who() has what, watch(f) for a change, hold(id) to be first to it
async function choosePiece(players,title=players.length?'Next player,<br>pick your piece':'First player,<br>pick your piece',live=null,start=null,back=false){
  const whose=l=>Object.fromEntries(l.map(p=>[p.id,p.name])); const prev=stage.actors.length===1&&!stage.pots.length&&!stage.tin&&stage.actors[0].root.visible?stage.actors[0]:null; let taken=whose(players), cur=start&&!taken[start]?start:pick(CAST.filter(c=>!taken[c.id]&&c.id!==prev?.id)).id, actor=prev;
  stage.clear(prev); wash(cur);
  const show=(id,dir=1)=>{ if(actor){ const a=actor; a.leap(a.x-dir*3.2,-.3,{t:.42,up:.5,then:()=>stage.remove(a)}); } wash(id,{time:.7}); actor=stage.add(id,{x:dir*3.2,fill:.36}); const me=actor; me.leap(0,0,{t:.46,up:.7,then:()=>{ me.wave(); }}); };
  const id=await screen('pick',`<h1 class="big name">${title}</h1><div class="spot"></div><p class="lede tag" data-nm>&nbsp;</p>
    <div class="grid pieces">${CAST.map(c=>`<button class="face press" style="--fc:${c.c}" data-id="${c.id}" aria-label="${c.name}">${img(c.id)}</button>`).join('')}<button class="any glass press" data-any><span>Surprise me</span></button></div>
    <button class="go press" data-ok><span></span></button>`,(el,done)=>{
      let busy=false; const sel=(id,dir)=>{ if(busy) return; if(id===cur&&actor) { actor.happy(); return; } cur=id; mark(); show(id,dir); }, order=CAST.map(c=>c.id), any=()=>pick(CAST.filter(c=>!taken[c.id]&&c.id!==cur)).id;
      const mark=()=>{ $$('.face',el).forEach(f=>f.classList.toggle('sel',f.dataset.id===cur)); $('[data-nm]',el).textContent=castById[cur].name; $('[data-ok] span:last-child',el).textContent=`I’m ${castById[cur].name.split(' ')[0]}`; };
      const lock=()=>$$('.face',el).forEach(f=>{ const by=taken[f.dataset.id]; f.classList.toggle('gone',!!by); f.disabled=!!by; f.dataset.by=by||''; f.setAttribute('aria-label',castById[f.dataset.id].name+(by?`, ${by==='Taken'?'taken':`taken by ${by}`}`:'')); });
      // somebody else got to the one in the middle: say who, and bring on another
      const beaten=()=>{ const by=taken[cur]&&taken[cur]!=='Taken'?taken[cur]:'Somebody', was=castById[cur].name.split(' ')[0]; busy=false; Sound.play('wrong'); sel(any(),1); $('[data-nm]',el).textContent=`${by} just took ${was}`; };
      if(live){ const off=live.watch(()=>{ if(!el.isConnected) return off(); taken=whose(live.who()); lock(); if(taken[cur]&&!busy) beaten(); }); }
      $$('.face',el).forEach(f=>onTap(f,()=>sel(f.dataset.id,order.indexOf(f.dataset.id)>=order.indexOf(cur)?1:-1)));
      onTap($('[data-any]',el),()=>sel(any(),1));
      onTap($('[data-ok]',el),async()=>{ if(busy) return; busy=true; Sound.play('chosen'); actor.spin(1); const held=live?live.hold(cur).catch(()=>null):true; await wait(900); const ok=await held; if(!el.isConnected) return; if(ok===false){ taken=whose(live.who()); lock(); return beaten(); } done(ok?cur:null); });
      swipe($('.spot',el),d=>{ const free=order.filter(i=>!taken[i]); sel(free[(free.indexOf(cur)+d+free.length)%free.length],d); }, ()=>{ Sound.play('wood'); actor&&actor.happy(); });
      lock(); mark(); if(prev&&prev.id===cur) prev.wave(); else show(cur,1);
    },{spot:{tall:2.62,wide:2.1,set:'shop'},back});
  if(id===BACK) return BACK; if(!id) throw new Error('offline'); return {id,actor};
}
function swipe(el,f,tap){ let x0=null; el.style.touchAction='none'; el.addEventListener('pointerdown',e=>{ x0=e.clientX; }); el.addEventListener('pointerup',e=>{ if(x0==null) return; const d=e.clientX-x0; x0=null; Math.abs(d)>34?f(d<0?1:-1):tap&&tap(); }); }

async function nameThem(id,players,back=false,ask='What shall we<br>call you?'){
  const used=new Set(players.map(p=>p.name)), known=store.get('names',[]).filter(n=>!used.has(n)).slice(0,6), first=castById[id].name.split(' ')[0];
  const name=await screen('naming',`<h1 class="big">${ask}</h1><input class="field glass" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="${esc(first)}" aria-label="Your name">
    ${known.length?`<div class="chips">${known.map(n=>`<button class="chip glass press" data-n="${esc(n)}"><span>${esc(n)}</span></button>`).join('')}</div>`:''}<button class="go press" data-ok><span>That’s me</span></button><div class="spot"></div>`,(el,done)=>{
      const f=$('.field',el), end=()=>{ f.blur(); done(f.value.trim()||first); }; onTap($('[data-ok]',el),end); f.addEventListener('keydown',e=>{ if(e.key==='Enter') end(); }); $$('[data-n]',el).forEach(b=>onTap(b,()=>{ f.value=b.dataset.n; end(); }));
      if(matchMedia('(pointer:fine)').matches) setTimeout(()=>f.focus(),500);
    },{spot:{tall:2.55,wide:2,set:'shop'},back}); if(name===BACK) return BACK;
  let n=name,k=2; while(used.has(n)) n=name+' '+k++; const all=store.get('names',[]).filter(x=>x!==n); if(!CAST.some(c=>c.name.startsWith(n))) store.set('names',[n,...all].slice(0,12)); return n;
}

// the way in to every game: tap a piece each, all on one screen, and play. A piece's own name does until somebody gives a better one
async function whoIsIn(mode){
  const min=TABLE[mode]?.min||(mode==='crew'?1:2), most=mostIn(mode), gang=store.get('gang',[]).filter(p=>castById[p.id]).slice(0,most), on=new Map(gang.map(p=>[p.id,p])), order=shuffle(CAST.map(c=>c.id)), first=[...on.keys(),...order.filter(i=>!on.has(i))], known=p=>p.name&&!castById[p.id].name.startsWith(p.name);
  for(;;){ stage.clear(); stage.dressSet(null); wash('sky');
    const v=await screen('pick wide whoin',`<h1 class="big">Who’s playing?</h1><p class="lede" data-l></p><div class="grid pieces">${first.map(id=>`<button class="face press" style="--fc:${castById[id].c}" data-id="${id}" aria-pressed="false" aria-label="${castById[id].name}">${img(id)}<em></em></button>`).join('')}</div><div class="row"><button class="alt glass press" data-v="names"><span>Our names</span></button><button class="alt glass press" data-v="more"><span>More options</span></button></div><button class="go press" data-v="play"><span></span></button>`,(el,done)=>{
      const ok=$('[data-v=play]',el), show=()=>{ $$('.face',el).forEach(f=>{ const p=on.get(f.dataset.id); f.setAttribute('aria-pressed',!!p); const m=$('em',f); m.textContent=p?p.name:''; m.style.cssText=''; if(p&&m.scrollWidth>m.clientWidth) m.style.cssText=`padding-inline:0;letter-spacing:-.03em;font-size:${Math.max(8.5,parseFloat(getComputedStyle(m).fontSize)*(m.clientWidth-3)/(m.scrollWidth-3)).toFixed(1)}px`; }); const n=on.size, left=min-n; $$('[data-v]',el).forEach(b=>b.disabled=n<min); $('span:last-child',ok).textContent=left>0?(!n?'Tap a piece each':left===1?'One more, at least':'Two more, at least'):n===1?'Play':`Play, ${n} of us`; $('[data-l]',el).textContent=n>=most?'That’s a full house.':`Tap a piece each, ${most} at most. Tap again to take one out.`; };
      $$('.face',el).forEach(f=>onTap(f,()=>{ const id=f.dataset.id; if(on.has(id)) on.delete(id); else if(on.size<most){ const used=[...on.values()].map(p=>p.name), nm=castById[id].name.split(' ')[0]; on.set(id,{id,name:used.includes(nm)?castById[id].name:nm}); Sound.note([0,4,7,12,14,16,19,24][on.size-1]||0); } else { f.classList.add('shudder'); setTimeout(()=>f.classList.remove('shudder'),450); } show(); }));
      $$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))); show();
    },{spot:{arrange(){}},back:true}); if(v===BACK) return BACK;
    if(v==='names'){ for(const p of on.values()){ if(known(p)&&[...on.values()].some(x=>!known(x))) continue; stage.clear(); wash(p.id); const a=stage.add(p.id,{x:3.2,fill:.36}); a.leap(0,0,{t:.46,up:.7,then:()=>a.wave()}); const n=await nameThem(p.id,[...on.values()].filter(x=>x!==p),true,`What’s ${esc(castById[p.id].name.split(' ')[0])}’s<br>real name?`); if(n===BACK) break; p.name=n; } store.set('gang',[...on.values()]); continue; }
    const P=[...on.values()]; store.set('gang',P); return {players:P,more:v==='more'}; }
}
// how long a game is, and what everybody starts with
const lengths=mode=>{ const own=TABLE[mode], party=mode!=='turns', pots=mode==='crew'||mode==='duel', [S,L]=own?[own.S,own.L]:pots?[8,14]:party?[5,10]:[3,6]; return {S,L,key:own?'len.'+mode:pots?'lent':party?'lenp':'len',names:own?[own.s,own.l]:pots?[['Small pot',`${S} measures`],['Big pot',`${L} measures`]]:[['Quick game',`${S} coats to win`],['Long game',`${L} coats to win`]]}; };
const seated=(mode,players,len=store.get(lengths(mode).key,lengths(mode).S))=>players.map(p=>({id:p.id,name:p.name,head:p.head,coats:TABLE[mode]?0:headFor(p,len),goal:len,...(mode!=='turns'?{}:{treats:len===3?2:3,swaps:1,seen:[]})}));

// one more person: a piece, then a name. Back from the name is the pieces again, and back from the pieces is BACK
async function addOne(players,title,live=null,start=null){ for(;;){ const c=await choosePiece(players,title,live,start,true); if(c===BACK) return BACK; const name=await nameThem(c.id,live?live.who():players,true); if(name!==BACK) return {...c,name}; start=c.id; if(live?.free) await live.free(); } }

// who has won what on this phone. Teams don't count, and nor does a game that everybody won
const wins={ all:()=>Object.values(store.get('wins',{})).filter(w=>w&&w.k>0).sort((a,b)=>b.k-a.k||b.at-a.at), of:n=>store.get('wins',{})[n.trim().toLowerCase()]?.k||0,
  add(W,P){ if(P.length<2||W.length===P.length||P.some(p=>p.tone)) return; const all=store.get('wins',{}); W.forEach(p=>{ const k=p.name.trim().toLowerCase(); all[k]={n:p.name,k:(all[k]?.k||0)+1,at:Date.now()}; }); store.set('wins',Object.fromEntries(Object.entries(all).sort((a,b)=>b[1].at-a[1].at).slice(0,40))); } };
// what everybody's best at. Never who's worst: that's nobody's business but the question picker's
async function knowSheet(){ const P=Know.people.slice(0,8), id=p=>castById[p.id]?p.id:'clem';
  await sheet(`<h2>What we’re good at</h2><div class="goods folk">${P.map(p=>{ const b=Know.best(p.n,2); return `<div class="good glass"><span class="face" style="--fc:${castById[id(p)].c}">${img(id(p))}</span><span><b>${esc(p.n)}</b><small>${b.length?esc(b.map(c=>SUBJECTS[c]).join(', ')):'Still finding out'}</small></span></div>`; }).join('')}</div><p class="lede">The game picks questions to suit, more and more as you play.</p><button class="go press" data-k=""><span>Close</span></button><button class="alt glass press" data-copy><span>Copy the list</span></button>`,(el,close)=>{ onTap($('[data-k]',el),()=>close('')); onTap($('[data-copy]',el),async()=>{ const by=Object.fromEntries(BANK.map(q=>[q.id,q.q])), names={scene:'Making a Scene',film:'Wooden Acting',acts:'So to Speak',saying:'Picture sayings',tune:'Rings a Bell',under:'Under the Paint',pun:'Pun intended',line:'Finish the line',odd:'Odd one out',tea:'A Cup of Rosie Lee'}; $('[data-copy] span:last-child',el).textContent=await copy(Know.words(SUBJECTS,k=>names[k]||k,i=>by[i]))?'Copied':'Couldn’t copy'; }); }); }
const winsSheet=()=>sheet(`<h2>Wins so far</h2><ol class="wins">${wins.all().slice(0,8).map(w=>`<li><b>${esc(w.n)}</b><span>${w.k}</span></li>`).join('')}</ol><button class="go press" data-k=""><span>Close</span></button><button class="alt glass press" data-k="0"><span>Clear the count</span></button>`,(el,close)=>$$('[data-k]',el).forEach(b=>onTap(b,()=>{ if(b.dataset.k&&!b.sure){ b.sure=true; $('span:last-child',b).textContent='Tap again to clear it'; return; } close(b.dataset.k); }))).then(v=>{ if(v==='0'){ store.del('wins'); $('.sofar')?.remove(); } });

// everyone together: one row if there's width for it, two shelves if there isn't. Whichever makes them bigger
const roll=(players,extra=()=>'')=>`<div class="names">${players.map(p=>`<div><b>${esc(p.name)}</b>${extra(p)}</div>`).join('')}</div>`;
// p.hop = they've just been picked and are still standing there: they leap to their place, and the others hop in round them
function lineUp(players,{fills,under:low=30,set,keep,host}={}){
  const n=players.length, hw=host?1.62:0, D=hw/2, // José sits at the end of the row, when he's asking the question
    fresh=players.filter(p=>p.hop).pop(), hatted=new Set(stage.actors.filter(a=>a.crown?.paper&&a.root.visible).map(a=>a.id)); // a paper hat that's already on stays on
  if(keep){ stage.actors.filter(a=>!players.some(p=>p.actor===a)).forEach(a=>stage.remove(a)); players.forEach((p,i)=>{ if(!stage.actors.includes(p.actor)){ p.actor=stage.add(p.id,{tone:p.tone,fill:fills[i]}); p.actor.root.visible=false; } }); if(fresh) fresh.actor.coat(fills[players.indexOf(fresh)]); } // people come and go; whoever is already here just shuffles along
  else { const were=Object.fromEntries(stage.actors.map(a=>[a.id,[a.x,a.floor]])), stay=players.every(p=>were[p.id])&&stage.actors.length===players.length, plank=stay&&stage.plankW, py=plank&&stage.plank.position.y+.068; stage.clear(); if(plank) stage.board(plank,py); // the same people stay where they were; anyone new waits in the wings
  players.forEach((p,i)=>{ const a=p.actor=stage.add(p.id,{tone:p.tone,fill:fills?fills[i]:p.coats/p.goal}); if(stay){ a.x=were[p.id][0]; a.floor=a.y=were[p.id][1]; } else a.root.visible=false; }); }
  if(festive()) players.forEach((p,i)=>stage.hatOn(p.actor,i,!hatted.has(p.id)));
  // with two rows, the tallest hat at the front mustn't hide a score at the back
  let room=null; const headroom=()=>room??=Math.max(0,...players.slice(Math.floor(n/2)).map(p=>p.actor.summit()-2.5));
  return {set,fir:set==='shop',arrange(r,now){
    if(r.height<60) return; const under=low+(innerWidth>=760&&low>40?document.body.classList.contains('bigscreen')?innerWidth>=1500?66:30:12:0), W=r.width+(innerWidth>=760?-30:14), H=r.height, plan=rows=>{ const m=Math.ceil(n/rows), gap=m<=3?1.36:m===4?1.24:1.13, more=rows===2?headroom():0; return {rows,m,gap,more,u:Math.min((H-rows*under)/(2.62*rows-.08+more),W/(gap*(m-1)+1.5+hw),230)}; };
    const one=plan(1), two=n>3?plan(2):one, P=two.u>one.u*(innerWidth>=700?1.3:1.12)?two:one, lift=2.54+(P.more||0)+under/P.u, back=P.rows===2?Math.floor(n/2):0, foot=r.bottom-under-(P.rows===1?Math.max(0,(H-under-2.62*P.u)*.30):0), tags=$$('.names>div',screenEl);
    stage.board(back?+(P.gap*(P.m-1)+1.75).toFixed(2):0,lift);
    let short=false; players.forEach((p,i)=>{ const up=i<back, k=up?i:i-back, m=up?back:n-back, x=(k-(m-1)/2)*P.gap, y=up?lift:0, a=p.actor, here=a.root.visible; a.root.visible=true; a.low=back>0&&!up; a.clear=Math.max(.22,(foot-r.top)/P.u-(up?lift:0)-a.summit()+.05); if(p===fresh&&p.hop){ p.hop=0; a.rest(); a.floor=y; Sound.play('leap'); a.leap(x,0,{t:.62,up:1.15,to:y,then:()=>{ Sound.play('land'); a.happy(); }}); } else if(keep&&!here&&fresh&&fresh!==p){ const s=x<0||x===0&&i%2?-1:1; a.x=s*(W/2/P.u+1.1)+x*.5; a.floor=a.y=y; a.leap(x,0,{t:.5+Math.abs(x)*.04,up:.55,to:y,then:()=>a.idle('happy')}); } else if(keep&&!here){ a.x=x; a.floor=y; a.y=y+3.2; a.air=true; } else if(keep){ if(Math.abs((a.path?a.path.x1:a.x)-x)>.01||a.floor!==y){ a.floor=y; a.leap(x,0,{t:.42,up:.35,to:y,arms:1.2,then:()=>a.idle('happy')}); } } else { a.x=x; if(!a.air||a.floor!==y){ a.floor=y; a.y=y; } } const t=tags[i]; if(t){ t.style.left=r.left+r.width/2+(x+D)*P.u+'px'; t.style.top=foot-y*P.u+(up?.13*P.u+3:9)+'px'; t.style.width=P.gap*P.u-6+'px'; const b=t.querySelector('b'); if(b){ b.style.fontSize=b.style.lineHeight=''; let s=parseFloat(getComputedStyle(b).fontSize); b.style.lineHeight=s*1.2+'px'; while(b.scrollWidth>b.clientWidth&&s>9.5){ s-=.5; b.style.fontSize=s+'px'; } const cut=b.scrollWidth>b.clientWidth; b.style.textOverflow=cut?'':'clip'; if(cut) short=true; } } });
    if(short&&tags.every(t=>t.children.length<2)) tags.forEach((t,i)=>{ const b=t.firstElementChild; t.style.width=P.gap*P.u*2-6+'px'; b.style.lineHeight=''; let s=13; b.style.fontSize='13px'; while(b.scrollWidth>b.clientWidth&&s>9.5) b.style.fontSize=(s-=.5)+'px'; b.style.textOverflow='clip'; if(i%2) t.style.top=parseFloat(t.style.top)+17+'px'; }); // a lot of long names on a small phone: every other one a line lower
    if(host) hostAt(-(P.m-1)/2*P.gap-.75-D+.04);
    stage.frame({u:P.u,foot,cx:r.left+r.width/2,x:-D,now});
    if(set==='shop'){ const half=(P.m-1)/2*P.gap+.95, edge=r.right>innerWidth*.8?innerWidth:r.right, side=innerWidth>innerHeight&&edge-(r.left+r.width/2+(half+.95)*P.u)>8; let past=0; if(side){ const h=$('h1',screenEl), c=r.left+r.width/2, g=document.createRange(); if(h){ g.selectNodeContents(h); past=Math.min((innerWidth-16-c)/P.u-.95,(g.getBoundingClientRect().right-c)/P.u+1.05); } } /* clear of the end of the heading */ stage.tree({cols:players.map(p=>(p.tone||castById[p.id]).c),...(side?{x:Math.max(half+.22,past),z:-1.6,top:screenEl.matches('.table')?Math.round(innerHeight*.2):16,max:1.1,over:0}:{x:0,z:-1.7,top:Math.max(r.top+10,innerHeight>innerWidth?innerHeight*.2:0),over:P.rows===2?lift+2.5:2.6})}); } } }; }

// the ways to play
async function chooseMode(list,title,tag,back=false){
  const who=pick(CAST).id; stage.clear(); wash(who); const a=stage.add(who,{x:2.8,fill:.36});
  return screen('modes',`<div class="top">${tag==='New game'&&yuleSwitch(yule,'Christmas questions')||`<span class="tag">${tag}</span>`}${closeBtn}</div><div class="spot"></div><h1 class="big">${title}</h1><div class="cascade" style="display:grid;gap:10px">${list.map(([k,f,t,d])=>`<button class="subj mode card press" style="--k:${castById[f].c}" data-v="${k}"><span class="col"><span class="face" style="--fc:${castById[f].c}">${img(f)}</span></span><span>${t}<small>${d}</small></span></button>`).join('')}</div>`,(el,done)=>{ a.leap(0,0,{t:.6,up:.9,then:()=>{ Sound.play('land'); a.wave(); }}); const sw=$('[data-yule]',el); if(sw) onTap(sw,()=>{ yule.set(!yule.on); sw.setAttribute('aria-checked',yule.on); Sound.play(yule.on?'bells':'peg',1); }); $$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))); },{spot:{tall:2.6,wide:2,set:'shop'},back});
}
// which subjects come up. Everything to begin with; anybody can narrow it down
const PIE=()=>`<svg class="pie" viewBox="-12 -12 24 24" aria-hidden="true">${WELLS.map((k,i)=>{ const p=a=>`${(11*Math.sin(a)).toFixed(2)} ${(-11*Math.cos(a)).toFixed(2)}`, a=(i-.5)*Math.PI/3; return `<path d="M0 0L${p(a)}A11 11 0 0 1 ${p(a+Math.PI/3)}Z" fill="${k}" ${subs.on.some(c=>c%6===i)?'':'opacity=".22"'}/>`; }).join('')}<circle r="2.7" fill="#FFF4E0"/></svg>`;
async function chooseSubjects(){
  const on=new Set(subs.on), ok=await sheet(`<h2>What shall we ask about?</h2><div class="kinds">${ALL.map(c=>`<button class="kind press${c%6?'':' pale'}" style="--k:${hue(c)}" data-c="${c}" data-snd="pick" aria-pressed="${on.has(c)}"><img src="img/s-${c}.webp" alt="" draggable="false"><span>${SUBJECTS[c]}</span>${tk}</button>`).join('')}</div><div class="row"><button class="alt glass press" data-all><span></span></button><button class="go press" data-ok><span></span></button></div>`,(el,close)=>{
    const all=$('[data-all]',el), go=$('[data-ok]',el), mark=()=>{ $$('.kind',el).forEach(b=>b.setAttribute('aria-pressed',on.has(+b.dataset.c))); $('span:last-child',all).textContent=on.size===ALL.length?'Clear all':'Pick all'; go.disabled=!on.size; $('span:last-child',go).textContent=!on.size?'Pick one':on.size===ALL.length?'All of them':on.size===1?'Just this one':`Just these ${on.size}`; };
    $$('.kind',el).forEach(b=>onTap(b,()=>{ const c=+b.dataset.c; on.has(c)?on.delete(c):on.add(c); mark(); })); onTap(all,()=>{ if(on.size===ALL.length) on.clear(); else ALL.forEach(c=>on.add(c)); mark(); }); onTap(go,()=>close(1)); mark(); });
  if(ok&&on.size){ subs.set([...on]); if(wheel&&!wheel.root.parent) wheel.load(subs.six()); } }
const mostIn=mode=>TABLE[mode]?.max||(mode==='turns'?6:8);
async function gather(mode,players=[]){ let same=false;
  const own=TABLE[mode]; let here=players.length>0; const keepUp=()=>{ store.set('setup',{mode,players:players.map(p=>({id:p.id,name:p.name,head:p.head,coats:0,goal:len}))}); store.set('on',Date.now()); }, party=mode!=='turns', pots=mode==='crew'||mode==='duel', min=own?own.min:mode==='crew'?1:2, max=mostIn(mode), {S,L,key,names:[quick,long]}=lengths(mode); let len=store.get(key,S), start=null;
  while(true){
    let id=players.length&&players[players.length-1].id, fresh=null; if(!here){ const c=await addOne(players,undefined,null,start); start=null;
      if(c===BACK){ if(players.length>=min){ here=true; continue; } if(!players.length) return BACK; start=players.pop().id; continue; }
      id=c.id; players.push(fresh={id,name:c.name,coats:0,goal:len,actor:c.actor,hop:1}); same=false; } keepUp(); here=false;
    if(players.length<min) continue;
    const spot=lineUp(players,{fills:players.map(()=>.36),under:!pots&&players.some(p=>wins.of(p.name))?54:34,set:'shop',keep:!!fresh}); players.forEach((p,i)=>p!==fresh&&setTimeout(()=>p.actor.wave(),(fresh?900:300)+i*160));
    const full=players.length>=max; wash(id);
    const v=await screen('wide lineup',`<h1 class="big">${same?'Same people again?':full?'That’s a full house':'Anyone else?'}</h1><p class="lede out">Tap anyone to change things for them.</p><div class="spot"></div>${roll(players,p=>!pots&&p.head?'<small>Head start</small>':pots||!wins.of(p.name)?'':`<small>${wins.of(p.name)===1?'1 win':wins.of(p.name)+' wins'}</small>`)}
      ${own?'':`<button class="chip glass press which" data-subs>${PIE()}<span>${subs.label}</span></button>`}<div class="seg glass" style="--n:2;--at:${len===S?0:1}"><span class="thumb"></span><button class="press" data-l="${S}" aria-pressed="${len===S}">${tk}<span>${quick[0]}<small>${quick[1]}</small></span></button><button class="press" data-l="${L}" aria-pressed="${len===L}">${tk}<span>${long[0]}<small>${long[1]}</small></span></button></div>
      ${same?`<div class="row">${full?'':'<button class="alt glass press" data-v="add"><span>Add someone</span></button>'}<button class="alt glass press" data-v="fresh"><span>Different people</span></button></div>`:full?'':`<button class="alt glass press" data-v="add"><span>Add another player</span></button>`}<button class="go press" data-v="start"><span>${mode==='duel'?'Make the teams':pots?'Pick our paint':own?'Let’s play':party?'Start the quiz':'Start painting'}</span></button>`,(el,done)=>{
        $$('[data-l]',el).forEach(b=>onTap(b,()=>{ len=+b.dataset.l; store.set(key,len); $('.seg',el).style.setProperty('--at',len===S?0:1); $$('[data-l]',el).forEach(x=>x.setAttribute('aria-pressed',x===b)); }));
        $$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))); { const w=$('[data-subs]',el); if(w) onTap(w,async()=>{ await chooseSubjects(); $('.pie',w).outerHTML=PIE(); $('span:last-child',w).textContent=subs.label; }); }
        onTap($('.spot',el),async e=>{ const w=stage.world(e.clientX,e.clientY), p=players.filter(p=>p.actor&&w.y>p.actor.floor-.5&&w.y<p.actor.floor+2.6).sort((a,b)=>Math.abs(a.actor.x-w.x)-Math.abs(b.actor.x-w.x))[0]; if(!p||Math.abs(p.actor.x-w.x)>.8) return; Sound.play('wood'); p.actor.jump(1);
          const good=Know.best(p.name), out=await sheet(`<h2>${esc(p.name)}</h2>${good.length?`<p class="lede">Good at ${esc(list(good.map(c=>SUBJECTS[c])))}.</p>`:''}${pots?'':`<button class="alt glass press" data-k="head"><span>${p.head?'No head start, thanks':'Give them a head start'}</span></button>`}<button class="alt glass press" data-k="out"><span>Take ${esc(p.name)} out</span></button><button class="go press" data-k=""><span>Leave it as it is</span></button>`,(s,close)=>$$('[data-k]',s).forEach(b=>onTap(b,()=>close(b.dataset.k)))); if(out==='head'&&el.isConnected){ p.head=!p.head; Sound.play(p.head?'pour':'pick'); if(p.head) p.actor.happy(); done('less'); return; } if(out!=='out'||!el.isConnected) return; players.splice(players.indexOf(p),1); done('less'); });
      },{spot,back:true});
    if(v===BACK){ if(players.length>1) store.set('gang',players.map(p=>({id:p.id,name:p.name,head:p.head}))); return BACK; } // the games again, with everybody remembered
    if(v==='less') here=players.length>=min; if(v==='fresh'){ players.length=0; same=false; }
    if(v!=='start') continue;
    store.set('gang',players.map(p=>({id:p.id,name:p.name,head:p.head})));
    if(mode==='crew'){ const tone=await pickPaint(players,len,[],'Pick your<br>team’s paint',true); if(tone===BACK){ here=true; continue; } return Crew.fresh(mode,len,[{players,tone}]); }
    if(mode==='duel'){ let step=0, T=null, A, B; while(step>=0&&step<3){ if(!step){ stage.clear(); const r=await sides(players,T); if(r==='home') return leaveGame(), 'home'; if(r===BACK) step=-1; else { T=r; step=1; } } else if(step===1){ A=await pickPaint(T[0],len,[],'First team,<br>pick your paint',true); step=A===BACK?0:2; } else { B=await pickPaint(T[1],len,[A],'Second team,<br>pick your paint',true); step=B===BACK?1:3; } }
      if(step<0){ here=true; continue; } return Crew.fresh(mode,len,[{players:T[0],tone:A},{players:T[1],tone:B}]); }
    break;
  }
  return seated(mode,players,len);
}

/* ------------------------------------------------------------------ questions: a bag you draw from, and nothing comes back until the bag is empty */
const Bag={ used:new Set(store.get('used',[])),
  // With the Christmas switch on, about half the questions are Christmas ones; off, none of them are. One of Today's five stays out of the quiz until its day is over
  pool(c,xm=yule.on){ const now=five.today(), dull=new Set(store.get('dull',[])), all=BANK.filter(q=>q.c===c&&(xm?q.x:!q.d)&&!(DUE[q.id]>=now&&DUE[q.id]<now+4)), left=all.filter(q=>!dull.has(q.id)); return left.length||xm?left:all; },
  fresh(c,xm){ return this.pool(c,xm).filter(q=>!this.used.has(q.id)); },
  // how hard the next one should be, 1 to 4. Mostly things that people know, with an odd one to guess at here and there: never two of those running, and always one they'll know after one that beat everybody. `far` is how far on the game is, 0 to 1
  last:1, beaten:false,
  next(far=0,kind=1){ const r=Math.random(); if(kind===2) return this.beaten&&this.last>2||this.last>3?2:r<.35?2:r<.85?3:4; return !this.beaten&&this.last<2&&r<[.12,.34][kind]+far*.2?2:1; },
  draw(c,l){ let xm=yule.on&&Math.random()<.5, from=this.fresh(c,xm); if(yule.on&&!from.some(q=>q.l===l)) from=this.fresh(c,!xm); if(!from.length){ from=this.pool(c,false); from.forEach(q=>this.used.delete(q.id)); }
    const best=Math.min(...from.map(q=>Math.abs(q.l-l)*2+(q.l>l?1:0))), near=from.filter(q=>Math.abs(q.l-l)*2+(q.l>l?1:0)===best), told=Voice.on?near.filter(q=>Voice.knows(q.id)):[], q=pick(told.length>2?told:near); this.used.add(q.id); // one that José has recorded, for as long as there's a choice
    store.set('used',[...this.used]); this.last=q.l; this.beaten=false; return q; },
  has(c,l){ return this.fresh(c).some(q=>q.l===l)||yule.on&&this.fresh(c,false).some(q=>q.l===l); } };
const subs=new Subjects(store);

/* ------------------------------------------------------------------ good question or dull one? One tap. A dull one never comes up on this phone again, and its subject comes up a bit less */
const THUMB='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M7.5 11.2 11 3.6c1.700 0 2.900 1.200 2.900 2.900v3.300h4.400c1.500 0 2.600 1.400 2.300 2.900l-1.200 5.600c-.3 1.300-1.400 2.200-2.700 2.200H7.500z"/><path d="M3.400 11.400h4.100v9.100H3.400z"/></svg>';
const votes=()=>`<span class="votes"><button class="vote press" data-vote="1" aria-label="Good question" aria-pressed="false">${THUMB}</button><button class="vote press nay" data-vote="-1" aria-label="Dull question" aria-pressed="false">${THUMB}</button></span>`;
function voteOn(el,q){ const B=$$('[data-vote]',el), src=$('.src',el); let was=0; B.forEach(b=>onTap(b,()=>{ const v=+b.dataset.vote===was?0:+b.dataset.vote, taste=store.get('taste',{}), dull=store.get('dull',[]).filter(i=>i!==q.id); taste[q.c]=(taste[q.c]||0)+v-was; if(v<0) dull.push(q.id); store.set('taste',taste); store.set('dull',dull); was=v; B.forEach(x=>x.setAttribute('aria-pressed',+x.dataset.vote===v)); if(src) src.textContent=v>0?'Glad you liked it. More like that.':v<0?'Fair enough. You won’t see that one again.':`Checked against ${q.src}.`; })); }
// subjects in a random order, the ones people have liked more likely to be near the front
const byTaste=l=>{ const t=store.get('taste',{}); return l.map(c=>[Math.random()+Math.max(-.6,Math.min(.6,(t[c]||0)*.08)),c]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]); };
// a head start, for anybody who'd like one: a fifth of the way there before you begin, and easier questions when it's your turn
const headFor=(p,goal)=>p.head?Math.max(1,Math.round(goal*.2)):0;
const levelOf=p=>Math.min(3,Math.floor(p.coats/p.goal*3)+1);

/* ------------------------------------------------------------------ a turn */
async function handover(p,G){
  const a=p.actor=stage.add(p.id,{x:2.8,fill:p.coats/p.goal}); if(G.leader()===p) stage.crownOn(a,false);
  const next=COAT[levelOf(p)-1], n=p.goal-p.coats, up=G.done();
  await screen('hand',`<div class="top">${tallyOf(G.players,p)}${pauseBtn}</div><div class="spot"></div><p class="lede">Pass the phone to</p><h1 class="huge" data-fit>${esc(p.name)}</h1><p class="lede soft">${up.length?`${esc(list(up.map(x=>x.name)))} ${up.length>1?'are':'is'} fully coated. Get this one right and you share the crown.`:p.coats===0?`Get a question right and you’re painted your first coat. First to ${["","one","two","three","four","five","six"][p.goal]||p.goal} wins.`:n===1?'One more coat and you win.':`${p.coats} ${p.coats===1?'coat':'coats'} on, ${n} to go. This one’s ${next.toLowerCase()}.`}</p><button class="go press" data-ok><span>I’m ready</span></button>`,(el,done)=>{
    let pokes=0; fit($('[data-fit]',el)); a.leap(0,0,{t:.6,up:.9,then:()=>{ Sound.play('land'); a.noPeeking(); }}); onTap($('[data-ok]',el),()=>{ a.look(); setTimeout(done,340); }); onTap($('.spot',el),()=>{ Sound.play('wood'); a.peekaboo(); if(++pokes===4) joseDash(castById[p.id].c,1.05); });
  },{spot:{tall:2.75,wide:2,set:'paint'}});
}
function fit(h,min=40){ const cs=getComputedStyle(h.parentElement), w=h.parentElement.clientWidth-(parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight)||0); let s=parseFloat(getComputedStyle(h).fontSize); h.style.whiteSpace='nowrap'; h.style.overflowWrap='normal'; const box=Math.min(w,h.clientWidth||w); while(h.scrollWidth>box+1&&s>min){ s-=3; h.style.fontSize=s+'px'; } }

// spin the wheel. It never lands on the last subject, and leans towards the ones this player has seen least
let wheel;
async function subject(p,G){
  const all=c=>G.players.reduce((n,x)=>n+x.seen.filter(y=>y===c).length,0), fits=wheel&&wheel.six.every(c=>subs.on.includes(c)), six=fits?wheel.six:subs.six(all); wheel=wheel||new Wheel(stage,six); wheel.load(six);
  const seen=G.lastCats, count=c=>p.seen.filter(x=>x===c).length, here=[...new Set(six)], order=shuffle(here.length>1?here.filter(c=>c!==seen[0]):here).sort((a,b)=>(count(a)-count(b))||(seen.indexOf(b)-seen.indexOf(a))), c=Know.lean(p,order.slice(0,p.head?4:3)), at=pick(six.map((x,i)=>x===c?i:-1).filter(i=>i>=0));
  await spun(p,at,c,tallyOf(G.players,p)); p.seen.push(c); G.lastCats=[c,...seen].slice(0,4); setTimeout(()=>wheel.root.parent||wheel.load(subs.six(all)),2600); return c;
}
// any six subjects and nothing but luck: where it stops is where it stops
async function luckySpin(p,tag){ const six=subs.six(), at=Math.floor(Math.random()*6); wheel=wheel||new Wheel(stage,six); wheel.load(six); await spun(p,at,six[at],`<span class="tag">${esc(tag)}</span>`); return six[at]; }
// the wheel comes down, goes round and stops at the well `at`, which holds subject c
async function spun(p,at,c,top){
  wheel.set(castById[p.id]); p.actor.think();
  await screen('subject spinner',`<div class="top">${top}${pauseBtn}</div><div class="spot"></div><div class="callout"><h1 class="big">${esc(p.name)}, give it a spin</h1></div><button class="go press" data-spin><span>Spin the wheel</span></button>`,(el,done)=>{
    const spot=$('.spot',el), go=$('[data-spin]',el), call=$('.callout',el); let off=false, down=null;
    const set=(v,wind)=>{ if(off) return; off=true; go.classList.add('used'); call.classList.add('hush'); p.actor.feel('wow').set({headX:-.16}); wheel.spin(at,v,{wind:wind&&!reduced,quick:reduced}); if(!reduced) setTimeout(()=>p.actor.jump(2.2),wind?330:0); Sound.play('leap'); Voice.chip('wheel'); };
    wheel.onpeg=k=>Sound.play('peg',k);
    wheel.onland=async()=>{ wheel.crown(at); Sound.play('chosen'); p.actor.set({headX:0}); p.actor.cheer(); call.classList.remove('hush'); call.innerHTML=`<h1 class="huge landed" data-fit>${SUBJECTS[c]}</h1>`; fit($('h1',call),26); const q=stage.world(wheel.at.x,wheel.at.y-wheel.at.R*.6,-.3); stage.burst(q.x,q.y,[hue(c),'#FFFFFF'],26); await wait(1250); wheel.out(); Sound.play('leap'); await wait(260); done(); };
    onTap(go,()=>{ off?wheel.hurry():set(-(12.5+Math.random()*3.5),true); });
    spot.addEventListener('pointerdown',e=>{ if(off){ wheel.hurry(); return; } if(!wheel.over(e.clientX,e.clientY)||!wheel.grab(e.clientX,e.clientY,e.timeStamp)) return; Sound.unlock(); down=e.pointerId; try{ spot.setPointerCapture(down); }catch{} });
    spot.addEventListener('pointermove',e=>{ if(e.pointerId===down) wheel.drag(e.clientX,e.clientY,e.timeStamp); });
    const up=e=>{ if(e.pointerId!==down) return; down=null; const v=wheel.letGo(e.timeStamp); if(wheel.pull<.05||Math.abs(v)>1.1) set(Math.abs(v)>1.1?v:-(12+Math.random()*3),Math.abs(v)<=1.1); }; spot.addEventListener('pointerup',up); spot.addEventListener('pointercancel',up);
    stage.onframe=dt=>wheel.update(dt);
  },{spot:{set:'paint',arrange(r,now){ const side=innerWidth>=760&&innerWidth>innerHeight, w=side?r.width:innerWidth, h=r.height, R=Math.min((w-(side?40:24))/2.05,(h-4)/2.68,360), y=r.top+Math.max(0,(h-4-R*2.68)*.4)+R*1.345, x=side?r.left+r.width/2:innerWidth/2; wheel.at={x,y,R}; stage.frame({u:R*.90/2.6,foot:y+R*1.31,cx:x,now}); }}});
  stage.onframe=null; wheel.gone();
}

const topOf=(q,G,p)=>`<div class="top">${G.five?`<span class="tag what"><img src="img/s-${q.c}.webp" alt="${SUBJECTS[q.c]}">${marksOf(G.five.marks)}</span>`:G.tally?G.tally():tallyOf(G.players,p)}${pauseBtn}</div>`;
const marksOf=m=>`<span class="coats marks" role="img" aria-label="${[...m].filter(x=>x==='1').length} right out of ${m.length}">${[0,1,2,3,4].map(i=>`<i class="${m[i]==='1'?'on':m[i]==='0'?'no':i===m.length?'now':''}"></i>`).join('')}</span>`;
function ask(p,q,G){
  let opts=shuffle(q.o.map((t,i)=>({t,ok:i===0})));
  if(q.o.every(t=>/^[\d,.]+\D*$/.test(t))) opts=opts.sort((a,b)=>parseFloat(a.t.replace(/,/g,''))-parseFloat(b.t.replace(/,/g,''))); // numbers read best in order
  p.actor.think();
  const row=G.five?`<div class="row"><p class="lede note">${G.five.marks?'':G.five.dare?'':'One go each. If you tie, the quicker one wins.'}</p></div>`:`<div class="row"><button class="alt glass press" data-jose ${p.treats?'':'disabled'}><span>Ask Jose</span><em>${p.treats}</em></button><button class="alt glass press" data-swap ${p.swaps?'':'disabled'}><span>Swap it</span><em>${p.swaps}</em></button></div>`, t0=performance.now();
  return screen('ask',`${topOf(q,G,p)}<div class="spot"></div><h1 class="q">${esc(q.q)}</h1><div class="answers cascade">${opts.map((o,i)=>`<button class="ans glass press" data-i="${i}" data-n="${i}" data-snd="pick"><b>${'ABCD'[i]}</b><span>${esc(o.t)}</span>${tk}</button>`).join('')}</div>
    <div class="tools">${row}<button class="go press lockin" data-lock data-snd="lock"><span>Lock it in</span></button></div>`,(el,done)=>{
      sizeQ(el); const T=$('.tools',el), box=$('.answers',el); let sel=null, busy=false, tried=[];
      const choose=b=>{ if(busy) return; if(sel===b){ lock(); return; } sel=b; $$('.ans',el).forEach(x=>x.classList.toggle('sel',x===b)); box.classList.add('chosen'); T.classList.add('ready'); (G.stealer||p).actor.think(); };
      const lock=async()=>{ if(!sel||busy) return; busy=true; const me=G.stealer||p, b=sel, ok=opts[+b.dataset.i].ok, ms=performance.now()-t0; box.classList.add('held'); T.style.visibility='hidden'; me.actor.nervous(); stage.dim(.42); Sound.play('suspense'); await wait(reduced?500:1350); stage.dim(0); box.classList.remove('held'); done({ok,by:me,b,el,opts,ms}); };
      $$('.ans',el).forEach(b=>onTap(b,()=>choose(b))); onTap($('[data-lock]',el),lock);
      if(!G.five){ onTap($('[data-jose]',el),async()=>{ if(busy||!p.treats) return; busy=true; p.treats--; await joseHelps(el,opts); $('[data-jose] em',el).textContent=p.treats; $('[data-jose]',el).disabled=true; busy=false; });
      onTap($('[data-swap]',el),()=>{ if(busy||!p.swaps) return; p.swaps--; Sound.play('swap'); done({swap:true}); }); }
    },{spot:{tall:2.6,wide:2.3,max:190,set:q.c}});
}
const spills=el=>{ const f=el.firstElementChild, l=[...el.children].filter(c=>!c.matches('.count')).pop(); return f.offsetTop<6||l.offsetTop+l.offsetHeight>el.clientHeight-8; };
// the question takes the size the room allows, never smaller than comfortable
function sizeQ(el){ const q=$('.q',el), spot=$('.spot',el), wide=innerWidth>=760&&innerWidth>innerHeight; const tv=el.classList.contains('tv'); let s=tv?Math.min(wide?92:76,innerWidth*(wide?.048:.074)):wide?40:innerWidth>=700?46:Math.min(35,innerWidth*.082); const min=innerHeight<700?20:23, small=!wide&&innerHeight<600, want=wide?0:small?84:Math.min(172,innerHeight*.195); el.classList.toggle('squeeze',small); for(;s>min;s-=1){ q.style.setProperty('--qs',s+'px'); if(wide?$('.tools',el).offsetTop+$('.tools',el).offsetHeight<=innerHeight-14&&el.firstElementChild.offsetTop>=8:spot.clientHeight>=want&&!spills(el)) break; } if(!wide&&spills(el)){ el.classList.add('squeeze'); if(spills(el)) spot.style.minHeight='48px'; if(spills(el)&&el.classList.contains('party')){ el.classList.add('packed'); stage.clear(); stage.dressSet(null); } } }

// Jose trots in with a note and knocks two wrong answers off the screen
async function joseHelps(el,opts){
  const j=stage.puppy(), r=$('.spot',el).getBoundingClientRect(), edge=stage.toWorldX(r.left-70), stop=stage.toWorldX(r.left+r.width*.20); j.x=edge; j.z=.7; j.y=0; j.note.visible=true; j.set({sit:0,yaw:1.4,tongue:0}); Sound.play('paws');
  await new Promise(ok=>j.goTo(stop,.7,2.3,ok)); j.sit(.45); await wait(330); j.bark(); Sound.play('bark'); await wait(260);
  const bad=shuffle($$('.ans',el).filter(b=>!opts[+b.dataset.i].ok&&!b.classList.contains('drop'))).slice(0,2); bad.forEach((b,i)=>{ b.style.setProperty('--tw',(i?-1:1)*(3+Math.random()*3)+'deg'); b.style.setProperty('--d',i*.16); b.classList.remove('sel'); b.classList.add('drop'); b.disabled=true; setTimeout(()=>Sound.play('fall'),i*160); });
  await wait(760); closeUp(el); j.note.visible=false; j.please(); setTimeout(()=>{ if(j.on) j.goTo(edge-.6,.7,2.2,()=>stage.noPuppy()); },2300);
}

// sometimes Jose has been in the paint, and runs straight across the front of everyone
// José the quiz master: his hat, his bow tie, his microphone, and a mouth that moves with his voice
function hostAt(x,k=1.5){ let j=stage.jose; if(!j?.on||!j.voice){ j=stage.puppy(); j.host(); j.voice=Voice.mouth; j.script=[]; j.walk=null; j.y=0; j.vy=0; j.note.visible=false; j.root.scale.setScalar(k); j.set({sit:1,yaw:.30,tongue:0,lean:0}); j.j.sit.x=1; j.j.yaw.x=.30; j.wag=1.6; } j.x=x; j.z=.35; return j; }
function joseDash(col,z=1.15,dir=Math.random()<.5?1:-1){ const j=stage.puppy(), e=epoch, far=innerWidth/stage.f.u.t/2+.7; j.note.visible=false; j.y=0; j.x=-dir*far; j.z=z; j.wear(col); j.set({sit:0,yaw:dir*1.4,tongue:1}); stage.track(j,col); Sound.play('paws');
  j.goTo(dir*far*.1,z,3.1,()=>{ if(e!==epoch) return; Sound.play('bark'); j.bark(); setTimeout(()=>{ if(!j.on||e!==epoch) return; Sound.play('paws'); j.goTo(dir*far,z,3.6,()=>{ stage.track(null); stage.noPuppy(); }); },520); }); }

// the gaps close and whatever is left slides up to fill them
function closeUp(el){ const kids=[...$$('.ans',el),$('.q',el)], was=new Map(kids.map(k=>[k,k.getBoundingClientRect().top])); $$('.ans.drop',el).forEach(b=>b.hidden=true); refit();
  kids.forEach(k=>{ const d=was.get(k)-k.getBoundingClientRect().top; if(!k.hidden&&Math.abs(d)>1&&!reduced) k.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:620,easing:'cubic-bezier(.3,1.35,.5,1)'}); }); }

/* right or wrong */
async function takeTurn(p,G){
  wash(p.id); await handover(p,G);
  const c=await subject(p,G); let q, r;
  do{ q=Bag.draw(c,Know.flying(p)&&!Bag.beaten&&Math.random()<.4?2:Bag.next(p.coats/p.goal,Know.kind(p))); r=await ask(p,q,G); } while(r.swap); Know.mark(p,{c:q.c,l:q.l,ok:r.ok}); Dare.note(q.id,r.ok);
  let winner=null;
  if(r.ok) winner=p; else winner=await steal(p,q,r,G);
  p.missed=winner===p?0:(p.missed||0)+1; Bag.beaten=!winner;
  if(winner){ await reveal(r,true); await paintUp(winner,p,G,{from:winner.coats/winner.goal,to:++winner.coats/winner.goal,say:winner.coats===winner.goal?`${winner.name} is fully coated`:`${winner.name}’s ${nth[winner.coats-1]} coat`}); }
  await story(p,q,winner,G); stage.remove(p.actor); stage.noPuppy(); return winner;
}
async function reveal(r,ok){ $('.answers',r.el).classList.remove('chosen'); const right=$$('.ans',r.el).find(b=>r.opts[+b.dataset.i].ok); $$('.ans',r.el).forEach(b=>b.classList.remove('sel')); right.classList.add('right'); if(ok){ Sound.play('right'); r.by.actor.happy(); haptic(); await wait(1250); } }
async function steal(p,q,r,G){
  r.b.classList.remove('sel'); r.b.classList.add('wrong','shudder'); $('.answers',r.el).classList.remove('chosen'); Sound.play('wrong'); p.actor.oops(); await wait(1250);
  const others=G.players.filter(x=>x!==p&&x.coats<x.goal); if(!others.length){ await reveal(r,false); await wait(900); return null; }
  const who=await chance(r,others.length===1?{line:`Not that one. Want to steal the coat, ${esc(others[0].name)}?`,yes:'Steal it',id:others[0].id}:{line:'Not that one. Who can steal the coat?',crowd:others});
  if(!who){ await reveal(r,false); await wait(900); return null; }
  return await guess(others.find(o=>o.id===who),p,r,G);
}
// can somebody else have it? Asked underneath, so the answers that are left stay in sight
function chance(r,{line,yes,id,crowd}){
  const el=r.el, T=$('.tools',el), left=$$('.ans',el).filter(b=>!b.classList.contains('wrong')&&!b.classList.contains('drop')); if(left.length<2) return wait(300).then(()=>null); // one left is no guess at all
  return new Promise(done=>{ const b=document.createElement('div'); b.className='offer'; b.innerHTML=`<p class="lede">${line}</p>${crowd?`<div class="crowd n${crowd.length}">${crowd.map(o=>`<button class="press" data-s="${o.id}" data-snd="pick"><span class="face" style="--fc:${castById[o.id].c}">${img(o.id)}</span><span>${esc(o.name)}</span></button>`).join('')}</div><button class="alt glass press" data-s=""><span>Nobody, show us</span></button>`:`<div class="row"><button class="alt glass press" data-s=""><span>Show us</span></button><button class="go press" data-s="${id}"><span>${yes}</span></button></div>`}`;
    $$('.press',b).forEach(x=>x.insertAdjacentHTML('afterbegin','<span class="lit"></span>')); T.append(b); T.classList.remove('ready'); T.classList.add('offering'); T.style.visibility=''; const q=$('.q',el), spot=$('.spot',el), min=innerHeight<700?19:22; let s=parseFloat(getComputedStyle(q).fontSize); while((spills(el)||spot.clientHeight<104)&&s>min) q.style.setProperty('--qs',(s-=1)+'px'); if(spills(el)) T.previousElementSibling.classList.add('short'); if(spills(el)) spot.style.minHeight='48px'; refit();
    left.forEach(a=>a.addEventListener('click',()=>{ if(!b.isConnected) return; if(!id) return void b.animate([{transform:'none'},{transform:'scale(1.05)'},{transform:'none'}],{duration:320,easing:'ease-out'}); r.eager=a.dataset.i; $('.go',b).click(); })); // going straight for an answer means yes
    $$('[data-s]',b).forEach(x=>onTap(x,()=>{ if(!b.isConnected) return; b.remove(); T.classList.remove('offering'); T.previousElementSibling.classList.remove('short'); if(!x.dataset.s) T.style.visibility='hidden'; refit(); done(x.dataset.s||null); })); });
}
// someone else has one guess at it
async function guess(s,p,r,G){
  G.stealer=s; const old=p.actor; old.leap(-3.4,-.3,{t:.5,up:.7}); wash(s.tone||s.id); Sound.play('steal'); Sound.play('leap'); s.actor=stage.add(s.id,{x:3,tone:s.tone,fill:s.coats/s.goal}); s.actor.leap(0,0,{t:.5,up:.8,then:()=>s.actor.think()});
  const res=await new Promise(done=>{ const el=r.el, T=$('.tools',el); T.style.visibility=''; T.classList.remove('ready'); $('.row',T).innerHTML=`<p class="lede" style="align-self:center;text-align:center">${esc(s.name)}, one guess.</p>`; let sel=null,busy=false; const live=$$('.ans',el).filter(b=>!b.classList.contains('wrong')&&!b.classList.contains('drop'));
    const lock=async()=>{ if(!sel||busy) return; busy=true; $('.answers',el).classList.add('held'); T.style.visibility='hidden'; s.actor.nervous(); stage.dim(.42); Sound.play('suspense'); await wait(1250); stage.dim(0); $('.answers',el).classList.remove('held'); done(sel); };
    live.forEach(b=>{ const n=b.cloneNode(true); b.replaceWith(n); onTap(n,()=>{ if(busy) return; if(sel===n) return lock(); sel=n; $$('.ans',el).forEach(x=>x.classList.toggle('sel',x===n)); $('.answers',el).classList.add('chosen'); T.classList.add('ready'); }); }); const L=$('[data-lock]',el), M=L.cloneNode(true); L.replaceWith(M); onTap(M,lock); if(r.eager!=null){ $$('.ans',el).find(b=>b.dataset.i===r.eager)?.click(); r.eager=null; } });
  G.stealer=null; if(r.opts[+res.dataset.i].ok){ r.by=s; return s; }
  res.classList.remove('sel'); res.classList.add('wrong','shudder'); Sound.play('wrong'); s.actor.oops(); await wait(1100); await reveal(r,false); await wait(1100); return null;
}
async function paintUp(w,p,G,{from,to,say}){ // into the tin
  stage.dressSet('paint'); screenEl.classList.add('leave'); const el=screenEl; screenEl=null; setTimeout(()=>el.remove(),190);
  if(w!==p) stage.remove(p.actor); const wide=innerWidth>innerHeight; stage.frame({u:Math.min(innerHeight*(wide?.55:.45)/2.5,innerWidth*(wide?.5:1.04)/2.75),foot:innerHeight*(wide?.80:.72),x:.05}); w.actor.idle('happy'); w.actor.leap(-.66,0,{t:.34,up:.25}); stage.bringTin(castById[w.id],.70); Sound.play('tin'); await wait(620);
  const label=document.createElement('section'); label.className='screen dipping'; label.innerHTML=`<div style="flex:1"></div><h1 class="big" style="text-align:center">${esc(say)}</h1>`; ui.append(label); screenEl=label;
  await alive(stage.dip(w.actor,from,to,{home:-.0,sound:n=>Sound.play(n)})); await wait(to>=1?300:700);
}
async function story(p,q,winner,G){
  const w=winner||p, a=w.actor, own=!G.five&&!G.crew, nxt=own?G.after(p):p, over=!nxt, gift=own&&!over&&!winner&&p.missed>=2; if(!winner&&p.actor.x<-1){ stage.actors.filter(x=>x!==p.actor).forEach(x=>stage.remove(x)); wash(p.tone||p.id); p.actor.leap(0,0,{t:.5,up:.8,then:()=>p.actor.idle('calm')}); } if(winner) a.set({}); if(gift){ p.missed=0; p.treats++; }
  await screen('tale',`${topOf(q,G,w)}<div class="spot"></div><h1 class="big" data-a>${esc(q.o[0])}</h1><div class="story glass"><p class="lede">${esc(q.s)}</p><p class="src">Checked against ${esc(q.src)}. <button class="flag" data-flag>Think it’s wrong?</button></p>${q.id?votes():''}</div>${gift?`<p class="lede gift">Bad luck twice running. Jose has brought ${esc(p.name)} an extra hint.</p>`:''}<button class="go press" data-ok><span>${G.five?G.five.next:G.crew?G.next:over?'See who won':`Pass to ${esc(nxt.name)}`}</span></button>`,(el,done)=>{ const h=$('[data-a]',el); let s=parseFloat(getComputedStyle(h).fontSize); while((h.clientHeight>innerHeight*.17||h.scrollWidth>h.clientWidth+1||$('.spot',el).clientHeight<120)&&s>24){ s-=2; h.style.fontSize=s+'px'; } onTap($('[data-ok]',el),()=>done()); onTap($('.spot',el),()=>{ Sound.play('wood'); a.spin(1); }); if(gift){ const j=stage.puppy(), e=epoch; j.x=-3; j.z=.6; j.y=0; j.note.visible=true; j.wear(castById[p.id].c); setTimeout(()=>{ if(!j.on||e!==epoch) return; Sound.play('paws'); j.goTo(-.86,.6,2.1,()=>{ j.sit(.5); j.note.visible=false; j.please(); Sound.play('bark'); a.happy(); }); },900); } const fl=$('[data-flag]',el); onTap(fl,()=>{ const f=store.get('flags',[]); if(!f.includes(q.id)) store.set('flags',[...f,q.id]); fl.replaceWith('Noted, thank you.'); }); voteOn(el,q); },{spot:{tall:2.7,wide:2,set:q.c}});
}
async function standings(G,round){
  const lead=G.leader(), order=[...G.players].sort((a,b)=>b.coats-a.coats), spot=lineUp(order,{under:64,set:'shop'}); // whoever is winning gets the top shelf
  wash((lead||G.players[0]).id); if(lead) setTimeout(()=>{ stage.crownOn(lead.actor); Sound.play('crown'); lead.actor.happy(); },700); if(lead) G.players.forEach((p,i)=>p!==lead&&setTimeout(()=>p.actor.clap(5),900+i*90)); if(round%2===0){ const e=epoch; setTimeout(()=>{ if(e===epoch&&$('.table')) joseDash(castById[(lead||G.players[0]).id].c); },2300); }
  await screen('wide table',`<div class="top"><span class="tag">After round ${round}</span>${pauseBtn}</div><h1 class="big">${lead?`${esc(lead.name)} is in front`:'All square'}</h1><div class="spot"></div>${roll(order,p=>points(p.coats,p.goal))}<button class="go press" data-ok><span>On to round ${round+1}</span></button>`,(el,done)=>onTap($('[data-ok]',el),()=>done()),{spot});
}
const CAMERA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7.5h4l1.6-2.6h5.8l1.6 2.6h4v11.6h-17z"/><circle cx="12" cy="13" r="3.5"/></svg>';
// a picture of the winner and everybody else, to keep or to send
async function keepsake({names,tone,scores,said=['I’d have won, but nobody asked me.'],dare=Dare.five(''),jx,line=`${names} won at Colour Me Clever.`}){
  const f=document.createElement('div'); f.className='flash'; document.body.append(f); setTimeout(()=>f.remove(),700); Sound.play('lock');
  const A=stage.actors.filter(a=>a.root.visible), X=A.map(a=>a.x), at=joseSits(jx??Math.max(...X)+1.05), lo=Math.min(...X), hi=Math.max(...X,at.x-.1), when=five.name(five.today()), text=`${line} Could you do better?${hooked(dare)}\n${DARE}${Dare.write(dare)}`, blob=await winner(stage,tone,{names,when,scores,said,x:(lo+hi)/2,span:Math.max(3.3,hi-lo+1.2),near:A.some(a=>a.z>1.5)}).catch(e=>{ console.log('winner',e.message); return null; }); if(!blob) return; Dare.keep(dare,{sent:1});
  const file=new File([blob],'colour-me-clever.jpg',{type:'image/jpeg'}); if(live&&navigator.canShare?.({files:[file]})){ try{ await navigator.share({files:[file],text}); return; }catch(err){ if(err.name==='AbortError') return; } }
  const url=URL.createObjectURL(blob); await sheet(`<img class="card${innerWidth>innerHeight?' lying':''}" src="${url}" alt="${esc(names)} won, with everybody else"><p class="lede">${matchMedia('(pointer:coarse)').matches?'Press and hold the picture to save it or send it.':'Right-click the picture to save it.'}</p><button class="go press" data-t><span>Copy the link that goes with it</span></button><button class="alt glass press" data-ok><span>Done</span></button>`,(el,close)=>{ $('[data-t]',el).addEventListener('click',async()=>{ $('[data-t] span:last-child',el).textContent=await copy(text)?'Copied. Paste it in your chat':'Couldn’t copy on this phone'; }); onTap($('[data-ok]',el),()=>close(1)); }); URL.revokeObjectURL(url);
}
// words as a square code, for a phone's camera
const square=(text,say)=>{ const {data,size}=encode(text,{ecc:'L',border:2}); let d=''; data.forEach((row,y)=>row.forEach((on,x)=>{ if(on) d+=`M${x} ${y}h1v1h-1z`; })); return `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="${say}"><path fill="#14100c" d="${d}"/></svg>`; };
// the end of every ending: the picture to send, a cracker at Christmas, and home
const endRow=(main=false)=>`<button class="${main?'go':'alt glass'} press snapper" data-pic><span>${CAMERA}Send the picture</span></button><div class="row">${festive()?'<button class="alt glass press" data-crk><span>Pull a cracker</span></button>':''}<button class="alt glass press" data-v="home"><span>${festive()?'Home':'Back to the start'}</span></button></div>`;
const wireEnd=(el,cols,pic)=>{ const c=$('[data-crk]',el), b=$('[data-pic]',el); let busy=false; if(c) onTap(c,()=>cracker({sheet,onTap,$,Sound,store,bang:()=>stage.burst(stage.f.x.x,1.6,cols,70)})); b?.addEventListener('click',async()=>{ if(busy) return; busy=true; await keepsake(pic); busy=false; }); };
// José in his place for the end, hat and all, whatever he was in the middle of
function joseSits(x,z=1.1){ const j=hostAt(x,1.25); j.script=[]; j.walk=null; j.x=x; j.z=z; j.y=0; j.vy=0; j.set({sit:1,yaw:-.28,tongue:0}); j.j.sit.x=1; j.j.yaw.x=-.28; return j; }
async function finale(G,{say='',again=true,note='',settled=false,take=null}={}){
  const W=G.winners?.length?G.winners:[G.who||G.players.find(p=>p.id===G.winner)||G.players.find(p=>p.coats>=p.goal)], w=W[0], joint=W.length>1, cols=G.players.map(p=>(p.tone||castById[p.id]).c), spoon=(G.show?.spoon||[]).map(id=>G.players.find(p=>p.id===id)).filter(p=>p&&!W.includes(p)), others=[...spoon,...G.players.filter(p=>!W.includes(p)&&!spoon.includes(p))], held=[], after=(ms,f)=>{ const e=epoch; setTimeout(()=>{ if(e===epoch&&stage.actors.includes(w.actor)) f(); },ms); }; stage.clear(); wash(w.tone||w.id);
  const front=joint?W.slice(0,W.length>4?Math.ceil(W.length/2):4):W, rows=[front,joint?W.slice(front.length):[],joint?others:[]].filter(r=>r.length), broad=Math.max(...rows.map(r=>(r.length-1)*1.22));
  if(joint) rows.forEach((r,k)=>r.forEach((p,i)=>{ p.actor=stage.add(p.id,{x:(i-(r.length-1)/2)*1.22+(rows[1]?.length===rows[0].length?(k%2?.31:-.31):0),z:.5-k*1.15,tone:p.tone,fill:p.coats/p.goal||(W.includes(p)?1:0)}); }));
  const a=joint?w.actor:w.actor=stage.add(w.id,{x:0,z:.5,tone:w.tone,fill:1}); if(!joint) others.forEach((p,i)=>{ const s=i%2?1:-1, k=Math.floor(i/2)+1; p.actor=stage.add(p.id,{x:s*(k===1?1.22:k===2?.66:1.72),z:k===2?-1.5:-.5-.6*(k-1),tone:p.tone,fill:p.coats/p.goal}); p.actor.face=-s*.25; });
  spoon.forEach(p=>held.push(hold(stage,p.actor,0))); const names=n=>n.map(p=>p.name), all=W.length===G.players.length&&W.length>2, said=verdict({win:names(W),spoon:names(spoon),scores:G.players.map(p=>p.coats),settled}), jx=joint?broad/2+1.05:1.24, dare=Dare.five(all?'':list(names(W))), tv=live&&!!onEach; if(take){ dare.ids=take.ids; dare.list[0].marks=take.marks; } else wins.add(W,G.players);
  if(festive()) G.players.forEach((p,i)=>stage.hatOn(p.actor,i,false)); const T3=wins.all(), tops=n=>`Wins so far: ${T3.slice(0,n).map(w=>`${esc(w.n)}&nbsp;${w.k}`).join(', ')}`, sofar=T3.length&&T3.reduce((n,w)=>n+w.k,0)>1&&!G.players.some(p=>p.tone);
  after(400,()=>{ W.forEach(p=>p.actor.spin(3)); Sound.play('win'); }); after(1900,()=>Voice.chip('win')); W.forEach((p,i)=>after(1300+i*170,()=>{ stage.crownOn(p.actor); Sound.play('crown'); })); after(1650,()=>stage.burst(0,1.4,cols,80)); after(2700,()=>W.forEach(p=>p.actor.dance())); others.forEach((p,i)=>after(1500+i*120,()=>spoon.includes(p)?p.actor.brandish():p.actor.clap(12)));
  { const j=joseSits(innerWidth>innerHeight?-4.6:4.2+jx); j.set({sit:0,yaw:innerWidth>innerHeight?1.4:-1.4}); after(1500,()=>{ Sound.play('paws'); j.goTo(jx,1.1,2.6,()=>{ j.sit(-.28); j.please(); Sound.play('bark'); }); }); }
  return screen('win',`${joint?`<h1 class="big">${all?'All of you':esc(list(names(W)))}</h1>`:`<h1 class="huge" data-fit>${esc(w.name)}</h1>`}<p class="lede">${esc(say||said.join(' '))}${note?' '+esc(note):''}</p>${sofar?`<button class="chip glass press sofar"><span>${tops(3)}</span></button>`:''}<div class="spot"></div>${Know.people.length>1&&!take&&!tv?'<button class="chip glass press knows"><span>What we’re good at</span></button>':''}${again?'<button class="go press" data-v="again"><span>Play again</span></button>':''}${tv?`<div class="takeit"><div class="qr">${square(HOME+Dare.pack(G,W,spoon,settled,dare),'Scan for the picture')}</div><p class="lede">Point a phone’s camera here to get the picture, and send it to somebody.</p></div>`:''}${tv?endRow().replace(/^<button.*?<\/button>/,''):endRow(!again)}`,(el,done)=>{ wireEnd(el,cols,{tone:w.tone||castById[w.id],said,jx,names:all?'All of us':list(names(W)),dare,line:`${all?'All of us':list(names(W))} won at Colour Me Clever${spoon.length?`, and ${list(names(spoon))} got the wooden spoon`:''}.`,scores:[...G.players].sort((a,b)=>b.coats-a.coats).slice(0,5).map(p=>`${p.name} ${p.coats}`).join(', ')}); { const t=$('.sofar',el), k=$('.knows',el); if(k) onTap(k,knowSheet); if(t){ onTap(t,winsSheet); for(let n=3;n>1&&t.scrollWidth>t.clientWidth+1;) $('span:last-child',t).innerHTML=tops(--n); } } joint||fit($('[data-fit]',el)); $$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))); onTap($('.spot',el),()=>{ stage.burst((Math.random()-.5)*1.5,1.2,cols,30); Sound.play('splash'); }); },{spot:{tall:2.95,wide:joint?broad+3:3.7,x:joint?.3:.05,set:'win',fir:{cols}}}).then(v=>{ held.forEach(f=>f()); Dare.clear(); return v; });
}

/* ------------------------------------------------------------------ Today's five: the same questions for everyone, one go each */
const closeBtn=`<button class="round glass press" data-v="home" aria-label="Back to the start"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11"/></svg></button>`;
async function todaysFive(){
  const day=five.today(); let fresh=false, sent=store.get('from',null)?.day===day&&!store.get('from').seen; if(sent) store.set('from',{...store.get('from'),seen:1}); // somebody's score brought us here, and we haven't been shown it yet
  if(live&&store.get('mine',[]).length&&!five.list(day).some(e=>e.own)) await Promise.race([family.sync(2e4),wait(2500)]); // played already, on this phone's other copy?
  while(true){
    let me=store.get('going',null); if(me&&me.day!==day){ store.del('going'); me=null; }
    const played=five.list(day).filter(e=>e.own);
    if(!me&&(fresh||!played.length)){ me=!fresh&&store.get('from',null)?.day===day&&!store.get('mine',[]).length?await newcomer(day,store.get('from')):await whoAmI(day,fresh); if(me===BACK){ fresh=false; if(!played.length) return; continue; } }
    if(me){ if(await playFive(me,day)==='home') return; fresh=false; continue; }
    if(sent){ sent=false; const foe=rival(day,played[0]); if(foe&&await facing(day,played[0],foe)==='home') return; }
    const v=await board(day,played); if(v==='home'){ if(canKeep()&&!store.get('asked',0)){ store.set('asked',1); await keepIt(); } return; } if(v==='more') fresh=true;
  }
}
// somebody new, with a friend's score to beat: play first, and give a name afterwards
async function newcomer(day,from){
  const there=five.list(day), id=pick(CAST.filter(c=>!there.some(e=>e.id===c.id))).id; if(await invited({id},five.name(day),`${esc(from.name)} has played.<br>Your turn.`,'Everybody gets the same five questions today.')==='home') return BACK;
  const me={id,name:'',day,marks:'',time:0}; store.set('going',me); return me;
}
async function whoAmI(day,more){
  const done=five.list(day).filter(e=>e.own), known=store.get('mine',[]).filter(m=>!done.some(d=>d.id===m.id)), from=store.get('from',null)?.day===day?store.get('from'):null; let who=more?null:known[0]||null, was=null;
  while(true){
    if(!who){ stage.clear(); const c=await addOne(done,'Pick your piece<br>and keep it',null,was?.id); if(c===BACK){ if(!was) return BACK; who=was; was=null; continue; } const {id,actor,name}=c; who={id,name}; stage.remove(actor); store.set('mine',[who,...store.get('mine',[]).filter(m=>m.id!==id)].slice(0,8)); }
    stage.clear(); wash(who.id); const a=stage.add(who.id,{x:2.8,fill:0});
    const v=await screen('hand',`<div class="top"><span class="tag">${five.name(day)}</span></div><div class="spot"></div><h1 class="huge" data-fit>Today’s five</h1><p class="lede soft">${from?`${esc(from.name)} has played. Have your go, then see how you both did, question by question.`:'Everyone gets the same five questions, on their own phone or this one. One go each, no hints.'}</p><button class="go press" data-v="go"><span>Start as ${esc(who.name)}</span></button><button class="alt glass press" data-v="other"><span>I’m not ${esc(who.name)}</span></button>`,(el,done)=>{ fit($('[data-fit]',el)); a.leap(0,0,{t:.6,up:.9,then:()=>{ Sound.play('land'); a.wave(); }}); $$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))); onTap($('.spot',el),()=>{ Sound.play('wood'); a.happy(); }); },{spot:{tall:2.75,wide:2},back:true});
    if(v===BACK) return BACK; was=who; if(v==='go'){ const me={...who,day,marks:'',time:0}; store.set('going',me); return me; } who=null;
  }
}
// five questions in a row, for one person
async function through(Q,p,me,G,keep){
  while(me.marks.length<5){ const i=me.marks.length, q=Q[i]; stage.actors.filter(a=>a!==p.actor).forEach(a=>stage.remove(a)); if(!p.actor||!stage.actors.includes(p.actor)){ p.actor=stage.actors.find(a=>a.id===p.id)||stage.add(p.id,{x:0,fill:0}); }
    const r=await ask(p,q,G); me.marks+=r.ok?'1':'0'; me.time+=Math.min(99,Math.max(1,Math.round(r.ms/1000))); keep?.();
    if(r.ok) await reveal(r,true); else { r.b.classList.remove('sel'); r.b.classList.add('wrong','shudder'); Sound.play('wrong'); p.actor.oops(); await wait(1150); await reveal(r,false); await wait(1000); }
    G.five={...G.five,marks:me.marks,next:i<4?'Next question':'See how you did'}; await story(p,q,r.ok?p:null,G); }
}
async function playFive(me,day){
  const p={id:me.id,name:me.name||'You',coats:0,goal:5,treats:0,swaps:0}, G={players:[p],stealer:null,after:()=>p,five:{marks:me.marks,next:''}}; wash(p.id); await through(five.questions(day),p,me,G,()=>store.set('going',me));
  const n=score(me); if(n) await paintUp(p,p,G,{from:0,to:n/5,say:n===5?'Five out of five':`${['','One','Two','Three','Four'][n]} out of five`});
  if(!me.name){ me.name=await callMe(me.id)||castById[me.id].name.split(' ')[0]; store.set('mine',[{id:me.id,name:me.name},...store.get('mine',[]).filter(m=>m.id!==me.id)].slice(0,8)); }
  const done={id:me.id,name:me.name,marks:me.marks,time:me.time,own:1}; five.add(day,done); store.del('going'); const got=family.sync(); if(!rival(day,done)) await Promise.race([got,wait(1800)]); const foe=rival(day,done); if(foe&&await facing(day,done,foe)==='home') return 'home'; stage.clear();
}
/* ------------------------------------------------------------------ a dare: five questions out of somebody else's game, for whoever they sent it to */
const passOn=async(b,text)=>{ if(live&&navigator.share){ try{ await navigator.share({text}); return; }catch(err){ if(err.name==='AbortError') return; } } $('span:last-child',b).textContent=await copy(text)?'Copied. Paste it in your chat':'Couldn’t copy on this phone'; };
// a name, asked for once they've played instead of before. A phone that has one already isn't asked again
async function callMe(id){ const had=store.get('called','')||store.get('mine',[])[0]?.name; if(had) return had; const first=castById[id].name.split(' ')[0];
  const n=await sheet(`<h2>What shall we call you?</h2><p class="lede">So they know whose score it is.</p><input class="field glass" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="${esc(first)}" aria-label="Your name"><button class="go press" data-ok><span>That’s me</span></button>`,(el,close)=>{ const f=$('.field',el), end=()=>{ f.blur(); close(f.value.trim()||first); }; onTap($('[data-ok]',el),end); f.addEventListener('keydown',e=>{ if(e.key==='Enter') end(); }); if(matchMedia('(pointer:fine)').matches) setTimeout(()=>f.focus(),300); }); if(n) store.set('called',n); return n; }
// somebody else's score brought them here: one screen, one tap, and they're on the first question with a piece of their own
async function invited(p,tag,head,lede){
  stage.clear(); wash(p.id); p.actor=stage.add(p.id,{x:2.8,fill:0});
  const v=await screen('hand dared',`<div class="top"><span class="tag">${tag}</span>${closeBtn}</div><div class="spot"></div><h1 class="huge" data-fit>${head}</h1><p class="lede">${lede}</p><button class="go press" data-v="go"><span>First question</span></button>`,(el,done)=>{ fit($('[data-fit]',el),34); p.actor.leap(-.55,0,{t:.55,up:.9,then:()=>{ Sound.play('land'); p.actor.wave(); }}); joseSits(.85,.8); $$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))); onTap($('.spot',el),()=>{ Sound.play('wood'); p.actor.happy(); }); },{spot:{tall:2.75,wide:3}}); stage.noPuppy(); return v;
}
const hooked=d=>{ const q=Dare.hook(d); return q?`\nOne of the questions: ${q}`:''; }, DARE=HOME+'dare', whose=e=>e.room?e.name?`${e.name}’s lot`:'The room':e.name||'Somebody', took=n=>n===5?'all five':n?`${n}`:'none';
async function takeDare(d){
  const had=Dare.had(d), D={ids:d.ids,list:Dare.keep(d).list}; if(had&&(had.sent||had.me)) return dareTable(D,false);
  const id=pick(CAST).id, me={id,name:'',marks:'',time:0}, p={id,name:'You',coats:0,goal:5,treats:0,swaps:0}, G={players:[p],stealer:null,after:()=>p,five:{marks:'',next:'',dare:1}}, last=d.list.at(-1), rest=D.list.filter(e=>e.marks&&(last.room||e!==D.list.find(x=>x.name===last.name&&!x.room))), n=last.marks?Dare.right(last):null;
  const head=!last.name?'You’ve been dared':last.room?`${last.name.length>14?'They':esc(last.name)} won.<br>Can you?`:`${esc(last.name)} got ${n===5?'five':n||'none'}.<br>Can you?`, told=rest.slice(-2).map(e=>`${esc(whose(e))} got ${took(Dare.right(e))}.`).join(' ');
  if(await invited(p,'Five quick questions',head,`${told||'The kind of thing they were asked.'} ${rest.length?'These are the same five questions.':''}`)==='home') return 'home';
  await through(Dare.questions(d),p,me,G); const k=score(me); if(k) await paintUp(p,p,G,{from:0,to:k/5,say:k===5?'Five out of five':`${['','One','Two','Three','Four'][k]} out of five`}); D.list=Dare.keep(D,{me:{marks:me.marks,name:'',id}}).list; return dareTable(D,true);
}
// everybody who's had a go at the same five, best first
async function dareTable(D,fresh){
  const {me,sent}=Dare.had(D), mine=me&&{...me}, isMe=e=>mine&&!e.room&&(e.you||mine.name&&e.name.toLowerCase()===mine.name.toLowerCase()), R=Dare.right, all=[...D.list.filter(e=>e.marks), ...(mine&&!mine.name?[{...mine,you:1}]:[])].sort((a,b)=>R(b)-R(a)||(isMe(b)?1:0)-(isMe(a)?1:0)), others=all.filter(e=>!isMe(e)), k=mine?R(mine):null, best=others.length?Math.max(...others.map(R)):null, above=others.filter(e=>R(e)>k).length;
  const newest=D.list.filter(e=>e.marks&&!isMe(e)&&!(sent&&e.room)).at(-1), beat=mine&&(best==null?k>=3:k>best), id=mine?.id||pick(CAST).id, name=e=>isMe(e)?'You':sent&&e.room?'Your lot':whose(e);
  const head=!fresh?newest?`${esc(whose(newest))} got ${took(R(newest))}`:'Nobody yet':best==null?`${k} out of 5`:beat?others.length>1?'You beat them all':'You beat them':!k?'Not a drop':k===best?'Dead level':others.length>1?`${['','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth'][above]} of ${['','','two','three','four','five','six','seven','eight','nine'][all.length]}`:'They win';
  const top=all.slice(0,5), rows=!mine||top.some(isMe)?top:[...top.slice(0,4),all.find(isMe)]; stage.clear(); wash(id); const a=stage.add(id,{x:-.55,fill:mine?k/5:1}); joseSits(.85,.8);
  return screen('win daredone',`<h1 class="huge" data-fit>${head}</h1>${rows.length>(mine?1:0)?`<div class="glass darebox">${rows.map(e=>`<div class="darerow${isMe(e)?' mine':''}"><b>${esc(name(e))}</b>${marksOf(e.marks)}</div>`).join('')}</div>`:''}<div class="spot"></div><button class="go press" data-pass><span>${fresh?'Send my score':'Dare somebody else'}</span></button><button class="alt glass press" data-v="just"><span>Play it with your lot</span></button><button class="alt glass press" data-v="home"><span>See the other games</span></button>`,(el,done)=>{ fit($('[data-fit]',el),34); when(500,()=>{ if(!stage.actors.includes(a)) return; if(!mine) a.wave(); else if(beat){ stage.crownOn(a); if(fresh){ a.cheer(); Sound.play('win'); stage.burst(0,1.4,[castById[id].c],60); } } else k?a.clap(5):a.shrug(); });
    const b=$('[data-pass]',el); let busy=false; b.addEventListener('click',async()=>{ if(busy) return; busy=true; try{ if(mine&&!mine.name){ let n=await callMe(id); if(!n) return; const used=new Set(D.list.map(e=>e.name.toLowerCase())); for(let i=2,base=n;used.has(n.toLowerCase());i++) n=`${base} ${i}`; mine.name=n; D.list=Dare.keep({ids:D.ids,list:[{marks:mine.marks,name:n}]},{me:mine}).list; }
      const lead=[...D.list].filter(e=>e.marks).sort((x,y)=>R(y)-R(x))[0]; await passOn(b,`${mine?`I got ${k} out of 5 on Colour Me Clever. Can you beat that?`:`Five questions from Colour Me Clever.${lead?` ${lead.room&&sent?'We':whose(lead)} got ${took(R(lead))}.`:''} Can you beat that?`}${hooked(D)}\n${DARE}${Dare.write(D)}`); }finally{ busy=false; } });
    $$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))); },{spot:{tall:2.75,wide:3,set:'win'}});
}
const {facing,rival}=makeFacing({$,$$,esc,wait,store,stage,Sound,screen,onTap,sheet,wash,castById,lineUp,roll,five,festive,closeBtn,reduced,haptic,fit});
const family=new Family(store,five), days=n=>n<2?'Day one':`${n} days in a row`;
async function board(day,mine,view='today'){
  family.sync(4000).then(n=>{ if(n&&$('.board')) $('.board').dispatchEvent(new Event('fresh')); });
  while(true){
    const list=five.list(day), tot=five.soFar(), all=view==='all'&&five.days()>1, L=(all?tot:list).slice(0,8), top=all?L[0].points:score(L[0]), ps=L.map(e=>({id:e.id,name:e.name,e})), won=L.length>1&&top>0;
    const spot=lineUp(ps,{fills:L.map(e=>all?e.points/(e.days*5):score(e)/5),under:46}); wash(L[0].id); if(won) after(ps[0].actor,700,a=>{ stage.crownOn(a); Sound.play('crown'); a.happy(); }); else after(ps[0].actor,500,a=>score(L[0])>2?a.cheer():a.oops());
    const v=await screen('wide board',`<div class="top"><span class="tag">${five.name(day)}</span>${closeBtn}</div><h1 class="big">${L.length>1?(all?`${esc(L[0].name)} leads so far`:won?`${esc(L[0].name)} is in front`:'Nobody’s in front'):`${esc(L[0].name)} got ${score(L[0])} out of 5`}</h1>${!all&&mine[0]&&L.some(e=>!e.own)?'<p class="lede out">Tap anyone to see how they did.</p>':''}<div class="spot"></div>${roll(ps,p=>all?`<small>${p.e.points} point${p.e.points===1?'':'s'}</small>`:`<small>${ps.length<3&&p.e.time<60?`${score(p.e)} right in ${p.e.time} seconds`:`${score(p.e)} in ${p.e.time<60?p.e.time+' s':Math.floor(p.e.time/60)+':'+String(p.e.time%60).padStart(2,'0')}`}</small>`)}
      ${five.days()>1?`<div class="seg glass" style="--n:2;--at:${all?1:0}"><span class="thumb"></span><button class="press" data-v="today" aria-pressed="${!all}">${tk}<span>Today</span></button><button class="press" data-v="all" aria-pressed="${all}">${tk}<span>So far</span></button></div>`:''}
      ${all||!mine[0]?'':`<div class="week" style="--fc:${castById[mine[0].id].c};--fo:${castById[mine[0].id].on}"><b>${days(five.run(mine[0],day))}</b><span>${five.week(mine[0],day).map(d=>`<i class="${d.on?'on':''}${d.now?' now':''}${d.later?' later':''}">${d.l}</i>`).join('')}</span></div>`}
      <button class="go press" data-copy><span>Send my result</span></button><div class="row"><button class="alt glass press" data-v="paste"><span>Add a result</span></button><button class="alt glass press" data-v="more"><span>Next player</span></button></div>`,(el,done)=>{ $$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))); const c=$('[data-copy]',el), e0=mine[mine.length-1]; let pic=null; const shoot=()=>pic||=card(stage,e0,castById[e0.id],{n:score(e0),when:five.name(day),took:inWords(e0.time),crown:score(e0)===5}).catch(e=>{ console.log('card',e.message); return null; }); after(ps[0].actor,2600,()=>el.isConnected&&shoot()); c.addEventListener('click',async()=>{ if(c.busy) return; c.busy=true; const blob=await shoot(); c.busy=false; if(live) family.sync(); await sendResult(blob,e0,day); }); el.addEventListener('fresh',()=>done('fresh')); onTap($('.spot',el),e=>{ const w=stage.world(e.clientX,e.clientY), p=ps.filter(p=>p.actor&&w.y>p.actor.floor-.5&&w.y<p.actor.floor+2.7).sort((a,b)=>Math.abs(a.actor.x-w.x)-Math.abs(b.actor.x-w.x))[0]; if(!p||Math.abs(p.actor.x-w.x)>.8) return; Sound.play('wood'); if(all||!mine[0]||p.e.own){ p.actor.happy(); return; } p.actor.jump(3); setTimeout(()=>done(p.e),260); }); if(family.linked){ const t=setInterval(async()=>{ if(!el.isConnected) return clearInterval(t); if(!document.hidden&&await family.sync(9000)&&el.isConnected) done('fresh'); },10000); } },{spot});
    if(v?.marks){ if(await facing(day,mine[0],v)==='home') return 'home'; continue; }
    if(v==='fresh'){ Sound.play('leap'); mine=five.list(day).filter(e=>e.own); continue; } if(v==='today'||v==='all'){ view=v; continue; }
    if(v==='paste'){ await pasteResult(day); view='today'; continue; }
    return v;
  }
}
const after=(actor,ms,f)=>{ const e=epoch; setTimeout(()=>{ if(e===epoch&&stage.actors.includes(actor)) f(actor); },ms); };
// phones offer their own way to send a picture. Anywhere that can't, show it: press and hold does the rest
async function sendResult(blob,e,day){
  if(live&&navigator.share){ const text=`I got ${score(e)} out of 5 on Colour Me Clever, ${five.name(day)}. Can you beat that?${hooked({ids:five.questions(day).map(q=>q.id)})}\n${DARE}?f=${family.mine()}&s=${five.line(day,e)}`, file=blob&&new File([blob],'colour-me-clever.jpg',{type:'image/jpeg'}); try{ await navigator.share(file&&navigator.canShare?.({files:[file]})?{files:[file],text}:{text}); return; }catch(err){ if(err.name==='AbortError') return; } }
  const url=blob&&URL.createObjectURL(blob); await sheet(`${url?`<img class="card" src="${url}" alt="${esc(e.name)} got ${score(e)} out of 5"><p class="lede">Press and hold the picture to save it or send it.</p>`:'<h2>Send my result</h2>'}<button class="go press" data-t><span>Copy it as text</span></button><button class="alt glass press" data-ok><span>Done</span></button>`,(el,close)=>{ $('[data-t]',el).addEventListener('click',async()=>{ $('[data-t] span:last-child',el).textContent=await copy(five.write(day,five.list(day).filter(x=>x.own))+(live?`\n\n${HOME}?f=${family.mine()}`:''))?'Copied. Paste it in your chat':'Couldn’t copy on this phone'; }); onTap($('[data-ok]',el),()=>close(1)); }); if(url) URL.revokeObjectURL(url);
}
function pasteResult(day){ return sheet(`<h2>Add a result</h2><p class="lede">Paste the message someone sent you. You can paste several at once.</p><textarea class="field glass paste" rows="3" aria-label="Paste results here" placeholder="Paste here"></textarea><p class="lede say" aria-live="polite" hidden></p><button class="go press" data-ok><span>Done</span></button>`,(el,close)=>{
  const t=$('textarea',el), say=$('.say',el); t.addEventListener('input',()=>{ const got=five.read(t.value); if(live) family.join((/[?&]f=([a-z0-9]{10})\b/.exec(t.value)||[])[1]); say.hidden=!t.value.trim(); if(!got.length){ say.textContent='No result in there yet. It needs the whole message, down to the line starting cmc.'; return; } const names=got.map(g=>{ five.add(g.day,g.e); return g.e.name+(g.day===day?'':` (${five.name(g.day)})`); }); t.value=''; t.blur(); Sound.play('chosen'); say.textContent=`Added ${names.join(', ').replace(/, ([^,]*)$/,' and $1')}.`; });
  onTap($('[data-ok]',el),()=>close(1)); }); }

/* ------------------------------------------------------------------ a game */
class Game{
  constructor(s){ Object.assign(this,s); this.five=null; this.lastCats=this.lastCats||[]; this.stealer=null; }
  static fresh(players){ return new Game({players,turn:0,round:1}); }
  done(){ return this.players.filter(p=>p.coats>=p.goal); }
  // whose go is next. Once somebody is fully coated, only those still to go this round who could draw level get one, and then it's over
  after(p){ const P=this.players, i=P.indexOf(p)+1; return this.done().length?P.slice(i).find(x=>x.coats===x.goal-1)||null:P[i%P.length]; }
  leader(){ const m=Math.max(...this.players.map(p=>p.coats)), t=this.players.filter(p=>p.coats===m); return m>0&&t.length===1?t[0]:null; }
  save(){ store.set('game',{turn:this.turn,round:this.round,lastCats:this.lastCats,players:this.players.map(({actor,...p})=>p)}); }
  async play(){
    this.save();
    while(true){ const p=this.players[this.turn]; stage.clear(); await takeTurn(p,this); const n=this.after(p); if(!n) break;
      this.turn=this.players.indexOf(n); if(this.turn===0){ this.save(); await standings(this,this.round); this.round++; } this.save(); }
    store.del('game'); this.winners=this.done(); return finale(this,this.winners.length>1?{say:'Fully coated in the same round, so there’s a crown each.'}:{});
  }
}
/* ------------------------------------------------------------------ everyone at once: a question for the whole room, fingers in the air */
// whoever was right jumps, comes down in fresh paint, and their number goes up. Whoever lost a bet watches theirs run off
function paintRight(P,right,lost=[]){ const e=epoch, tell=p=>{ const d=$$('.names>div',screenEl)[P.indexOf(p)], s=d&&$('strong',d); if(!s) return; s.textContent=p.coats; s.classList.add('pop'); $('i',s.parentNode)?.classList.add('show'); };
  lost.forEach((p,i)=>setTimeout(()=>{ if(e!==epoch||!stage.actors.includes(p.actor)) return; const a=p.actor; a.oops(); Sound.play('pour'); a.rise(p.coats/p.goal,1.1); stage.splash(a.x,a.y+.3,a.tone,26); tell(p); },500+(right.length+i)*330));
  right.forEach((p,i)=>setTimeout(()=>{ if(e!==epoch||!stage.actors.includes(p.actor)) return; const a=p.actor; Sound.play('leap'); a.feel('wow'); a.leap(a.x,a.z,{t:.95,up:1.35,arms:2.7,to:a.floor,then:()=>{ Sound.play('land'); a.happy(); }}); setTimeout(()=>{ if(e!==epoch) return; Sound.play('splash'); a.coat(p.coats/p.goal); stage.splash(a.x,a.y+.6,a.tone,18); tell(p); },470); },500+i*330));
  P.filter(p=>!right.includes(p)&&!lost.includes(p)).forEach((p,i)=>setTimeout(()=>{ if(e===epoch) right.length?p.actor.clap(4):p.actor.shrug(); },700+i*120)); }
const list=n=>n.join(', ').replace(/, ([^,]*)$/,' and $1');
class Party{
  constructor(s){ Object.assign(this,{n:0,cats:[],tied:null,winner:null},s); }
  static fresh(players,mode){ return new Party({players,mode}); }
  again(){ return Party.fresh(this.players.map(p=>({id:p.id,name:p.name,head:p.head,coats:headFor(p,p.goal),goal:p.goal})),this.mode); }
  leader(){ return Game.prototype.leader.call(this); }
  save(){ store.set('game',{mode:this.mode,n:this.n,cats:this.cats,tied:this.tied,players:this.players.map(({actor,...p})=>p)}); }
  async play(){
    while(true){ this.save(); const who=this.tied?this.players.filter(p=>this.tied.includes(p.id)):this.players, top=Math.max(...who.map(p=>p.coats/p.goal));
      const last=[...who].sort((a,b)=>a.coats-b.coats)[0]; if(!this.cats.length) this.cats=Know.order(shuffle(subs.on),last); wash((this.leader()||pick(who)).id); let q,order; do{ q=Bag.draw(this.cats[0],this.tied?2:Bag.next(top,Know.stuck(who)?0:1)); order=shuffle(q.o.map((t,i)=>({t,ok:i===0}))); if(q.o.every(t=>/^[\d,.]+\D*$/.test(t))) order.sort((a,b)=>parseFloat(a.t.replace(/,/g,''))-parseFloat(b.t.replace(/,/g,''))); await getReady(this.tied?'The decider':`Question ${this.n+1}`); }while(await this.read(q,order,who)==='swap');
      this.cats.shift(); this.n++; const right=await this.mark(q,order,who); Bag.beaten=!right.length; Know.table(who,right,{q:q.id,c:q.c,l:q.l}); const solo=right.length===1&&who.length>2&&!this.tied;
      if(this.tied){ if(right.length===1){ this.winner=right[0].id; } else if(right.length) this.tied=right.map(p=>p.id); }
      else { right.forEach(p=>{ p.was=p.coats; p.coats=Math.min(p.goal,p.coats+(solo?2:1)); }); const done=this.players.filter(p=>p.coats>=p.goal); if(done.length===1) this.winner=done[0].id; else if(done.length) this.tied=done.map(p=>p.id); }
      await this.paint(who,right,solo); if(this.winner) break; }
    store.del('game'); return finale(this);
  }
  read(q,order,who){
    const master=this.mode==='master', say=this.tied?`Just ${list(who.map(p=>p.name))}. First to get one on their own wins.`:this.n?'':master?'Read it out. Everyone holds up one to four fingers.':'Pick a number, then hold up that many fingers on my count.', spot=lineUp(who,{under:8,set:q.c,host:!master}); who.forEach((p,i)=>setTimeout(()=>p.actor.think(),i*90));
    return screen('ask party',`<div class="top">${tallyOf(this.players)}${pauseBtn}</div>${clocks()?clockFace:''}<div class="spot"></div>${say?`<p class="lede soft">${esc(say)}</p>`:''}<h1 class="q">${esc(q.q)}</h1><div class="answers cascade">${order.map((o,i)=>`<div class="ans glass ${master&&o.ok?'key':''}"><b>${i+1}</b><span>${esc(o.t)}</span>${tk}</div>`).join('')}</div>
      <div class="tools"><div class="row ask-row"><button class="alt glass press" data-swap><span>Swap it</span></button><button class="go press" data-up><span>Fingers up</span></button></div><button class="go press lockin" data-show><span>Show the answer</span></button></div><div class="count" aria-live="assertive" hidden></div>`,(el,done)=>{ sizeQ(el); let busy=false;
        let T=null; onTap($('[data-swap]',el),()=>{ if(!busy){ T?.stop(); Sound.play('swap'); done('swap'); } });
        const up=async()=>{ if(busy) return; busy=true; T?.stop(); const c=$('.count',el); $('.row',el).style.visibility='hidden'; stage.dim(.35); for(const [i,t] of ['3','2','1'].entries()){ c.hidden=false; c.innerHTML=`<b>${t}</b>`; Voice.chip(['Three!','Two!','One!'][i]); Sound.note(-12+i*2,.6); haptic(); who.forEach(p=>p.actor.jump(2.2)); await wait(reduced?500:720); } c.innerHTML='<b class="up">Fingers up!</b>'; Voice.chip('up'); Sound.play('chosen'); who.forEach(p=>p.actor.cheer()); await wait(1500); c.hidden=true; stage.dim(0); if(master) done('ok'); else { $('.row',el).hidden=true; $('.tools',el).classList.add('ready'); } }; onTap($('[data-up]',el),up); if(clocks()) T=countdown(el,this.n?25:32,up,{until:3});
        onTap($('[data-show]',el),async()=>{ $('.tools',el).style.visibility='hidden'; $$('.ans',el)[order.findIndex(o=>o.ok)].classList.add('right'); Sound.play('right'); await wait(1700); done('ok'); });
      },{spot});
  }
  mark(q,order,who){
    const n=order.findIndex(o=>o.ok)+1, on=new Set(), spot=lineUp(who,{under:8,set:q.c,host:this.mode!=='master'});
    return screen('tale marking',`<div class="top"><span class="tag">The answer is number ${n}</span>${pauseBtn}</div><div class="spot"></div><h1 class="big" data-a>${esc(q.o[0])}</h1><div class="story glass">${q.s?`<p class="lede">${esc(q.s)}</p>`:''}${q.src?`<p class="src">Checked against ${esc(q.src)}.</p>`:''}${q.id?votes():''}</div><h2>Who held up ${n}?</h2><div class="crowd n${who.length}">${who.map(p=>`<button class="press" data-p="${p.id}" aria-pressed="false"><span class="face" style="--fc:${castById[p.id].c}">${img(p.id)}</span><em>${esc(p.name)}</em></button>`).join('')}</div><button class="go press" data-ok><span>Nobody did</span></button>`,(el,done)=>{ voteOn(el,q); $$('.crowd em',el).forEach(t=>{ let k=parseFloat(getComputedStyle(t).fontSize); while(t.scrollWidth>t.clientWidth&&k>11.5){ k-=.5; t.style.fontSize=k+'px'; } });
      if(spills(el)||$('.spot',el).clientHeight<120){ el.classList.add('tight'); stage.clear(); stage.dressSet(null); if(spills(el)) el.classList.add('tighter'); } const lab=$('[data-ok] span:last-child',el); $$('[data-p]',el).forEach(b=>onTap(b,()=>{ const id=b.dataset.p, p=who.find(x=>x.id===id); on.has(id)?on.delete(id):on.add(id); b.setAttribute('aria-pressed',on.has(id)); on.has(id)?p.actor.happy():p.actor.idle(); on.has(id)&&Sound.note([0,4,7,12,14,16,19,24][on.size-1]||0); lab.textContent=!on.size?'Nobody did':on.size===who.length?'Everyone did':on.size===1?`Only ${p&&who.find(x=>on.has(x.id)).name}`:`These ${['','','two','three','four','five','six','seven'][on.size]}`; }));
      onTap($('[data-ok]',el),()=>done(who.filter(p=>on.has(p.id))));
    },{spot,say:[Voice.any('answer')]});
  }
  async paint(who,right,solo){
    const P=this.players, spot=lineUp(P,{fills:P.map(p=>(right.includes(p)&&p.was!=null?p.was:p.coats)/p.goal),under:64,set:'shop'}), e=epoch, w=P.find(p=>p.id===this.winner), tied=this.tied&&P.filter(p=>this.tied.includes(p.id)); if(this.leader()) wash(this.leader().id);
    const head=w?`${w.name} has it`:!right.length?'Nobody got that one':solo?`Only ${right[0].name} knew. Two coats!`:right.length===P.length?'Everyone got it':`${list(right.map(p=>p.name))} got it`;
    paintRight(P,right);
    const lead=this.leader(); if(lead) after(lead.actor,900+right.length*330+700,a=>{ stage.crownOn(a); Sound.play('crown'); });
    if(this.n%4===0&&!w) setTimeout(()=>{ if(e===epoch&&$('.table')) joseDash(castById[(lead||P[0]).id].c); },2600+right.length*330);
    await screen('wide table',`<div class="top"><span class="tag">Question ${this.n}</span>${pauseBtn}</div><h1 class="big">${esc(head)}</h1><div class="spot"></div>${roll(P,p=>points(right.includes(p)&&p.was!=null?p.was:p.coats,p.goal))}${tied&&!w?`<p class="lede" style="text-align:center">${esc(list(tied.map(p=>p.name)))} ${tied.length===2?'are both':'are all'} fully coated, so there’s a decider.</p>`:''}<button class="go press" data-ok><span>${w?'See who won':tied?'On to the decider':'Next question'}</span></button>`,(el,done)=>onTap($('[data-ok]',el),()=>done()),{spot});
    P.forEach(p=>delete p.was);
  }
}
Game.prototype.again=function(){ return Game.fresh(this.players.slice(1).concat(this.players[0]).map(p=>({id:p.id,name:p.name,head:p.head,coats:headFor(p,p.goal),goal:p.goal,treats:p.goal===3?2:3,swaps:1,seen:p.seen}))); };
const whole=s=>{ const P=s.players||(s.teams||[]).flatMap(t=>t.players||[]); return P.length>0&&P.every(p=>castById[p.id])&&(!s.mode||!!TABLE[s.mode]||['turns','master','screen','crew','duel'].includes(s.mode)); }; // a saved game from an older copy, or half written, is dropped rather than opened
const revive=s=>TABLE[s.mode]?new Room(s):s.mode==='crew'||s.mode==='duel'?new Crew(s):s.mode&&s.mode!=='turns'?new Party(s):new Game(s);
const when=(ms,f)=>{ const e=epoch; setTimeout(()=>{ if(e===epoch) f(); },ms); };
const {Crew,pickPaint,sides,room}=makeTeams({BACK,$,$$,esc,shuffle,pick,wait,store,stage,Sound,screen,onTap,sheet,points,tally,ask,reveal,chance,guess,story,wash,img,castById,pauseBtn,closeBtn,Bag,SUBJECTS,subs,hue,fit,when,joseDash,reduced,endRow,wireEnd,festive});
// At Christmas, Jose the Feliz Navidog puts his head round the side of the home screen now and then, and sings. He's fetched the first time he's wanted
let navi=null, naviAt=0;
async function navidog(){ if(!festive()||reduced||document.hidden||navi?.pop||Date.now()-naviAt<26000) return; naviAt=Date.now(); const m=await import('./navidog.js'), home=()=>$('.screen.home:not(.leave)')&&$('#sheet').hidden; if(!home()) return;
  try{ navi=navi||await new m.Guide(document.body,false,true).ready(); }catch{ return; } await wait(120); if(!home()) return; const W=innerWidth, H=innerHeight, side=Math.random()<.5?-1:1, S=Math.min(W*.78,H*.46,520), c=m.carol({top:H*.20,size:Math.min(W/5.2,H*.15,176)});
  navi.peek(side,{y:H*.60+S*.66,S,on:c.on,after:()=>c.end()}); }
const panel=makeEase({$$,onTap,sheet}), easier=()=>{ navi?.hide(); return panel(); };
const {home,chooseGame}=makeFront({easier,BACK,navidog,$,$$,esc,shuffle,pick,store,stage,Sound,screen,onTap,wash,mix,doze,closeBtn,reduced,yule,five,family,live,split,canKeep,keepIt,canVoice:()=>Voice.spare,keepVoice}); // the coats of paint, and the fan of cards
const Phones=makePhones({Voice,BACK,onScreen,CAST,square,freshShow:P=>{ Dare.clear(); return new Room({mode:'show',len:3,players:P}); },oldShow:s=>new Room(s),addOne,$,$$,esc,shuffle,pick,wait,store,stage,Sound,screen,setSpot,onTap,sheet,points,tally,wash,img,castById,pauseBtn,closeBtn,Bag,SUBJECTS,subs,fit,when,choosePiece,nameThem,chooseMode,lineUp,roll,room,pickPaint,paintRight,finale,sizeQ,closeUp,tk,copy,haptic,list,family,reduced,bump:()=>{ epoch++; stage.dim(0); }});
const {Room,getReady,head}=makeParty({hostAt,BACK,luckySpin,festive,$,$$,esc,shuffle,pick,wait,store,stage,Sound,screen,onTap,sheet,tally,wash,img,castById,pauseBtn,lineUp,roll,paintRight,clocks,Voice,finale,fit,when,haptic,list,joseDash,reduced,yule,tk,CAST,byTaste,votes,voteOn,sizeQ,Bag,BANK,SUBJECTS,hue,Know,mark:(G,q,o,who)=>Party.prototype.mark.call(G,q,o,who)});
async function main(){
  Sound.set(store.get('sound',true)); Voice.init({on:ease.loud||store.get('voice',null),bank:[...BANK,...NUMBERS,...SPECIAL.hp,...SPECIAL.mv],put:v=>store.set('voice',v),tell:()=>{ $$('.hear').forEach(b=>b.remove()); note('This phone can’t read out here.'); }}); addEventListener('click',()=>Voice.wake(),true); { const s=store.get('game',null); if(s&&!whole(s)) store.del('game'); } let first=true, slips=0; const back=Date.now()-store.get('on',0)<18e5; let came=null, results=false, dared=null, taken=null; try{ came=live&&split((new URLSearchParams(location.search).get('j')||'').toLowerCase()); const at=new URLSearchParams(location.search), app=live&&at.get('app'), f=live&&at.get('f'); if(app) takeOn(app,at.get('me')); if(f&&family.join(f)&&!app) results=true; const [g]=live&&at.get('s')&&!app?five.read('cmc-'+at.get('s')):[]; if(g){ five.take(g.day,g.e); if(!five.list(g.day).some(e=>e.own&&e.id===g.e.id&&e.name===g.e.name)) store.set('from',{day:g.day,id:g.e.id,name:g.e.name}); results=true; } if(!came&&!f&&!app&&!g&&live){ dared=Dare.read(location.hash); taken=dared?null:Dare.unpack(location.hash,t=>TONES.find(x=>x.id===t)); } if(came||f||app||g||location.hash) history.replaceState(null,'','./'); handOn(); setInterval(handOn,2500); }catch{}
    const inRoom=live&&store.get('room',null); let again=dared?'dare':taken?'taken':came&&!(back&&inRoom&&inRoom.code===came.hue+came.n)?'join':back&&inRoom?'back':back&&store.get('game',null)?'play':back&&store.get('setup',null)?'setup':results?'five':null; // the page was reloaded in the middle of something: go straight back to it
    const onNow=()=>{ if(leaveGame&&(store.get('game',null)||store.get('setup',null)||store.get('room',null))) store.set('on',Date.now()); }; addEventListener('pagehide',onNow); document.addEventListener('visibilitychange',onNow); setInterval(onNow,5000);
  while(true){
    const v=again||await home(first); again=null; first=false; let g=null; const left=new Promise(r=>leaveGame=()=>{ epoch++; stage.dim(0); store.del('on'); store.del('setup'); r('home'); });
    const phones=async(...a)=>{ if(await Promise.race([Phones.phones(...a),left])===BACK&&v==='new') again='new'; if(Phones.inside()) Phones.quit(); epoch++; stage.dim(0); leaveGame=null; store.del('on'); };
    if(v==='join'){ await phones(came.hue+came.n); continue; } if(v==='back'){ await phones(null,store.get('room',null)); continue; }
    if(v==='taken'){ await Promise.race([finale(taken.G,{again:false,settled:taken.settled,take:taken}),left]); epoch++; stage.dim(0); leaveGame=null; store.del('on'); continue; }
    if(v==='dare'){ const r=await Promise.race([takeDare(dared),left]); again=r==='just'?'just':null; epoch++; stage.dim(0); leaveGame=null; store.del('on'); continue; }
    if(v==='five'){ await Promise.race([todaysFive(),left]); leaveGame=null; continue; }
    if(v==='big'){ await phones(null,null,true); continue; } if(v==='play'&&store.get('game',null)) g=revive(store.get('game')); else { const was=v==='setup'?store.get('setup',null):null; let mode=was?was.mode:v==='show'||v==='just'?'show':v==='party'?await chooseGame(PLAYS,'Which party game?'):v==='live'?'live':await chooseGame(); if(mode===BACK){ leaveGame=null; continue; } if(mode==='head'){ Voice.hosting=true; if(await Promise.race([head.play(),left])===BACK) again='party'; Voice.hosting=false; Voice.stop(); epoch++; stage.dim(0); leaveGame=null; store.del('on'); continue; } if(mode==='live'||mode==='big'){ await phones(null,null,mode==='big'); continue; } store.del('game'); Dare.clear(); let ps=was?await Promise.race([gather(mode,was.players),left]):null; while(!ps){ const who=await Promise.race([whoIsIn(mode),left]); if(who===BACK||who==='home'){ ps=who; break; } ps=who.more||mode==='crew'||mode==='duel'?await Promise.race([gather(mode,[...who.players]),left]):seated(mode,who.players); if(ps===BACK) ps=null; } store.del('setup'); if(ps==='home'){ leaveGame=null; continue; } if(ps===BACK){ again=v==='just'||v==='show'?null:TABLE[mode]&&mode!=='show'?'party':'new'; leaveGame=null; continue; } g=mode==='turns'?Game.fresh(ps):TABLE[mode]?Room.fresh(ps,mode):Array.isArray(ps)?Party.fresh(ps,mode):ps; }
    try{ while(g){ Voice.hosting=!!TABLE[g.mode]||g.mode==='screen'; const r=await Promise.race([g.play(),left]); if(r===BACK) again=g.mode==='show'?'just':'party'; g=r==='again'?g.again():null; } }
    catch(e){ console.error(e); epoch++; stage.dim(0); if(++slips>1) store.del('game'); } // something broke: home, with the game still there to carry on. Twice, and it’s let go
    Voice.hosting=false; Voice.stop(); leaveGame=null; store.del('on');
  }
}

// the public version keeps itself on the phone. Nothing here runs inside a preview
const note=(t,ms=5200)=>{ const c=document.createElement('div'); c.className='note-chip'; c.setAttribute('role','status'); c.innerHTML=`<span>${t}</span>`; const go=$('.screen.home .layers'); if(go) c.style.setProperty('--at',go.offsetTop+go.offsetHeight-64+'px'); document.body.append(c); setTimeout(()=>c.classList.add('off'),ms); setTimeout(()=>c.remove(),ms+500); };
if('serviceWorker' in navigator&&$('link[rel=manifest]')){ const had=!!navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').then(r=>{ if(had) r.update().catch(()=>{}); else navigator.serviceWorker.ready.then(()=>note('Saved on here. It plays without internet now.')); }).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(had&&!leaveGame&&$('.screen.home')) location.reload(); }); }
let last=performance.now(); function loop(t){ const dt=(t-last)/1000; last=t; if(!window.__hold) stage.tick(dt); requestAnimationFrame(loop); }
addEventListener('hashchange',()=>{ if(!leaveGame&&/^#[deg]=/.test(location.hash)) location.reload(); }); // a dare opened in a tab that already has the game in it
document.fonts.load('800 40px Funnel').finally(()=>{ requestAnimationFrame(t=>{ last=t; loop(t); }); setTimeout(()=>stage.ready(shuffle(CAST.map(c=>c.id)).slice(0,10),[s=>{ const t=s.makeTin(CAST[0]); setTimeout(()=>t.g.traverse(o=>{ if(o.isMesh){ o.geometry.dispose(); } }),400); return t.g; },()=>{ wheel=wheel||new Wheel(stage,subs.six()); return wheel.root; },s=>s.merry&&s.fell()]),1800); document.body.classList.add('up'); $('#hello')?.remove(); document.title='Colour Me Clever'; window.ready=true; main(); });
