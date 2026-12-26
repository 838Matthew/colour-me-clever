// A dare: five of the questions a game has just had, in a link. Whoever opens it is on the first one after a single tap.
import { BANK } from './bank.js';
import { store } from './store.js';
import { pack, un64 } from './five.js';
const byId=new Map(BANK.map(q=>[q.id,q])), check=s=>{ let h=11; for(const c of s) h=(h*33+c.charCodeAt(0))%1296; return h.toString(36).padStart(2,'0'); };
const mix=L=>{ const a=[...L]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }, right=m=>[...m].filter(x=>x==='1').length;
let asked=store.get('asked5',[]);
export const Dare={
  // every question from the bank, and whether anybody in the room knew it
  note(id,ok){ const q=byId.get(id); if(!q||q.t||asked.some(a=>a[0]===id)) return; asked=[...asked,[id,ok?1:0]].slice(-40); store.set('asked5',asked); },
  clear(){ asked=[]; store.del('asked5'); },
  // five of them, easiest first, with one or two that beat the whole room. A game that didn't have five gets well-known ones to make it up, and then nobody's score is claimed
  five(name){ const L=asked.map(([id,ok])=>({q:byId.get(id),ok})), miss=mix(L.filter(a=>!a.ok)).sort((a,b)=>a.q.l-b.q.l).slice(0,2), got=mix(L.filter(a=>a.ok)).slice(0,5-miss.length), all=[...got,...miss], short=5-all.length, extra=short>0?(L.length>=5?L.filter(a=>!all.includes(a)).slice(0,short):[]):[]; all.push(...extra);
    const whole=all.length===5; if(!whole) all.push(...mix(BANK.filter(q=>q.l===1&&!q.t&&!q.x&&!all.some(a=>a.q===q))).slice(0,5-all.length).map(q=>({q,ok:1}))); all.sort((a,b)=>b.ok-a.ok||a.q.l-b.q.l); return {ids:all.map(a=>a.q.id),marks:whole?all.map(a=>a.ok).join(''):'',name}; },
  write({ids,marks,name}){ const body=`${ids.join('.')}-${marks}-${pack(name||'')}`; return `#d=${body}-${check(body)}`; },
  read(hash){ const m=/^#d=(([\w.]+)-([01]{5})?-([\w~]*))-([a-z0-9]{2})$/.exec(hash||''); if(!m||check(m[1])!==m[5]) return null; const ids=m[2].split('.'); if(ids.length!==5||new Set(ids).size!==5||ids.some(i=>!byId.has(i))) return null; return {ids,marks:m[3]||'',name:un64(m[4]).slice(0,40).trim()}; },
  questions:d=>d.ids.map(i=>byId.get(i)), right,
};
