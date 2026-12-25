// How it works: a pretend phone you tap through. R (where each button is) and TOP (status bar colour) come from shots.js
import {R,TOP} from './shots.js';
import {festive} from './js/merry.js';
const LIVE='https://838matthew.github.io/colour-me-clever/', app=document.getElementById('app'), $=(s,e=app)=>e.querySelector(s), $$=(s,e=app)=>[...e.querySelectorAll(s)], calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const I={x:'<path d="M5 5l14 14M19 5 5 19"/>',l:'<path d="M15 4 7 12l8 8"/>',r:'<path d="m9 4 8 8-8 8"/>',lines:'<path d="M5 6.5h14M5 12h14M5 17.5h9"/>',dots:'<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="19" cy="12" r="2.1"/></g>',share:'<path d="M12 3v12M8 6.6 12 2.8l4 3.8M7 10H5.6v10.6h12.8V10H17"/>',plus:'<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8M8 12h8"/>',down:'<path d="m5 9 7 7 7-7"/>',up:'<path d="M12 19V5M5 12h14"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;

/* ---- what a screen of the phone holds ---- */
const stat=n=>`<div class="stat ${TOP[n]?.dk?'dk':''}"><span>9:41</span><svg viewBox="0 0 27 13" aria-hidden="true"><rect x=".6" y=".6" width="22.800" height="11.800" rx="3.600" fill="none" stroke="currentColor" stroke-opacity=".5"/><rect x="2.200" y="2.200" width="19.600" height="8.600" rx="2.300" fill="currentColor"/><path d="M25 4.500v4c.9-.3 1.500-1.100 1.500-2S25.900 4.800 25 4.500z" fill="currentColor" opacity=".5"/></svg></div>`;
const icon=n=>`<img class="shot" src="s/${n}.webp" alt="" style="top:0;height:100%">${stat(n)}`;
const saf=n=>`<div style="position:absolute;inset:0 0 auto;height:57px;background:${TOP[n]?.c}"></div><img class="shot" src="s/${n}.webp" alt="" style="top:56px;height:718px">${stat(n)}<div class="saf"><i>${svg('lines')}</i><span>838matthew.github.io</span><i><u class="bone o"></u></i></div>`;
const inSaf=r=>r&&[r[0],(56+r[1]*7.18)/8.52,r[2],r[3]*7.18/8.52], bone=(w=120)=>`<div class="row"><u class="bone o"></u><u class="bone" style="width:${w}px"></u></div>`, wall=(neu)=>`<div class="wall"></div>${stat('')}<div class="grid">${'<i></i>'.repeat(9)}<div class="new"><img src="img/icon.webp" alt=""><em>Clever</em></div>${'<i></i>'.repeat(5)}</div>`;
const px=(x,y,w,h)=>[x/3.93,y/8.52,w/3.93,h/8.52];

const PIECE=(id)=>`img/f-${id}.webp`;
const CH={
 icon:{k:'#F4560F',d:'#8A2A00',run:'quiz',steps:[
  {v:saf('keep'),t:inSaf(R.keep),h:'Open the link. Tap Keep it on your phone.',wide:1},
  {v:saf('how'),t:'.saf i:first-child',h:'It shows you how. First, the three lines.',p:'Older iPhones have three dots instead. An iPad has Share at the top already. On Android, just tap Install.'},
  {v:saf('keep')+`<div class="dim"></div><div class="sheet menu">${bone(96)+bone(130)}<div class="row tap">${svg('share')}<b>Share</b></div>${bone(150)}</div>`,up:1,t:'.tap',h:'Tap Share.'},
  {v:saf('keep')+`<div class="dim"></div><div class="sheet"><div style="display:flex;gap:14px;align-items:center"><img src="img/icon.webp" alt="" style="width:52px;border-radius:12px"><b>Colour Me Clever</b></div><div class="apps">${'<div><u></u><i class="bone"></i></div>'.repeat(4)}</div><div class="apps" style="margin-bottom:4px">${'<div><u></u><i class="bone"></i></div>'.repeat(3)}<div class="tap"><u>${svg('down')}</u>View More</div></div></div>`,up:1,t:'.tap',h:'Tap View More.',p:'Can’t see it? Scroll down instead.'},
  {v:saf('keep')+`<div class="dim"></div><div class="sheet"><div style="display:flex;gap:14px;align-items:center;margin-bottom:18px"><img src="img/icon.webp" alt="" style="width:52px;border-radius:12px"><b>Colour Me Clever</b></div><div class="card">${bone(110)+bone(150)}<div class="row tap">${svg('plus')}<b>Add to Home Screen</b></div>${bone(124)+bone(90)}</div></div>`,up:1,t:'.tap',h:'Tap Add to Home Screen.'},
  {v:saf('keep')+`<div class="dim"></div><div class="sheet add"><header><em></em>Add to Home Screen<u class="tap">Add</u></header><div class="id"><img src="img/icon.webp" alt=""><div><b>Clever</b><br><span style="color:#8a8794;font-size:15px">838matthew.github.io</span></div></div></div>`,up:1,t:'.tap',h:'Tap Add.'},
  {v:wall(1),t:'.new',h:'There’s your icon. Open it.'},
  {v:icon('five-home'),h:'Full screen, and it works without internet.',p:'Everybody else does exactly the same from your link.',end:1}]},
 five:{k:'#1668EE',d:'#06307E',run:'five',steps:[
  {v:icon('five-home'),t:R['five-home'],wide:1,h:'Tap Today’s five.',p:'Five questions a day, the same for everybody.'},
  {v:icon('pick'),t:R.pick,h:'Pick your piece.'},
  {v:icon('name'),t:R.name,h:'Type your name.'},
  {v:icon('five-ask'),t:R['five-ask'],h:'Tap an answer.'},
  {v:icon('five-lock'),t:R['five-lock'],h:'Sure? Lock it in.'},
  {v:icon('five-board'),t:R['five-board'],h:'After five, send your result.'},
  {v:`<div class="chat"><h4>Family chat</h4><div class="b"><img src="s/result.webp" alt=""><p>I got 5 out of 5 on Colour Me Clever. Can you beat that?<br><u>${LIVE.replace('https://','').replace(/\/$/,'')}</u></p></div><div class="b r">Right, my turn</div></div>${stat('name')}`,chat:1,t:'.chat .b u',h:'It lands in the chat. Tap the link to see what they see.'},
  {v:saf('five-both'),h:'Both scores, side by side.',p:'On an iPhone the link opens in the browser. Your icon gets the score too, so there’s only ever one game.',end:1}]},
 start:{of:'each',k:'#0E9A5F',d:'#04452A',run:'live',steps:[
  {v:icon('live-home'),t:R['live-home'],h:'Tap All the games.'},
  {v:icon('live-pick'),t:R['live-pick'],h:'Swipe to A phone each. Tap Play this.'},
  {v:icon('live-start'),t:R['live-start'],h:'Tap Start a game.'},
  {v:icon('live-who'),t:R['live-who'],h:'Tap Just me.',p:'Sharing one phone between two of you? Tap A team of us.'},
  {v:icon('live-alone'),t:R['live-alone'],h:'Hold this up. They point their cameras at it.'},
  {v:icon('live-lobby'),t:R['live-lobby'],h:'Everybody’s in. Tap Start.'},
  {v:icon('live-ask'),t:R['live-ask'],h:'Everybody answers on their own phone.'},
  {v:icon('live-table'),t:R['live-table'],h:'Each right answer paints you a coat.'},
  {v:icon('live-win'),h:'Painted from head to toe? You win.',p:'Every phone needs the internet for this one.',end:1}]},
 join:{of:'each',k:'#0E9A5F',d:'#04452A',run:'live',steps:[
  {v:`<div class="cam"><div class="other"><img src="s/live-alone.webp" alt=""></div><div class="find"></div><div class="go">838matthew.github.io</div><div class="shut"></div></div>${stat('')}`,t:'.cam .go',h:'Point your camera at their code. Tap the link.'},
  {v:saf('join-who'),t:inSaf(R['join-who']),h:'Tap Just me.'},
  {v:saf('join-pick'),t:inSaf(R['join-pick']),h:'Pick a piece nobody has.',p:'Once somebody has a piece, it goes grey with their name on.'},
  {v:saf('join-lobby'),h:'You’re in. They’ll start the game.',end:1,more:['code','No camera?']}]},
 code:{of:'each',k:'#0E9A5F',d:'#04452A',run:'live',steps:[
  {v:icon('live-home'),t:R['live-home'],h:'No camera? Tap All the games.'},
  {v:icon('live-pick'),t:R['live-pick'],h:'Swipe to A phone each. Tap Play this.'},
  {v:icon('live-start'),t:R['live-join'],h:'Tap Join a game.'},
  {v:icon('join-code'),t:R['join-code'],h:'Tap the colour and number on their screen.',end:0,last:1}]},
 tv:{of:'each',k:'#0E9A5F',d:'#04452A',run:'live',pad:1,steps:[
  {v:`<img class="shot" src="s/tv-home.webp" alt="" style="height:100%">`,t:R['tv-home'],wide:1,h:'On the iPad or the laptop, tap Play on the TV.'},
  {v:`<img class="shot" src="s/tv-lobby.webp" alt="" style="height:100%">`,t:R['tv-lobby'],h:'Point your phones at the code. Then tap Start.'},
  {v:`<img class="shot" src="s/tv-ask.webp" alt="" style="height:100%">`,mini:'tv-phone',h:'Questions up there, answers on your phones.',p:'First you try your buzzers and one for practice. Any phone can run the game: tap the little remote.',end:1}]},
};
const WAYS=[['start','I’m starting it','Everybody else joins you.','earl','#8792A6'],['join','I’m joining in','Somebody’s already started.','lime','#9BD01E'],['tv','We’ve got a big screen','An iPad or a laptop shows the questions.','goldie','#E0A12B']];
const FRONT=[['icon','#F4560F','quiz','navy','Get the<br>icon','Do this first'],['games','#E3217B','party','lemmy','Find a<br>game','For however many you are'],['five','#1668EE','five','rosie','Today’s<br>five','And sending your score'],['each','#0E9A5F','','sky','A phone<br>each','Everybody plays at once']];
const GAMES=[['five','#1668EE','#fff','live','Today’s five','The same five questions for everybody. Send your score to the chat.',1,99,'each'],['each','#0E9A5F','#fff','screen','A phone each','Everybody answers at once. Every phone needs the internet.',2,99,'each'],
 ['show','#D01F6E','#fff','show','Play the quiz','Say who’s in, and Jose hosts it. A few rounds, one screen, and he explains each one.',2,8],['turns','#FFC20A','#2B2000','turns','Take turns','Pass the phone round. Get it right and you’re painted a coat.',2,6],['master','#E3217B','#fff','master','Quiz master','One of you reads the questions out. Everybody else answers.',2,8],['once','#F4560F','#fff','once','Everybody at once','Stand the screen where you can all see it.',2,8],['crew','#0FA99C','#fff','crew','One team','All of you together. Right answers fill the big pot.',1,8],['duel','#6A2CE0','#fff','duel','Two teams','A pot each. The first one filled to the brim wins.',2,8],
 ['head','#1668EE','#fff','head','On Your Head','Hold the phone on your forehead. Everybody gives you clues, or answers yes or no.',2,8],['act','#6A2CE0','#fff','act','Act it, hum it, say it','Charades and more. You get a minute.',2,8],['who','#FFC20A','#2B2000','who','Who am I?','Everybody knows but you. Ask twenty questions, yes or no.',2,8],['know','#1668EE','#fff','know','True Colours','Pick one in secret. Can everybody else guess which?',2,8],['off','#C2185B','#fff','off','Off Colour','You all know the word, except one of you. Find the bluffer.',3,8],['mix','#0FA99C','#fff','mix','Mix it','See a colour for three seconds, then mix it from memory.',2,8],['point','#F4560F','#fff','point','Point the brush','Who’d get lost in a hotel? On three, everybody points.',3,8]];
const CROWD=['rosie','navy','lemmy','sky','olive','earl','vi','cherry'];

/* ---- Jose shows you round: he stands on whatever you tap next. At Christmas he's the Feliz Navidog, and now and then he sings ---- */
const XMAS=festive(); let J=null, nav=null, sang=0, busy=Date.now();
const seat=()=>{ const P=$$('.page').pop(), W=innerWidth, H=innerHeight, ring=$('.ring',P), big=Math.max(54,Math.min(W*.19,H*.115,112)), side=W>=760&&W>=H;
 if(ring){ const r=ring.getBoundingClientRect(), S=Math.max(46,Math.min(big,r.width*.9)), mid=r.width<S*1.7; return [Math.min(W-S*.5,Math.max(S*.5,mid?r.left+r.width/2:r.right-S*.5)),Math.max(S*1.05,r.top+S*.07),S,{yaw:mid?0:-.5,headX:.44,paw:1}]; }
 if(P.classList.contains('front')){ const c=$('.coats',P).getBoundingClientRect(), S=big*1.22; return side?[Math.max(S*.7,c.left-S*.95),H-22,S*1.25,{yaw:.3}]:[W-S*.72,c.top+S*.05,S,{yaw:-.34}]; }
 const t=$('.tell:not([hidden])',P)?.getBoundingClientRect(), w=$('.words',P)?.getBoundingClientRect(), S=big*1.12; if(t) return [t.right-S*.62,t.top+S*.06,S,{yaw:-.4,sit:1}];
 return side&&w&&P.classList.contains('walk')?[w.left+S*.9,H-24,S*1.2,{yaw:.4,sit:1}]:[W-S*.68,H-14,S,{yaw:-.45,sit:1}]; };
function perch(late=0){ if(!J) return; clearTimeout(perch.t); perch.t=setTimeout(()=>{ const [x,y,S,pose]=seat(); J.ground(getComputedStyle($$('.page').pop()).getPropertyValue('--c')||'#6A2CE0'); if(!J.out) J.put(x<innerWidth/2?-S:innerWidth+S,y,S).show(); J.to(x,y,S,pose,()=>{ if(!sang&&at.page==='front') hello(); }); },late); }
// the first time he arrives: the title makes way, and he sings his name where it was
function hello(){ sang=Date.now(); if(!XMAS||calm){ J.bark(2); return; } const P=$('.front'), h=$('h1',P), r=h.getBoundingClientRect(), f=parseFloat(getComputedStyle(h).fontSize), c=nav.carol({top:r.top,left:r.left,size:Math.min(f*.9,(innerWidth>=760&&innerWidth>=innerHeight?$('.coats',P).getBoundingClientRect().left-r.left-24:J.x-J.S*.62-r.left)/4.55)}); P.classList.add('sings'); J.j.sing(c.on); setTimeout(()=>{ c.end(); P.classList.remove('sings'); },4100); }
// later, when nothing has been tapped for a while, his head comes round the side of the screen
function pop(){ if(!J||!XMAS||calm||J.pop||J.way||document.hidden||Date.now()-busy<16000||Date.now()-sang<42000) return; sang=Date.now(); const W=innerWidth, H=innerHeight, S=Math.min(W*.78,H*.46,520), c=nav.carol({top:H*.2,size:Math.min(W/5.2,H*.15,176)}); J.hide(); J.peek(Math.random()<.5?-1:1,{y:H*.6+S*.66,S,on:c.on,after:()=>{ c.end(); perch(80); }}); }
addEventListener('pointerdown',e=>{ busy=Date.now(); nav?.Sound.unlock(); if(J?.pop){ J.hide(); perch(0); } else if(J?.hits(e.clientX,e.clientY)) J.bark(2); },true);
import('./js/navidog.js').then(async m=>{ J=await new m.Guide(document.body,calm,true).ready(); nav=m; document.documentElement.classList.add('guided'); perch(calm?0:900); setInterval(pop,2000); }).catch(()=>{});

/* ---- moving between pages: the new one runs down over the old ---- */
let at={page:'front',step:0}, fit=()=>{};
function lay(cls,html,k,run){ const old=$$('.page'), p=document.createElement('section'); p.className='page '+cls; p.style.setProperty('--c',k); p.innerHTML=html+(run?`<img class="lip" src="img/run-${run}.webp" alt="">`:''); app.append(p); if(old.length&&!calm){ p.classList.add('pour'); p.addEventListener('animationend',e=>{ if(e.target!==p) return; p.classList.remove('pour'); $('.lip',p)?.remove(); old.forEach(o=>o.remove()); }); } else { $('.lip',p)?.remove(); old.forEach(o=>o.remove()); } return p; }
const bar=(mid='')=>`<div class="bar">${mid||'<span></span>'}<button class="round" data-home aria-label="Back to the start">${svg('x')}</button></div>`;
const go=(page,step=0)=>{ const h=page==='front'?'':'#'+page; at={page,step}; if(location.hash!==h) history.replaceState(null,'',h||location.pathname+location.search); draw(); perch(calm?0:960); };
function draw(){ const {page,step}=at; if(page==='games') return games(); if(page==='each') return ways(); if(CH[page]) return walk(page,step); front(); }

function front(){ const p=lay('front',`<header><h1>How it<br>works</h1><p class="host">with Jose${XMAS?' the Feliz Navidog':''}</p><img src="img/icon.webp" alt="" style="border-radius:22.5%"></header><div class="coats"><img class="run" src="img/run-top.webp" alt="">${FRONT.map(([id,k,run,toy,t,s],n)=>`<button class="coat" data-go="${id}" style="--k:${k};--n:${n};--z:${9-n}"><span class="clip"><img class="toy" src="img/h-${toy}.webp" alt=""></span><span class="say"><b>${t}</b><small>${s}</small></span>${run?`<img class="run" src="img/run-${run}.webp" alt="">`:''}</button>`).join('')}</div>`,'#6A2CE0','top'); fit=()=>{}; }

function ways(){ lay('chap',`${bar()}<div class="words" style="min-height:90px"><h2>Which one are you?</h2></div><div class="ways">${WAYS.map(([id,t,s,f,k],n)=>`<button class="way" data-go="${id}" style="--n:${n};--k:${k}"><span><img src="${PIECE(f)}" alt=""></span><div><b>${t}</b><small>${s}</small></div></button>`).join('')}</div>`,'#0E9A5F','live'); fit=()=>{}; }

/* ---- the pretend phone ---- */
const NEXT={icon:['five','Now play Today’s five'],five:['each','Now play each other'],start:['join','See what they see'],join:['games','Find another game'],tv:['games','Find another game'],code:['join','Back to joining']};
function walk(id,from){ const c=CH[id], S=c.steps, back=c.of||'front'; let i=Math.min(from||0,S.length-1);
 const p=lay('chap walk'+(c.pad?' big':''),`${bar(`<div class="steps"><button class="round prev" aria-label="Back">${svg('l')}</button><div class="drops" role="img" aria-label="">${S.map(()=>'<i></i>').join('')}</div><button class="round next" aria-label="Next">${svg('r')}</button></div>`)}<div class="words" aria-live="polite"></div><div class="stage"><div class="dev ${c.pad?'pad':''}"><div class="scr"></div></div></div>`,c.k,c.run); p.style.setProperty('--d',c.d);
 const scr=$('.scr',p), dev=$('.dev',p), stage=$('.stage',p), words=$('.words',p); let ring=null, tgt=null;
 fit=()=>{ const W=stage.clientWidth, H=stage.clientHeight, dw=c.pad?1212:415, dh=c.pad?852:874, side=p.clientWidth>=760&&p.clientWidth>=p.clientHeight; let s, y;
  let x=null; if(c.pad&&(side||!tgt)){ s=Math.min((W-28)/dw,(H-(side?60:20))/dh); y=side?(H-dh*s)/2:10; } else if(c.pad){ s=Math.min(.53,(H-40)/dh); y=(H-dh*s)*.4; x=Math.max(W-14-dw*s,W*.5-(tgt[0]+tgt[2]/2)/100*1180*s-16*s); } else if(side){ s=Math.min((H-44)/dh,(W-60)/dw); y=(H-dh*s)/2; }
  else { s=Math.min((W-56)/dw,(H-14)/(dh*.70),W>700?(H-44)/dh:.92); const over=dh*s-(H-18), mid=tgt?(tgt[1]+tgt[3]/2)/100*852*s:0; y=over>0?-Math.max(0,Math.min(over,mid-H*.52)):(H-dh*s)/2; if(over>0&&!tgt) y=0; p.classList.toggle('crop',y<-2); }
  dev.style.transform=`translate(${x==null?-dw*s/2:x-W/2}px,${y}px) scale(${s})`; const m=$('.mini',stage); if(m){ const ms=side?s*.66*1.0:Math.min(.62,(H-y-dh*s*.62)/600); m.style.transform=`translate(${side?dw*s/2-415*ms-6:-415*ms/2}px,${side?y+dh*s-874*ms*.80:y+dh*s*.62}px) scale(${ms})`; } };
 const show=(n,dir)=>{ const was=i, s=S[n]; i=n; at.step=n; $$('.drops i',p).forEach((d,k)=>{ d.classList.toggle('on',k<=n); d.classList.toggle('now',k===n); }); $('.drops',p).setAttribute('aria-label',`Step ${n+1} of ${S.length}`);
  const nx=s.end&&NEXT[id]; words.innerHTML=`<div class="in"><h2>${s.h}</h2>${s.p?`<p>${s.p}</p>`:''}${s.end||s.last?`<div class="acts">${(s.end?[NEXT[id]]:[['join','Back to joining']]).map(([g,t])=>`<button class="pill" data-go="${g}">${t}</button>`).join('')}${s.more?`<button class="pill alt" data-go="${s.more[0]}">${s.more[1]}</button>`:id==='icon'?`<a class="pill alt" href="${LIVE}" target="_blank" rel="noopener">Open the real game</a>`:''}</div>`:''}</div>`;
  const v=document.createElement('div'), old=$$('.view',scr); v.className='view '+(!dir?'':s.up&&dir>0?'up':dir>0?'fwd':'back'); v.innerHTML=s.v+(c.pad?'':'<i class="isle"></i>'); scr.append(v); setTimeout(()=>old.forEach(o=>o.remove()),calm?0:440); $('.mini',stage)?.remove(); if(s.mini) stage.insertAdjacentHTML('beforeend',`<div class="dev mini"><div class="scr"><div class="view">${saf(s.mini)}<i class="isle"></i></div></div></div>`);
  tgt=null; ring?.remove(); ring=null; const place=()=>{ let t=s.t; if(typeof t==='string'){ const a=$(t,v); let x=0,y=0,e=a; while(e&&e!==v){ x+=e.offsetLeft; y+=e.offsetTop; e=e.offsetParent; } if(t==='.cam .go') x-=a.offsetWidth/2; t=px(x-6,y-6,a.offsetWidth+12,a.offsetHeight+12); } tgt=t||null; if(!t) return; ring=document.createElement('div'); ring.className='ring'+(s.wide?' wide':'')+(t[2]<30&&!c.pad?' small':''); ring.style.cssText=`left:${t[0]}%;top:${t[1]}%;width:${t[2]}%;height:${t[3]}%`; v.append(ring); };
  place(); $('img',v)?.addEventListener('load',()=>{ if(typeof s.t==='string'){ ring?.remove(); place(); fit(); } }); $('.prev',p).disabled=n===0; $('.next',p).disabled=n===S.length-1; fit(); if(dir) perch(calm?0:600); [n+1,n+2].forEach(k=>{ (S[k]?.v.match(/s\/[\w-]+\.webp/g)||[]).forEach(u=>{ new Image().src=u; }); }); };
 const step=d=>{ const n=i+d; if(d>0&&S[i].last) return go('join',1); if(n>=0&&n<S.length) show(n,d); };
 dev.addEventListener('click',e=>{ if(!ring) return; const b=ring.getBoundingClientRect(), g=10; if(e.clientX>b.left-g&&e.clientX<b.right+g&&e.clientY>b.top-g&&e.clientY<b.bottom+g){ const r=scr.getBoundingClientRect(), k=r.width/scr.offsetWidth, d=document.createElement('i'); d.className='splat'; d.style.cssText=`left:${(e.clientX-r.left)/k}px;top:${(e.clientY-r.top)/k}px`; scr.append(d); setTimeout(()=>d.remove(),520); setTimeout(()=>step(1),calm?0:130); } else { J?.no(); ring.classList.remove('no'); void ring.offsetWidth; ring.classList.add('no'); setTimeout(()=>ring?.classList.remove('no'),420); } });
 $('.prev',p).onclick=()=>step(-1); $('.next',p).onclick=()=>step(1); p.step=step; p.back=back; show(i,0); requestAnimationFrame(fit); }

/* ---- how many of you? the games that suit you get painted, the rest stay bare wood ---- */
let many=4, share=true, sel='turns';
function games(){ const p=lay('chap find',`${bar()}<div class="words" style="min-height:84px"><h2>How many of you?</h2></div><div class="pickers"><div class="count"><button class="round" data-n="-1" aria-label="One fewer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 12h14"/></svg></button><output></output><button class="round" data-n="1" aria-label="One more"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 12h14M12 5v14"/></svg></button><div class="crowd"></div></div><div class="seg"><i></i><button data-s="1">Sharing one phone</button><button data-s="0">A phone each</button></div></div><div class="games">${GAMES.map((g,n)=>`<button class="game" data-g="${g[0]}" style="--k:${g[1]};--o:${g[2]};--n:${n}"><b>${g[4]}</b><small></small><img src="img/t-${g[3]}.webp" alt=""></button>`).join('')}</div><div class="tell" aria-live="polite" hidden></div>`,'#A3145A','party'); fit=()=>{};
 const paint=()=>{ $('output',p).textContent=many; const C=$('.crowd',p); while(C.children.length>many) C.lastChild.remove(); while(C.children.length<many) C.insertAdjacentHTML('beforeend',`<img src="${PIECE(CROWD[C.children.length])}" alt="">`); $('.seg',p).classList.toggle('b',!share); $$('[data-s]',p).forEach(b=>b.setAttribute('aria-pressed',(b.dataset.s==='1')===share)); const G=$('.games',p);
  GAMES.forEach(g=>{ const e=$(`[data-g="${g[0]}"]`,p), right=(g[8]==='each')!==share, ok=right&&many>=g[6]&&many<=g[7]; e.classList.toggle('fit',ok); e.hidden=!right; $('small',e).textContent=ok?'':many<g[6]?`Needs ${g[6]} or more`:`Up to ${g[7]}`; }); };
 const tell=id=>{ sel=id; const g=GAMES.find(x=>x[0]===id), T=$('.tell',p); $$('.game',p).forEach(e=>e.classList.toggle('sel',e.dataset.g===id)); T.hidden=false; T.innerHTML=`<b>${g[4]}</b>${g[5]}${g[8]?'':' Works without internet.'}`; if(!calm) T.animate([{transform:'translateY(16px)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'}); };
 p.addEventListener('click',e=>{ const n=e.target.closest('[data-n]'), s=e.target.closest('[data-s]'), g=e.target.closest('[data-g]'); if(n){ many=Math.max(1,Math.min(8,many+ +n.dataset.n)); paint(); } if(s){ share=s.dataset.s==='1'; paint(); tell(share?'show':'each'); } if(g) tell(g.dataset.g); }); paint(); setTimeout(()=>p.isConnected&&tell(share?'show':'each'),calm?0:900); }

app.addEventListener('click',e=>{ const g=e.target.closest('[data-go]'), h=e.target.closest('[data-home]'); const P=$$('.page').pop(); if(e.target.closest('.page')!==P) return; if(g) go(g.dataset.go); else if(h) go(P.back||'front'); });
addEventListener('keydown',e=>{ const P=$$('.page').pop(); if(e.key==='ArrowRight') P.step?.(1); else if(e.key==='ArrowLeft') P.step?.(-1); else if(e.key==='Escape') go(P.back||'front'); });
addEventListener('resize',()=>{ fit(); perch(calm?0:620); }); addEventListener('hashchange',()=>{ const h=location.hash.slice(1)||'front'; if(h!==at.page) go(h); });
const hot=window.claude?.hot; hot?.snapshot(()=>at); const boot=d=>{ at=d?.page?d:{page:location.hash.slice(1)||'front',step:0}; draw(); }; hot?.ready?hot.ready(boot):boot(hot?.data);
