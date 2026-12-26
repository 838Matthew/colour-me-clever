// Pick your rounds: an evening of short rounds, each one a different kind of game, then one last question with your own paint at stake.
import { SAYINGS, LINES, PUNS, LOANS, ODD, ORDER, CLOSEST } from './extra.js';
import { NUMBERS } from './numbers.js';
import { AT, COLS, ROWS } from './pics.js';
import { SPECIAL } from './special.js';
import { whatOf, stepsOf, stepsHtml } from './steps.js';
import { PATTER } from './patter.js';
import { countdown, clockFace } from './timer.js';
import { ease, needsEyes } from './ease.js';
import { hold } from './spoon.js';

const LEVELS=[['Gentle','Everyone can join in'],['Mixed','A bit of everything'],['Fiendish','You did ask']];
const MOST=6;

export function makeShow(K){
  const {hostAt,BACK,luckySpin,$,$$,esc,shuffle,pick,wait,store,stage,Sound,screen,onTap,wash,castById,CAST,pauseBtn,lineUp,roll,when,haptic,list,reduced,tk,sizeQ,Bag,BANK,SUBJECTS,hue,mark,byTaste,votes,voteOn,deal,table,countIn,getReady,clocks,Voice,faceOf,num,cap,splitPaint,festive,Know}=K;
  const byId=Object.fromEntries([...BANK,...NUMBERS].map(q=>[q.id,q])), GUESSES=[...NUMBERS.map(q=>[q.id,q.n,q.u]),...CLOSEST], plural=(n,w)=>`${num(n)} ${w}${n===1?'':'s'}`, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

  /* ------------------------------------------------------------------ the rounds. secs: about how long one question takes, with n of you */
  const R={
    scene:{name:'Making a Scene',c:'#C2185B',img:'t-scene',secs:()=>42,play:acted},
    film:{name:'Wooden Acting',c:'#0A6CC4',img:'r-film',secs:()=>42,play:acted},
    acts:{name:'So to Speak',c:'#0B7F62',img:'r-acts',secs:()=>32,play:acted},
    saying:{name:'Picture sayings',c:'#F4560F',img:'r-saying',secs:()=>26,play:saying},
    tune:{name:'Rings a Bell',c:'#B3261E',img:'r-tune',secs:()=>34,play:tune},
    under:{name:'Under the Paint',c:'#1F7A8C',img:'r-under',secs:()=>32,play:under},
    pun:{name:'Pun intended',c:'#E0A400',on:'#2B2000',img:'r-pun',secs:()=>40,play:pun},
    line:{name:'Finish the line',c:'#6A2CE0',img:'r-line',secs:()=>26,play:line},
    odd:{name:'Odd one out',c:'#0B9460',img:'r-odd',secs:()=>40,play:odd},
    close:{name:'Closest wins',c:'#1668EE',img:'r-close',secs:n=>24+8*n,play:close},
    order:{name:'Put them in order',c:'#0FA99C',img:'r-order',secs:()=>38,each:1,play:order},
  };
  R.pot={name:'Pot Luck',c:'#5B2BD6',img:'r-pot',secs:()=>56,each:1,play:pot};
  R.tea={name:'A Cup of Rosie Lee',c:'#D9477E',img:'f-rosie',secs:()=>44,play:tea};
  // specialist rounds: only when somebody picks them, never by surprise
  R.hp={name:'Harry Potter',c:'#14603F',img:'r-hp',secs:()=>44,side:true,play:special};
  R.mv={name:'Marvel',c:'#D7261E',img:'r-mv',secs:()=>44,side:true,play:special};
  SUBJECTS.forEach((s,c)=>R['s'+c]={name:s,c:hue(c),on:hue(c)==='#FFC400'?'#2B2000':'#FFFFFF',img:'s-'+c,secs:()=>44,cat:c,play:subject});
  const KEYS=Object.keys(R), SIDE=KEYS.filter(k=>R[k].side), MAIN=KEYS.filter(k=>!R[k].side), count=(k,G)=>R[k].each?Math.ceil(G.len/G.players.length)*G.players.length:G.len;
  const paper=r=>({id:'round-'+r.c,c:r.c,deep:dark(r.c,.46),on:r.on||'#FFFFFF'}), dark=(h,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-t)).toString(16).padStart(2,'0')).join('');
  const mins=(keys,G,bet)=>Math.max(3,Math.round((keys.reduce((s,k)=>s+R[k].secs(G.players.length)*count(k,G)+32,0)+(bet?70:0)+30)/60));

  /* ------------------------------------------------------------------ how hard. Gentle and Fiendish still slip in one of the next size up or down, to keep it lively, and Mixed leaves the hardest ones out */
  const levelNow=(S,i)=>S.level===0?1:S.level===2?(i%4===0?2:3):[1,1,2,1][i%4];
  const suits=(S,i)=>{ const l=levelNow(S,i); return x=>{ const v=typeof x[x.length-1]==='number'?x[x.length-1]:x[3]; return l===1?v===1:l===3?v>=2:v<=2; }; };

  // for the shouting rounds, which are hard enough already: only things everybody knows, and now and then one that most people do. Fiendish has the rest
  const famous=(S,i)=>S.level===2?(l=>l>=2):S.level===1&&i%4===2?(l=>l===2):(l=>l===1);

  /* ------------------------------------------------------------------ choosing */
  // tonight's rounds, dealt out by luck. Play them, deal again, or pick your own
  async function tonight(G){
    let quick=store.get('quick',false); const sizes=()=>{ G.len=quick?2:3; return surprise(quick?3:4,quick&&G.players.length>3); };
    for(let keys=sizes();;){ const level=store.get('level',1); stage.clear(); stage.dressSet(null); wash('vi');
      const v=await screen('wide tonight',`<div class="top"><span class="tag" data-n></span></div><h1 class="big">Tonight’s rounds</h1><p class="lede">Get one right and win a coat of paint. The most paint wins.</p><div class="seg glass" style="--n:2;--at:${quick?0:1}"><span class="thumb"></span><button class="press" data-q="1" aria-pressed="${quick}"><span>Quick game</span></button><button class="press" data-q="0" aria-pressed="${!quick}"><span>Full game</span></button></div><div class="deals"></div><div class="row"><button class="alt glass press" data-v="deal" data-snd="swap"><span>Deal again</span></button><button class="alt glass press" data-v="own"><span>Pick our own</span></button></div><button class="go press" data-v="play"><span>Play</span></button>`,(el,done)=>{
        const show=()=>{ $('[data-n]',el).textContent=`About ${mins(keys,G,true)} minutes`; $('.deals',el).innerHTML=keys.map((k,i)=>`<div class="deal" style="--k:${R[k].c};--ko:${R[k].on||'#fff'};--d:${i}"><img src="img/${R[k].img}.webp" alt="" draggable="false"><span><b>${esc(R[k].name)}</b><small>${esc(whatOf(k))}</small></span></div>`).join(''); keys.forEach((_,i)=>when(120+i*130,()=>el.isConnected&&Sound.play('pick',i))); };
        $$('[data-q]',el).forEach(b=>onTap(b,()=>{ if(quick===(b.dataset.q==='1')) return; quick=!quick; store.set('quick',quick); $('.seg',el).style.setProperty('--at',quick?0:1); $$('[data-q]',el).forEach(x=>x.setAttribute('aria-pressed',x===b)); keys=sizes(); show(); }));
        onTap($('[data-v=deal]',el),()=>{ const was=keys; for(let i=0;i<8;i++){ keys=sizes(); if(!keys.some(k=>was.includes(k))) break; } show(); }); $$('[data-v=own],[data-v=play]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))); show();
      },{spot:{arrange(){}},back:!G.link}); if(v===BACK) return BACK; if(v==='play') return {keys,level,bet:true,r:0,i:0,dealt:1}; G.len=3; const own=await choose(G); if(own!==BACK) return own; }
  }
  async function choose(G){
    let on=[...(store.get('rounds',[]).filter(k=>R[k]))].slice(0,MOST), level=store.get('level',1), bet=store.get('bet',true); if(on.length<2) on=surprise(3); stage.clear(); stage.dressSet(null); wash('vi');
    return screen('wide rounds',`<div class="top"><span class="tag" data-n></span></div><h1 class="big">Pick your rounds</h1><div class="kinds shelf">${(ease.on?[['Good to listen to',MAIN.filter(k=>!needsEyes(k))],['These need good eyesight',MAIN.filter(needsEyes)],['Specialist rounds',SIDE]]:[['',MAIN],['Specialist rounds',SIDE]]).map(([h,L])=>(h?`<h2>${h}</h2>`:'')+L.map(k=>`<button class="kind press" style="--k:${R[k].c};--ko:${R[k].on||'#fff'}" data-k="${k}" data-snd="pick" aria-pressed="false"><img src="img/${R[k].img}.webp" alt="" draggable="false" loading="lazy"><span>${esc(R[k].name)}</span><b class="nth"></b></button>`).join('')).join('')}</div>
      <div class="seg glass three" style="--n:3;--at:${level}"><span class="thumb"></span>${LEVELS.map(([t,d],i)=>`<button class="press" data-l="${i}" aria-pressed="${i===level}"><span>${t}</span></button>`).join('')}</div>
      <div class="row ask-row"><button class="alt glass press" data-any data-snd="swap"><span>Surprise us</span></button><button class="go press" data-ok><span></span></button></div>`,(el,done)=>{
      const go=$('[data-ok] span:last-child',el), tag=$('[data-n]',el);
      const show=()=>{ $$('[data-k]',el).forEach(b=>{ const i=on.indexOf(b.dataset.k); b.setAttribute('aria-pressed',i>=0); $('.nth',b).textContent=i>=0?i+1:''; }); $('[data-ok]',el).disabled=!on.length; go.innerHTML=on.length?`Play<small>about ${mins(on,G,bet)} minutes</small>`:'Pick one'; tag.textContent=!on.length?'As many as six':on.length===MOST?'Six rounds, that’s the lot':`${cap(plural(on.length,'round'))}, in this order`; };
      $$('[data-k]',el).forEach(b=>onTap(b,()=>{ const k=b.dataset.k, i=on.indexOf(k); if(i>=0) on.splice(i,1); else if(on.length<MOST) on.push(k); else { b.classList.add('shudder'); setTimeout(()=>b.classList.remove('shudder'),450); return; } show(); }));
      $$('[data-l]',el).forEach(b=>onTap(b,()=>{ level=+b.dataset.l; $('.seg',el).style.setProperty('--at',level); $$('[data-l]',el).forEach(x=>x.setAttribute('aria-pressed',x===b)); }));
      onTap($('[data-any]',el),()=>{ on=surprise(on.length>2?on.length:3); show(); $(`[data-k="${on[0]}"]`,el)?.scrollIntoView({block:'nearest',behavior:reduced?'auto':'smooth'}); });
      // the last row in view is always cut through the middle, so it's plain there are more below
      requestAnimationFrame(()=>{ const s=$('.shelf',el), b=s.getBoundingClientRect(); if(!el.isConnected||s.scrollHeight<s.clientHeight+20) return; const cut=[...new Set($$('.kind',s).map(k=>Math.round(k.getBoundingClientRect().top+k.offsetHeight*.5)))].filter(y=>y<=b.bottom).pop(), row=$('.kind',s).offsetHeight; if(cut&&b.bottom-cut<row*1.1&&(b.bottom-cut>row*.28)) s.style.marginBottom=Math.round(b.bottom-cut)+'px'; });
      onTap($('[data-ok]',el),()=>{ store.set('rounds',on); store.set('level',level); done({keys:on,level,bet,r:0,i:0}); }); show();
    },{spot:{arrange(){}},back:true});
  }
  // a good evening: something daft, something to know, and never two of a kind next to each other
  function surprise(n,brisk){ const odd=shuffle(MAIN.filter(k=>R[k].cat==null&&!(brisk&&R[k].each)&&!(ease.on&&needsEyes(k)))), subj=byTaste(SUBJECTS.map((_,c)=>c)).map(c=>'s'+c), out=[]; for(let i=0;i<n;i++) out.push((i%2||!odd.length?subj:odd).shift()); return out; }

  /* ------------------------------------------------------------------ a round's own moment */
  async function title(G,S,k){
    const r=R[k], last=S.r===S.keys.length-1&&S.keys.length>1, p=pick(G.players); stage.clear(); wash(paper(r)); const a=stage.add(p.id,{x:2.8,fill:p.coats/G.full()});
    await screen('hand opening debut',`<div class="top"><span class="tag">${last?'Last round':S.keys.length<2?'One round':`Round ${num(S.r+1)} of ${num(S.keys.length)}`}</span>${pauseBtn}</div><div class="spot"><img class="round-pic" src="img/${r.img}.webp" alt="" draggable="false"></div><h1 class="huge" data-fit2>${esc(r.name)}</h1><p class="what">${esc(whatOf(k))}</p>${stepsHtml(stepsOf(k,!!G.link))}<button class="go press" data-ok><span>Let’s go</span></button>`,(el,done)=>{ shrink($('[data-fit2]',el)); Sound.play('crown'); a.leap(.72,.2,{t:.6,up:.7,then:()=>{ Sound.play('land'); a.cheer(); }}); hostAt(-.98,1.5); onTap($('[data-ok]',el),()=>done()); onTap($('.spot',el),()=>{ Sound.play('wood'); a.spin(1); }); },{spot:{tall:4.3,wide:3.5,set:'shop'},say:[...S.r||S.met?[]:[Voice.any('hello')],last?Voice.any('last'):PATTER.round[S.r]]});
  }
  // two lines at most, whatever the words
  const shrink=(h,lines=2)=>{ h.style.overflowWrap='normal'; h.style.wordBreak='normal'; let s=parseFloat(getComputedStyle(h).fontSize); while(s>30&&(h.scrollWidth>h.clientWidth+1||h.offsetHeight>s*.92*lines+10)){ s-=2; h.style.fontSize=s+'px'; } };
  const tagOf=k=>['line','odd','order'].includes(k)?R[k].name:whatOf(k);
  const topTag=(G,S,k)=>`<div class="top"><span class="tag">${esc(tagOf(k))}, ${S.i+1} of ${count(k,G)}</span>${pauseBtn}</div>`;
  const give=(p,n,why)=>{ if(p.boost&&why){ n*=2; p.boost=0; p.lucky=1; } p.coats+=n; if(why){ p.st=p.st||{}; p.st[why]=(p.st[why]||0)+1; } };
  // on one screen the clock runs here; with phones, the big screen keeps the time for everybody
  const face=()=>clocks()?clockFace:'', run=(el,secs,end,o)=>clocks()?countdown(el,secs,end,o):{stop(){},more(){}};
  const good=p=>stage.burst(0,1.6,[castById[p.id].c,'#FFFFFF'],46);

  // when the first round starts without its title, he still says hello
  const opener=S=>{ if(!S.dealt||S.r||S.i||S.met) return []; S.met=1; return [Voice.any('hello')]; };
  /* ------------------------------------------------------------------ hold up your fingers */
  async function fingers(G,S,k,q,{keep=false,tag,who=G.players,swap='Swap it',say=opener(S)}={}){ if(G.link) return onPhones(G,S,k,q,{tag,who,say});
    let order=shuffle(q.o.map((t,i)=>({t,ok:i===0}))); if(q.o.every(t=>/^[\d,.]+\D*$/.test(t))) order.sort((a,b)=>parseFloat(a.t.replace(/,/g,''))-parseFloat(b.t.replace(/,/g,'')));
    const spot=lineUp(who.map(p=>Object.assign(p,{goal:G.full()})),{under:8,set:q.c,host:true}), first=!store.get('fingers',0); who.forEach((p,i)=>when(i*90,()=>p.actor.think()));
    const v=await screen('ask party',`${tag||topTag(G,S,k)}${face()}<div class="spot"></div>${first?'<p class="lede soft">Pick a number. On my count, hold up that many fingers.</p>':''}<h1 class="q">${esc(q.q)}</h1><div class="answers cascade">${order.map((o,i)=>`<div class="ans glass"><b>${i+1}</b><span>${esc(o.t)}</span>${tk}</div>`).join('')}</div>
      <div class="tools"><div class="row ask-row">${keep?'':`<button class="alt glass press" data-swap><span>${swap}</span></button>`}<button class="go press" data-up><span>Fingers up</span></button></div><button class="go press lockin" data-show><span>Show the answer</span></button></div><div class="count" aria-live="assertive" hidden></div>`,(el,done)=>{ sizeQ(el); let busy=false;
        const up=async()=>{ if(busy) return; busy=true; T.stop(); store.set('fingers',1); $('.row',el).style.visibility='hidden'; stage.dim(.35); await countIn(el,'Fingers up!',{jump:()=>who.forEach(p=>p.actor.jump(2.2))}); who.forEach(p=>p.actor.cheer()); stage.dim(0); $('.row',el).hidden=true; $('.tools',el).classList.add('ready'); }, T=run(el,first?32:25,up,{until:3});
        const sw=$('[data-swap]',el); if(sw) onTap(sw,()=>{ if(!busy){ T.stop(); Sound.play('swap'); done('swap'); } });
        onTap($('[data-up]',el),up);
        onTap($('[data-show]',el),async()=>{ $('.tools',el).style.visibility='hidden'; $$('.ans',el)[order.findIndex(o=>o.ok)].classList.add('right'); Sound.play('right'); await wait(1500); done('ok'); });
      },{spot,say});
    if(v==='swap') return 'swap';
    const right=await mark(G,q,order,who); return right;
  }
  // the same question with the answers on everybody's phone
  async function onPhones(G,S,k,q,{tag,who,say=[]}){
    const order=shuffle(q.o.map((t,i)=>({t,ok:i===0}))); if(q.o.every(t=>/^[\d,.]+\D*$/.test(t))) order.sort((a,b)=>parseFloat(a.t.replace(/,/g,''))-parseFloat(b.t.replace(/,/g,'')));
    let spot=lineUp(who.map(p=>Object.assign(p,{goal:G.full()})),{under:8,set:q.c,host:true}); who.forEach((p,i)=>when(i*90,()=>p.actor.think()));
    const got=await screen('ask party linked',`${tag||topTag(G,S,k)}${clockFace}<div class="spot"></div><h1 class="q">${esc(q.q)}</h1><div class="answers cascade">${order.map((o,i)=>`<div class="ans glass"><b>${i+1}</b><span>${esc(o.t)}</span>${tk}</div>`).join('')}</div><div class="tools"><p class="lede note">Answer on your phones.</p></div>`,(el,done)=>{ sizeQ(el); G.link.collect(el,{pad:'four',ask:q.q,o:order.map(o=>o.t)},who,who.some(p=>p.t)?50:32,p=>{ p.actor.jump(1.4); p.actor.nervous(); }).then(async g=>{ Sound.play('suspense'); stage.dim(.35); await wait(900); stage.dim(0); if(!el.isConnected) return; $('.note',el).style.visibility='hidden'; $$('.ans',el)[order.findIndex(o=>o.ok)].classList.add('right'); const ok=who.filter(p=>order[g[p.pid]]?.ok); Sound.play(ok.length?'right':'wrong'); who.forEach(p=>ok.includes(p)?p.actor.happy():p.actor.oops()); await wait(1900); done(g); }); },{spot,say});
    const right=who.filter(p=>order[got[p.pid]]?.ok); spot=lineUp(who,{under:8,set:q.c,host:true}); who.forEach((p,i)=>when(200+i*90,()=>right.includes(p)?p.actor.happy():p.actor.shrug()));
    await screen('tale marking linked',`<div class="top"><span class="tag">${right.length?right.length===who.length?'Everybody got it':`${esc(list(right.map(p=>p.name)))} got it`:'Nobody got it'}${right.some(p=>p.boost)?`. Double for ${esc(right.find(p=>p.boost).name)}`:''}</span>${pauseBtn}</div><div class="spot"></div><h1 class="big" data-a>${esc(q.o[0])}</h1><div class="story glass">${q.s?`<p class="lede">${esc(q.s)}</p>`:''}${q.src?`<p class="src">Checked against ${esc(q.src)}.</p>`:''}</div><button class="go press" data-ok><span>${!k&&/practice/.test(tag||'')?'Now for real':S.i+1<(k?count(k,G):1)?'Next one':'See the paint'}</span></button>`,(el,done)=>{ shrink($('h1',el),2); onTap($('[data-ok]',el),()=>done()); },{spot,say:[Voice.any(!right.length?'none':right.length===who.length&&who.length>1?'all':'some'),Voice.any('answer')]});
    return right;
  }
  // the very first time anybody plays on this phone or TV: one question that doesn't count, so nobody loses paint finding out how it works
  const TRY={q:'Who’s your host tonight?',o:['A dog in a hat','A goldfish','A giraffe','The King'],s:'That’s Jose. He’s a puppy, so be nice to him.',c:null};
  async function practice(G,S){ if(store.get('fingers',0)||!S.bet&&!S.keys.some(k=>/^s\d|^(tea|hp|mv|pot|pun|odd)$/.test(k))) return; const hi=opener(S); wash('vi'); await fingers(G,S,null,{...TRY},{tag:`<div class="top"><span class="tag">A practice one. No points</span>${pauseBtn}</div>`,swap:'Skip this',say:[...hi,Voice.any('try')]}); Voice.chip('trydone'); store.set('fingers',1); }
  async function ask(G,S,k,draw){
    let got, q; do{ got=await fingers(G,S,k,q=draw()); }while(got==='swap'); Bag.beaten=!got.length; Know.table(G.players,got,{q:R[k]?.side?null:q.id,c:R[k]?.side?null:q.c,k:R[k].cat==null?k:null,l:q.l||1}); const solo=got.length===1&&G.players.length>2; got.forEach(p=>give(p,solo?2:1,solo?'solo':'right')); }
  function subject(G,S,k){ return ask(G,S,k,()=>Bag.draw(R[k].cat,Bag.next(0,S.level===1&&Know.stuck(G.players)?0:S.level))); }
  // her own round: the questions marked for it, whichever subject they're from, and none again until they've all been used
  const cosy=BANK.filter(q=>q.t);
  function tea(G,S,k){ return ask(G,S,k,()=>{ const q=deal('tea',cosy,x=>S.level===2||x.l===1||S.i%4===2); Bag.used.add(q.id); store.set('used',[...Bag.used]); return q; }); }
  function special(G,S,k){ return ask(G,S,k,()=>deal(k,SPECIAL[k],x=>S.level===2?x.l>=2:S.level===1?x.l===1+S.i%2:x.l===1)); }
  function pun(G,S,k){ return ask(G,S,k,()=>{ const [q,a,not]=deal('pun',PUNS,suits(S,S.i)); return {q,o:[a,...shuffle(LOANS.filter((_,i)=>!not.includes(i))).slice(0,3)],s:'',c:9}; }); }
  function odd(G,S,k){ return ask(G,S,k,()=>{ const [o,s,src]=deal('odd',ODD,suits(S,S.i)); return {q:'Which is the odd one out?',o,s,src,c:9}; }); }

  /* ------------------------------------------------------------------ pot luck: a wheel for each of you, and now and then a twist. [what it says, how it works, what it does, good news or bad] */
  const TWISTS=[['Double paint!',()=>'Get this right and it’s four coats.',{worth:4},1],['A free coat!',p=>`Straight onto ${p.name}, for doing nothing at all.`,{free:1},1],['A soft one','The gentlest question in the pot.',{level:1},1],['A stinker','It’s a hard one. Three coats, if you can.',{level:3,worth:3},-1],['A nasty drip',p=>`One coat slides off ${p.name}. Nothing personal.`,{free:-1},-1],['Swapsies!',(p,o)=>`${o.name} ${o.t&&/s$/.test(o.name)?'take':'takes'} this one instead.`,{swap:1},0],['Open pot!','Everybody who gets it right wins two coats.',{all:1},0]];
  async function pot(G,S,k){
    let p=G.players[S.i%G.players.length], worth=2, all=false, level=0; stage.clear(); wash(paper(R[k])); p.actor=stage.add(p.id,{tone:p.tone,x:0,fill:p.coats/G.full()}); const c=await luckySpin(p,`${R[k].name}, ${S.i+1} of ${count(k,G)}`);
    if(Math.random()<.62){ const [t,why,does,mood]=pick(TWISTS.filter(x=>x[2].free!==-1||p.coats>0)), o=pick(G.players.filter(x=>x!==p)); stage.clear(); wash(does.swap?o.id:p.id); const a=stage.add(does.swap?o.id:p.id,{tone:(does.swap?o:p).tone,x:0,fill:(does.swap?o:p).coats/G.full()});
      await screen('hand opening twist',`<div class="top"><span class="tag">${esc(p.name)}, on ${esc(SUBJECTS[c])}</span>${pauseBtn}</div><div class="spot"></div><h1 class="huge" data-fit2>${esc(t)}</h1><p class="lede">${esc(typeof why==='string'?why:why(p,o))}</p>`,(el,done)=>{ shrink($('[data-fit2]',el)); Sound.play(mood<0?'suspense':'crown'); when(260,()=>mood<0?a.oops():a.cheer()); if(does.free){ p.coats+=does.free; when(420,()=>{ a.rise(p.coats/G.full(),1.1); Sound.play('pour'); }); } let up=false; const go=()=>{ if(!up){ up=true; done(); } }; onTap(el,e=>{ if(!e.target.closest('button')) go(); }); let left=2900; const t0=setInterval(()=>{ if(!el.isConnected) return clearInterval(t0); if(document.querySelector('#sheet').hidden) left-=100; if(left<=0){ clearInterval(t0); go(); } },100); },{spot:{tall:2.75,wide:2.6}});
      worth=does.worth||worth; level=does.level||0; all=!!does.all; if(does.swap) p=o; }
    let got, q; const tag=`<div class="top"><span class="tag">${all?'Two coats each':`${esc(p.name)}’${p.t&&/s$/.test(p.name)?'':'s'} question, ${num(worth)} coats`}</span>${pauseBtn}</div>`;
    do{ got=await fingers(G,S,k,q=Bag.draw(c,level===1?1:level?3:Bag.next(0,S.level)),{tag}); }while(got==='swap');
    Bag.beaten=!got.length; Know.table(G.players,got,{q:q.id,c:q.c,k:null,l:q.l||1}); if(all) got.forEach(x=>give(x,2,'right')); else if(got.includes(p)) give(p,worth,'right'); else got.forEach(x=>give(x,1,'right'));
  }

  /* ------------------------------------------------------------------ shout it out. Everybody sees the answer first, and then you say who got it. Every bit of help makes it worth less */
  const faces=(P,on='')=>`<div class="crowd guessers n${P.length}">${P.map(o=>`<button class="press" data-p="${o.id}" data-snd="pick" ${on}>${faceOf(o)}${esc(o.name)}</button>`).join('')}</div>`;
  const coats=n=>`${num(n)} coat${n===1?'':'s'}`;
  // what can be asked for, in order: [what the button says, what it does, true if it can be asked for again and again]
  const clueFor=t=>['Clue, please',(el,l)=>{ l.textContent=t; l.classList.add('told'); Sound.play('letter',4); }];
  const fourOf=L=>['Four to choose from',(el)=>{ const f=$('.four',el); f.innerHTML=L.map(t=>`<span>${esc(t)}</span>`).join(''); el.classList.add('choosing'); f.hidden=false; dispatchEvent(new Event('resize')); Sound.play('letter',2); }];
  // the answer and three neighbours from the same part of the list, none of them more obscure than it has to be
  const four=(L,x)=>{ const i=L.indexOf(x), same=(a,b)=>a.startsWith(b)||b.startsWith(a), ok=y=>!same(y.a,x.a)&&y.l<=Math.max(2,x.l), near=L.filter((y,j)=>Math.abs(j-i)<=16&&(y.part||'')===(x.part||'')&&ok(y)), out=shuffle(near).slice(0,3); while(out.length<3){ const y=pick(L); if(ok(y)&&!out.some(z=>same(z.a,y.a))) out.push(y); } return shuffle([x,...out]).map(y=>y.a); };
  async function shout(G,S,k,{title,body,helps,worth=at=>at?1:2,start,setup,spot={arrange(){}},cls='',every=13,limit=38,hush}){
    const P=G.players, tried=[]; let at=0;
    await screen('scene shout '+cls,`${topTag(G,S,k)}${G.link?clockFace:face()}<h1 class="big">${title}</h1>${body}<p class="lede clue" data-l>${start||(G.link?'Know it? Hit your buzzer.':'Shout it out, then see who’s right.')}</p><div class="four" hidden></div>${G.link?faces(P):''}<div class="row"><button class="alt glass press" data-help data-snd="swap"><span></span></button><button class="go press" data-show><span>Show the answer</span></button></div>`,(el,done)=>{
      const h=$('[data-help]',el), l=$('[data-l]',el), next=()=>{ const x=helps[at]; h.hidden=!x; if(x) $('span:last-child',h).textContent=x[0]; };
      const help=async()=>{ const x=helps[at]; if(!x||h.disabled) return; if(!x[2]) at++; h.disabled=true; if(Voice.on) when(400,()=>{ const f=$$('.four:not([hidden]) span',el); if(el.isConnected) Voice.say(el.classList.contains('choosing')?f.map(s=>[s.textContent+'.',null]):[[l.textContent.replace(/\s{2,}/g,', '),null]]); }); T.more(14); await x[1](el,l); if(!el.isConnected) return; h.disabled=false; next(); };
      const T=G.link?{more(){},stop(){}}:run(el,limit,async()=>{ hush?.(); h.style.visibility=$('[data-show]',el).style.visibility='hidden'; l.textContent='Time’s up'; l.classList.add('told'); Sound.play('tin'); Voice.chip('timeup'); haptic(); await wait(1500); if(el.isConnected&&!el.classList.contains('leave')) done(); });
      next(); setup?.(el,h); onTap(h,help); onTap($('[data-show]',el),()=>{ T.stop(); done(); }); G.link?.shout(el,{ask:title,tried,every,limit,auto:help,hush:()=>{ hush?.(); h.disabled=false; },done}); },{spot});
    return [tried,worth(at)];
  }
  // the answer, and then who got it. Nobody gets any paint until that's been said: with a tap on one phone, by the other phones when there's a TV
  async function told(G,S,k,tried,pts,{answer,story,src='',above='',spot,cls='',setup}){
    const P=G.players, live=!!G.link, next=S.i+1<count(k,G)?'Next one':'See the paint', got=new Set(), won=()=>P.filter(p=>got.has(p)), line=()=>got.size===1&&won()[0].boost?`Double paint! ${cap(coats(pts*2))} for ${won()[0].name}`:got.size?`${cap(coats(pts))} ${got.size>1?'each ':''}for ${list(won().map(p=>p.name))}${won().some(p=>p.boost)?`, and double for ${won().find(p=>p.boost).name}`:''}`:''; Sound.play('chosen');
    if(!spot){ stage.clear(); stage.dressSet(null); }
    await screen('scene answer shouted '+cls,`<div class="top"><span class="tag" data-t>The answer</span>${pauseBtn}</div>${above}<div class="spot"></div><h1 class="big">${esc(answer)}</h1><div class="story glass"><p class="lede">${esc(story)}</p>${src?`<p class="src">${esc(src)}</p>`:''}</div>${live?'<div class="verdict"><p></p><button class="alt glass press" data-no><span>No</span></button><button class="go press" data-yes><span>Yes</span></button></div>':`<p class="lede gotit" data-w>Who got it?</p>${faces(P,'aria-pressed="false"')}`}<button class="go press" data-ok ${live?'hidden':''}><span>${live?next:'Nobody got it'}</span></button>`,(el,done)=>{ shrink($('h1',el),3); if(spillsBy(el)){ $('.src',el)?.remove(); if(spillsBy(el)) el.classList.add('tight'); } setup?.(el); const ok=$('[data-ok]',el); onTap(ok,()=>done());
      $$('[data-p]',el).forEach(b=>onTap(b,()=>{ const p=P.find(x=>x.id===b.dataset.p); if(got.delete(p)) Sound.play('swap'); else { got.add(p); Sound.play('right'); haptic(); good(p); } b.setAttribute('aria-pressed',got.has(p)); $('[data-w]',el).textContent=line()||'Who got it?'; $('span:last-child',ok).textContent=got.size?next:'Nobody got it'; }));
      if(live) (async()=>{ el.dataset.linked=1; for(const p of tried){ if(await G.link.judge(el,p,answer)){ got.add(p); break; } if(!el.isConnected||el.classList.contains('leave')) return; p.st=p.st||{}; p.st.slip=(p.st.slip||0)+1; }
        const [p]=got; Sound.play(p?'right':'wrong'); if(p){ good(p); if(!spot&&!setup) stage.add(p.id,{x:0,tone:p.tone,fill:p.coats/G.full()}).happy(); } $('[data-t]',el).textContent=line()||'Nobody got it'; $('.verdict',el).remove(); ok.hidden=false; delete el.dataset.linked; })(); },{spot:spot||{tall:2.6,wide:2}});
    got.forEach(p=>give(p,pts,'shout')); Know.table(P,P.filter(p=>got.has(p)),{k});
  }
  const tile=k=>{ const i=AT[k], x=i%COLS, y=Math.floor(i/COLS); return `<i class="pic" style="background-position:${(x/(COLS-1)*100).toFixed(3)}% ${(y/(ROWS-1)*100).toFixed(3)}%"></i>`; };
  async function saying(G,S,k){
    const x=deal('saying',SAYINGS,x=>famous(S,S.i)(x[3])), [a,pics,means]=x, says=SAYINGS.map(y=>({a:y[0],l:y[3]})); stage.clear(); stage.dressSet(null); wash(paper(R[k])); const row=pics.map(tile).join('');
    const [tried,pts]=await shout(G,S,k,{title:'What’s the saying?',cls:'wide',body:`<div class="rebus n${pics.length}" role="img" aria-label="${pics.length} pictures">${row}</div>`,helps:[clueFor(hint(a)),fourOf(four(says,says[SAYINGS.indexOf(x)]))],setup:el=>$$('.pic',el).forEach((p,i)=>{ p.style.setProperty('--d',(.25+i*.34)+'s'); when(300+i*340,()=>p.isConnected&&Sound.play('wood')); })});
    await told(G,S,k,tried,pts,{answer:a,story:means,cls:'wide',above:`<div class="rebus small n${pics.length}">${row}</div>`});
  }
  // the clue for a saying: how many words, and the first letter of each
  const hint=a=>{ const w=a.replace(/[^\p{L}\s’]/gu,'').split(/\s+/); return `${cap(plural(w.length,'word'))}: ${w.map(x=>x[0].toUpperCase()).join('  ')}`; };
  async function line(G,S,k){
    const [start,end,from,more]=deal('line',LINES,x=>famous(S,S.i)(x[x.length-1])); stage.clear(); stage.dressSet(null); wash(paper(R[k]));
    const [tried,pts]=await shout(G,S,k,{title:'How does it go on?',cls:'wide',body:`<div class="card-spot"><blockquote class="quote">${esc(start)}</blockquote></div>`,helps:[clueFor(hint(end))],setup:el=>fillQuote($('.quote',el))});
    await told(G,S,k,tried,pts,{answer:end[0].toUpperCase()+end.slice(1),story:more,src:from,cls:'wide',above:`<p class="lede was">${esc(start)}</p>`});
  }
  const fillQuote=q=>{ let s=innerWidth>=760?Math.min(100,innerWidth*(innerWidth>innerHeight?.052:.08)):Math.min(58,innerWidth*.125); do{ q.style.fontSize=s+'px'; s-=2; }while(s>22&&(q.scrollHeight>q.parentNode.clientHeight+1||q.scrollWidth>q.clientWidth+1)); };
  async function acted(G,S,k){
    const [{Drama},{ACTED,listOf,sceneOf}]=await Promise.all([import('./drama.js'),import('./acted.js')]), L=await listOf(k), x=deal(k,L,y=>famous(S,S.i)(y.l)), s=sceneOf(k,x), D=new Drama(stage), spot={arrange:(r,now)=>D.fit({x:r.left,y:r.top,w:r.width,h:r.height},now)}; stage.clear(); stage.dim(0); wash({id:s.id,c:s.c,deep:s.deep,on:s.on||'#FFFFFF'}); D.play(s);
    const [tried,pts]=await shout(G,S,k,{title:ACTED[k].ask,cls:'acting',body:'<div class="spot"></div>',helps:[clueFor(s.tag),fourOf(four(L,x))],spot}); await told(G,S,k,tried,pts,{answer:s.a,story:s.story,src:s.from?`Checked against ${s.from}.`:s.facts||'',cls:'acting',spot}); stage.clear();
  }
  const quick=n=>`Name it now for ${coats(n)} of paint.`;

  /* ------------------------------------------------------------------ rings a bell: every note of the tune has its own piece, lowest on the left, and they jump when they're played */
  async function tune(G,S,k){
    const {TUNES,notesOf}=await import('./tunes.js'), T=deal('tune',TUNES,t=>famous(S,S.i)(t.l)&&(!t.xmas||festive())), N=notesOf(T), P=G.players, pitches=[...new Set(N.map(n=>n[1]))].sort((a,b)=>a-b);
    const cut=(sec,few)=>{ let i=N.findIndex(n=>n[0]>sec); if(i<0) i=N.length; return Math.min(N.length,Math.max(few,i)); }, STOPS=[cut(1.9,5),cut(4.8,9),N.length], at=[0,1,2].filter(i=>i===2||STOPS[i]<STOPS[2]-2);
    const band=shuffle(CAST.filter(c=>!P.some(p=>p.id===c.id))).slice(0,pitches.length).map(c=>({id:c.id,coats:1,goal:1})); stage.clear(); stage.dressSet(null); wash(paper(R[k])); let run=0;
    // plays the first n notes, and says when it has finished
    const strike=n=>{ const me=++run, t0=performance.now(); let i=0; return new Promise(ok=>{ const f=()=>{ if(me!==run) return ok(false); const t=(performance.now()-t0)/1000; while(i<n&&N[i][0]<=t){ const [w,m]=N[i++], b=band[pitches.indexOf(m)%band.length].actor; if(t-w<.25){ Sound.tone(m); if(b&&stage.actors.includes(b)) b.jump(reduced?.8:1.9); } } if(i<n) requestAnimationFrame(f); else setTimeout(()=>ok(me===run),Math.min(700,N[n-1][2]*1000)); }; f(); }); };
    const spot=lineUp(band,{under:10}), worth=i=>[3,2,1][at[Math.min(i,at.length-1)]], hear=i=>async(el,l)=>{ l.textContent=quick(worth(i)); await strike(STOPS[at[i]]); };
    const [tried,pts]=await shout(G,S,k,{title:'Name that tune',cls:'tune',body:'<div class="spot"></div>',start:quick(worth(0)),worth,spot,every:5.5,limit:44,hush:()=>run++,
      helps:[...at.slice(1).map((_,i)=>['More notes',hear(i+1)]),clueFor(T.clue),fourOf(four(TUNES,T)),['Play it again',()=>strike(N.length),true]],
      setup:(el,h)=>{ h.disabled=true; when(700,async()=>{ if(el.isConnected&&!el.classList.contains('leave')) await strike(STOPS[at[0]]); h.disabled=false; }); }});
    const here=++run; when(1000,()=>{ if(run===here) strike(N.length); }); await told(G,S,k,tried,pts,{answer:T.a,story:T.about,spot,cls:'tune'}); run++; stage.clear();
  }

  /* ------------------------------------------------------------------ under the paint: it runs off in three goes, and the giveaway goes last */
  const loaded=src=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=src; });
  async function under(G,S,k){
    const [{UNDER},{Wet}]=await Promise.all([import('./under.js'),import('./wet.js')]), x=deal('under',UNDER,y=>famous(S,S.i)(y[5])), [name,clue,about,[n,X,Y,w,h],keep]=x, L=UNDER.map(y=>({a:y[0],l:y[5],part:/paint|draw|print|picture|tapestry/i.test(y[1])?'art':'life'})), sheet=await loaded(`img/under-${n}.webp`); stage.clear(); stage.dressSet(null); wash(paper(R[k]));
    const pic=document.createElement('canvas'); pic.width=w; pic.height=h; pic.getContext('2d').drawImage(sheet,X,Y,w,h,0,0,w,h); const coat=pick(['#E4281B','#1668EE','#FFB800','#0B9460','#C2185B','#6A2CE0','#F4560F']), W=new Wet(pic,coat,keep,Math.random,reduced);
    const worth=i=>[3,2,1][Math.min(i,2)], drip=i=>async(el,l)=>{ l.textContent=quick(worth(i)); Sound.play('pour'); await W.more(); };
    const [tried,pts]=await shout(G,S,k,{title:'What’s under the paint?',cls:'wetpaint',body:'<div class="under-spot"></div>',start:quick(3),worth,every:6,limit:38,
      helps:[['More drips',drip(1)],['More drips',drip(2)],clueFor(clue+'.'),fourOf(four(L,L[UNDER.indexOf(x)]))],
      setup:(el,h)=>{ W.into($('.under-spot',el)); h.disabled=true; when(650,async()=>{ if(el.isConnected&&!el.classList.contains('leave')){ Sound.play('pour'); await W.more(); } h.disabled=false; }); }});
    await told(G,S,k,tried,pts,{answer:name,story:about,cls:'wetpaint',above:'<div class="under-spot"></div>',setup:el=>{ W.into($('.under-spot',el)); when(350,()=>{ if(el.isConnected){ Sound.play('pour'); W.away(); } }); }}); W.drop();
  }

  /* ------------------------------------------------------------------ closest wins. The last to guess has it easiest, so that moves round */
  const say=(n,u)=>u===''&&n>999&&n<2700?String(n):n.toLocaleString('en-GB');
  async function close(G,S,k,E,{tag='The decider',end='See who won',say:verdict=W=>`${list(W.map(p=>p.name))} ${W[0].t&&/s$/.test(W[0].name)?'take':'takes'} it!`}={}){ // E: the people in a decider, for nothing but the crown, or not to get the spoon. They guess in secret
    const [id,n,unit]=deal('close',GUESSES,x=>{ const l=byId[x[0]]?.l||2, v=levelNow(S,S.i); return !!byId[x[0]]&&(!byId[x[0]].d||byId[x[0]].id[0]!=='n'||festive())&&(v===3?l>=2:v===2?l===2:l===1); }), q=byId[id], P=E||G.players, back=E?null:trailing(G), from=E?0:S.i%P.length, top=E?`<div class="top"><span class="tag">${tag}</span>${pauseBtn}</div>`:topTag(G,S,k), L=[...P.slice(from),...P.slice(0,from)], got={}; if(back){ L.push(...L.splice(L.indexOf(back),1)); } stage.clear(); stage.dressSet(null); wash(paper(R[k]));
    await screen('wide guess',`${top}${G.link?clockFace:''}<h1 class="q">${esc(q.q)}</h1><div class="crowd guessers n${L.length}">${L.map(p=>`<button class="press" data-p="${p.id}" data-snd="pick">${faceOf(p)}<em>?</em></button>`).join('')}</div><p class="lede asker"></p><div class="numpad">${[1,2,3,4,5,6,7,8,9,'x',0,'ok'].map(d=>`<button class="press ${d==='ok'?'go':'glass'}" data-d="${d}" ${d==='x'?'aria-label="Rub out"':''}><span>${d==='x'?'⌫':d==='ok'?'OK':d}</span></button>`).join('')}</div>`,(el,done)=>{
      let at=0, v=''; const who=$('.asker',el), ok=$('[data-d=ok]',el); const show=()=>{ const p=L[at]; $$('[data-p]',el).forEach((b,i)=>{ const x=L[i], t=i===at?v:got[x.id]; b.classList.toggle('now',i===at); $('em',b).textContent=t===''||t==null?'?':E&&i!==at?'In':say(+t,unit); }); who.innerHTML=v===''?`${esc(p.name)}, ${E?'don’t let them see':p===back?'you’ve seen theirs. What’s yours?':'what do you think?'}`:`<b>${say(+v,unit)}</b>${unit?' '+esc(unit):''}`; ok.disabled=v===''; };
      $$('[data-d]',el).forEach(b=>onTap(b,()=>{ const d=b.dataset.d; if(d==='x') v=v.slice(0,-1); else if(d==='ok'){ if(v==='') return; got[L[at].id]=+v; const nx=L.findIndex(p=>got[p.id]==null); if(nx<0) return done(); at=nx; v=''; Sound.play('chosen'); } else if(v.length<7) v=v==='0'?d:v+d; show(); }));
      $$('[data-p]',el).forEach((b,i)=>onTap(b,()=>{ if(v!=='') got[L[at].id]=+v; at=i; v=got[L[i].id]!=null?String(got[L[i].id]):''; delete got[L[i].id]; show(); })); sizeQ2($('.q',el),el); show(); if(G.link){ el.classList.add('linked'); const inU=/^(inches|km|miles|miles an hour|pounds|days|Earth days|hours|minutes|seconds|years|million years|feet|metres|tonnes|stone)$/.test(unit)?`, in ${unit}`:''; who.textContent=`Guess on your phones${inU}.`; $$('[data-p]',el).forEach(b=>{ b.inert=true; b.classList.add('now'); }); (async()=>{ const isIn=p=>{ $(`[data-p="${p.id}"] em`,el).textContent='In'; }, first=back?P.filter(p=>p!==back):P, unitly=inU, take=g=>P.forEach(p=>{ if(p.pid in g) got[p.id]=g[p.pid]; });
        if(back) who.textContent=`Everybody except ${back.name}, guess on your phones${unitly}.`; take(await G.link.collect(el,{pad:'num',unit,ask:q.q},first,45,isIn));
        if(back&&el.isConnected){ first.forEach(p=>{ $(`[data-p="${p.id}"] em`,el).textContent=got[p.id]==null?'?':say(got[p.id],unit); }); Sound.play('chosen'); who.textContent=`${back.name}, those are theirs. Now guess on your phone${unitly}.`; take(await G.link.collect(el,{pad:'num',unit,ask:q.q},[back],30,isIn)); }
        P.forEach(p=>{ got[p.id]??=null; }); done(); })(); } },{spot:{arrange(){}}});
    const off=p=>got[p.id]==null?Infinity:Math.abs(got[p.id]-n), best=Math.min(...P.map(off)), won=best<Infinity?P.filter(p=>off(p)===best):[], pts=best===0?3:2, tail=!E?'':!won.length||won.length===P.length?'Another one':typeof end==='function'?end(won):end; if(!E) won.forEach(p=>give(p,pts,'near'));
    const rows=[...P.map(p=>({p,v:got[p.id]})),{v:n,key:1}].sort((a,b)=>(a.v==null)-(b.v==null)||a.v-b.v||(a.key?-1:1));
    await screen('wide ladder',`<div class="top"><span class="tag">${esc(E?tag:R[k].name)}</span>${pauseBtn}</div><p class="asked">${esc(q.q)}</p><h1 class="big">${say(n,unit)}${unit?` <small>${esc(unit)}</small>`:''}</h1><div class="rungs n${rows.length}">${rows.map(r=>r.key?`<div class="rung truth"><span>The answer</span><b>${say(n,unit)}</b></div>`:`<div class="rung glass ${won.includes(r.p)?'won':''}" data-r="${r.p.id}">${faceOf(r.p)}<span>${esc(r.p.name)}</span><b>${r.v==null?'No guess':say(r.v,unit)}</b></div>`).join('')}</div><p class="lede outcome">${!won.length?'Nobody had a guess.':E?(won.length===P.length?`Still level! ${esc(list(won.map(p=>p.name)))} go again.`:esc(verdict(won))):best===0?`${esc(list(won.map(p=>p.name)))}, spot on. Three coats${won.length>1?' each':''}!`:`${esc(list(won.map(p=>p.name)))} ${won.length>2?'are all nearest':won.length>1?'are both nearest':won[0].t&&/s$/.test(won[0].name)?'are nearest':'is nearest'}, so that’s two coats${won.length>1?' each':''}.`}</p><div class="story glass"><p class="lede">${esc(q.s)}</p><p class="src">Checked against ${esc(q.src)}.</p>${votes()}</div><button class="go press" data-ok><span>${tail||(S.i+1<count(k,G)?'Next one':'See the paint')}</span></button>`,(el,done)=>{ voteOn(el,q); $$('.rung',el).forEach((r,i)=>r.style.setProperty('--d',i)); const h=$('h1',el); h.style.visibility='hidden'; Sound.play('suspense'); when(reduced?200:900,()=>{ if(!el.isConnected) return; el.classList.add('shown'); h.style.visibility=''; Sound.play('right'); haptic(); const t=$('.truth',el); t.style.transition='none'; for(const c of ['tight','tighter']) if(spillsBy(el)) el.classList.add(c); t.style.transition=''; }); onTap($('[data-ok]',el),()=>done()); },{spot:{arrange(){}}}); return won;
  }
  // dead level at the end: whoever's nearest takes the crown, and anybody still level goes again
  async function decide(G,W){
    let L=shuffle(W); const v=await screen('wide ready level',`<div class="top"><span class="tag">Dead level</span>${pauseBtn}</div><h1 class="big">${esc(list(W.map(p=>p.name)))}</h1><div class="spot"></div><p class="lede">One number to guess, and the nearest takes the crown.</p><div class="row"><button class="alt glass press" data-v="share"><span>Share it</span></button><button class="go press" data-v="on"><span>Play the decider</span></button></div>`,(el,done)=>{ shrink($('h1',el)); Sound.play('suspense'); when(900,()=>Voice.chip('tie')); W.forEach((p,i)=>when(300+i*160,()=>p.actor?.nervous())); $$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))); },{spot:lineUp(W,{under:10,set:'shop'})});
    if(v!=='on') return W; let blank=0; while(L.length>1&&blank<2){ await getReady('The decider'); const won=await close(G,{i:0,level:0},'close',L); if(won.length) L=won; else blank++; } return L.length>1?W:L;
  }
  // the other end of the table matters as well. The last two, and anybody level with them, guess a number: the nearest is safe, and whoever's left goes home with the wooden spoon
  async function spoon(G){
    const top=Math.max(...G.players.map(p=>p.coats)), low=[...G.players].sort((a,b)=>a.coats-b.coats); if(low.length<3) return; let L=low.filter(p=>p.coats<=low[1].coats&&p.coats<top); if(!L.length) return;
    if(L.length>1){ await screen('wide ready level',`<div class="top"><span class="tag">The wooden spoon</span>${pauseBtn}</div><h1 class="big">${esc(list(L.map(p=>p.name)))}</h1><div class="spot"></div><p class="lede">Nobody wants the spoon. Guess a number, and the nearest is safe.</p><button class="go press" data-ok><span>Fight for it</span></button>`,(el,done)=>{ shrink($('h1',el)); Sound.play('suspense'); when(900,()=>Voice.chip('spoon')); L.forEach((p,i)=>when(300+i*160,()=>p.actor?.nervous())); onTap($('[data-ok]',el),()=>done()); },{spot:lineUp(shuffle(L),{under:10,set:'shop'})});
      let blank=0; while(L.length>1&&blank<2){ await getReady('The wooden spoon'); const n=L.length, won=await close(G,{i:0,level:0},'close',L,{tag:'The wooden spoon',end:W=>n-W.length===1?'Hand over the spoon':'Next guess',say:W=>`${list(W.map(p=>p.name))} ${W.length>1||W[0].t&&/s$/.test(W[0].name)?'are':'is'} safe!`}); if(!won.length||won.length===n) blank++; else { won.forEach(p=>{ p.st=p.st||{}; p.st.safe=1; }); L=L.filter(p=>!won.includes(p)); } } }
    stage.clear(); stage.dressSet(null); wash(L[0].id); G.show.spoon=L.map(p=>p.id); const made=[];
    await screen('hand opening spooned',`<div class="top"><span class="tag">The wooden spoon</span>${pauseBtn}</div><div class="spot"></div><h1 class="huge" data-fit2>${esc(list(L.map(p=>p.name)))}</h1><p class="lede">It’s yours until the next game. Look after it.</p><button class="go press" data-ok><span>Now, the silly prizes</span></button>`,(el,done)=>{ shrink($('[data-fit2]',el));
      L.forEach((p,i)=>{ const a=stage.add(p.id,{tone:p.tone,x:(i-(L.length-1)/2)*1.4,fill:p.coats/G.full()}); made.push(hold(stage,a)); when(500+i*200,()=>a.oops()); when(2100+i*200,()=>a.cheer()); }); when(420,()=>Sound.play('wood')); when(900,()=>Voice.chip('spooned')); onTap($('[data-ok]',el),()=>done()); },{spot:{tall:2.9,wide:1.5+L.length*1.4,set:'shop'}});
    made.forEach(f=>f()); stage.clear();
  }
  const spillsBy=el=>{ const l=el.lastElementChild; return l.offsetTop+l.offsetHeight>el.clientHeight-6; };
  const sizeQ2=(q,el)=>{ let s=Math.min(innerWidth>=760?42:34,innerWidth*.082); do{ q.style.fontSize=s+'px'; s-=1; }while(s>19&&spillsBy(el)); };

  /* ------------------------------------------------------------------ put them in order */
  async function order(G,S,k){
    const p=G.players[S.i%G.players.length], [q,items,src,,ends]=deal('order',ORDER,x=>suits(S,S.i)([0,x[3]])); let L; do L=shuffle(items.map((t,i)=>({t:t[0],v:t[1],i}))); while(L.every((x,i)=>x.i===i)); const [top,low]=ends.split(' to '); stage.clear(); stage.dressSet(null); wash(p.id);
    const res=await screen('wide sorting',`<div class="top"><span class="tag">${esc(p.name)}’${p.t&&/s$/.test(p.name)?'':'s'} go, ${S.i+1} of ${count(k,G)}</span>${pauseBtn}</div>${G.link?clockFace:face()}<h1 class="big">${esc(q)}</h1><p class="end">${esc(top)}</p><div class="stack">${L.map((x,i)=>`<div class="slab press glass" role="button" tabindex="0" data-i="${x.i}"><i class="grip"></i><span>${esc(x.t)}</span><em></em></div>`).join('')}</div><p class="end">${esc(low[0].toUpperCase()+low.slice(1))}</p><p class="lede soft tip">Hold one and drag it up or down.</p><button class="go press" data-ok><span>That’s my order</span></button>`,(el,done)=>{ const box=$('.stack',el), slabs=()=>$$('.slab',box); let held=null, y0=0, busy=false;
      const settle=f=>{ const was=new Map(slabs().map(s=>[s,s.getBoundingClientRect().top])); f(); slabs().forEach(s=>{ if(s===held) return; const d=was.get(s)-s.getBoundingClientRect().top; if(!d) return; s.style.transition='none'; s.style.transform=`translateY(${d}px)`; s.offsetWidth; s.style.transition='transform .28s cubic-bezier(.2,1.3,.4,1)'; s.style.transform=''; }); };
      slabs().forEach(s=>{ s.addEventListener('pointerdown',e=>{ if(busy||held) return; held=s; s.setPointerCapture(e.pointerId); y0=e.clientY; s.style.transition='none'; s.classList.add('held'); haptic(); Sound.play('pick'); });
        s.addEventListener('pointermove',e=>{ if(held!==s) return; let d=e.clientY-y0; const h=s.offsetHeight+10; const swap=(o,dir)=>{ settle(()=>dir>0?o.after(s):o.before(s)); y0+=dir*(h); d=e.clientY-y0; Sound.note(slabs().indexOf(s)*3,.3); }; while(d>h*.55&&s.nextElementSibling) swap(s.nextElementSibling,1); while(d<-h*.55&&s.previousElementSibling) swap(s.previousElementSibling,-1); s.style.transform=`translateY(${d}px) scale(1.03)`; });
        for(const t of ['pointerup','pointercancel']) s.addEventListener(t,()=>{ if(held!==s) return; held=null; s.classList.remove('held'); s.style.transition='transform .3s cubic-bezier(.2,1.3,.4,1)'; s.style.transform=''; Sound.play('wood'); });
        s.addEventListener('keydown',e=>{ const d={ArrowUp:-1,ArrowDown:1}[e.key]; if(!d||busy) return; e.preventDefault(); const o=d<0?s.previousElementSibling:s.nextElementSibling; if(o) settle(()=>d<0?o.before(s):o.after(s)); s.focus(); }); });
      const ok=$('[data-ok]',el), T=G.link?{stop(){}}:run(el,45,()=>{ Sound.play('tin'); ok.click(); }); onTap(ok,async()=>{ if(busy) return done(+ok.dataset.n); busy=true; T.stop(); ok.style.visibility='hidden'; $('.tip',el).textContent=''; const now=slabs().map(s=>+s.dataset.i); let n=0; for(const [i,s] of slabs().entries()){ const right=now[i]===i; n+=right; $('em',s).textContent=items[now[i]][1]; s.classList.add(right?'rightly':'wrongly'); Sound.note(right?i*4:-8,.5); await wait(reduced?150:520); }
        if(n<4){ await wait(600); settle(()=>[...slabs()].sort((a,b)=>a.dataset.i-b.dataset.i).forEach(s=>box.append(s))); } const pts=n===4?3:n===2?1:n; Sound.play(n?'right':'wrong'); $('.tip',el).textContent=n===4?`All four! Three coats for ${p.name}.`:n?`${cap(num(n))} in the right place, so one coat.`:'None in the right place. Bad luck.'; $('span:last-child',ok).textContent=S.i+1<count(k,G)?'Next one':'See the paint'; ok.dataset.n=n===4?3:n?1:0; ok.style.visibility=''; delete el.dataset.linked; });
      if(G.link){ el.classList.add('linked'); $('.tip',el).textContent=`${p.name}, it’s on your phone.`; G.link.collect(el,{pad:'sort',who:p.pid,name:p.name,ask:q,first:top[0].toLowerCase()+top.slice(1)+' to '+low,items:L.map(x=>[x.i,x.t])},[p],60).then(g=>{ const d=String(g[p.pid]||''); if(d.length===5) settle(()=>[...d.slice(1)].forEach(i=>box.append(slabs().find(s=>s.dataset.i===i)))); setTimeout(()=>el.isConnected&&ok.click(),500); }); } },{spot:{arrange(){}}});
    give(p,res,res===3?'neat':''); if(!res){ p.st=p.st||{}; p.st.slip=(p.st.slip||0)+1; }
  }

  /* ------------------------------------------------------------------ one last question, with your own paint on it */
  async function splash(G,S){
    const P=G.players, c=Know.lean([...P].sort((a,b)=>a.coats-b.coats)[0],SUBJECTS.map((_,i)=>i)), most=p=>Math.min(3,p.coats), least=p=>Math.min(1,p.coats), put={}; P.forEach(p=>put[p.id]=least(p)); stage.clear(); stage.dressSet(null); wash(paper(R['s'+c]));
    await screen('wide bets',`<div class="top"><span class="tag">The last splash</span>${pauseBtn}</div><div class="about"><img src="img/s-${c}.webp" alt=""><h1 class="big">One question on ${esc(SUBJECTS[c])}</h1></div><p class="lede">Bet up to three coats. Right, and you win them. Wrong, and they’re gone.</p><div class="stakes n${P.length}">${P.map(p=>`<div class="stake" data-s="${p.id}">${faceOf(p)}<span>${esc(p.name)}<small>${p.t&&/s$/.test(p.name)?'have':'has'} ${p.coats}</small></span>${p.coats?'<button class="round glass press" data-by="-1" aria-label="Less">−</button><b>1</b><button class="round glass press" data-by="1" aria-label="More">+</button><button class="chip glass press" data-all><span>'+(p.coats>=3?'All three':'All in')+'</span></button>':'<em>Nothing to lose, one to win</em>'}</div>`).join('')}</div><button class="go press" data-ok><span>Bets are in</span></button>`,(el,done)=>{ $$('.stake',el).forEach(s=>{ const p=P.find(x=>x.id===s.dataset.s), b=$('b',s); if(!b) return; const set=v=>{ put[p.id]=clamp(v,1,most(p)); b.textContent=put[p.id]; b.classList.remove('pop'); b.offsetWidth; b.classList.add('pop'); s.classList.toggle('mad',put[p.id]===most(p)); }; $$('[data-by]',s).forEach(x=>onTap(x,()=>{ set(put[p.id]+ +x.dataset.by); Sound.note(put[p.id],.3); })); onTap($('[data-all]',s),()=>{ set(most(p)); Sound.play('pour'); }); }); when(800,()=>Voice.chip('bets')); onTap($('[data-ok]',el),()=>done()); if(G.link){ el.classList.add('linked'); $$('.stake b',el).forEach(b=>b.textContent='?'); G.link.collect(el,{pad:'bet',subj:SUBJECTS[c],max:Object.fromEntries(P.map(p=>[p.pid,most(p)]))},P,45,p=>{ const b=$(`[data-s="${p.id}"] b`,el); if(b) b.textContent='In'; }).then(async g=>{ P.forEach(p=>{ put[p.id]=clamp(g[p.pid]||1,least(p),most(p)); }); for(const p of P){ const b=$(`[data-s="${p.id}"] b`,el); if(!el.isConnected) return; if(!b) continue; b.textContent=put[p.id]; b.classList.add('pop'); Sound.note(put[p.id],.5); await wait(reduced?200:620); } await wait(1100); done(); }); } },{spot:{arrange(){}}});
    await getReady('The last splash'); let got; do{ got=await fingers(G,S,null,Bag.draw(c,S.level===2?2:1),{keep:true,tag:`<div class="top"><span class="tag">The last splash</span>${pauseBtn}</div>`}); }while(got==='swap');
    P.forEach(p=>{ p.was=p.coats; const v=put[p.id]; if(got.includes(p)){ p.coats+=v||1; p.st=p.st||{}; p.st.splash=Math.max(p.st.splash||0,v||1); } else { p.coats-=v; p.st=p.st||{}; p.st.spill=Math.max(p.st.spill||0,v); } }); S.done=1; G.save();
    await table(G,got.length===P.length?'Everybody wins their bet':got.length?`${list(got.map(p=>p.name))} ${got.length>1?'win their':got[0].t&&/s$/.test(got[0].name)?'win the':'wins the'} bet`:'Splat. Everybody loses',{tag:'The last splash',next:G.players.length>2?'And now, the bottom':'Now, the silly prizes'});
  }

  /* ------------------------------------------------------------------ silly prizes: one each, and nobody goes without */
  async function prizes(G){
    const {EARNED,cite,SHAPE,PIECE,KIND}=await import('./prizes.js'), P=G.players, L=[...P].sort((a,b)=>b.coats-a.coats), left=new Set(P), won=new Map(), table=EARNED.map(z=>({z,by:P.filter(p=>p.st?.[z[0]]).sort((a,b)=>b.st[z[0]]-a.st[z[0]])}));
    // whoever could only win one thing gets first pick of it
    while(left.size){ let best=null; for(const t of table) if(!t.gone) for(const p of t.by) if(left.has(p)){ const s=(t.by[0]===p?4:0)-table.filter(x=>!x.gone&&x.by.includes(p)).length+Math.random()*2; if(!best||s>best.s) best={s,t,p}; break; } if(!best) break; best.t.gone=1; left.delete(best.p); won.set(best.p,[pick(best.t.z[1]),cap(cite(best.t.z,best.p.st[best.t.z[0]],num))]); }
    const shapes=shuffle(SHAPE), nice=shuffle(KIND); for(const p of left){ const k=shapes.findIndex(z=>z[0](p,L)); if(k>=0){ const z=shapes.splice(k,1)[0]; won.set(p,[pick(z[1]),z[2]]); } else won.set(p,PIECE[p.id]&&Math.random()<.6?PIECE[p.id]:nice.pop()); }
    // and one of the clever ones may get their own piece's prize instead, so no two evenings end the same
    const swap=pick(P); if(P.length>2&&PIECE[swap.id]&&Math.random()<.5) won.set(swap,PIECE[swap.id]); const O=P.map(p=>[p,...won.get(p)]); stage.clear(); stage.dressSet(null); wash('goldie');
    await screen('wide prizes',`<div class="top"><span class="tag">Before the crown</span>${pauseBtn}</div><h1 class="big">The silly prizes</h1><div class="podium n${O.length}">${O.map(([p,t,why])=>`<div class="prize glass">${faceOf(p)}<span><b>${esc(t)}</b><small>${esc(p.name)}. ${esc(why)}</small></span></div>`).join('')}</div><button class="go press" data-ok><span>And the winner is</span></button>`,(el,done)=>{ $$('.prize',el).forEach((r,i)=>{ r.style.setProperty('--d',i); when(420+i*(reduced?80:520),()=>r.isConnected&&Sound.play('pick',i)); }); onTap($('[data-ok]',el),()=>done()); if(spillsBy(el)) el.classList.add('tight'); },{spot:{arrange(){}}});
  }

  /* ------------------------------------------------------------------ a helping hand. José keeps an eye on who's drifting, and says out loud what he's doing about it */
  async function hand(G,p,title,line,say){
    stage.clear(); stage.dressSet(null); wash(p.tone||p.id); const a=p.actor=stage.add(p.id,{tone:p.tone,x:.62,fill:p.coats/G.full()});
    await screen('hand opening twist helping',`<div class="top"><span class="tag">A word from Jose</span>${pauseBtn}</div><div class="spot"></div><h1 class="huge" data-fit2>${esc(title)}</h1><p class="lede">${esc(line)}</p><button class="go press" data-ok><span>Carry on</span></button>`,(el,done)=>{ shrink($('[data-fit2]',el)); Sound.play('crown'); hostAt(-.80,1.5); when(300,()=>a.jump(1.6)); when(900,()=>a.happy()); let up=false; const go=()=>{ if(!up){ up=true; done(); } }; onTap($('[data-ok]',el),go); (async()=>{ for(let t=0;t<7000;t+=100){ await wait(100); if(!el.isConnected||up) return; if(!$('#sheet').hidden||Voice.reading) t-=100; } go(); })(); },{spot:{tall:2.75,wide:innerWidth>innerHeight?3.7:3.3},say:[Voice.any(say)]});
  }
  // nobody's won any paint from this person for a while, and somebody has: their next right answer counts double
  async function wakeUp(G,S,k){
    if(k==='close'){ const back=trailing(G), key=back&&`${S.r} ${back.id}`; if(back&&S.helped!==key){ S.helped=key; await hand(G,back,`${back.name}, go last`,'You’re furthest behind, so you get to see everybody else’s number before you guess.','golast'); } return; }
    if(R[k].each||S.only||G.players.length<3) return; S.since=(S.since??9)+1; if(S.since<4) return; const top=Math.max(...G.players.map(p=>p.coats));
    const [p]=shuffle(G.players.filter(p=>(p.dry||0)>=3&&p.coats<top)).sort((a,b)=>b.dry-a.dry||a.coats-b.coats); if(!p) return; S.since=0; p.boost=1; await hand(G,p,`${p.name}, you’ve gone quiet`,'Get this next one right, and it’s double paint.','quiet');
  }
  // a guess is easier when you've seen everybody else's, so whoever's furthest behind goes last
  const trailing=G=>{ const L=[...G.players].sort((a,b)=>a.coats-b.coats); return L.length>2&&L[1].coats>L[0].coats&&L[L.length-1].coats-L[0].coats>=2?L[0]:null; };

  /* ------------------------------------------------------------------ the evening */
  return Object.assign(async function show(G){
    if(!G.show){ const v=await tonight(G); if(v===BACK) return BACK; G.show=v; G.heads(); G.save(); } const S=G.show;
    if(!S.r&&!S.i&&!S.only) await practice(G,S);
    while(S.r<S.keys.length){ const k=S.keys[S.r], n=count(k,G); if(!R[k]){ S.r++; continue; } if(!S.i){ G.late?.(); G.players.forEach(p=>p.from=p.coats); if(!S.only) await title(G,S,k); }
      while(S.i<n){ await wakeUp(G,S,k); if(k!=='pot') await getReady(`${tagOf(k)}, ${S.i+1} of ${n}`,R[k].each?`Get ready, ${G.players[S.i%G.players.length].name}`:'Get ready'); const had=new Map(G.players.map(p=>[p,p.coats])); await R[k].play(G,S,k); G.players.forEach(p=>{ p.dry=p.coats>(had.get(p)??p.coats)?0:(p.dry||0)+1; p.boost=p.lucky=0; }); S.i++; G.save(); }
      stage.clear(); G.players.forEach(p=>{ p.was=p.from??p.coats; }); const won=Math.max(...G.players.map(p=>p.coats-p.was)), best=G.players.filter(p=>won>0&&p.coats-p.was===won); S.r++; S.i=0; const more=S.r<S.keys.length; G.turn++; G.save();
      await table(G,!best.length?'Not a drop of paint':best.length===G.players.length?'Honours even':`${list(best.map(p=>p.name))} ${best.length>1?'share':best[0].t&&/s$/.test(best[0].name)?'win':'wins'} that round`,{tag:R[k].name,next:more?'Next round':S.only?'See who won':S.bet?'The last splash':'The silly prizes'}); G.players.forEach(p=>delete p.from); G.save(); }
    if(S.bet&&!S.done) await splash(G,S); if(!S.only&&!S.spooned){ await spoon(G); S.spooned=1; G.save(); } if(!S.only) await prizes(G); stage.clear();
  },{decide});
}
