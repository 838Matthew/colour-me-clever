// Six games for a room full of people. The phone holds the cards, keeps the time and does the painting; everything else happens out loud.
import { makeHead } from './head.js';
import { countdown, clockFace } from './timer.js';
import { CHA, YULE_CHA, ACT, HUM, SAY, WHO, OFF, POINT, KNOW } from './cards.js';
import * as YULE from './yule.js';

export const PARTY=[['scene','rosie','Making a Scene','They overact. You guess the story.'],['film','jett','Wooden Acting','The cast does the movies. You name them.'],['acts','lime','So to Speak','They act out a saying. You say it.'],['under','aqua','Under the Paint','A famous picture, under wet paint.'],['tune','terry','Rings a Bell','Name the tune in a few notes.'],['act','lime','Act it, hum it, say it','Charades, tunes and banned words.'],['who','cherry','Who am I?','Twenty questions, yes or no.'],['off','earl','Off Colour','One of you is bluffing.'],['mix','goldie','Mix it','Match a colour from memory.'],['point','umber','Point the brush','Who’d get lost in a hotel?'],['know','sky','True Colours','How well do you know them?']];
// how many can play, and how long it goes on for
export const TABLE={
  show:{min:2,max:8,S:3,L:5,s:['Short rounds','three questions'],l:['Long rounds','five questions']},
  scene:{min:2,max:8,S:6,L:12,s:['Quick game','six scenes'],l:['Long game','twelve scenes']},
  film:{min:2,max:8,S:6,L:12,s:['Quick game','six films'],l:['Long game','twelve films']},
  acts:{min:2,max:8,S:8,L:16,s:['Quick game','eight sayings'],l:['Long game','sixteen sayings']},
  under:{min:2,max:8,S:6,L:12,s:['Quick game','six pictures'],l:['Long game','twelve pictures']},
  tune:{min:2,max:8,S:6,L:12,s:['Quick game','six tunes'],l:['Long game','twelve tunes']},
  act:{min:2,max:8,S:1,L:3,s:['Quick game','one go each'],l:['Long game','three goes each']},
  who:{min:2,max:8,S:1,L:2,s:['Quick game','one go each'],l:['Long game','two goes each']},
  off:{min:3,max:8,S:3,L:6,s:['Quick game','three words'],l:['Long game','six words']},
  mix:{min:2,max:8,S:3,L:5,s:['Quick game','three colours'],l:['Long game','five colours']},
  point:{min:3,max:8,S:8,L:16,s:['Quick game','eight cards'],l:['Long game','sixteen cards']},
  know:{min:2,max:8,S:2,L:4,s:['Quick game','two goes each'],l:['Long game','four goes each']},
};
const MINUTE=60, ASKS=20, GAZE=3, MIXING=10;
const NUM=['none','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'], num=n=>NUM[n]||String(n), cap=s=>s[0].toUpperCase()+s.slice(1);

/* ------------------------------------------------------------------ paint: three pots, mixed the way paint mixes */
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)), POTS=[['Red','#E3101E'],['Yellow','#FFD000'],['Blue','#0F55DC']], CORNERS=[[0,0,0,'#FFFFFF'],[1,0,0,'#E3101E'],[0,1,0,'#FFD000'],[0,0,1,'#0F55DC'],[1,1,0,'#FF6A00'],[0,1,1,'#0E9A3C'],[1,0,1,'#6E1BA8'],[1,1,1,'#3A1D0C']].map(c=>[c[0],c[1],c[2],hex(c[3])]);
// colours with a name: how much red, yellow and blue goes in
const TINS=[["A flamingo",[0.5,0.12,0]],["Custard",[0.05,0.55,0]],["A London bus",[1,0.5,0.05]],["A frog",[0,0.8,0.4]],["The sky at teatime",[0,0,0.35]],["An aubergine",[0.75,0.3,0.95]],["A post box",[1,0.6,0.1]],["Mustard",[0.2,0.95,0.12]],["An avocado",[0.2,0.75,0.45]],["A digestive biscuit",[0.35,0.6,0.2]],["Lavender",[0.3,0,0.4]],["A swimming pool",[0,0.12,0.5]],["Gravy",[0.85,0.9,0.7]],["A peach",[0.35,0.4,0]],["Beetroot",[0.95,0.2,0.6]],["A tennis ball",[0,0.85,0.12]],["Tomato soup",[0.85,0.75,0]],["A carrot",[0.6,0.95,0]],["The deep sea",[0.2,0.3,1]],["Candyfloss",[0.35,0,0.04]],["Terracotta pots",[0.75,0.75,0.25]],["A banana",[0.03,0.85,0]],["Moss",[0.25,0.9,0.6]],["Blackcurrant squash",[0.8,0.1,0.65]],["A kingfisher",[0,0.2,0.85]],["A pair of jeans",[0.2,0.15,0.7]],["Conkers",[0.9,0.85,0.45]],["Pea soup",[0.12,0.8,0.32]],["A strawberry",[1,0.4,0]],["Rhubarb",[0.65,0.25,0.05]],["A bluebell",[0.35,0.05,0.75]],["A cup of tea",[0.55,0.75,0.3]]];
export function mixed(w){ const o=[0,0,0]; for(const [i,j,k,c] of CORNERS){ const a=(i?w[0]:1-w[0])*(j?w[1]:1-w[1])*(k?w[2]:1-w[2]); for(let n=0;n<3;n++) o[n]+=a*c[n]; } return '#'+o.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''); }
// how far apart two colours look, not how far apart their numbers are
const eye=h=>{ const [r,g,b]=hex(h).map(v=>{ v/=255; return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4); }), l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b), m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b), s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b); return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]; };
export const apart=(a,b)=>Math.hypot(...eye(a).map((v,i)=>v-eye(b)[i]));
export const match=(a,b)=>Math.round(100/(1+Math.pow(apart(a,b)/.17,1.6)));
const shade=(h,t,to=0)=>'#'+hex(h).map(v=>Math.round(v+(to-v)*t).toString(16).padStart(2,'0')).join('');
const paintOf=h=>{ const light=eye(h)[0]>.66, ink=shade(h,.84); return {id:h,c:h,p:h,deep:shade(h,.46),on:light?ink:'#FFFFFF',ink:light?ink:'#FFF8EE',metal:0}; };
const POORLY={c:'#A9B08C',p:'#A3AB84',deep:'#5B6145',on:'#22260F',ink:'#22260F',metal:0}; // whoever is Off Colour goes this one

