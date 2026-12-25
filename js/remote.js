// The remote: every phone in the room can press whatever's on the big screen. The big screen writes down its buttons as they change, any phone shows them, and a tap comes back as "press that one".
// Nothing has to be taught to it. If there's a button on the TV, it's on the remote.
const SLICE=300, MOST=8, now9=()=>Date.now()%1e9;
const seen=b=>{ if(b.disabled||b.hidden||!b.offsetWidth||b.closest('[inert]')||b.matches('[data-pic],[data-copy],[data-remote]')) return false; const c=getComputedStyle(b); return c.visibility!=='hidden'&&c.pointerEvents!=='none'; };
const words=n=>[...n.childNodes].map(c=>c.nodeType===3?c.textContent:c.nodeType!==1||c.matches('.lit,svg,img,.nth')?'':c.matches('small')?', '+words(c):words(c)).join('').replace(/\s+/g,' ').replace(/^, /,'').trim();
const json=j=>{ try{ return JSON.parse(j); }catch{ return null; } };

/* ---- on the big screen ---- */
export function serve(r,link){
  let now=[], sent='', ver=now9(), ack=0, last=json(r.tree?.p?.rc?.j)?.n, busy=false, off=false;
  // what's on the screen: a heading, and [words, kind, order] for each button. Kinds: 0 plain, 1 the main one, 2 a choice, 3 a choice that's been made
  const look=()=>{ const sh=document.querySelector('#sheet'), up=!sh.hidden, el=up?sh:[...document.querySelectorAll('.screen:not(.leave)')].pop(); if(!el) return ['',[]];
    now=[...el.querySelectorAll('button')].filter(seen); const L=now.map(b=>{ const on=b.getAttribute('aria-pressed'), n=b.querySelector('.nth')?.textContent; return [b.getAttribute('aria-label')||words(b),b.matches('.go')?1:on==null?0:on==='true'?3:2,...(n?[n]:[])]; });
    if(!up&&link.waiting){ now.push({click:()=>{ link.hurry=true; }}); L.push(['Carry on without waiting',0]); }
    const h=el.querySelector('h1,h2'), t=h&&getComputedStyle(h).visibility!=='hidden'?words(h):''; return [(t||words(el.querySelector('.tag')||el)).slice(0,90),L]; };
  const tell=async()=>{ if(off||busy) return; const [t,L]=look(), all=JSON.stringify([t,L,ack]); if(all===sent) return; busy=true; sent=all; ver++; const n=Math.min(MOST,Math.ceil(all.length/SLICE)), at=Date.now(), put={}; for(let i=0;i<n;i++) put['ui'+i]={at,j:JSON.stringify({u:ver,m:n,t:all.slice(i*SLICE,(i+1)*SLICE)})}; if(!await r.patch('p',put)){ sent=''; await new Promise(ok=>setTimeout(ok,500)); } busy=false; };
  const hear=()=>{ const c=json(r.tree?.p?.rc?.j); if(!c||c.n===last) return; last=c.n; const [,L]=look(), i=L[c.i]?.[0]===c.b?c.i:L.findIndex(x=>x[0]===c.b); ack=c.n; now[i]?.click(); setTimeout(tell,130); };
  const un=r.watch(hear), id=setInterval(tell,260); return ()=>{ off=true; un(); clearInterval(id); };
}

/* ---- on a phone ---- */
export function buttons(r){ const p=r.tree?.p||{}, a=json(p.ui0?.j); if(!a) return null; let s=''; for(let i=0;i<a.m;i++){ const x=json(p['ui'+i]?.j); if(!x||x.u!==a.u) return null; s+=x.t; } const v=json(s); return v&&{u:a.u,title:v[0],L:v[1],ack:v[2]}; }
export const remoteBtn='<button class="round glass press" data-remote aria-label="Remote control"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5.6" y="1.6" width="8.8" height="16.8" rx="3.2"/><circle cx="10" cy="6.4" r="1.5" fill="currentColor"/><path d="M8.6 11h.01M11.4 11h.01M8.6 14.2h.01M11.4 14.2h.01"/></svg></button>';
export function openRemote(r,{sheet,$,$$,esc,onTap,Sound,haptic}){
  let shut=()=>{};
  sheet('<div class="rc"><div class="rc-head"><h2></h2><button class="round glass press" data-shut aria-label="Close the remote"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11"/></svg></button></div><div class="rc-all"></div><div class="rc-go"></div><p class="lede rc-note"></p></div>',(el,close)=>{
    let u=-1, want=0, at=0; const box=$('.rc-all',el), rc=$('.rc',el), note=$('.rc-note',el);
    const press=b=>{ want=now9(); at=Date.now(); haptic(); Sound.play('pick'); rc.classList.add('sending'); r.put('p/rc',{at,j:JSON.stringify({n:want,i:+b.dataset.i,b:b.dataset.b})}).catch(()=>{}); };
    const one=([b,k,n],i)=>`<button class="${k===1?'go':'alt glass'} press ${k>1?'pick':''}" data-i="${i}" data-b="${esc(b)}" ${k>1?`aria-pressed="${k===3}"`:''}><span class="lit"></span><span>${esc(b)}${n?` <b>${esc(n)}</b>`:''}</span></button>`;
    const show=()=>{ if(!box.isConnected) return stop(); const v=buttons(r); if(v&&want&&v.ack===want){ want=0; rc.classList.remove('sending'); } const slow=want&&Date.now()-at>3500; if(slow){ rc.classList.remove('sending'); r.look(); }
      note.textContent=slow?'The big screen isn’t answering. Wake it up, then try again.':!v&&u<0?'Finding the big screen':v&&!v.L.length?'Nothing to press just now.':'';
      if(!v||v.u===u) return; u=v.u; $('h2',el).textContent=v.title||'On the big screen'; const y=box.scrollTop, L=v.L.map((x,i)=>[x,i]), kind=f=>L.filter(([x])=>f(x[1])).map(([x,i])=>one(x,i)).join(''), picks=kind(k=>k>1);
      box.innerHTML=(picks?`<div class="rc-picks">${picks}</div>`:'')+kind(k=>k===0); $('.rc-go',el).innerHTML=kind(k=>k===1); $$('.rc-all button,.rc-go button',el).forEach(b=>onTap(b,()=>press(b))); box.scrollTop=y; };
    const un=r.watch(show), t=setInterval(show,700), stop=()=>{ un(); clearInterval(t); }; shut=()=>{ stop(); if(box.isConnected) close(); }; onTap($('[data-shut]',el),shut); show(); });
  return ()=>shut();
}
