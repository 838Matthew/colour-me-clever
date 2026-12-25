// Today's five results find their own way round. Playing a phone each once is all it takes: every phone in that game shares one long random key, and results are left and picked up there.
import { DB } from './live-config.js';
const [BASE,EXTRA]=DB.split('?'), url=p=>`${BASE}/fam/${p}.json${EXTRA?'?'+EXTRA:''}`, OK=/^[a-z0-9]{10}$/, abc='abcdefghijklmnopqrstuvwxyz0123456789';
const rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>abc[b%36]).join('');
export class Family{
  constructor(store,five){ this.store=store; this.five=five; this.last=0; }
  get keys(){ return this.store.get('fam',[]); }
  get linked(){ return !!DB&&(this.keys.length>0||!!this.twin); }
  // an iPhone keeps two memories: one for the browser, one for the icon on the home screen. This key is shared by those two and nobody else
  get twin(){ return this.store.get('twin',null); }
  pair(k){ if(typeof k==='string'&&OK.test(k)) this.store.set('twin',k); }
  pairKey(){ if(!this.twin) this.pair(rnd(10)); return this.twin; }
  // the key this phone hands to others
  mine(){ if(!this.keys.length) this.store.set('fam',[rnd(10)]); return this.keys[0]; }
  join(k){ if(typeof k!=='string'||!OK.test(k)) return false; this.store.set('fam',[k,...this.keys.filter(x=>x!==k)].slice(0,6)); return true; }
  // leave ours, pick up theirs. Says how many new ones turned up. Quietly does nothing without the internet
  sync(gap=0){ if(this.busy) return this.busy; if(!this.linked||Date.now()-this.last<gap||navigator.onLine===false) return Promise.resolve(0); this.last=Date.now(); return this.busy=this.swap().finally(()=>{ this.busy=null; }); }
  async put(k,day,j){ await fetch(url(`${k}/d/${day}/${rnd(8)}`)+(EXTRA?'&':'?')+'print=silent',{method:'PUT',body:JSON.stringify({at:{'.sv':'timestamp'},j:JSON.stringify(j)})}); }
  async swap(){ let fresh=0; const twin=this.twin, done=new Set();
    try{ for(let k; k=[twin,...this.keys].find(x=>x&&!done.has(x));){ done.add(k); const r=await fetch(url(k),{cache:'no-store',signal:AbortSignal.timeout?.(9000)}); if(!r.ok) continue; const D=(await r.json())?.d||{}, there=new Set();
      if(k===twin){ const known=new Set(); for(const id in D.linkkeys||{}){ let f; try{ f=JSON.parse(D.linkkeys[id].j); }catch{ continue; } if(typeof f!=='string'||!OK.test(f)) continue; known.add(f); if(!this.keys.includes(f)) this.store.set('fam',[...this.keys,f].slice(0,6)); } for(const f of this.keys) if(!known.has(f)) await this.put(k,'linkkeys',f); }
      for(const day in D) for(const id in D[day]){ let e; try{ e=JSON.parse(D[day][id].j); }catch{ continue; } if(!e||typeof e!=='object') continue; there.add(day+e.id+String(e.name).toLowerCase()); if(this.five.take(+day,e,k===twin)) fresh++; }
      const all=this.five.all(), recent=Object.keys(all).sort().slice(-20); for(const day of recent) for(const e of all[day]) if(e.own&&!there.has(day+e.id+e.name.toLowerCase())) await this.put(k,day,{id:e.id,name:e.name,marks:e.marks,time:e.time}); } }catch{} return fresh; }
}
