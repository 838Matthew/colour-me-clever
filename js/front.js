// The way in: a home screen made of coats of paint, and a fan of paint cards to choose a game from.
import { CAST, castById } from './cast.js';
import { Logo } from './logo.js';
import { festive, yuleSwitch } from './merry.js';
import { ease, easeTag } from './ease.js';

/* the coats, top to bottom. Each one is the colour of the screen it opens */
const INK={ top:['#6A2CE0','#2E0C78'], quiz:['#F4560F','#7E2600'], party:['#E3217B','#7A0A3F'], five:['#1668EE','#08308A'], live:['#0B9460','#034A2C'], keep:['#2E0C78','#14033A'] };
const ink=k=>({id:'coat-'+k,c:INK[k][0],deep:INK[k][1],on:'#FFFFFF'});

/* the paint cards: [key, colour, words on it, picture, name, one line, how many, what you need] */
export const QUIZ=[
  ['show','#D01F6E','#FFFFFF','show','Pick your rounds','Music, places, puns, picture puzzles. You choose the evening.','2 to 8','One screen'],
  ['big','#1668EE','#FFFFFF','big','The Big Picture','The game’s on the TV, and every phone is a buzzer. Two teams or more.','2 to 8','A TV and phones'],
  ['live','#0B9460','#FFFFFF','live','A phone each','Everybody plays at once, each on their own phone.','2 to 8','A phone each'],
  ['turns','#FFC20A','#2B2000','turns','Take turns','Pass the phone round. Get it right and you’re painted a coat.','2 to 6','One phone'],
  ['master','#E3217B','#FFFFFF','master','Quiz master','One of you reads the questions out. Everybody else answers.','2 to 8','One phone'],
  ['screen','#F4560F','#FFFFFF','once','Everybody at once','Stand the screen where you can all see it. Everybody answers.','2 to 8','One screen'],
  ['crew','#0FA99C','#FFFFFF','crew','One team','All of you together. Right answers fill the big pot.','1 to 8','One phone'],
  ['duel','#6A2CE0','#FFFFFF','duel','Two teams','A pot each. The first one filled to the brim wins.','2 to 8','One phone'],
];
export const PLAYS=[
  ['head','#C81E3A','#FFFFFF','head','On Your Head','The word’s on your forehead. Everybody else gives you clues.','2 or more','One phone'],
  ['scene','#C2185B','#FFFFFF','scene','Making a Scene','The cast overacts a famous story. Shout out what it is.','2 to 8','One phone'],
  ['film','#0A6CC4','#FFFFFF','film','Wooden Acting','The cast does the movies, badly. Name the film.','2 to 8','One phone'],
  ['acts','#0B7F62','#FFFFFF','acts','So to Speak','They act out a saying, far too literally. What is it?','2 to 8','One phone'],
  ['under','#1F7A8C','#FFFFFF','under','Under the Paint','A famous picture, covered in wet paint. Name it before it runs off.','2 to 8','One phone'],
  ['tune','#B3261E','#FFFFFF','tune','Rings a Bell','The cast plays a tune, a few notes at a time. Name it.','2 to 8','One phone'],
  ['act','#6A2CE0','#FFFFFF','act','Act it, hum it, say it','Charades and more. You get a minute.','2 to 8','One phone'],
  ['who','#FFC20A','#2B2000','who','Who am I?','Everybody knows but you. Ask twenty questions, yes or no.','2 to 8','One phone'],
  ['know','#1668EE','#FFFFFF','know','True Colours','Pick one in secret. Can everybody else guess which?','2 to 8','One phone'],
  ['off','#E3217B','#FFFFFF','off','Off Colour','You all know the word, except one of you. Find the bluffer.','3 to 8','One phone'],
  ['mix','#0FA99C','#FFFFFF','mix','Mix it','See a colour for three seconds, then mix it from memory.','2 to 8','One phone'],
  ['point','#F4560F','#FFFFFF','point','Point the brush','Who’d get lost in a hotel? On three, everybody points.','3 to 8','One phone'],
];
const PEOPLE='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="8.500" cy="7.500" r="4"/><path d="M1 20c0-4.400 3.200-7 7.500-7s7.500 2.600 7.500 7z"/><circle cx="17.600" cy="9" r="3.100"/><path d="M17.800 13.600c3.300 0 5.400 2 5.400 5.400h-5c-.2-2-1-3.700-2.300-5 .6-.3 1.200-.4 1.900-.4z"/></svg>', PHONE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" aria-hidden="true"><rect x="6" y="2.500" width="12" height="19" rx="3.200"/><path d="M10.500 18.300h3" stroke-linecap="round"/></svg>';

