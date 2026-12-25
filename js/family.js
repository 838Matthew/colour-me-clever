// Today's five results find their own way round. Playing a phone each once is all it takes: every phone in that game shares one long random key, and results are left and picked up there.
import { DB } from './live-config.js';
const [BASE,EXTRA]=DB.split('?'), url=p=>`${BASE}/fam/${p}.json${EXTRA?'?'+EXTRA:''}`, OK=/^[a-z0-9]{10}$/, abc='abcdefghijklmnopqrstuvwxyz0123456789';
const rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>abc[b%36]).join('');
export class Family{
  constructor(store,five){ this.store=store; this.five=five; this.last=0; }
  get keys(){ return this.store.get('fam',[]); }
  get linked(){ return !!DB&&this.keys.length>0; }
  // the key this phone hands to others
  mine(){ if(!this.keys.length) this.store.set('fam',[rnd(10)]); return this.keys[0]; }
  join(k){ if(typeof k!=='string'||!OK.test(k)) return false; this.store.set('fam',[k,...this.keys.filter(x=>x!==k)].slice(0,6)); return true; }
  // leave ours, pick up theirs. Says how many new ones turned up. Quietly does nothing without the internet
  async sync(gap=0){ if(!this.linked||this.busy||Date.now()-this.last<gap||navigator.onLine===false) return 0; this.busy=true; this.last=Date.now(); let fresh=0;
    try{ for(const k of this.keys){ const r=await fetch(url(k),{cache:'no-store',signal:AbortSignal.timeout?.(9000)}); if(!r.ok) continue; const D=(await r.json())?.d||{}, there=new Set();
      for(const day in D) for(const id in D[day]){ let e; try{ e=JSON.parse(D[day][id].j); }catch{ continue; } there.add(day+e.id+String(e.name).toLowerCase()); if(this.five.take(+day,e)) fresh++; }
      const all=this.five.all(), recent=Object.keys(all).sort().slice(-20); for(const day of recent) for(const e of all[day]) if(e.own&&!there.has(day+e.id+e.name.toLowerCase())) await fetch(url(`${k}/d/${day}/${rnd(8)}`)+(EXTRA?'&':'?')+'print=silent',{method:'PUT',body:JSON.stringify({at:{'.sv':'timestamp'},j:JSON.stringify({id:e.id,name:e.name,marks:e.marks,time:e.time})})}); } }catch{} this.busy=false; return fresh; }
}