export function makeParty(K){
  const {BACK,$,$$,esc,shuffle,pick,wait,store,stage,Sound,screen,onTap,sheet,wash,img,castById,pauseBtn,lineUp,roll,paintRight,finale,fit,when,haptic,list,joseDash,reduced,yule,tk,festive,clocks,Voice}=K;
  const strip=p=>{ const {actor,was,tone,...q}=p; return q; }, faceOf=p=>`<span class="face" style="--fc:${(p.tone||castById[p.id]).c}">${img(p.id)}</span>`;
  const quiet=()=>document.hidden||!$('#sheet').hidden; // locked, in another app, or paused: time stands still

  /* a pack of cards. Nothing comes round again until the pack has been right through, even weeks later */
  const xmas=()=>{ const d=new Date(), m=d.getMonth(), n=d.getDate(); return m===11||(m===10&&n>23)||(m===0&&n<7); };
  // with the Christmas switch on, the Christmas pack comes first. Once that's been right through, it's back to the ordinary one
  const packs={cha:YULE_CHA,act:YULE.ACT,hum:YULE.HUM,say:YULE.SAY,who:YULE.WHO,point:YULE.POINT,know:YULE.KNOW};
  function deal(name,L,ok=()=>true){ const X=yule.on&&packs[name]; if(X){ const used=new Set(store.get('xmas.'+name,[])), left=X.map((c,i)=>i).filter(i=>!used.has(i)); if(left.length){ const i=pick(left); used.add(i); store.set('xmas.'+name,[...used]); return X[i]; } } let used=new Set(store.get('pack.'+name,[])); const all=L.map((c,i)=>i).filter(i=>ok(L[i])); let from=all.filter(i=>!used.has(i)); if(!from.length){ all.forEach(i=>used.delete(i)); from=all; } const i=pick(from); used.add(i); store.set('pack.'+name,[...used]); return L[i]; }

  /* a clock that only runs while everybody can see it */
  function clock(el,secs,tick,end){ let left=secs, last=performance.now(); const t=setInterval(()=>{ const now=performance.now(), d=Math.min(.35,(now-last)/1000); last=now; if(!el.isConnected||el.classList.contains('leave')) return clearInterval(t); if(quiet()) return; left=Math.max(0,left-d); tick(left); if(!left){ clearInterval(t); end(); } },100); return ()=>clearInterval(t); }
  // three, two, one
  async function countIn(el,words,{jump=()=>{}}={}){ const c=$('.count',el); for(const [i,t] of ['3','2','1'].entries()){ while(quiet()) await wait(200); c.hidden=false; c.innerHTML=`<b>${t}</b>`; Voice.chip(['Three!','Two!','One!'][i]); Sound.note(-12+i*2,.6); haptic(); jump(); await wait(reduced?500:720); } if(words){ c.innerHTML=`<b class="up">${words}</b>`; Voice.stop(); Voice.chip(words); Sound.play('chosen'); await wait(1300); } c.hidden=true; }
  // the same three beats before a question comes up, so everybody sees it at the same moment
  const getReady=(what,line='Get ready')=>K.clocks()?screen('wide ready',`<div class="top"><span class="tag">${esc(what)}</span>${pauseBtn}</div><h1 class="big">${esc(line)}</h1><div class="count" aria-live="assertive" hidden></div>`,async(el,done)=>{ stage.clear(); stage.dressSet(null); await wait(180); await countIn(el,''); done(); },{spot:{arrange(){}}}):null;
  // the words get as big as their card allows
  function fill(box,max,min=20){ const t=$('.words',box); if(!t) return; let s=max; t.style.fontSize=s+'px'; while(s>min&&(t.scrollHeight>t.clientHeight+1||t.scrollWidth>t.clientWidth+1||box.scrollHeight>box.clientHeight+1)){ s-=2; t.style.fontSize=s+'px'; } }
  const chips='<i class="chips4" aria-hidden="true"><i></i><i></i><i></i><i></i></i>', bold=s=>esc(s).replace(/\*([^*]+)\*([,.;:!?]?)/g,'<b>$1$2</b>');

  /* who has the phone next */
  async function pass(G,p,{over='Pass the phone to',line,go='I’m ready',shown=p.name,tag}){
    stage.clear(); wash(p.id); const a=p.actor=stage.add(p.id,{x:2.8,fill:p.coats/G.full()}); if(G.lead()===p) stage.crownOn(a,false);
    await screen('hand',`<div class="top">${tag?`<span class="tag">${esc(tag)}</span>`:G.scores(p)}${pauseBtn}</div><div class="spot"></div><p class="lede">${esc(over)}</p><h1 class="huge" data-fit>${esc(shown)}</h1><p class="lede soft">${esc(line)}</p><button class="go press" data-ok><span>${esc(go)}</span></button>`,(el,done)=>{ let pokes=0; fit($('[data-fit]',el)); a.leap(0,0,{t:.6,up:.9,then:()=>{ Sound.play('land'); a.noPeeking(); }}); onTap($('[data-ok]',el),()=>{ a.look(); setTimeout(done,340); }); onTap($('.spot',el),()=>{ Sound.play('wood'); a.peekaboo(); if(++pokes===4) joseDash(castById[p.id].c,1.05); }); },{spot:{tall:2.75,wide:2,set:'paint'}});
  }
  /* everyone, their paint and their points. Whoever has just earned some jumps into it */
  async function table(G,head,{tag='',next='Next',line=''}={}){
    const P=G.players, top=Math.max(G.full(),...P.map(p=>p.was||0)), gap=p=>p.coats-(p.was??p.coats); P.forEach(p=>p.goal=top); const got=P.filter(p=>gap(p)>0), lost=P.filter(p=>gap(p)<0), spot=lineUp(P,{fills:P.map(p=>(p.was??p.coats)/top),under:62,set:'shop'}), lead=G.lead(); wash((lead||got[0]||pick(P)).id); paintRight(P,got,lost);
    if(lead) when(900+(got.length+lost.length)*330+700,()=>{ if(stage.actors.includes(lead.actor)){ stage.crownOn(lead.actor); Sound.play('crown'); } });
    if(G.turn%5===0) when(2800+got.length*330,()=>$('.table')&&joseDash(castById[(lead||P[0]).id].c));
    await screen('wide table',`<div class="top"><span class="tag">${esc(tag)}</span>${pauseBtn}</div><h1 class="big">${esc(head)}</h1>${line?`<p class="lede soft">${esc(line)}</p>`:''}<div class="spot"></div>${roll(P,p=>`<em><strong>${p.was??p.coats}</strong>${gap(p)?`<i class="${gap(p)>0?'won':'lost'}">${gap(p)>0?'+':'−'}${Math.abs(gap(p))}</i>`:''}</em>`)}<button class="go press" data-ok><span>${esc(next)}</span></button>`,(el,done)=>onTap($('[data-ok]',el),()=>done()),{spot});
    P.forEach(p=>delete p.was);
  }

  /* how it goes, in three lines, read out once */
  const HOW={
    scene:()=>['The cast acts out a famous story, a legend or a moment in history. Badly.','Shout out what it is. Then look at the answer, and tap whoever got it.','That’s two coats of paint, or one if you needed any help.'],
    film:()=>['The cast acts out a scene from a film. They’re made of wood, and it shows.','Shout out the film. Then look at the answer, and tap whoever got it.','That’s two coats of paint, or one if you needed any help.'],
    acts:()=>['The cast acts out a well-known saying, and takes it far too literally.','Shout out the saying. Then look at the answer, and tap whoever got it.','That’s two coats of paint, or one if you needed any help.'],
    under:()=>['There’s a famous picture under the paint, and the paint is running off.','Shout out what it is. Then look at the answer, and tap whoever got it.','Three coats if you’re quick, then two, then one.'],
    tune:()=>['The cast plays you the start of a tune. Everybody knows it. Probably.','Shout out its name. Then look at the answer, and tap whoever got it.','Three coats if you’re quick, then two, then one.'],
    act:n=>['Take the phone and choose: charades, act it, hum it or say it.','You’ve got a minute. They need the title, or the words in bold.',n>2?'Tap whoever guesses it. You both get a coat.':'Every card they guess is a coat for you.'],
    who:()=>['One of you looks away. Everybody else sees who they are.','They ask, you tap yes or no. A wrong guess uses up a question too.','The sooner they get it, the more coats they win.'],
    off:()=>['Pass the phone round. Everybody sees the word, except one of you. That one’s Off Colour.','Say one word each about it. Off Colour has to bluff.','On three, all point at who you think it is.'],
    mix:()=>['Look at a colour for three seconds.',`Mix it from memory${K.clocks()?', in ten seconds':''}, with red, yellow and blue.`,'Everybody gets the same colour. Then see who came closest.'],
    point:()=>['Read the card out.','On three, everybody points at somebody.','Whoever gets the most fingers gets the paint.'],
    know:n=>['One of you picks between two things, in secret.',n>2?'On three, everybody else says which one, out loud.':'On three, the other one says which it was, out loud.','Right, and you get a coat. If nobody’s right, it goes to whoever kept the secret.'],
  };
  // Jose trots in and gives you the rules: a nod and a tap of the paw as each one lands
  function explain(el){ const j=stage.puppy(), S=$$('.how li',el), here=()=>el.isConnected&&!el.classList.contains('leave'); j.note.visible=false; j.y=0; j.z=.35; j.set({sit:0,tongue:0}); const nod=()=>{ j.set({yaw:-.12,headX:.30,paw:1,mouth:.8}); j.hopUp(1.3); setTimeout(()=>j.on&&j.set({headX:0,paw:0,mouth:0}),420); };
    if(reduced){ j.x=.62; j.sit(-.2); return; } j.x=2.6; when(260,()=>{ if(!here()) return; Sound.play('paws'); j.goTo(.62,.35,2.6,()=>{ if(!here()) return; S.forEach((l,i)=>when(120+i*620,()=>{ if(!here()) return; l.classList.add('in'); Sound.play('pick',i); nod(); })); when(400+S.length*620,()=>{ if(here()){ j.sit(-.2); j.bark(); Sound.play('bark'); } }); }); }); }
  async function how(G){
    const row=PARTY.find(r=>r[0]===G.mode); stage.clear(); wash(row[1]); const a=stage.add(row[1],{x:-2.8,fill:.36}), xmas=festive();
    return screen('hand rules'+(xmas&&!reduced?' byjose':''),`<div class="top"><span class="tag">${xmas?'Jose the Feliz Navidog':'How it goes'}</span>${pauseBtn}</div><div class="spot"></div><h1 class="big">${row[2]}</h1><ol class="how">${HOW[G.mode](G.players.length).map((t,i)=>`<li><i>${i+1}</i><span>${t}</span></li>`).join('')}</ol><button class="go press" data-ok><span>Let’s play</span></button>`,(el,done)=>{ a.leap(xmas?-.52:0,0,{t:.6,up:.9,then:()=>{ Sound.play('land'); a.happy(); }}); onTap($('[data-ok]',el),()=>done());
      if(xmas) explain(el); },{spot:{tall:2.6,wide:xmas?2.7:2,set:'shop'},back:!G.turn});
  }

  /* ------------------------------------------------------------------ act it, hum it, say it */
  const KIND={ cha:['clem','Charades','A film, a book or a show.','playing charades'], act:['lime','Act it','Silly things, and no words.','acting'], hum:['vi','Hum it','The tune, not the words.','humming'], say:['navy','Say it','Avoid three banned words.','talking'] };
  const WHAT={F:'Film',B:'Book',T:'TV programme',M:'Musical',P:'Play',W:'Book and film',X:'Musical and film',S:'Old story',D:'Ballet'};
  const draw={ cha:()=>{ const [t,k]=deal('cha',CHA), n=t.split(' ').length; return {w:`<b>${esc(t)}</b>`,s:`${WHAT[k]}, ${num(n)} word${n>1?'s':''}`,t}; }, act:()=>{ const t=deal('act',ACT); return {w:bold(t),t:t.replace(/\*/g,'')}; }, hum:()=>{ const [t,by]=deal('hum',HUM,c=>!c[2]||xmas()); return {w:`<b>${esc(t)}</b>`,s:esc(by),t}; }, say:()=>{ const [t,no]=deal('say',SAY); return {w:`<b>${esc(t)}</b>`,no,t}; } };
  async function act(G){
    const P=G.players, n=P.length;
    while(G.turn<n*G.len){ G.save(); const p=P[G.turn%n], did=p.did||(p.did=[]), left=Object.keys(KIND).filter(k=>!did.includes(k)), others=P.filter(x=>x!==p);
      await pass(G,p,{line:left.length===1?`One left for you: ${KIND[left[0]][1].toLowerCase()}. ${KIND[left[0]][2]}`:n===2?`You’ve got a minute, and ${others[0].name} is guessing.`:'You’ve got a minute. Everybody else guesses.',go:left.length===1?'Start the minute':'I’m ready'});
      const kind=left.length===1?left[0]:await choose(p,did); if(kind==='cha') await signs(p); const got=await minute(G,p,kind,others); await check(p,kind,got,others);
      const hits=got.filter(c=>c.by); P.forEach(x=>x.was=x.coats); hits.forEach(c=>{ p.coats++; if(n>2) P.find(x=>x.id===c.by).coats++; }); did.push(kind); G.turn++; G.save();
      const by=others.map(o=>[o,hits.filter(c=>c.by===o.id).length]).sort((a,b)=>b[1]-a[1]), next=P[G.turn%n];
      await table(G,hits.length?n>2&&by[0][1]>1&&by[0][1]>by[1][1]?`${by[0][0].name} got ${num(by[0][1])} of them`:`${cap(num(hits.length))} coat${hits.length===1?'':'s'} for ${p.name}`:'No paint that time',{tag:`${p.name}, ${KIND[kind][3]}`,next:G.turn<n*G.len?`Pass to ${next.name}`:'See who won'}); }
  }
  function choose(p,did){
    if(!stage.actors.includes(p.actor)) p.actor=stage.add(p.id,{x:0,fill:0}); p.actor.think();
    return screen('subject choosing',`<div class="top"><span class="tag">${esc(p.name)}’s minute</span>${pauseBtn}</div><div class="spot"></div><h1 class="big">What’ll it be?</h1><div class="cascade" style="display:grid;gap:10px">${Object.entries(KIND).map(([k,[f,t,d]])=>`<button class="subj mode card press" style="--k:${castById[f].c}" data-k="${k}" ${did.includes(k)?'disabled':''}><span class="col"><span class="face" style="--fc:${castById[f].c}">${img(f)}</span></span><span>${t}<small>${did.includes(k)?'You’ve done that one.':d}</small></span></button>`).join('')}</div>`,(el,done)=>$$('[data-k]',el).forEach(b=>onTap(b,()=>{ p.actor.cheer(); done(b.dataset.k); })),{spot:{tall:2.6,wide:2,set:'paint'}});
  }
  // the signs that everybody half remembers
  const SIGNS=[['Film','Wind a camera'],['Book','Open your hands'],['TV','Draw a box'],['Play','Open the curtain'],['Musical','Sing, silently'],['How many words','That many fingers'],['Which word','Fingers again'],['Sounds like','Tug your ear'],['Little word','Finger and thumb'],['All in one go','Draw a big circle']];
  function signs(p){
    p.actor.spin(1); return screen('rules signing',`<div class="top"><span class="tag">${esc(p.name)}’s charades</span>${pauseBtn}</div><div class="spot"></div><h1 class="big">The old signs</h1><dl class="signs">${SIGNS.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><button class="go press" data-ok><span>Start the minute</span></button>`,(el,done)=>onTap($('[data-ok]',el),()=>done()),{spot:{tall:2.6,wide:2,set:'paint'}});
  }
  function minute(G,p,kind,others){
    stage.clear(); const got=[], solo=others.length===1; let cur=null, busy=true, up=null;
    return screen(`minute k-${kind}`,`<div class="drain" aria-hidden="true"></div><div class="top"><b class="secs" role="timer">${MINUTE}</b><span class="tag" data-n></span>${pauseBtn}</div><div class="spot deck"></div><p class="lede hint">${solo?KIND[kind][2]:'Tap whoever gets it.'}</p>${solo?'':`<div class="crowd guessers n${others.length}">${others.map(o=>`<button class="press" data-p="${o.id}" data-snd="pick">${faceOf(o)}${esc(o.name)}</button>`).join('')}</div>`}<div class="row"><button class="alt glass press" data-skip data-snd="swap"><span>Skip it</span></button>${solo?`<button class="go press" data-p="${others[0].id}" data-snd="pick"><span>${esc(others[0].name)} got it</span></button>`:''}</div><div class="count" aria-live="assertive" hidden></div>`,(el,done)=>{
      const deck=$('.deck',el), secs=$('.secs',el), drain=$('.drain',el), tally=$('[data-n]',el);
      const next=()=>{ cur=draw[kind](); const c=up=document.createElement('div'); c.className='paper'; c.innerHTML=`<div class="words">${cur.w}</div>${cur.s?`<p class="by">${cur.s}</p>`:''}${cur.no?`<p class="no"><span>Don’t say</span>${cur.no.map(w=>`<b>${esc(w)}</b>`).join('')}</p>`:''}${chips}`; deck.append(c); fill(c,kind==='act'?Math.min(76,innerWidth*.15):kind==='cha'?Math.min(104,innerWidth*.19):Math.min(120,innerWidth*.22),24); };
      const away=(c,fly)=>{ c.classList.add('gone'); const a=c.animate(fly,{duration:reduced?1:430,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'}); a.onfinish=()=>c.remove(); setTimeout(()=>c.remove(),900); };
      $$('[data-p]',el).forEach(b=>onTap(b,()=>{ if(busy||over||quiet()) return; busy=true; const c=up, o=others.find(x=>x.id===b.dataset.p), r=c.getBoundingClientRect(), f=($('.face',b)||b).getBoundingClientRect(); got.push({...cur,by:o.id}); tally.textContent=`${got.length} so far`; c.style.setProperty('--fc',castById[o.id].c); c.classList.add('dunk'); Sound.play('splash'); Sound.note(Math.min(19,[0,2,4,7,9,12,14,16,19][Math.min(8,got.length-1)])); haptic(); b.classList.add('glad'); setTimeout(()=>b.classList.remove('glad'),500);
        setTimeout(()=>{ away(c,[{transform:'none',opacity:1},{transform:`translate(${f.left+f.width/2-r.left-r.width/2}px,${f.top+f.height/2-r.top-r.height/2}px) scale(.12)`,opacity:.9}]); if(!over){ next(); setTimeout(()=>{ busy=false; },220); } },190); }));
      onTap($('[data-skip]',el),()=>{ if(busy||over||quiet()) return; busy=true; away(up,[{transform:'none',opacity:1},{transform:'translateX(-120%) rotate(-14deg)',opacity:.6}]); next(); setTimeout(()=>{ busy=false; },260); });
      let over=false, said=99; (async()=>{ await wait(420); await countIn(el,''); next(); busy=false;
        clock(el,MINUTE,left=>{ const s=Math.ceil(left); drain.style.setProperty('--gone',1-left/MINUTE); if(s!==said){ said=s; secs.textContent=s; if(s<=10&&s>0){ el.classList.add('low'); Sound.note(s%2?-12:-5,.35); if(s<=3) haptic(); } } },async()=>{ over=true; busy=true; const c=$('.count',el); c.hidden=false; c.innerHTML='<b class="up">Time’s up</b>'; Sound.play('tin'); Sound.play('steal'); haptic(); if(up&&up.isConnected&&!up.classList.contains('gone')&&!up.classList.contains('dunk')) got.push({...cur,by:null}); await wait(1500); done(got); }); })();
    },{spot:{arrange(){}}});
  }
  /* what happened in that minute. A wrong tap, or one that was shouted on the bell, gets put right here */
  function check(p,kind,got,others){
    stage.clear(); wash(p.id); const a=p.actor=stage.add(p.id,{x:0,fill:p.coats/Math.max(1,p.goal)}), solo=others.length===1; const hits=()=>got.filter(c=>c.by).length; hits()?a.happy():a.shrug();
    const row=(c,i)=>`<button class="had press ${c.by?'':'un'}" data-i="${i}"><span>${esc(c.t)}</span>${c.by?faceOf(others.find(o=>o.id===c.by)):'<i class="nobody"></i>'}</button>`, say=()=>hits()?`${cap(num(hits()))} in a minute`:'None that time';
    return screen('took',`<div class="top"><span class="tag">${esc(p.name)}, ${KIND[kind][3]}</span>${pauseBtn}</div><div class="spot"></div><h1 class="big">${say()}</h1><p class="lede soft">${got.length?got.some(c=>!c.by)?'Did anybody get the last one? Tap it.':'Tap a card if the wrong person has it.':'Skipping is allowed, you know.'}</p><div class="rows">${got.map(row).join('')}</div><button class="go press" data-ok><span>Put the paint on</span></button>`,(el,done)=>{
      const box=$('.rows',el); box.scrollTop=1e5; const wire=()=>$$('[data-i]',el).forEach(b=>onTap(b,async()=>{ const c=got[+b.dataset.i]; let who; if(solo) who=c.by?'':others[0].id; else { who=await sheet(`<h2>Who got “${esc(c.t)}”?</h2><div class="crowd">${others.map(o=>`<button class="press" data-s="${o.id}">${faceOf(o)}${esc(o.name)}</button>`).join('')}</div><button class="alt glass press" data-s=""><span>Nobody did</span></button>`,(s,close)=>$$('[data-s]',s).forEach(x=>onTap(x,()=>close(x.dataset.s)))); if(who===null) return; } c.by=who||null; const at=box.scrollTop; box.innerHTML=got.map(row).join(''); box.scrollTop=at; wire(); $('h1',el).textContent=say(); Sound.play('swap'); c.by&&a.cheer(); })); wire();
      onTap($('[data-ok]',el),()=>done());
    },{spot:{tall:2.6,wide:2,set:'shop'}});
  }

  /* ------------------------------------------------------------------ who am I? */
  const worth=n=>n<=10?3:n<=15?2:1;
  async function who(G){
    const P=G.players, n=P.length;
    while(G.turn<n*G.len){ G.save(); const p=P[G.turn%n], o=n===2?P.find(x=>x!==p):null;
      await pass(G,p,o?{over:'Keep the phone away from',line:`${o.name} answers ${p.name}’s questions, and holds the phone.`,go:`${p.name} can’t see`}:{over:'Keep the phone away from',line:`Everybody else, gather round it. ${p.name} asks, and you answer together.`,go:`${p.name} can’t see`});
      const w=deal('who',WHO), r=await asking(G,p,w), pts=r.got?worth(r.n):0; P.forEach(x=>x.was=x.coats); p.coats+=pts; p.asked=(p.asked||0)+(r.got?r.n:ASKS+5); G.turn++; G.save();
      await itWas(G,p,w,r,pts); const next=P[G.turn%n]; await table(G,pts?`${cap(num(pts))} coat${pts===1?'':'s'} for ${p.name}`:`No paint for ${p.name}`,{tag:G.turn%n?`${p.name} asked`:`After round ${G.turn/n}`,next:G.turn<n*G.len?`${next.name} is next`:'See who won'}); }
  }
  function asking(G,p,w){
    stage.clear(); const said=[]; let clue=false, at=0; // y, n, or j for the questions a clue used up
    return screen('asking',`<div class="top"><span class="drops" role="img"></span>${pauseBtn}</div><div class="spot deck"><div class="paper whois"><div class="words"><b>${esc(w[0])}</b></div><p class="is">${esc(w[1])}</p><ul>${w[2].map(f=>`<li>${esc(f)}</li>`).join('')}</ul><p class="clue" hidden>${esc(w[3])}</p>${chips}</div></div><p class="lede hint" aria-live="polite"></p><div class="row yn"><button class="go press" data-a="y" data-snd="pick" data-n="2"><span>Yes</span></button><button class="go press" data-a="n" data-snd="pick" data-n="0"><span>No</span></button></div><div class="row"><button class="alt glass press" data-clue><span>Jose’s clue</span></button><button class="alt glass press" data-got><span>${esc(p.name)} got it</span></button></div><div class="pair"><button class="plain" data-back hidden>Undo</button><button class="plain" data-up>Give up</button></div>`,(el,done)=>{
      const hint=$('.hint',el), drops=$('.drops',el), show=()=>{ const n=said.length, left=ASKS-n, v=worth(Math.min(ASKS,n+1)); drops.innerHTML=Array.from({length:ASKS},(_,i)=>`<i class="${said[i]==='y'?'on':said[i]==='n'?'no':said[i]==='j'?'jose':''}"></i>`).join(''); drops.setAttribute('aria-label',`${n} of ${ASKS} questions used`); hint.textContent=left<=0?`That’s all twenty. One last guess, ${p.name}.`:n?`${cap(num(left))} question${left===1?'':'s'} left. Right now it’s worth ${num(v)} coat${v===1?'':'s'}.`:'Tap your answer. Don’t know? Then it doesn’t count.'; $$('[data-a]',el).forEach(b=>b.disabled=left<=0); $('[data-back]',el).hidden=!n; $('[data-clue]',el).disabled=clue||left<=0; };
      const size=()=>{ const c=$('.paper',el), t=$('.words',c); let z=innerWidth>=700?Math.min(34,innerHeight*.032):25; const set=()=>c.style.setProperty('--z',z+'px'); set(); while(z>15&&(c.scrollHeight>c.clientHeight+1)){ z-=.5; set(); } let k=2; t.style.fontSize=''; while(k>1.1&&t.scrollWidth>t.clientWidth+1){ k-=.08; t.style.fontSize=`calc(var(--z)*${k})`; } };
      show(); size(); $$('[data-a]',el).forEach(b=>onTap(b,()=>{ const t=performance.now(); if(quiet()||said.length>=ASKS||t-at<350) return; at=t; said.push(b.dataset.a); show(); if(said.length===ASKS) Sound.play('steal'); }));
      onTap($('[data-back]',el),()=>{ if(!said.length) return; if(said[said.length-1]==='j'){ while(said[said.length-1]==='j') said.pop(); clue=false; $('.clue',el).hidden=true; size(); } else said.pop(); Sound.play('swap'); show(); });
      onTap($('[data-clue]',el),async()=>{ if(clue||quiet()) return; clue=true; Sound.play('bark'); const left=ASKS-said.length; for(let i=0;i<Math.min(2,left);i++) said.push('j'); show(); $('.clue',el).hidden=false; size(); await sheet(`<div class="pup"><img src="img/f-jose.webp" alt=""><h2>Jose says</h2></div><p class="says">${esc(w[3])}</p><p class="lede">Read it out. It used up two questions.</p><button class="go press" data-ok><span>Back to the questions</span></button>`,(s,close)=>onTap($('[data-ok]',s),()=>close(1))); });
      const end=async got=>{ if(quiet()) return; if(!got){ const sure=await sheet(`<h2>Give up?</h2><p class="lede">You can still have Jose’s clue, or one last guess.</p><button class="go press" data-k="1"><span>Show us who it was</span></button><button class="alt glass press" data-k=""><span>Keep going</span></button>`,(s,close)=>$$('[data-k]',s).forEach(b=>onTap(b,()=>close(b.dataset.k)))); if(!sure) return; } done({got,n:Math.max(1,said.length)}); };
      onTap($('[data-got]',el),()=>end(true)); onTap($('[data-up]',el),()=>end(false));
    },{spot:{arrange(){}}});
  }
  async function itWas(G,p,w,r,pts){
    stage.clear(); wash(p.id); const a=p.actor=stage.add(p.id,{x:0,fill:p.was/G.full()}); r.got?(a.happy(),Sound.play('right')):(a.oops(),Sound.play('wrong'));
    await screen('tale',`<div class="top"><span class="tag">${r.got?`Got it in ${num(r.n)}`:'Not this time'}</span>${pauseBtn}</div><div class="spot"></div><p class="lede">${esc(p.name)}, you ${r.got?'are':'were'}</p><h1 class="big" data-a>${esc(w[0])}</h1><div class="story glass"><p class="lede">${esc(w[4])}</p></div><button class="go press" data-ok><span>${pts?'Put the paint on':'Carry on'}</span></button>`,(el,done)=>{ const h=$('[data-a]',el); let s=parseFloat(getComputedStyle(h).fontSize); while((h.clientHeight>innerHeight*.17||$('.spot',el).clientHeight<110)&&s>26){ s-=2; h.style.fontSize=s+'px'; } onTap($('[data-ok]',el),()=>done()); onTap($('.spot',el),()=>{ Sound.play('wood'); a.spin(1); }); },{spot:{tall:2.7,wide:2,set:'paint'}});
  }

  /* ------------------------------------------------------------------ Off Colour */
  async function off(G){
    const P=G.players, n=P.length;
    while(G.turn<G.len){ G.save(); const [kind,words]=pick(yule.on?YULE.OFF:OFF), word=deal('off.'+kind,words), last=P.find(p=>p.id===G.last), pool=P.filter(p=>p!==last||Math.random()<.35), odd=pick(pool.length?pool:P);
      let first=P[G.turn%n]; if(first===odd&&Math.random()<.6) first=P[(P.indexOf(first)+1)%n]; // going first with nothing to go on is hard, so it happens less often
      for(const p of P){ await pass(G,p,{line:'Your eyes only. Everybody else, look away.',go:'Show my card',tag:`Word ${G.turn+1} of ${G.len}`}); await peek(p,p===odd,kind,word); }
      const order=P.slice(P.indexOf(first)).concat(P.slice(0,P.indexOf(first))), who=await accuse(G,order,kind), hit=who===odd; await unmask(G,who,odd); const knew=hit?await lastWord(G,odd,kind,word):false;
      P.forEach(p=>p.was=p.coats); if(!hit) odd.coats+=2; else if(knew) odd.coats++; else P.forEach(p=>{ if(p!==odd) p.coats++; }); G.last=odd.id; G.turn++; G.save();
      await table(G,!hit?`${odd.name} got away with it`:knew?`${odd.name} wriggles out of it`:`${odd.name} was caught`,{tag:`The word was ${word}`,line:!hit?'Two coats for bluffing.':knew?'Knew the word anyway. That’s one coat.':'A coat for everybody else.',next:G.turn<G.len?'Next word':'See who won'}); }
  }
  // the same card, colours and wording lengths for everyone, so nobody can tell from across the table
  function peek(p,odd,kind,word){
    stage.clear(); return screen('peek',`<div class="top"><span class="tag">${esc(p.name)}, just you</span>${pauseBtn}</div><div class="spot deck"><div class="paper secret"><p class="is">${odd?'You don’t get the word. You are':'The word is'}</p><div class="words"><b>${odd?'Off Colour':esc(word)}</b></div><p class="is">${odd?`All you know: it’s ${esc(low(kind))}. Listen hard, and bluff.`:`It’s ${esc(low(kind))}. One of you doesn’t know that word.`}</p>${chips}</div></div><button class="go press" data-ok><span>Hide it</span></button>`,(el,done)=>{ fill($('.paper',el),innerWidth>=760?104:Math.min(92,innerWidth*.19),26); Sound.play('swap'); onTap($('[data-ok]',el),()=>{ $('.paper',el).classList.add('shut'); done(); }); },{spot:{arrange(){}}});
  }
  const low=s=>s[0].toLowerCase()+s.slice(1);
  async function accuse(G,order,kind){
    while(true){ const spot=lineUp(order,{under:34,set:'shop',fills:order.map(p=>p.coats/G.full())}); wash(order[0].id); order.forEach((p,i)=>when(300+i*120,()=>p.actor.think()));
      await screen('wide clues party',`<div class="top"><span class="tag">${esc(kind)}</span>${pauseBtn}</div><h1 class="big">${esc(order[0].name)} goes first</h1><p class="lede">Phone in the middle. Say one word each about it, and go round twice.</p><div class="spot"></div>${roll(order)}<button class="go press" data-ok><span>Ready to point</span></button><div class="count" aria-live="assertive" hidden></div>`,(el,done)=>{ let busy=false; onTap($('[data-ok]',el),async()=>{ if(busy) return; busy=true; $('[data-ok]',el).style.visibility='hidden'; stage.dim(.35); await countIn(el,'Point!',{jump:()=>order.forEach(p=>p.actor.jump(2.2))}); stage.dim(0); done(); }); },{spot});
      const who=await fingers(G.players,{h:'Who got the most fingers?',one:true}); if(who!=='again') return who[0]; }
  }
  // tap whoever it was. One of them, or as many as tied
  function fingers(P,{h,one,none,plain}){
    const on=new Set(); stage.clear();
    return screen('fingers',`<div class="top"><span class="tag">Hold still</span>${pauseBtn}</div><h1 class="big">${h}</h1><p class="lede soft">${plain||(one?'If it’s a tie, talk it over and count again.':'A tie? Tap them all.')}</p><div class="crowd n${P.length}">${P.map(p=>`<button class="press" data-p="${p.id}" data-snd="pick" aria-pressed="false">${faceOf(p)}${esc(p.name)}</button>`).join('')}</div><div class="${one?'row':'solo'}">${one?'<button class="alt glass press" data-again><span>Count again</span></button>':''}<button class="go press" data-ok ${none?'':'disabled'}><span>${none||'Tap one'}</span></button></div>`,(el,done)=>{ const lab=$('[data-ok] span:last-child',el), ok=$('[data-ok]',el);
      $$('[data-p]',el).forEach(b=>onTap(b,()=>{ const id=b.dataset.p; if(one){ on.clear(); on.add(id); } else on.has(id)?on.delete(id):on.add(id); $$('[data-p]',el).forEach(x=>x.setAttribute('aria-pressed',on.has(x.dataset.p))); const L=P.filter(p=>on.has(p.id)); lab.textContent=!L.length?none||'Tap one':L.length===P.length?'All of us':L.length<3?`It’s ${list(L.map(p=>p.name))}`:`These ${num(L.length)}`; ok.disabled=!L.length&&!none; }));
      const g=$('[data-again]',el); g&&onTap(g,()=>done('again')); onTap(ok,()=>done(P.filter(p=>on.has(p.id)))); },{spot:{}});
  }
  async function unmask(G,who,odd){
    const hit=who===odd; stage.clear(); wash(who.id); const a=who.actor=stage.add(who.id,{x:0,fill:1}); a.nervous(); stage.dim(.42);
    await screen('verdict',`<div class="top"><span class="tag">The moment of truth</span>${pauseBtn}</div><div class="spot"></div><h1 class="big">Is it ${esc(who.name)}?</h1><p class="lede" data-l>&nbsp;</p><button class="go press" data-ok style="visibility:hidden"><span>Go on</span></button>`,(el,done)=>{ (async()=>{ Sound.play('suspense'); await wait(reduced?700:1500); Sound.play('suspense'); await wait(reduced?700:1500); stage.dim(0); const h=$('h1',el), l=$('[data-l]',el), ok=$('[data-ok]',el);
        if(hit){ a.dye(POORLY); stage.splash(0,1.1,POORLY,30); Sound.play('splash'); a.oops(); h.textContent='Got you'; l.textContent=`${who.name} was Off Colour all along.`; $('span:last-child',ok).textContent='One last chance'; }
        else { a.shrug(); Sound.play('wrong'); h.textContent=`Not ${who.name}`; l.textContent='So who was it?'; await wait(1300); a.leap(-3.4,-.3,{t:.5,up:.7,then:()=>stage.remove(a)}); wash(odd.id); Sound.play('leap'); const b=odd.actor=stage.add(odd.id,{x:3,fill:1}); b.leap(0,0,{t:.5,up:.8,then:()=>{ Sound.play('land'); b.dance(); }}); await wait(500); b.dye(POORLY); stage.splash(0,1.1,POORLY,30); Sound.play('splash'); h.textContent=`It was ${odd.name}`; l.textContent='Off Colour, and nobody saw it.'; $('span:last-child',ok).textContent='Put the paint on'; }
        ok.style.visibility=''; ok.animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'}); onTap(ok,()=>done()); })(); },{spot:{tall:2.7,wide:2,set:'paint'}});
  }
  function lastWord(G,odd,kind,word){
    return screen('verdict',`<div class="top"><span class="tag">${esc(kind)}</span>${pauseBtn}</div><div class="spot"></div><h1 class="big">What was the word, ${esc(odd.name)}?</h1><p class="lede" data-l>Say it out loud first. Then look.</p><div class="tools"><button class="go press" data-show><span>Show the word</span></button><div class="row after"><button class="alt glass press" data-v=""><span>Wrong</span></button><button class="go press" data-v="1"><span>${esc(odd.name)} got it</span></button></div></div>`,(el,done)=>{ const T=$('.tools',el), row=$('.after',el); row.hidden=true; onTap($('[data-show]',el),()=>{ $('h1',el).textContent=word; $('[data-l]',el).textContent='Near enough counts.'; $('[data-show]',el).hidden=true; row.hidden=false; Sound.play('swap'); odd.actor&&odd.actor.nervous(); }); $$('[data-v]',el).forEach(b=>onTap(b,()=>done(!!b.dataset.v))); },{spot:{tall:2.7,wide:2,set:'paint'}});
  }

  /* ------------------------------------------------------------------ point the brush */
  async function point(G){
    const P=G.players; G.log=G.log||[];
    while(G.turn<G.len){ G.save(); let c; do{ c=deal('point',POINT); }while(await card(G,c)==='swap'); const on=await fingers(P,{h:'Who got the most?',none:'Nobody did'}); P.forEach(p=>p.was=p.coats); on.forEach(p=>{ p.coats++; G.log.push([p.id,c[1]]); }); G.turn++; G.save();
      await table(G,!on.length?'Nobody at all':on.length===P.length?'All of you':`It’s ${list(on.map(p=>p.name))}`,{tag:`Card ${G.turn} of ${G.len}`,line:c[0],next:G.turn<G.len?'Next card':'See the verdict'}); }
    if(G.log.length) await verdict(G);
  }
  function card(G,c){
    const P=G.players, spot=lineUp(P,{under:34,set:'shop',fills:P.map(p=>p.coats/G.full())}); wash(pick(P).id); P.forEach((p,i)=>when(300+i*110,()=>p.actor.think()));
    return screen('wide party point',`<div class="top"><span class="tag">Card ${G.turn+1} of ${G.len}</span>${pauseBtn}</div><h1 class="big ask">${esc(c[0])}</h1><div class="spot"></div>${roll(P)}<div class="row ask-row"><button class="alt glass press" data-swap data-snd="swap"><span>Swap it</span></button><button class="go press" data-ok><span>Count us in</span></button></div><div class="count" aria-live="assertive" hidden></div>`,(el,done)=>{ let busy=false; onTap($('[data-swap]',el),()=>{ if(!busy){ busy=true; done('swap'); } }); onTap($('[data-ok]',el),async()=>{ if(busy) return; busy=true; $('.ask-row',el).style.visibility='hidden'; stage.dim(.35); await countIn(el,'Point!',{jump:()=>P.forEach(p=>p.actor.jump(2.2))}); stage.dim(0); done('ok'); }); },{spot});
  }
  // what the family thinks of each other, to keep
  async function verdict(G){
    const P=[...G.players].sort((a,b)=>b.coats-a.coats).filter(p=>G.log.some(l=>l[0]===p.id)); stage.clear(); wash(P[0].id);
    await screen('says',`<div class="top"><span class="tag">It’s official</span>${pauseBtn}</div><h1 class="big">Who’d do what</h1><div class="rows">${P.map(p=>`<div class="who glass">${faceOf(p)}<p><b>${esc(p.name)}</b> would ${esc(list(G.log.filter(l=>l[0]===p.id).map(l=>l[1])))}.</p></div>`).join('')}</div><button class="go press" data-ok><span>Hand over the crown</span></button>`,(el,done)=>onTap($('[data-ok]',el),()=>done()),{spot:{}});
  }

  /* ------------------------------------------------------------------ mix it */
  // a colour worth remembering: two good helpings and perhaps a dab of the third
  function recipe(old){ for(let i=0;i<60;i++){ const w=shuffle([.45+Math.random()*.5,Math.random()<.75?.2+Math.random()*.7:0,Math.random()<.4?Math.random()*.22:0]).map(v=>Math.round(v*20)/20), h=mixed(w); if(old.every(o=>apart(o,h)>.13)&&apart(h,'#ffffff')>.16) return h; } return mixed([.8,.2,.5]); }
  const named=old=>{ const L=(yule.on?YULE.PAINTS:TINS).map(([n,w])=>({n,h:mixed(w)})).filter(p=>old.every(o=>apart(o,p.h)>.09)); return L.length?pick(L):null; };
  async function mix(G){
    const P=G.players, n=P.length; G.log=G.log||[];
    while(G.turn<G.len){ G.save(); const known=named(G.log), goal=known?known.h:recipe(G.log), paint=paintOf(goal), first=G.turn%n, order=P.slice(first).concat(P.slice(0,first)); const made={};
      for(const p of order){ await pass(G,p,{line:`${P.length===2?order.find(o=>o!==p).name:'Everybody else'}, look away. You get three seconds.`,go:'Show me',tag:`Colour ${G.turn+1} of ${G.len}`}); await gaze(paint); made[p.id]=await pour(p); }
      P.forEach(p=>{ p.was=p.coats; p.pc=match(goal,made[p.id]); p.coats+=p.pc; }); G.log.push(goal); G.turn++; G.save(); await sideBySide(G,paint,made,known&&known.n); P.forEach(p=>{ delete p.was; delete p.pc; }); }
  }
  async function gaze(paint){
    stage.clear(); stage.dressSet(null); wash(paint); await screen('gaze',`<div class="top"><span class="tag">Remember this</span></div><div class="spot"></div><p class="beats">${'<i></i>'.repeat(GAZE)}</p>`,(el,done)=>{ (async()=>{ await wait(1150); for(let i=0;i<GAZE;i++){ while(quiet()) await wait(200); Sound.note(i*2,.5); await wait(1000); $$('.beats i',el)[i].classList.add('off'); } done(); })(); },{spot:{arrange(){}}});
  }
  async function pour(p){
    const w=[0,0,0]; let c='#FFFFFF'; const show=()=>{ c=mixed(w); wash(paintOf(c),{now:true}); }; stage.clear(); stage.dressSet(null); await wash(paintOf('#ffffff')); show();
    const out=await screen('wide mixing',`<div class="top"><span class="tag">${esc(p.name)}’s mix</span>${pauseBtn}</div>${clocks()?clockFace:''}<div class="spot"></div><p class="lede hint">Slide the paints up until this is the colour you saw.</p><div class="tubes">${POTS.map(([n,h],i)=>`<div class="tube" style="--fc:${h}" role="slider" tabindex="0" aria-label="${n}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-t="${i}"><i class="in"></i><b>${n}</b></div>`).join('')}</div><button class="go press" data-ok disabled><span>That’s it</span></button>`,(el,done)=>{
      const ok=$('[data-ok]',el); let note=0; $$('.tube',el).forEach((t,i)=>{ const set=v=>{ v=Math.max(0,Math.min(1,v)); if(v===w[i]) return; w[i]=v; t.style.setProperty('--v',v); t.setAttribute('aria-valuenow',Math.round(v*100)); ok.disabled=!w.some(x=>x>.02); show(); const s=Math.round(v*8); if(s!==note){ note=s; Sound.note(i*4+s-6,.22); } };
        const at=e=>{ const r=t.getBoundingClientRect(), m=26; set((r.bottom-m-e.clientY)/(r.height-m*2)); }; t.addEventListener('pointerdown',e=>{ t.setPointerCapture(e.pointerId); t.classList.add('held'); haptic(); at(e); }); t.addEventListener('pointermove',e=>{ if(t.classList.contains('held')) at(e); }); for(const k of ['pointerup','pointercancel']) t.addEventListener(k,()=>t.classList.remove('held'));
        t.addEventListener('keydown',e=>{ const d={ArrowUp:.02,ArrowRight:.02,ArrowDown:-.02,ArrowLeft:-.02}[e.key]; if(d){ e.preventDefault(); set(w[i]+d); } }); });
      // ten seconds, and then whatever's in the pot is what you've got
      const lock=()=>{ T?.stop(); ok.style.visibility='hidden'; $('.tubes',el).inert=true; done(c); }, T=clocks()?countdown(el,MIXING,async()=>{ ok.style.visibility='hidden'; $('.tubes',el).inert=true; $('.hint',el).textContent='Time’s up'; Sound.play('tin'); haptic(); await wait(900); if(el.isConnected&&!el.classList.contains('leave')) done(c); }):null; onTap(ok,lock);
    },{spot:{arrange(){}}}); return out;
  }
  // the real colour runs down one side and everybody's mix sits right up against it, closest at the top. The better the match, the harder it is to see the join
  async function sideBySide(G,paint,made,what){
    const L=[...G.players].sort((a,b)=>b.pc-a.pc), best=L[0].pc, top=L.filter(p=>p.pc===best); stage.clear(); stage.dressSet(null); wash(paint);
    await screen('wide splits',`<div class="top"><span class="tag">Colour ${G.turn} of ${G.len}</span>${pauseBtn}</div><h1 class="big">${what?`${esc(what)}. How close did you get?`:'How close did you get?'}</h1><div class="heads"><b>The real one</b><b>${L.length>1?'What you mixed':'Your mix'}</b></div><div class="rows n${L.length}">${L.map(p=>{ const t=paintOf(made[p.id]); return `<div class="pair" data-r="${p.id}"><div class="real">${img(p.id)}<b>${esc(p.name)}</b></div><div class="mine" style="background:${t.c};color:${t.on}"><b>?</b><small></small></div></div>`; }).join('')}</div><button class="go press" data-ok style="visibility:hidden"><span>${G.turn<G.len?'Next colour':'See who won'}</span></button>`,(el,done)=>{ el.style.background=paint.c; shrinkTo($('h1',el));
      (async()=>{ if(L.length>1||!reduced) await oneByOne(el,paint,made,[...L].reverse()); if(!el.isConnected) return; for(const p of L){ const r=$(`[data-r="${p.id}"]`,el); r.classList.add('in'); $('.mine b',r).textContent=p.pc+'%'; $('small',r).textContent=`${p.coats} in all`; } Sound.play('pour'); await wait(reduced?80:650);
        $('h1',el).textContent=best>=97?`${list(top.map(p=>p.name))}, that’s perfect`:top.length>1?`${list(top.map(p=>p.name))} tie`:`${top[0].name} got the closest`; shrinkTo($('h1',el)); top.forEach(p=>$(`[data-r="${p.id}"]`,el).classList.add('best')); Sound.play('right'); haptic(); const ok=$('[data-ok]',el); ok.style.visibility=''; onTap(ok,()=>done()); })(); },{spot:{arrange(){}}});
  }
  // the big moment, one at a time and the best kept for last: the real colour's on the left, their paint comes in from the right, and the number climbs, stops, thinks about it, and climbs again
  const VERDICT=[[97,'Can you even see the join?'],[90,'Ever so close'],[80,'Very nearly'],[65,'Same family'],[45,'Distant cousins'],[0,'Were you looking?']];
  async function oneByOne(el,paint,made,L){
    const d=document.createElement('div'); d.className='match'; el.append(d); let fast=reduced, k=1; d.addEventListener('click',()=>{ fast=true; }); const hold=async ms=>{ const t=performance.now(); while(performance.now()-t<ms*(fast?.25:k)&&el.isConnected) await wait(30); };
    for(const [i,p] of L.entries()){ const mine=paintOf(made[p.id]), last=i===L.length-1, big=i>=L.length-2; k=L.length>2&&!big?.5:1; d.className='match'; d.innerHTML=`<div class="m-real" style="background:${paint.c};color:${paint.on}"><span>The real one</span></div><div class="m-mine" style="background:${mine.c};color:${mine.on}"><span>${esc(p.name)}</span></div><div class="m-num"><b>?</b><em></em></div><img class="m-nosy" src="${castImgOf(p.id)}" alt="">`; d.offsetWidth; const num=$('b',d), said=$('em',d);
      d.classList.add('on'); Sound.play('suspense'); haptic(); await hold(big?1000:650); if(!el.isConnected) return; d.classList.add('meet'); Sound.play('pour'); await hold(700);
      const stall=Math.max(0,p.pc-(p.pc>20?2+Math.floor(Math.random()*5):0)), T=big?1500:900, t0=performance.now(); let was=-1; for(;;){ const t=Math.min(1,(performance.now()-t0)/T*(fast?.3:k)), v=Math.round(stall*(1-Math.pow(1-t,2.4))); if(v!==was){ num.textContent=v+'%'; if(Math.floor(v/8)!==Math.floor(was/8)) Sound.note(-5+v/8*2,.28); was=v; } if(t>=1||!el.isConnected) break; await wait(26); }
      d.classList.add('wait'); await hold(big?760:320); d.classList.remove('wait'); for(let v=stall;v<=p.pc;v++){ num.textContent=v+'%'; Sound.note(7+(v-stall)*2,.4); await hold(big?150:70); } if(!el.isConnected) return;
      const good=p.pc>=80; d.classList.add('done',good?'good':p.pc<60?'bad':'fair'); said.textContent=VERDICT.find(([n])=>p.pc>=n)[1]; Sound.play(good?'right':p.pc<60?'tin':'chosen'); haptic(); if(good) splat(d,[paint.c,mine.c,'#FFFFFF'],last?46:22); await hold(last?1900:big?1500:1150); d.classList.add('off'); await hold(240); }
    d.remove();
  }
  // a handful of paint thrown at the glass
  const splat=(d,C,n)=>{ if(reduced) return; for(let i=0;i<n;i++){ const s=document.createElement('i'), a=Math.random()*Math.PI*2, r=.25+Math.random()*.75; s.className='m-dot'; s.style.cssText=`background:${C[i%C.length]};--x:${(Math.cos(a)*r*62).toFixed(1)}vmin;--y:${(Math.sin(a)*r*62-10).toFixed(1)}vmin;--s:${(.5+Math.random()*1.6).toFixed(2)};animation-delay:${(Math.random()*90).toFixed(0)}ms`; d.append(s); } };
  const castImgOf=id=>img(id).match(/src="([^"]+)"/)[1];
  const shrinkTo=h=>{ h.style.fontSize=''; let v=parseFloat(getComputedStyle(h).fontSize); while(v>22&&h.offsetHeight>v*2.3){ v-=2; h.style.fontSize=v+'px'; } };

  /* ------------------------------------------------------------------ true colours: two coats of paint, and one of them is you */
  const WET=[['#6A2CE0','top'],['#F4560F','quiz'],['#E3217B','party'],['#1668EE','five']], UNDER=['#F4560F','#E3217B','#1668EE','#0B9460','#6A2CE0','#D01F2C'], NEAR=[['#F4560F','#D01F2C'],['#E3217B','#D01F2C'],['#6A2CE0','#1668EE'],['#F4560F','#E3217B']];
  function twoCoats(old){ for(;;){ const a=pick(WET), b=pick(UNDER); if(a[0]!==b&&a[0]!==old&&!NEAR.some(n=>n.includes(a[0])&&n.includes(b))) return [a,b]; } }
  const halves=(c,[a,b],{tag,head,own})=>`<div class="top"><span class="tag">${esc(tag)}</span>${own?`<span class="two"><button class="chip glass press" data-swap data-snd="swap"><span>Swap it</span></button>${pauseBtn}</span>`:pauseBtn}</div><h1 class="asked">${head}</h1>${[[a[0],c[0]],[b,c[1]]].map(([k,t],i)=>`<div class="half ${i?'low':'up'}" style="--k:${k}"><${own?'button':'div'} class="either ${own?'press':''}" data-h="${i}" ${own?'data-snd="pick"':''}><span class="words">${esc(t)}</span></${own?'button':'div'}>${i?own?'':'<button class="go press" data-ok><span>Count us in</span></button>':`<img class="run" src="img/run-${a[1]}.webp" alt="" draggable="false"><img class="run over" src="img/run-${a[1]}.webp" alt="" draggable="false">`}</div>`).join('')}`;
  const sizeUp=el=>{ let s=Math.min(84,innerWidth*.155); const W=$$('.words',el), over=()=>W.some(w=>w.scrollWidth>w.clientWidth+1||w.offsetHeight>w.parentNode.clientHeight-6||w.parentNode.scrollHeight>w.parentNode.clientHeight+1); for(;;){ W.forEach(w=>w.style.fontSize=s+'px'); if(s<=26||!over()) break; s-=2; } };
  // the chosen coat runs over the other one
  const cover=(el,i)=>{ const w=$$('.words',el)[i], t=document.createRange(); t.selectNodeContents(w); w.style.setProperty('--grow',Math.min(1.12,(w.clientWidth-2)/t.getBoundingClientRect().width).toFixed(3)); $$('.half',el).forEach((h,j)=>h.classList.add(j===i?'mine':'gone')); Sound.play('pour'); };
  async function know(G){
    const P=G.players, n=P.length; let old=null;
    while(G.turn<n*G.len){ G.save(); const p=P[G.turn%n], rest=P.filter(x=>x!==p), one=rest.length===1; let c=deal('know',KNOW,k=>!k[2]||xmas()), paints=twoCoats(old), mine; old=paints[0][0];
      await pass(G,p,{line:one?`Pick one, and don’t let ${rest[0].name} see.`:'Pick one, and don’t let anybody see.',go:'Show me'});
      for(;;){ mine=await secret(p,c,paints); if(mine==='swap'){ c=deal('know',KNOW,k=>!k[2]||xmas()); continue; } if(await hush(p,rest)==='ok') break; }
      await guessing(p,c,paints,mine,rest); const right=one?(await screen('fingers',`<div class="top"><span class="tag">Hold still</span>${pauseBtn}</div><h1 class="big">Did ${esc(rest[0].name)} get it right?</h1><div class="crowd n1"><span class="solo-face">${faceOf(rest[0])}</span></div><div class="row"><button class="alt glass press" data-v="no"><span>No</span></button><button class="go press" data-v="yes"><span>Yes</span></button></div>`,(el,done)=>$$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))),{spot:{}}))==='yes'?rest:[]:await fingers(rest,{h:'Who got it right?',none:'Nobody did',plain:'Tap everybody who said it.'});
      P.forEach(x=>x.was=x.coats); (right.length?right:[p]).forEach(x=>x.coats++); G.turn++; G.save(); const next=P[G.turn%n];
      await table(G,!right.length?'Nobody saw that coming':right.length===rest.length&&!one?`You all know ${p.name}`:`${list(right.map(x=>x.name))} ${right.length===1?'knows':'know'} ${p.name}`,{tag:`Go ${G.turn} of ${n*G.len}`,line:right.length?'':`So the coat goes to ${p.name}.`,next:G.turn<n*G.len?`Pass to ${next.name}`:'See who won'}); }
  }
  function secret(p,c,paints){ stage.clear(); stage.dressSet(null);
    return screen('versus own',halves(c,paints,{tag:`Just for ${p.name}`,head:'Which would you pick?',own:true}),(el,done)=>{ sizeUp(el); let busy=false; onTap($('[data-swap]',el),()=>{ if(!busy){ busy=true; done('swap'); } }); $$('[data-h]',el).forEach(b=>onTap(b,async()=>{ if(busy) return; busy=true; haptic(); cover(el,+b.dataset.h); await wait(reduced?300:760); done(+b.dataset.h); })); },{spot:{arrange(){}}});
  }
  function hush(p,rest){ stage.clear(); wash(p.id); const a=p.actor=stage.add(p.id,{x:0,fill:p.coats/3}); a.happy();
    return screen('hand',`<div class="top"><span class="tag">Not a word</span>${pauseBtn}</div><div class="spot"></div><h1 class="big">Your secret’s safe</h1><p class="lede soft">${rest.length===1?`Now put the phone where ${esc(rest[0].name)} can see it too.`:'Now put the phone where everybody can see it.'}</p><div class="row ask-row"><button class="alt glass press" data-v="back"><span>Change it</span></button><button class="go press" data-v="ok"><span>We’re ready</span></button></div>`,(el,done)=>{ $$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))); onTap($('.spot',el),()=>{ Sound.play('wood'); a.happy(); }); },{spot:{tall:2.6,wide:2,set:'paint'}});
  }
  function guessing(p,c,paints,mine,rest){ stage.clear(); stage.dressSet(null);
    return screen('versus party',halves(c,paints,{tag:rest.length===1?`Over to ${rest[0].name}`:'Over to the rest of you',head:`Which did ${esc(p.name)} pick?`})+'<div class="count" aria-live="assertive" hidden></div>',(el,done)=>{ sizeUp(el); let busy=false; onTap($('[data-ok]',el),async()=>{ if(busy) return; busy=true; $('[data-ok]',el).classList.add('used'); await countIn(el,'Say it!'); Sound.play('suspense'); await wait(reduced?300:1250); $('h1',el).textContent=`${p.name} picked`; cover(el,mine); el.insertAdjacentHTML('beforeend',`<img class="peep" src="img/f-${p.id}.webp" alt="">`); Sound.play('right'); haptic(); await wait(reduced?1200:2300); done(); }); },{spot:{arrange(){}}});
  }

  /* ------------------------------------------------------------------ a game */
  let shows=null; const show=async G=>{ await show.ready(); return shows(G); }; show.ready=async()=>{ const {makeShow}=await import('./show.js'); shows??=makeShow({...K,getReady,deal,table,countIn,faceOf,num,cap}); };
  const only=k=>G=>{ if(!G.show) G.show={keys:[k],level:1,bet:false,only:true,r:0,i:0}; return show(G); };
  const GAMES={show,under:only('under'),tune:only('tune'),scene:only('scene'),film:only('film'),acts:only('acts'),act,who,off,mix,point,know}, SAY_IT={show:'The cleverest person in the room, tonight.',scene:'Knows a drama when they see one.',film:'Should be reviewing films for a living.',under:'Ought to be running a gallery.',tune:'Perfect pitch, and doesn’t mind who knows it.',acts:'Never lost for words.',act:'Nobody performs it better.',who:'Nobody asks a better question.',off:'Never believe that face again.',mix:'The best eye for colour in the room.',point:'Pointed at more than anybody. That’s fame.',know:'Knows everybody here inside out.'};
  const FULL={show:(l,n,G)=>Math.max(4,Math.ceil((G.show?.keys.length||3)*l*1.5/n)),scene:(l,n)=>Math.max(3,Math.ceil(l*3.4/n)),film:(l,n)=>Math.max(3,Math.ceil(l*3.4/n)),acts:(l,n)=>Math.max(3,Math.ceil(l*3.4/n)),under:(l,n)=>Math.max(3,Math.ceil(l*4/n)),tune:(l,n)=>Math.max(3,Math.ceil(l*4/n)),act:(l,n)=>l*(n>2?10:6),who:l=>l*3,off:l=>Math.ceil(l*1.2),mix:l=>l*100,point:(l,n)=>Math.ceil(l*1.8/n),know:(l,n)=>Math.max(2,Math.ceil(l*(n-1)*.7))}; // about what it takes to win, so the paint climbs at a sensible speed
  class Room{
    constructor(s){ Object.assign(this,{turn:0,told:false,log:[]},s); }
    static fresh(players,mode){ return new Room({mode,len:players[0].goal,players:players.map(p=>({id:p.id,name:p.name,head:p.head,coats:0,goal:1}))}); }
    again(){ return new Room({mode:this.mode,len:this.len,told:true,players:this.players.slice(1).concat(this.players[0]).map(p=>({id:p.id,name:p.name,head:p.head,coats:0,goal:1}))}); }
    heads(){ if(!this.headed){ this.headed=true; const n=this.full(); this.players.forEach(p=>{ if(p.head) p.coats+=Math.max(1,Math.round(n*.2)); }); } }
    save(){ store.set('game',{mode:this.mode,len:this.len,turn:this.turn,told:this.told,log:this.log,last:this.last,show:this.show,headed:this.headed,players:this.players.map(strip)}); }
    full(){ return Math.max(1,FULL[this.mode](this.len,this.players.length,this),...this.players.map(p=>p.coats)); }
    first(){ const m=Math.max(...this.players.map(p=>p.coats)); return m>0?this.players.filter(p=>p.coats===m):[]; }
    lead(){ const t=this.first(); return t.length===1?t[0]:null; }
    scores(p){ return K.tally(this.players.map(x=>({id:x.id,name:x.name,n:x.coats,c:castById[x.id].c,on:castById[x.id].on,me:x===p})),0); }
    async play(){
      if(!this.told&&this.mode!=='show'){ if(await how(this)===BACK){ store.del('game'); return BACK; } this.told=true; } if(this.mode!=='show') this.heads(); if(await GAMES[this.mode](this)===BACK){ store.del('game'); return BACK; }
      let W=this.first(), quick=false; if(this.mode==='who'&&W.length>1){ const least=Math.min(...W.map(p=>p.asked||0)), Q=W.filter(p=>(p.asked||0)===least); quick=Q.length<W.length; W=Q; } let settled=false; if(W.length>1){ await show.ready(); W.forEach(p=>p.goal=this.full()); const D=await shows.decide(this,W); if(D.length===1){ settled=true; if(this.mode!=='mix') D[0].coats++; W=D; } } store.del('game'); const top=Math.max(1,...this.players.map(p=>p.coats)); this.players.forEach(p=>p.goal=top); if(this.mode==='mix') this.players.forEach(p=>delete p.tone); this.winners=W.length?W:this.players;
      return finale(this,{say:!W.length?'Not a drop of paint between you. Have a crown each.':W.length>1?'Dead level, so there’s a crown each.':settled?'Dead level on paint, and nearest in the decider.':quick?'Level on paint, but needed the fewest questions.':SAY_IT[this.mode]});
    }
  }
  return {Room,getReady,head:makeHead({...K,deal,num})};
}
