// The clock on a question. Everybody can see it, it waits while José reads the question out, it stops while the game is paused or the screen is locked, and it ticks out loud for the last five seconds.
import { Sound } from './sound.js';
import { Voice } from './voice.js';
export const clockFace='<div class="timer" role="timer"><div class="clock"><i></i></div><b></b></div>';
const quiet=()=>Voice.reading||document.hidden||!document.querySelector('#sheet').hidden;

export function showClock(el,left,all){
  const t=el.querySelector('.timer'); if(!t) return;
  t.querySelector('i').style.transform=`scaleX(${Math.max(0,Math.min(1,left/all))})`; t.querySelector('b').textContent=Math.ceil(left); t.classList.toggle('low',left<=5);
}
// end is called once, when there are `until` seconds left. more(n) makes sure there are at least n seconds still to go
export function countdown(el,secs,end,{until=0}={}){
  let all=secs, left=secs, last=performance.now(), said=6, off=false, ten=secs>=20; showClock(el,left,all);
  const stop=()=>{ off=true; clearInterval(id); el.querySelector('.timer')?.classList.add('done'); };
  const id=setInterval(()=>{ const now=performance.now(), d=Math.min(.35,(now-last)/1000); last=now; if(!el.isConnected||el.classList.contains('leave')) return clearInterval(id); if(off||quiet()) return;
    left=Math.max(until,left-d); showClock(el,left,all); if(ten&&left<=10.2){ ten=false; if(left>9) Voice.chip('Ten seconds!'); } const s=Math.ceil(left); if(s<said&&s>until){ said=s; Sound.note(s%2?-12:-5,.35); } if(left<=until){ stop(); end(); } },100);
  return {stop,more(n){ if(off) return; left=Math.max(left,n); all=Math.max(all,left); said=6; showClock(el,left,all); }};
}