const AA='<svg viewBox="0 0 34 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 20L6.500 9l4.500 11M3.600 16.500h5.800M14 20L22.500 3 31 20M17 14.500h11"/></svg>';
export function makeFront(K){
  const {BACK,$,$$,esc,shuffle,pick,store,stage,Sound,screen,onTap,wash,mix,doze,castImg,closeBtn,reduced,yule,five,navidog,family,live,split,canKeep,keepIt,canVoice,keepVoice,easier}=K;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

  /* ------------------------------------------------------------------ home */
  let logo=null, parade=0, at={x:20,y:20,w:300};
  async function home(first){
    doze(); stage.clear(); stage.noPuppy(); const order=shuffle(CAST.map(c=>c.id).filter(i=>i!=='vi')); let actor, timer, carol, gone=false, hush=false; const hats=festive(), day=five.special(five.today());
    const saved=store.get('game',null), away=live&&store.get('room',null)&&Date.now()-store.get('on',0)<108e5?split(store.get('room').code):null, busy=saved||away;
    wash(ink('top'),{now:first,quiet:true}); if(!logo) logo=new Logo(['#FFFFFF']);
    const step=()=>{ if(gone) return; actor=stage.add(order[parade%order.length],{x:0,z:0,y:2.9,fill:1}); if(hats) stage.hatOn(actor,parade,false); actor.air=true; actor.onLand=()=>{ actor.onLand=null; hush||Sound.play('land'); hush=true; setTimeout(()=>actor.wave(),240); }; };
    const next=()=>{ if(!actor||gone||document.hidden) return; const a=actor; parade++; a.leap(2.6,-.4,{t:.5,up:.8,then:()=>stage.remove(a)}); setTimeout(step,430); };
    stage.scene.add(logo.root); first?logo.drop():logo.settle();
    const L=[ ['quiz',away?'back':saved?'play':'just','navy',away?`Back to<br>${away.say}`:saved?'Carry on<br>your game':'Play<br>the quiz',busy?'Right where you left it':'Say who’s in, and you’re off'],
      ['party','party','lemmy','Party<br>games',yule.on?'With Christmas cards':'Charades, guess who and more'], ['five','five','rosie','Today’s<br>five',day?`${day} questions`:'Same five for everybody'],
      ...(live?[['live','big','sky','Play on<br>the TV','Every phone is a buzzer']]:[]) ], keep=canKeep()&&!busy, take=!keep&&!busy&&canVoice();
    const v=await screen(`home h${L.length}${keep||take?' keeps':''}`,`<div class="spot"></div><div class="layers"><img class="run first" src="img/run-top.webp" alt="" draggable="false">${L.map(([k,v,who,t,s],i)=>`<div class="layer" data-k="${k}" style="--k:${INK[k][0]};--d:${INK[k][1]};--n:${i};z-index:${9-i}"><i class="fill"></i><div class="clip"><img class="toy ${who}" src="img/h-${who}.webp" alt="" draggable="false"></div><button class="hit press" data-v="${v}"><span class="say"><b>${t}</b><small>${s}</small></span></button>${k==='quiz'?`<button class="chip glass press" data-v="${busy?'just':'new'}"><span>${busy?'New game':'All the games'}</span></button>`:''}${`<img class="run" src="img/run-${k}.webp" alt="" draggable="false">`}</div>`).join('')}${`<div class="layer slim" style="--k:${INK.keep[0]};--d:${INK.keep[1]};--n:${L.length};z-index:${9-L.length}"><i class="fill"></i><div class="pair">${keep?'<button class="press" data-keep>Keep it on your phone</button>':take?'<button class="press" data-take>Take Jose with you</button>':''}<button class="press" data-ease>${AA}Easier to see${keep||take?'':' and hear'}</button></div></div>`}</div>`,(el,done)=>{
      let going=false; $$('[data-v]',el).forEach(b=>onTap(b,()=>{ if(going) return; going=true; const lay=b.closest('.layer'); flood(lay,()=>done(b.dataset.v)); })); const kb=$('[data-keep]',el); if(kb) onTap(kb,keepIt); const tb=$('[data-take]',el); if(tb) onTap(tb,keepVoice); onTap($('[data-ease]',el),async()=>{ if(!going&&await easier()==='show') done('show'); });
      const say=$('[data-k=five] small',el), tell=()=>{ const l=five.list(five.today()), n=l.filter(e=>!e.own).length; if(!el.isConnected||!n||l.some(e=>e.own)) return; say.textContent=n===1?'Somebody has played already':`${n} have played already`; }; tell(); family.sync(6e4).then(tell);
      const spot=$('.spot',el); onTap(spot,e=>{ const w=stage.world(e.clientX,e.clientY); if(actor&&Math.abs(w.x-actor.x)<.65&&w.y<2.4){ Sound.play('wood'); pick([()=>actor.spin(),()=>actor.happy(),()=>actor.cheer(),()=>actor.dance()])(); } else { const k=logo.hit(w); if(k>=0){ Sound.play('letter',k); logo.nudge(k); } } });
      stage.onframe=dt=>{ const q=stage.world(at.x,at.y,-.55), s=at.w/(q.k*logo.w); logo.root.scale.setScalar(s); logo.root.position.set(q.x,q.y-.74*.86*s,-.55); logo.update(dt); };
      setTimeout(step,first?1150:260); timer=setInterval(next,5600); carol=setTimeout(()=>{ navidog(); carol=setInterval(navidog,41000); },first?7600:15000);
    },{spot:{set:'paint',arrange(r,now){ const ratio=logo.h/logo.w, side=innerWidth>=760&&innerWidth>innerHeight; // name on the left, a piece beside it; on a wide screen the piece stands below
      if(side){ const w=Math.min(r.width-r.left-64,innerHeight*.40/ratio,520), h=w*ratio, y=r.top+innerHeight*.055; at={x:r.left+38,y,w}; const room=innerHeight-y-h-34; stage.frame({u:Math.min(room*.94/(hats?2.84:2.6),r.width/2.2),foot:innerHeight-34,cx:r.left+r.width/2,now}); }
      else { const top=r.top+14, tall=r.bottom-top, big=innerWidth>=700, w=Math.min(r.width*(big?.56:.595),(tall-34)/ratio), h=w*ratio, x=big?r.width*.07:21; at={x,y:top+(tall-34-h)*.45,w}; const left=x+w, u=Math.min((tall-8)/(hats?2.86:2.62),(r.width-left)/1.36); stage.frame({u,foot:r.bottom-17,cx:left+(r.width-left)*.50,now}); } }}});
    gone=true; clearInterval(timer); clearTimeout(carol); clearInterval(carol); stage.onframe=null; stage.scene.remove(logo.root); return v;
  }
  // the coat you touched runs over the whole screen, and the next screen is that colour
  function flood(lay,then){ const k=lay.dataset.k, r=lay.getBoundingClientRect(), f=document.createElement('i'); f.className='flood'; f.style.background=INK[k][0]; const from=`inset(${r.top}px ${innerWidth-r.right}px ${innerHeight+stage.fill-r.bottom}px ${r.left}px)`; Sound.play('pour'); lay.classList.add('on'); document.body.append(f);
    const a=f.animate([{clipPath:from,opacity:0},{clipPath:from,opacity:1,offset:.12},{clipPath:'inset(0 0 0 0)',opacity:1}],{duration:reduced?60:430,easing:'cubic-bezier(.65,0,.2,1)',fill:'forwards'});
    a.onfinish=()=>{ wash(ink(k),{now:true}); then(); const o=f.animate([{opacity:1},{opacity:0}],{duration:420,delay:210,easing:'ease-out',fill:'forwards'}); o.onfinish=()=>f.remove(); setTimeout(()=>f.remove(),1200); }; }

  /* ------------------------------------------------------------------ the fan: paint cards on one pin. It follows the finger, runs on, and settles */
  function fan(box,n,{start=0,turn=()=>{},open=()=>{}}={}){
    const cards=$$('.swatch',box), arts=cards.map(c=>$('.art',c)); let p=start, v=0, goal=start, held=null, raf=0, last=0, lean=0, leanV=0, near=-1, W=300, R=2600; const STEP=8.2*Math.PI/180;
    const size=()=>{ W=cards[0].offsetWidth; R=(W+14)/Math.sin(STEP); draw(); };
    const draw=()=>{ cards.forEach((c,i)=>{ const d=i-p, a=d*STEP, x=Math.sin(a)*R, y=(1-Math.cos(a))*R, m=Math.min(1,Math.abs(d)); if(Math.abs(d)>3.4){ c.style.visibility='hidden'; return; } c.style.visibility=''; c.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${(a*57.2958).toFixed(3)}deg) scale(${(1-.05*m).toFixed(4)})`; c.style.setProperty('--dim',(m*.34).toFixed(3)); c.style.zIndex=20-Math.round(Math.abs(d)*4); arts[i].style.transform=`translate3d(${(-d*34).toFixed(2)}px,0,0) rotate(${(lean*(1-.4*m)).toFixed(3)}deg) scale(${(1-.10*m).toFixed(4)})`; }); const k=clamp(Math.round(p),0,n-1); if(k!==near){ const was=near; near=k; turn(k,was<0); } };
    const tick=t=>{ const dt=Math.min(.034,(t-last)/1000||.016); last=t; const S=4, h=dt/S; for(let i=0;i<S;i++){ if(!held){ v+=((goal-p)*165-v*20.5)*h; p+=v*h; } const push=clamp(-v*2.3,-9,9); leanV+=((push-lean)*120-leanV*9.5)*h; lean+=leanV*h; } draw(); if(!held&&Math.abs(goal-p)<.0006&&Math.abs(v)<.004&&Math.abs(lean)<.02&&Math.abs(leanV)<.05){ p=goal; v=0; lean=0; draw(); raf=0; return; } raf=requestAnimationFrame(tick); };
    const go=()=>{ if(!raf){ last=performance.now(); raf=requestAnimationFrame(tick); } }, to=k=>{ goal=clamp(k,0,n-1); go(); };
    const soft=q=>q<0?-.42*(1-Math.exp(q*1.5)):q>n-1?n-1+.42*(1-Math.exp(-(q-n+1)*1.5)):q;
    box.addEventListener('pointerdown',e=>{ if(held||e.button) return; held={id:e.pointerId,x:e.clientX,y:e.clientY,p,raw:p,far:0,log:[[performance.now(),e.clientX]],card:e.target.closest('.swatch')}; v=0; try{ box.setPointerCapture(e.pointerId); }catch{} go(); });
    box.addEventListener('pointermove',e=>{ if(!held||e.pointerId!==held.id) return; const t=performance.now(), dx=e.clientX-held.x; held.far=Math.max(held.far,Math.abs(dx),Math.abs(e.clientY-held.y)); const was=p; p=soft(held.raw-dx/(W+14)); held.log.push([t,e.clientX]); while(held.log.length>2&&t-held.log[0][0]>90) held.log.shift(); const l=held.log[0]; v=t>l[0]?-(e.clientX-l[1])/(W+14)/((t-l[0])/1000):0; });
    const up=e=>{ if(!held||e.pointerId!==held.id) return; const h=held, t=performance.now(); held=null; if(t-h.log[h.log.length-1][0]>70) v=0; v=clamp(v,-9,9);
      if(e.type==='pointerup'&&h.far<9){ const k=cards.indexOf(h.card); v=0; if(k>=0&&k===Math.round(h.p)) open(k); else to(k>=0?k:Math.round(p)+(e.clientX>innerWidth/2?1:-1)); return; }
      const base=Math.round(h.p); let k=Math.round(p+v*.17); if(k===base&&Math.abs(v)>.9) k=base+Math.sign(v); goal=clamp(k,Math.max(0,base-2),Math.min(n-1,base+2)); go(); };
    box.addEventListener('pointerup',up); box.addEventListener('pointercancel',up);
    let wheelT=0; box.addEventListener('wheel',e=>{ e.preventDefault(); const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY, t=performance.now(); if(Math.abs(d)<8||t-wheelT<260) return; wheelT=t; to(goal+Math.sign(d)); },{passive:false});
    size(); const ro=new ResizeObserver(size); ro.observe(box);
    if(!reduced){ p=start-1.9; v=0; near=-1; go(); } // dealt in from the side
    return {to,by:d=>to(goal+d),at:()=>clamp(Math.round(goal),0,n-1),end(){ ro.disconnect(); cancelAnimationFrame(raf); }};
  }
  async function chooseGame(list=live?QUIZ:QUIZ.filter(q=>q[0]!=='big'&&q[0]!=='live'),title='How shall we play?'){
    const from=Math.max(0,list.findIndex(l=>l[0]===store.get('chose.'+(list!==PLAYS?'quiz':'party'),''))); let F=null, keys=null; stage.clear();
    const bg=k=>{ const c=list[k][1]==='#FFC20A'?'#F07A00':list[k][1]; return {id:'card-'+k,c:mix(c,'#0B0420',.34),deep:mix(c,'#050110',.76),on:'#FFFFFF'}; };
    wash(bg(from),{quiet:true});
    const v=await screen('fanned',`<div class="top">${yuleSwitch(yule,list!==PLAYS?'Christmas questions':'Christmas cards')||`<span class="tag">${title}</span>`}</div><div class="fan ${yule.on?'strung':''}" role="group" aria-roledescription="carousel" aria-label="${title}">${yule.here?'<div class="bulbs" aria-hidden="true"></div>':''}${list.map(([k,c,o,art,t,s,n,ph])=>`<article class="swatch" style="--k:${c}" aria-label="${t}"><div class="col"></div><img class="art" src="img/t-${art}.webp" alt="" draggable="false"><div class="lab"><h2>${t}</h2><p>${s}</p>${easeTag(k)||`<p class="facts"><span>${PEOPLE}${n}</span><span>${PHONE}${ph}</span></p>`}</div></article>`).join('')}</div>
      <div class="dabs"><button class="press" data-by="-1" aria-label="The one before"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>${list.map((l,i)=>`<button class="daub" data-i="${i}" style="--k:${l[1]}" aria-label="${l[4]}"><i></i></button>`).join('')}<button class="press" data-by="1" aria-label="The next one"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button></div>
      <button class="go press" data-go><span>Play this</span></button>`,(el,done)=>{
        const sw=$('[data-yule]',el); if(sw) onTap(sw,()=>{ yule.set(!yule.on); sw.setAttribute('aria-checked',yule.on); $('.fan',el).classList.toggle('strung',yule.on); Sound.play(yule.on?'bells':'peg',1); });
        const go=$('[data-go]',el), dabs=$$('.daub',el), [back,on]=$$('[data-by]',el); let over=false;
        const turn=(k,quiet)=>{ if(over) return; wash(bg(k),{quiet:true,time:.6}); dabs.forEach((d,i)=>d.setAttribute('aria-current',i===k)); back.disabled=k===0; on.disabled=k===list.length-1; if(!quiet) Sound.play('peg',1); };
        const open=k=>{ if(over) return; over=true; store.set('chose.'+(list!==PLAYS?'quiz':'party'),list[k][0]); const c=$$('.swatch',el)[k]; el.classList.add('chosen'); c.classList.add('it'); Sound.play('lock'); setTimeout(()=>done(list[k][0]),reduced?60:380); };
        F=fan($('.fan',el),list.length,{start:from,turn,open}); onTap(go,()=>open(F.at())); onTap(back,()=>F.by(-1)); onTap(on,()=>F.by(1)); dabs.forEach((d,i)=>onTap(d,()=>F.to(i)));
        keys=e=>{ if(e.key==='ArrowRight') F.by(1); else if(e.key==='ArrowLeft') F.by(-1); else if(e.key==='Enter'&&document.activeElement===document.body) open(F.at()); }; addEventListener('keydown',keys);
      },{spot:{set:'paint'},back:true});
    F?.end(); removeEventListener('keydown',keys); return v;
  }
  return {home,chooseGame};
}
Logo.prototype.hit=function(w){ const s=this.root.scale.x, x=(w.x-this.root.position.x)/s, y=(w.y-this.root.position.y)/s; let best=-1,bd=.5; this.L.forEach((l,i)=>{ const d=Math.hypot(x-(l.home.x+l.mid),y-(l.home.y+.3)); if(d<bd){ bd=d; best=i; } }); return best; };
