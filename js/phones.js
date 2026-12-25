// A phone each: the same question lands on every phone at once. A phone can be one person, a whole team, or nobody at all: just the big screen.
import { Know } from './know.js';
import { Room, Rules, live, newId } from './live.js';
import { HOME } from './live-config.js';
import { BANK } from './bank.js';
import { TONES } from './teams.js';
import { CAST } from './cast.js';
import { encode } from '../vendor/uqr.js';
import { makeBig } from './big.js';
const byId=Object.fromEntries(BANK.map(q=>[q.id,q])), toneBy=id=>TONES.find(t=>t.id===id), SECS={one:35,team:60};
const HUE={red:'Red',orange:'Orange',gold:'Gold',yellow:'Yellow',green:'Green',blue:'Blue',purple:'Purple',pink:'Pink',silver:'Silver',black:'Black'};
const split=code=>{ const m=/^([a-z]+)(\d\d)$/.exec(code||''); return m&&HUE[m[1]]?{hue:m[1],n:m[2],say:`${HUE[m[1]]} ${m[2]}`,tone:toneBy(m[1])}:null; };
export { live, split };

export function makePhones(K){
  const {BACK,addOne,$,$$,esc,shuffle,pick,wait,store,stage,Sound,screen,setSpot,onTap,sheet,points,tally,wash,img,castById,pauseBtn,closeBtn,Bag,SUBJECTS,subs,fit,when,choosePiece,nameThem,chooseMode,lineUp,roll,room:potRoom,pickPaint,paintRight,finale,sizeQ,tk,bump,copy,haptic,list,family,reduced}=K;
  const Big=makeBig({...K,home:HOME});
  let R=null, me=null, mine=null, folk=new Map(), card=null, wake=null, picked=null; // picked = our piece, still standing where we chose it
  const sayAnd=a=>list(a.map(p=>p.name)), toneOf=s=>s.t?toneBy(s.t):castById[s.c[0]], paintMe=o=>wash(mine.k==='tv'?(R?.leaderOnTop||'vi'):mine.t?toneBy(mine.t):mine.c[0],o);
  const awake=async()=>{ try{ wake=await navigator.wakeLock?.request('screen'); }catch{} };
  document.addEventListener('visibilitychange',()=>{ if(!R||!mine) return; R.nap(me,mine,document.hidden); if(!document.hidden) awake(); }); addEventListener('pagehide',()=>{ if(mine) R?.nap(me,mine,true); });

  // everyone in the room as the stage sees them, the same person each time
  const cast=(sides,s)=>sides.map(x=>{ let p=folk.get(x.pid); if(!p) folk.set(x.pid,p={pid:x.pid}); Object.assign(p,{id:x.c?.[0],name:x.n,tone:x.t?toneBy(x.t):null,coats:s?.pts?.[x.pid]||0,goal:s?.goal||5,side:x}); return p; });
  const scores=(s)=>tally(cast(R.playing,s).map(p=>({id:p.tone?null:p.id,name:p.name,n:p.coats,c:(p.tone||castById[p.id]).c,on:(p.tone||castById[p.id]).on,me:p.pid===me})),s.goal);

  /* ---- getting in ---- */
  const START=[['make','earl','Start a game','On one phone only. Everyone else joins it.'],['join','lime','Join a game','Someone’s already started.']];
  const WHO=[['one','lemmy','Just me','I’m playing for myself.'],['team','vi','A team of us','We’re sharing it.'],['tv','goldie','Nobody','It’s the big screen, for everybody to see.']];
  const oops=(h,p)=>sheet(`<h2>${h}</h2><p class="lede">${p}</p><button class="go press" data-ok><span>All right</span></button>`,(el,close)=>onTap($('[data-ok]',el),()=>close(1)));
  const NONET=['We can’t reach the others','A phone each needs the internet. Every other way to play works without it.'];

  // the way in for anyone: a colour and a number. No keyboard
  function askCode(){
    let hue=null, n=''; const who=pick(CAST).id, B=stage.blocks, put=[], knock=()=>Sound.play('wood'); stage.clear(); wash(who); let a=stage.add(who,{x:-2.9,fill:0}); a.leap(-1.02,0,{t:.55,up:.8,then:()=>{ Sound.play('land'); a.idle('happy'); }});
    return screen('code',`<div class="top"><span class="tag">Join a game</span>${closeBtn}</div><h1 class="big" data-say aria-live="polite">What’s on<br>their screen?</h1><div class="spot"></div><div class="grid paints toys">${TONES.map(t=>`<button class="face paint" data-t="${t.id}" aria-label="${HUE[t.id]}"></button>`).join('')}</div>
      <div class="keys toys">${[1,2,3,4,5,6,7,8,9,0].map(k=>`<button class="digit" data-k="${k}" aria-label="${k}"></button>`).join('')}</div>`,(el,done)=>{ let busy=false; const say=$('[data-say]',el), here=()=>el.isConnected&&!el.classList.contains('leave');
        // every button is a real block: a painted one for each colour, a wooden one for each number
        const paints=$$('[data-t]',el).map((b,i)=>{ const k=B.add(null,{el:b,fill:.94,delay:.10+i*.018}); k.paint(toneBy(b.dataset.t)); k.lvl.x=k.lvl.t=1.3; return k; }), key=(b,delay=0)=>{ const k=B.add(+b.dataset.k,{el:b,fill:.88,delay}); if(hue) k.dye(toneBy(hue)); return b.block=k; }; $$('[data-k]',el).forEach((b,i)=>key(b,.24+i*.022));
        const feel=(b,f)=>{ b.addEventListener('pointerdown',()=>{ f().press.t=.62; haptic(); }); ['pointerup','pointercancel','pointerleave'].forEach(t=>b.addEventListener(t,()=>{ f().press.t=0; })); }; $$('[data-t]',el).forEach((b,i)=>feel(b,()=>paints[i])); $$('[data-k]',el).forEach(b=>feel(b,()=>b.block));
        const show=()=>{ say.innerHTML=!hue&&!n?'What’s on<br>their screen?':!hue?`${n}, and<br>the colour?`:n?`${HUE[hue]}<br>${n}`:`${HUE[hue]}, and<br>the number?`; $$('.paint',el).forEach(b=>b.classList.toggle('sel',b.dataset.t===hue)); };
        const go=async()=>{ if(!hue||n.length<2||busy) return; busy=true; const r=new Room(hue+n), t0=performance.now(); let ok=null; try{ ok=await r.exists(); }catch{} await wait(Math.max(0,620-(performance.now()-t0))); if(!here()) return;
          if(ok){ Sound.play('chosen'); a.happy(); put.forEach((b,i)=>setTimeout(()=>{ b.jump={y:.001,v:4.2}; stage.splash(b.at.x,.5,toneBy(hue),10); },i*110)); await wait(reduced?200:820); if(here()) done(hue+n); return; }
          a.oops(); const was=split(hue+n).say; n=''; show(); Sound.play('wrong'); put.splice(0).forEach((b,i)=>{ b.o.thud=knock; b.no(); setTimeout(()=>b.tumble(i?1:-.4),180+i*90); }); say.innerHTML=ok===null?'No internet<br>on this phone':`There’s no<br>${was}`; busy=false; };
        $$('[data-t]',el).forEach((b,i)=>onTap(b,()=>{ if(busy) return; hue=b.dataset.t; const t=toneBy(hue); wash(t,{time:.7}); a.dye(t); a.rise(.36); a.happy(); paints[i].press.v+=6; paints[i].wob.v+=3; stage.splash(-1.02,.5,t,18); Sound.play('splash'); $$('[data-k]',el).forEach((x,j)=>x.block.dye(t,.05+(j%5+Math.floor(j/5))*.05)); put.forEach(x=>x.dye(t)); show(); go(); }));
        $$('[data-k]',el).forEach(b=>onTap(b,()=>{ if(busy) return; if(n.length>1){ n=''; put.splice(0).forEach((x,i)=>x.tumble(i?1:-.4)); } if(!n&&b.dataset.k==='0'){ b.block.no(); Sound.play('peg',.5); return; } const i=n.length, k=b.block; n+=b.dataset.k; Sound.note(+b.dataset.k,.5); Sound.play('leap'); k.o.el=null; put.push(k.leap(.10+i*.98,.12,{then:()=>{ if(!here()) return; knock(); a.jump(1.3); if(i) go(); }})); key(b,.22); show(); }));
        onTap($('[data-v=home]',el),()=>done('home')); },{spot:{tall:2.62,wide:3.5,max:260,set:'shop'},back:true});
  }

  // a whole team round one phone
  async function teamUp(taken){
    const P=[]; let start=null, here=false; for(;;){ let fresh=null; if(!here){ const c=await addOne(P,P.length?'Next one of us,<br>pick your piece':'First one of us,<br>pick your piece',null,start); start=null; if(c===BACK){ if(!P.length) return BACK; if(P.length<2){ start=P.pop().id; continue; } } else P.push(fresh={id:c.id,name:c.name,coats:0,goal:5,actor:c.actor,hop:1}); } here=false;
      const spot=lineUp(P,{fills:P.map(()=>.36),under:34,set:'shop',keep:!!fresh}); P.forEach((p,i)=>p!==fresh&&setTimeout(()=>p.actor.wave(),900+i*160));
      const v=await screen('wide lineup',`<h1 class="big">Who else is on<br>this phone?</h1><div class="spot"></div>${roll(P)}${P.length<6?'<button class="alt glass press" data-v="add"><span>Add another of us</span></button>':''}<button class="go press" data-v="ok" ${P.length<2?'disabled':''}><span>That’s our team</span></button>`,(el,done)=>$$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))),{spot,back:true}); if(v===BACK){ start=P.pop().id; continue; } if(v!=='ok') continue;
    const t=await pickPaint(P,5,taken,'Pick your<br>team’s paint',true); if(t===BACK){ here=true; continue; } const tone=toneBy(t); return {k:'team',n:tone.name,the:tone.the,c:P.map(p=>p.id),m:P.map(p=>p.name),t}; }
  }
  async function whoIsHere(code,sides,r=null){ for(;;){
    const v=await chooseMode(r?.s?.big?WHO.slice(0,2):WHO,code?`Joining ${split(code).say}.<br>Who’s on this phone?`:'Who’s on this phone?','A phone each',true); if(v==='home'||v===BACK) return v; if(v==='tv') return {k:'tv',n:'The big screen'};
    if(v==='team'){ const t=await teamUp(sides.filter(s=>s.t).map(s=>s.t)); if(t===BACK) continue; return t; }
    // a piece is ours the moment we pick it, before we've typed a name. Two at once: whoever reached the room first keeps it
    const theirs=()=>(r?r.sides:sides).filter(s=>s.k==='one'&&s.pid!==me&&!(s.h&&s.z)).map(s=>({id:s.c[0],name:s.h?'Taken':s.n})); if(r) me=newId();
    const hold=async id=>{ mine={k:'one',n:castById[id].name.split(' ')[0],c:[id],h:1}; await r.join(me,mine); await Promise.race([r.until(()=>r.sides.some(s=>s.pid===me)),wait(5000)]); const at=r.sides.findIndex(s=>s.pid===me), won=at>=0&&!r.sides.slice(0,at).some(s=>s.k==='one'&&s.c[0]===id&&!(s.h&&s.z)); if(!won) await r.put('p/'+me,null,1); return won; };
    const c=await addOne(theirs(),'Pick your piece',r&&{who:theirs,watch:f=>r.watch(f),hold,free:()=>{ mine=null; return r.put('p/'+me,null,1); }}); if(c===BACK) continue; const {id,actor,name}=c; picked=actor; store.set('mine',[{id,name},...store.get('mine',[]).filter(m=>m.id!==id)].slice(0,8)); return {k:'one',n:name,c:[id]}; }
  }

  async function phones(code,back,big){
    folk.clear(); card=null; mine=null; R=null; let typed=false, asking=false;
    for(;;){ if(!back&&!code&&!big){ const v=asking?'join':await chooseMode(START,'A phone each','New game',true); asking=false; if(v==='home'||v===BACK) return v; if(v==='join'){ code=await askCode(); if(code==='home') return 'home'; if(code===BACK){ code=null; continue; } typed=true; } }
    try{
      if(back){ R=new Room(back.code); me=back.pid; mine=back.side; await R.open(); if(R.k<0){ store.del('room'); await oops('That game has finished','Everyone has left it.'); return 'home'; } if(!R.sides.some(s=>s.pid===me)) await R.join(me,mine); }
      else if(code){ R=new Room(code); await R.open(); if(R.k<0){ await oops(`No game called ${split(code).say}`,'Check the colour and number on their screen.'); return 'home'; } me=mine=null; const side=await whoIsHere(code,R.sides,R); if(side==='home'||side===BACK){ R.close(); R=null; mine=null; if(side===BACK&&typed){ code=null; asking=true; continue; } return 'home'; } mine=side; me||=newId(); await R.join(me,mine); }
      else if(big){ const was=store.get('room',null)?.side?.k==='tv'?store.get('room').code:Date.now()-store.get('lastbig',{at:0}).at<72e5?store.get('lastbig').code:null; mine={k:'tv',n:'The big screen'}; me=newId(); store.del('bigshow'); const codes=Array.from({length:12},()=>pick(TONES).id+(10+Math.floor(Math.random()*90))); R=await Room.make(codes,{ph:'lobby',big:1,goal:5,host:me,f:family.mine()},me,mine); await R.open(); follow(was,R.code); }
      else { mine=await whoIsHere(null,[]); if(mine==='home') return 'home'; if(mine===BACK){ mine=null; continue; } me=newId(); const codes=Array.from({length:12},()=>pick(TONES).id+(10+Math.floor(Math.random()*90))); R=await Room.make(codes,{ph:'lobby',goal:store.get('lenv',5),host:me,f:family.mine()},me,mine); await R.open(); }
    }catch(e){ console.log('live',e.message); const r=R; R=null; r?.close(); await oops(...NONET); return 'home'; }
    break; }
    if(R.s?.f) family.join(R.s.f); store.set('room',{code:R.code,pid:me,side:mine}); store.set('on',Date.now()); awake(); chip();
    // the big screen started again somewhere else: go along with it, same piece, same name
    for(;;){ const v=await run(); if(!v?.to) return v; const old=R, n=new Room(v.to); try{ await n.open(); if(n.k<0) throw new Error('gone'); await n.join(me,mine); }catch{ n.close(); quit(); await oops('That game has finished','Scan the square on the big screen to join the new one.'); return 'home'; } R=n; old.leave(me); folk.clear(); card=null; store.set('room',{code:n.code,pid:me,side:mine}); chip(); bump(); }
  }
  // a new big screen tells the phones that were with the last one where it's gone
  async function follow(was,to){ store.del('lastbig'); if(!was||was===to) return; const o=new Room(was); await o.look(); if(o.k>=0&&o.s?.big&&o.playing.length) await o.step({ph:'over',big:1,to}); o.close(); }
  // leaving for good
  function quit(){ const r=R; R=null; store.del('room'); $('#net')?.remove(); wake?.release?.().catch(()=>{}); wake=null; if(!r) return; if(r.s?.big&&mine?.k==='tv'&&r.playing.length){ store.set('lastbig',{code:r.code,at:Date.now()}); const id=me; r.step({ph:'over',big:1}).then(()=>r.leave(id)); } else r.leave(me); }
  // a quiet word if this phone has lost the others
  function chip(){ const r=R; r.watch(()=>{ const lost=r.down&&Date.now()-r.down>3500; let c=$('#net'); if(lost&&!c){ c=document.createElement('div'); c.id='net'; c.innerHTML='<span>Finding the others again</span>'; document.body.append(c); } else if(!lost&&c) c.remove(); }); }

  /* ---- the game: whatever step the room is on, show that ---- */
  async function run(){
    const r=R; while(R===r){ const k=r.k; if(k<0||!r.s){ quit(); bump(); await oops('That game has finished','Everyone has left it.'); return 'home'; }
      const s=r.s; if(s.ph==='over'&&s.to) return {to:s.to}; if(s.ph==='b'&&s.host===me){ const v=await Big.run(r,me); if(R!==r) return 'home'; if(v==='home'){ quit(); return 'home'; } bump(); continue; } const moved=r.until(()=>r.k!==k||R!==r).then(()=>'moved'), v=await Promise.race([show(r,s),moved]); if(v==='home'){ quit(); return 'home'; } if(v!=='moved') await moved; if(R!==r) return 'home'; bump(); }
    return 'home';
  }
  function show(r,s){ if(s.ph==='lobby') return lobby(r,s); if(s.ph==='b') return Big.pads(r,s,me,mine); if(s.ph==='over') return stopped(); if(s.ph==='q') return question(r,s); if(s.ph==='m') return result(r,s); return ending(r,s); }
  function stopped(){ stage.clear(); paintMe(); const a=stage.add(mine.c[0],{tone:mine.t?toneBy(mine.t):undefined,fill:1,x:0}); a.idle('happy');
    return screen('pad looking',`<div class="top"><span class="tag">${esc(mine.n)}</span></div><div class="spot"></div><h1 class="big">The big screen has stopped</h1><p class="lede">Start The Big Picture on it again, and this phone will join by itself.</p><button class="alt glass press" data-v="home"><span>Leave the game</span></button>`,(el,done)=>onTap($('[data-v]',el),()=>done('home')),{spot:{tall:2.7,wide:2.3,max:300}}); }
  // draw a question. Everyone who's here is in
  function deal(r,s){ const who=r.playing.map(p=>p.pid), tied=s.tied&&s.tied.filter(p=>who.includes(p)), pts=s.pts||{}, top=Math.max(0,...who.map(p=>(pts[p]||0)/s.goal)), cats=s.cats?.length?s.cats:shuffle(subs.on); let q; Bag.last=byId[s.q]?.l||1; Bag.beaten=!!s.right&&!s.right.length; const lvl=tied?2:Bag.next(top); for(let i=0;i<30;i++){ q=Bag.draw(cats[0],lvl); if(!(s.used||[]).includes(q.id)) break; }
    let o=shuffle([0,1,2,3]); if(q.o.every(t=>/^[\d,.]+\D*$/.test(t))) o.sort((a,b)=>parseFloat(q.o[a].replace(/,/g,''))-parseFloat(q.o[b].replace(/,/g,'')));
    return {ph:'q',f:s.f,host:s.host,goal:s.goal,n:(s.n||0)+1,q:q.id,o,who:tied?.length?tied:who,pts,tied:tied?.length?tied:null,used:[...(s.used||[]),q.id].slice(-120),cats:cats.slice(1),away:s.away||[],ak:s.ak||0}; }

  const join=code=>`${HOME}?j=${code}`;
  function qr(code,tone){ const {data,size}=encode(join(code),{ecc:'M',border:2}); let d=''; data.forEach((row,y)=>row.forEach((on,x)=>{ if(on) d+=`M${x} ${y}h1v1h-1z`; })); return `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="Scan to join ${split(code).say}"><path fill="#14100c" d="${d}"/></svg>`; }
  function lobby(r,s){
    const c=split(r.code), lead=()=>r.leads(me), seen=new Set(); let goal=s.goal; paintMe(); folk.forEach(p=>p.actor=null); if(picked&&stage.actors.includes(picked)){ stage.clear(picked); const p=cast(r.playing,{pts:{},goal}).find(p=>p.pid===me); if(p) Object.assign(p,{actor:picked,hop:1}); } else stage.clear(); picked=null;
    const people=()=>cast(r.playing,{pts:{},goal}), names=P=>P.map(p=>`<div><b>${esc(p.name)}</b>${p.side.k==='team'?`<small>${p.side.m.length} of them</small>`:''}</div>`).join('');
    const place=()=>lineUp(people(),{fills:people().map(()=>.36),under:46,set:'shop',keep:true});
    return screen(mine.k==='tv'?'lobby tv':'lobby',`<div class="top"><span class="tag">${s.big?'The Big Picture':'A phone each'}</span>${closeBtn}</div><div class="invite"><div class="qr">${qr(r.code)}</div><div><p class="lede">Point another phone’s camera here, or join</p><h1 class="big code" aria-label="${c.say}"><span>${HUE[c.hue]}</span>${[...c.n].map(d=>`<b class="cube" aria-hidden="true">${d}</b>`).join('')}</h1><button class="chip glass press" data-send><span>Send the link</span></button>${s.big&&mine.k==='tv'?'<button class="chip glass press" data-tv><span>Put it on the TV</span></button>':''}</div></div><div class="spot"></div><div class="names"></div>
      <div class="seg glass" style="--n:2;--at:${goal===5?0:1}"><span class="thumb"></span>${[[5,'Quick game'],[10,'Long game']].map(([n,t])=>`<button class="press" data-l="${n}" aria-pressed="${goal===n}">${tk}<span>${t}<small>First to ${n}</small></span></button>`).join('')}</div><button class="go press" data-go><span></span></button><p class="lede wait"></p>`,(el,done)=>{
        const go=$('[data-go]',el), seg=$('.seg',el), line=$('.wait',el);
        { const h=$('.code',el), t=$('span',h); let k=parseFloat(getComputedStyle(t).fontSize); while(h.scrollWidth>h.clientWidth+1&&k>18) t.style.fontSize=(k-=1)+'px'; }
        $$('.cube',el).forEach((b,i)=>{ const k=stage.blocks.fallTo(b,+c.n[i],{z:1.4,fill:.86,delay:.35+i*.16,height:5,turn:i?6.6:-7.4,knock:j=>Sound.play(j===1?'wood':'peg',.6)}); k.paint(c.tone); k.lvl.x=k.lvl.t=.80; }); // the number tumbles in
        const fresh=()=>{ if(!el.isConnected) return; const P=people(), n=P.length+(r.screens.length?1:0), L=lead(); $('.names',el).innerHTML=names(P); setSpot(place()); P.forEach(p=>{ if(!seen.has(p.pid)){ if(seen.size) Sound.play('leap'); seen.add(p.pid); when(520,()=>{ Sound.play('land'); p.actor?.wave(); }); } });
          go.hidden=seg.hidden=!L; if(s.big) seg.hidden=true; line.hidden=L; go.disabled=s.big?P.length<2:n<2; $('span:last-child',go).textContent=s.big?(P.length<1?'Waiting for the phones':P.length<2?'One more phone, please':`Start with ${P.length} phones`):n<2?'Waiting for another phone':r.screens.length?`Start with ${P.length===1?'one phone':`${P.length} phones`}`:`Start with ${P.length} phones`; line.textContent=r.leader?`${r.leader.n} will start the game when everyone’s in.`:''; };
        const off=r.watch(()=>{ el.isConnected?fresh():off(); }); fresh();
        $$('[data-l]',el).forEach(b=>onTap(b,()=>{ goal=+b.dataset.l; store.set('lenv',goal); seg.style.setProperty('--at',goal===5?0:1); $$('[data-l]',el).forEach(x=>x.setAttribute('aria-pressed',x===b)); }));
        onTap(go,()=>{ Sound.play('chosen'); r.step(s.big?{ph:'b',pad:'look',big:1,f:s.f,host:s.host,pts:{}}:deal(r,{f:s.f,host:s.host,goal})); }); { const t=$('[data-tv]',el); if(t) onTap(t,Big.tvHelp); } onTap($('[data-v=home]',el),()=>done('home'));
        $('[data-send]',el).addEventListener('click',async()=>{ const text=`Join our quiz: ${c.say}`; if(navigator.share){ try{ await navigator.share({title:'Colour Me Clever',text,url:join(r.code)}); }catch{} } else $('[data-send] span:last-child',el).textContent=await copy(`${text}\n${join(r.code)}`)?'Copied. Paste it to them':'Couldn’t copy'; });
      },{spot:place()});
  }

  /* ---- one question ---- */
  function question(r,s){
    const q=byId[s.q], tv=mine.k==='tv', inIt=s.who.includes(me), big=r.screens.length>0, k=r.k, born=performance.now(), names=new Map(r.playing.map(p=>[p.pid,p.n])); let sel=null, sent=!!r.got[me];
    const secs=r.playing.some(p=>p.k==='team')?SECS.team:SECS.one, team=mine.k==='team'; if(q) Bag.used.add(q.id);
    if(!q) return screen('hand',`<div class="spot"></div><h1 class="big">This phone has an older copy of the game</h1><p class="lede">Close it completely, open it again and you’ll be let straight back in.</p>`,()=>{});
    let spot, actors; const P=cast(r.playing,s); paintMe();
    if(tv||!inIt){ spot=lineUp(P.filter(p=>s.who.includes(p.pid)),{under:8,set:s.o&&q.c}); actors=P.map(p=>p.actor).filter(Boolean); }
    else if(team){ const p=folk.get(me); p.crew??={tone:toneBy(mine.t),goal:s.goal,players:mine.c.map((id,i)=>({id,name:mine.m[i]}))}; p.crew.level=p.coats; spot=potRoom([p.crew],{under:10,set:q.c}); p.crew.pot.set(p.coats); actors=p.crew.players.map(x=>x.actor); }
    else { const p=folk.get(me); stage.clear(); p.actor=stage.add(p.id,{x:2.8,fill:p.coats/p.goal}); p.actor.leap(0,0,{t:.55,up:.8,then:()=>{ Sound.play('land'); p.actor.think(); }}); actors=[p.actor]; spot={tall:2.6,wide:2.3,max:190,set:q.c}; }
    const tiedLine=s.tied?`Just ${sayAnd(P.filter(p=>s.tied.includes(p.pid)))}. Quickest right answer wins.`:'';
    return screen(`ask live ${tv?'tv':big?'pad':''}`,`<div class="top">${scores(s)}${pauseBtn}</div><div class="clock"><i></i></div><div class="spot"></div>${tiedLine?`<p class="lede soft">${esc(tiedLine)}</p>`:''}${big&&!tv?`<h1 class="q">${team?'What do you all say?':'What do you say?'}</h1>`:`<h1 class="q">${esc(q.q)}</h1>`}<div class="answers cascade">${s.o.map((x,i)=>tv||!inIt?`<div class="ans glass" data-i="${x}"><b>${'ABCD'[i]}</b><span>${esc(q.o[x])}</span>${tk}</div>`:`<button class="ans glass press" data-i="${x}" data-n="${i}" data-snd="pick"><b>${'ABCD'[i]}</b><span>${esc(q.o[x])}</span>${tk}</button>`).join('')}</div>
      <div class="tools"><p class="lede note" data-wait aria-live="polite"></p><button class="go press lockin" data-lock data-snd="lock"><span>Lock it in</span></button></div>`,(el)=>{
        sizeQ(el); const T=$('.tools',el), box=$('.answers',el), note=$('[data-wait]',el), bar=$('.clock i',el); card={el,k,q,s}; let ticked=99, marking=false;
        const tell=()=>{ const w=Rules.waiting(r), A=w.map(p=>({name:p===me?'you':names.get(p)||'someone'})); note.textContent=!inIt&&!tv?'You’re in from the next question.':sent||tv?(w.length&&!(w.length===1&&w[0]===me)?`Waiting for ${A.length>3?`${A.length} more`:sayAnd(A)}`:'Everyone’s in'):team?'Talk it over quietly, then tap one.':s.n===1?'Tap your answer.':''; };
        const send=i=>{ if(sent) return; sent=true; haptic(); T.classList.remove('ready'); box.classList.add('held'); $$('.ans',el).forEach(b=>b.disabled=true); actors.forEach(a=>a&&a.nervous()); const t=performance.now()-born, say=()=>{ if(r.k===k&&R===r) r.answer(me,i,t).catch(()=>setTimeout(say,1200)); }; say(); tell(); };
        const lock=()=>{ if(sel) send(+sel.dataset.i); };
        if(sent){ box.classList.add('held'); $$('.ans',el).forEach(b=>b.disabled=true); } else if(inIt&&!tv) $$('.ans',el).forEach(b=>onTap(b,()=>{ if(sent) return; if(sel===b) return lock(); sel=b; $$('.ans',el).forEach(x=>x.classList.toggle('sel',x===b)); box.classList.add('chosen'); T.classList.add('ready'); actors.forEach(a=>a&&a.think()); }));
        onTap($('[data-lock]',el),lock);
        // everybody's in, or time's up: the first phone in line works out who was right. If it's asleep, the next one does
        const drive=()=>{ if(marking||r.k!==k) return; const w=Rules.waiting(r), late=performance.now()-born>(secs+4)*1000, any=Object.keys(r.got).length; if(!(w.length===0&&any)&&!late) return; marking=true; const line=r.sides.map(x=>x.pid), at=Math.max(0,line.indexOf(me)); setTimeout(()=>{ if(r.k===k&&R===r) r.step(Rules.mark(r)); setTimeout(()=>marking=false,2500); },(late?200:900)+at*800); };
        const off=r.watch(()=>{ if(!el.isConnected||r.k!==k) return off(); tell(); drive(); }); tell();
        const tick=setInterval(()=>{ if(!el.isConnected||r.k!==k||R!==r) return clearInterval(tick); const left=Math.max(0,secs-(performance.now()-born)/1000); bar.style.transform=`scaleX(${left/secs})`; bar.parentNode.classList.toggle('low',left<8); if(left<6&&Math.ceil(left)<ticked&&!sent&&inIt){ ticked=Math.ceil(left); if(ticked>0) Sound.note(-5,.35); } if(left<=0&&inIt&&!tv&&!sent) send(sel?+sel.dataset.i:-1); drive(); },200);
      },{spot});
  }

  /* ---- who got it ---- */
  async function result(r,s){
    const q=byId[s.q], k=r.k; if(!q) return new Promise(()=>{});
    if(card&&card.k===k-1&&card.el.isConnected){ // the answer fills in where they were already looking
      const el=card.el, box=$('.answers',el), my=s.g[me], ok=my===0, p=folk.get(me), A=mine.k==='tv'?s.who.map(x=>folk.get(x)?.actor&&{a:folk.get(x).actor,ok:s.g[x]===0}).filter(Boolean):(mine.k==='team'?p.crew.players.map(x=>x.actor):[p?.actor]).filter(Boolean).map(a=>({a,ok})); $('.tools',el).style.visibility='hidden'; $('.clock',el)?.classList.add('done'); if(p&&mine.k!=='tv'&&s.who.includes(me)) Know.mark(mine.k==='team'?{t:1}:p,{c:q.c,l:q.l,ok}); box.classList.remove('held','chosen'); Sound.play('suspense'); stage.dim(.35); await wait(900); stage.dim(0);
      $$('.ans',el).forEach(b=>{ b.classList.remove('sel'); const i=+b.dataset.i; if(i===0) b.classList.add('right'); else if(i===my) b.classList.add('wrong','shudder'); }); const cheer=mine.k==='tv'?s.right.length>0:ok; Sound.play(cheer?'right':'wrong'); if(s.who.includes(me)||mine.k==='tv') A.forEach(x=>x.ok?x.a.happy():x.a.oops()); if(ok) haptic(); await wait(1900); }
    card=null; const P=cast(r.playing,s), right=P.filter(p=>s.right.includes(p.pid)), w=s.w&&folk.get(s.w), T=s.tied&&P.filter(p=>s.tied.includes(p.pid));
    right.forEach(p=>{ const g=s.gain[p.pid]; p.was=g?p.coats-g:null; }); const spot=(stage.clear(),lineUp(P,{fills:P.map(p=>(p.was??p.coats)/p.goal),under:64,set:'shop'})); if(mine.k==='tv'){ const top=[...P].sort((a,b)=>b.coats-a.coats)[0]; if(top) wash(top.tone||top.id); }
    const head=w?`${w.name} ${w.side.k==='team'&&/s$/.test(w.name)?'have':'has'} it`:!right.length?'Nobody got that one':right.length===1&&s.solo?`${right[0].pid===me?'Only you':`Only ${right[0].name}`} knew. Two points!`:right.length===P.length?'Everyone got it':`${sayAnd(right)} got it`, lead=r.leads(me);
    paintRight(P,right);
    return screen(`wide table live ${mine.k==='tv'?'tv':''}`,`<div class="top"><span class="tag">Question ${s.n}</span>${pauseBtn}</div><h1 class="big">${esc(head)}</h1><div class="spot"></div>${roll(P,p=>points(p.was??p.coats,p.goal))}<div class="story glass"><p class="lede"><b>${esc(q.o[0])}.</b> ${esc(q.s)}</p></div><button class="go press" data-ok><span>${w?'See who won':s.tied?'On to the decider':'Next question'}</span></button><p class="lede wait"></p>`,(el)=>{
      const go=$('[data-ok]',el), line=$('.wait',el), born=Date.now(); let gone=false; const mineNow=()=>{ if(!el.isConnected) return; const L=r.leads(me)||Date.now()-born>30000; go.hidden=!L; line.hidden=L; const h=r.leader; line.textContent=T&&!w?`${sayAnd(T)} are level, so there’s a decider.`:h?`${h.n} will move us on.`:''; }; mineNow(); const off=r.watch(()=>el.isConnected?mineNow():off()), t=setInterval(()=>el.isConnected?mineNow():clearInterval(t),3000);
      onTap(go,()=>{ if(gone) return; gone=true; setTimeout(()=>{ gone=false; go.classList.remove('busy'); },2500); go.classList.add('busy'); r.step(w?{...s,ph:'end'}:deal(r,s)); }); },{spot});
  }

  async function ending(r,s){
    const P=cast(r.playing,s), w=folk.get(s.w)||P[0]; card=null; if(!w) return 'home'; if(!P.includes(w)) P.push(w); P.forEach(p=>p.coats=p===w?p.goal:p.coats); const lead=r.leads(me);
    const v=await finale({players:P,winner:w.id,who:w},{say:w.pid===me?(mine.k==='team'?'Clever from head to toe. The crown is yours.':'Clever from head to toe. The crown is yours.'):`${s.quick?'Quickest to the last one. ':''}Clever from head to toe.`,again:lead,note:lead?'':`${r.leader?r.leader.n:'They'} can start another.`}); if(v==='again'){ await r.step({ph:'lobby',f:s.f,goal:s.goal,host:r.s.host}); return 'moved'; } return v;
  }
  return {phones,quit,inside:()=>!!R};
}
