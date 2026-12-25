// Easier to see and hear: bigger, bolder words and pictures, everything read out loud, no clock, and which games to pick.
import { store } from './store.js';
import { Voice } from './voice.js';

export const ease={ big:store.get('ease.big',false), get on(){ return this.big||this.loud; }, loud:store.get('ease.loud',false), scale:1 };

/* ------------------------------------------------------------------ bigger. The page is laid out for a smaller screen and then magnified, so every layout still fits */
const plain='width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no', touch=navigator.maxTouchPoints>0;
export function magnify(){
  const s=window.screen, wide=matchMedia('(orientation:landscape)').matches, W=wide?Math.max(s.width,s.height):Math.min(s.width,s.height), H=wide?Math.min(s.width,s.height):Math.max(s.width,s.height);
  ease.scale=ease.big&&touch?Math.max(1,Math.min(1.38,W/(wide?800:320),H/560)):1; document.documentElement.classList.toggle('clear',ease.big);
  const t=ease.scale>1.02?`width=${Math.round(W/ease.scale)},viewport-fit=cover,user-scalable=no`:plain, m=document.querySelector('meta[name=viewport]'); if(m.content!==t) m.content=t;
}
magnify(); matchMedia('(orientation:landscape)').addEventListener('change',()=>setTimeout(magnify,60));

/* ------------------------------------------------------------------ what's good to play without looking closely, and what isn't */
const GOOD=new Set(['tea','tune','line','pun','close','master','turns','screen','crew','duel','show','act','who','head','point','know']), HARD=new Set(['scene','film','acts','saying','under','order','mix','odd','off']);
export const suitsEars=k=>GOOD.has(k)||/^s\d+$/.test(k), needsEyes=k=>HARD.has(k);
export const easeTag=k=>!ease.on?'':needsEyes(k)?'<b class="eyes no">Needs good eyesight</b>':suitsEars(k)?'<b class="eyes yes">Good to listen to</b>':'';

const PLAY=[['r-tune','Rings a Bell'],['r-line','Finish the line'],['r-pun','Pun intended'],['r-close','Closest wins'],['s-0','Any subject'],['t-who','Who am I?']];

export function makeEase({$$,onTap,sheet}){
  const row=(k,on,t,d)=>`<button class="easy press" role="switch" aria-checked="${on}" data-k="${k}" data-snd="none"><i aria-hidden="true"></i><span>${t}<small>${d}</small></span></button>`;
  // resolves with 'show' if they'd like to go straight to picking rounds
  async function panel(){
    const now={big:ease.big,loud:ease.loud&&Voice.on,calm:!store.get('clocks',true)};
    const v=await sheet(`<h2>Easier to see and hear</h2>${row('big',now.big,'Bigger and bolder',touch?'Larger words, plainer buttons':'Plainer buttons. For larger words, press ⌘ or Ctrl and +')}${Voice.can?row('loud',now.loud,'Read it all out loud','Questions, answers and clues'):''}${row('calm',now.calm,'No clock','Take as long as you like')}<div class="row"><button class="alt glass press" data-v="what"><span>What’s good to play?</span></button>${Voice.can?`<button class="alt glass press" data-voice><span>Another voice</span></button>`:''}</div><button class="go press" data-v="ok"><span>Done</span></button>`,(el,close)=>{ const vb=el.querySelector('[data-voice]'), show=()=>{ if(vb) vb.hidden=!now.loud; }; show();
      $$('[data-k]',el).forEach(b=>onTap(b,()=>{ const k=b.dataset.k, on=now[k]=!now[k]; b.setAttribute('aria-checked',on);
        if(k==='big'){ ease.big=on; store.set('ease.big',on); magnify(); } if(k==='loud'){ ease.loud=on; store.set('ease.loud',on); Voice.set(on); if(on) Voice.say([['I’ll read everything out from now on.',null]]); show(); } if(k==='calm') store.set('clocks',!on); }));
      if(vb) onTap(vb,()=>{ const n=Voice.another(); if(n) vb.querySelector('span:last-child').textContent=n; Voice.say([['How do I sound? Which cheese is made backwards?',null]]); });
      $$('[data-v]',el).forEach(b=>onTap(b,()=>close(b.dataset.v))); });
    return v==='what'?advice():null;
  }
  const advice=async()=>await sheet(`<h2>Good to listen to</h2><div class="goods">${PLAY.map(([i,t])=>`<div class="good glass"><img src="img/${i}.webp" alt=""><b>${t}</b></div>`).join('')}</div><p class="lede">Give these a miss if somebody can’t see the screen well: Under the Paint, Picture sayings, Mix it, Put them in order, and the three with acting.</p><button class="go press" data-v="show"><span>Play the good ones</span></button><button class="alt glass press" data-v="no"><span>Not now</span></button>`,(el,close)=>$$('[data-v]',el).forEach(b=>onTap(b,()=>{ if(b.dataset.v==='show') store.set('rounds',['line','tune','pun']); close(b.dataset.v); })))==='show'?'show':null;
  return panel;
}
