// Today's five, side by side: how whoever sent you their score did, question by question, next to how you did.
import { score } from './five.js';
export function makeFacing(K){
  const {$,$$,esc,wait,store,stage,Sound,screen,onTap,sheet,wash,castById,lineUp,roll,five,festive,closeBtn,reduced,haptic,fit}=K;
  const same=(a,b)=>a.id===b.id&&a.name.toLowerCase()===b.name.toLowerCase(), X='<svg class="no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', TICK='<svg class="yes" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 13l5 5L19.5 6.5"/></svg>';
  // whoever sent the score that brought us here. If nobody did, the best of the others who've played
  const rival=(day,me)=>{ const from=store.get('from',null), all=five.list(day).filter(e=>!same(e,me)&&!e.own); return from&&from.day===day&&all.find(e=>same(e,from))||all[0]||null; };
  // the higher score wins, and if they're level, the quicker one does
  const verdict=(a,b)=>{ const x=score(a), y=score(b), t=b.time-a.time, s=n=>`${n} second${n===1?'':'s'}`; if(!x&&!y) return {h:'Nobody got one',p:'Not to worry.',win:null};
    if(x!==y) return x>y?{h:`You beat ${b.name}`,p:`${x} to ${y}.`,win:0}:{h:`${b.name} beat you`,p:`${y} to ${x}.`,win:1};
    return !t?{h:'A dead heat',p:`${x} each, and exactly as quick.`,win:null}:{h:t>0?`You beat ${b.name}`:`${b.name} beat you`,p:`${x} each, but ${t>0?'you were':`${b.name} was`} ${s(Math.abs(t))} quicker.`,win:t>0?0:1}; };

  // the part of a question that does the asking, which is all anybody needs once they've answered it
  const gist=t=>{ const last=t.split(/(?<=[.!]) (?=[A-Z‘“])/).pop(); return last.length<16?t:last; };

  async function facing(day,me,foe){
    const Q=five.questions(day), sides=[{...foe,i:1,n:0},{...me,i:0,n:0}], ps=sides.map(e=>({id:e.id,name:e.i?e.name:'You',e})), end=verdict(me,foe); wash(me.id);
    stage.clear(); const spot=lineUp(ps,{fills:[0,0],under:46,set:'shop'});
    const v=await screen('facing',`<div class="top"><span class="tag">${five.name(day)}</span>${closeBtn}</div><div class="told"><h1 class="big" data-h>How did ${esc(foe.name)} do?</h1><p class="lede" data-p>&nbsp;</p></div><div class="spot"></div>${roll(ps,()=>'<em><strong>0</strong></em>')}
      <div class="qlist glass">${Q.map((q,i)=>`<button class="press" data-q="${i}"><i class="mk" style="--fc:${castById[foe.id].c};--fo:${castById[foe.id].on}">${TICK}${X}</i><span>${esc(gist(q.q))}</span><i class="mk" style="--fc:${castById[me.id].c};--fo:${castById[me.id].on}">${TICK}${X}</i></button>`).join('')}</div><button class="go press" data-v="on"><span>See the scoreboard</span></button>`,(el,done)=>{
        const h=$('[data-h]',el), one=()=>{ h.style.fontSize=''; fit(h,26); }; one(); $$('.qlist span',el).forEach(t=>{ let k=parseFloat(getComputedStyle(t).fontSize); while(t.scrollHeight>2.5*k*1.18&&k>12.5) t.style.fontSize=(k-=.5)+'px'; });
        const rows=$$('.qlist>button',el), here=()=>el.isConnected&&!el.classList.contains('leave'), tags=$$('.names>div',el); let hurry=reduced;
        // one mark: a drop of their paint runs from the question up to their piece, and the piece goes up a coat
        const mark=(k,i,quick)=>{ const e=sides[k], ok=e.marks[i]==='1', a=ps[k].actor, dot=$$('.mk',rows[i])[k]; dot.classList.add(ok?'right':'wrong'); dot.setAttribute('aria-label',`${ps[k].name}: ${ok?'right':'wrong'}`); if(quick) dot.classList.add('still');
          if(!ok){ if(!quick){ Sound.play('peg',.9); a.rest().feel('wow').set({headY:.34,headX:.12}).run([[.13,()=>a.set({headY:-.34})],[.28,()=>a.set({headY:.24})],[.42,()=>a.set({headY:0})],[.75,()=>a.idle('calm')]]); } return; }
          const n=++e.n, land=()=>{ if(!here()) return; const s=$('strong',tags[k]); s.textContent=n; if(quick) return; s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); a.rise(n/5); stage.splash(a.x,a.y+a.levelFor(n/5)*.55,a.tone,12); a.feel('happy').jump(2.5); Sound.note([0,4,7,12,16][n-1]+(k?0:-12),.5); };
          if(quick){ a.coat(n/5); land(); return; } fly(dot,a,castById[e.id],land); };
        const fly=(dot,a,info,then)=>{ const r=dot.getBoundingClientRect(), f=stage.f, x=f.cx.x+(a.x-f.x.x)*f.u.x, y=f.y.x-.62*f.u.x, d=document.createElement('i'); d.className='pbead'; d.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;--fc:${info.c}`; el.append(d); const dx=x-r.left-r.width/2, dy=y-r.top-r.height/2;
          d.animate([{transform:'translate(-50%,-50%) scale(.6)',offset:0},{transform:`translate(-50%,-50%) translate(${dx*.10}px,${dy*.42}px) scale(1.15,1.35)`,offset:.42,easing:'ease-in'},{transform:`translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.8)`,offset:1}],{duration:430,easing:'cubic-bezier(.3,.6,.5,1)'}).finished.then(()=>{ d.remove(); then(); },()=>d.remove()); };
        const say=()=>{ h.textContent=end.h; one(); $('[data-p]',el).textContent=end.p+' Tap a question for the answer.'; $('.told',el).classList.add('out'); if(end.win==null){ ps.forEach(p=>p.actor.shrug()); Sound.play('chosen'); return; } const w=ps[1-end.win], l=ps[end.win]; wash(w.id,{time:1}); if(festive()) stage.crownOff(w.actor); stage.crownOn(w.actor); Sound.play('crown'); setTimeout(()=>here()&&Sound.play(end.win?'chosen':'win'),260); w.actor.happy(); l.actor.run([[.5,()=>end.win?l.actor.oops():l.actor.clap(5)]]); if(!end.win){ haptic(); stage.burst(w.actor.x,1.5,[castById[w.id].c,'#fff',castById[l.id].c],46); } };
        (async()=>{ if(!hurry) await wait(1250); for(let i=0;i<5&&here();i++){ rows.forEach((r,j)=>r.classList.toggle('now',j===i&&!hurry)); mark(0,i,hurry); if(!hurry) await wait(360); mark(1,i,hurry); if(!hurry) await wait(820); } if(!here()) return; rows.forEach(r=>r.classList.remove('now')); el.classList.add('told-all'); if(!hurry) await wait(260); if(here()) say(); })();
        ps.forEach(p=>p.actor.idle('calm')); setTimeout(()=>here()&&ps[0].actor.wave(),500);
        onTap($('.spot',el),()=>{ hurry=true; Sound.play('wood'); });
        // any question, to see it in full
        rows.forEach((b,i)=>onTap(b,()=>{ if(!el.classList.contains('told-all')) return; const q=Q[i], line=(e,n)=>`<li class="${e.marks[i]==='1'?'right':'wrong'}" style="--fc:${castById[e.id].c};--fo:${castById[e.id].on}"><i class="mk still ${e.marks[i]==='1'?'right':'wrong'}">${TICK}${X}</i><span>${n} got it ${e.marks[i]==='1'?'right':'wrong'}</span></li>`; sheet(`<p class="lede asked">${esc(q.q)}</p><h2>${esc(q.o[0])}</h2><p class="lede">${esc(q.s)}</p><ul class="twoof">${line(me,'You')}${line(foe,esc(foe.name))}</ul><button class="go press" data-ok><span>Close</span></button>`,(s,close)=>onTap($('[data-ok]',s),()=>close(1))); }));
        $$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v)));
      },{spot});
    return v;
  }
  return {facing,rival};
}
