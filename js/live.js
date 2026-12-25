// A live game: one small room in a database that every phone listens to. No accounts and no names beyond the ones people type.
// Any phone can move the game on; the room only accepts step k+1 after step k, so two phones doing it at once can't trip each other up.
import { DB } from './live-config.js';
const [BASE,EXTRA]=DB.split('?'), pause=ms=>new Promise(r=>setTimeout(r,ms));
export const live=!!DB, newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>(b%36).toString(36)).join('');
const parse=j=>{ try{ return JSON.parse(j); }catch{ return null; } };

export class Room{
  constructor(code){ this.code=code; this.tree=null; this.subs=new Set(); this.shut=false; this.heard=0; this.down=0; this.deaf=0; this.k=-1; this.got={}; }
  url(path='',q=''){ const x=[EXTRA,q].filter(Boolean).join('&'); return `${BASE}/rooms/${this.code}${path?'/'+path:''}.json${x?'?'+x:''}`; }
  // write one thing. true = taken, false = the room said no (somebody got there first)
  async put(path,val,tries=4){ for(let i=0;;i++){ try{ const r=await fetch(this.url(path,'print=silent'),{method:val===null?'DELETE':'PUT',body:val===null?undefined:JSON.stringify(val),keepalive:val===null}); if(r.ok) return true; if(r.status<500) return false; }catch{} if(i>=tries||this.shut&&val!==null) throw new Error('offline'); await pause(400*2**i); } }
  // several small things in one go
  async patch(path,obj){ try{ return (await fetch(this.url(path,'print=silent'),{method:'PATCH',body:JSON.stringify(obj)})).ok; }catch{ return false; } }
  // a new room under a code nobody is using
  static async make(codes,state,me,side){ for(const c of codes){ const r=new Room(c); if(await r.put('',{made:{'.sv':'timestamp'},s:{k:0,j:JSON.stringify(state)},p:{[me]:{at:{'.sv':'timestamp'},j:JSON.stringify(side)}}},2)) return r; } throw new Error('full'); }
  async exists(){ const r=await fetch(this.url('made')); return r.ok&&await r.json()!==null; }

  // listen. Resolves once we've heard the whole room for the first time
  open(){ if(!this.first) this.first=new Promise(ok=>this.gotFirst=ok); this.connect();
    if(!this.beat){ this.beat=setInterval(()=>this.check(),1500); this.wake=()=>{ if(!document.hidden) this.connect(); }; document.addEventListener('visibilitychange',this.wake); addEventListener('online',this.wake); addEventListener('pageshow',this.wake); }
    return Promise.race([this.first,pause(9000).then(()=>{ if(!this.tree) throw new Error('offline'); })]); }
  connect(){ if(this.shut) return; this.es?.close(); this.since=Date.now(); const es=this.es=new EventSource(this.url()); const on=(k,f)=>es.addEventListener(k,e=>{ if(es!==this.es) return; this.heard=Date.now(); this.down=0; f&&f(e); });
    on('put',e=>{ const {path,data}=JSON.parse(e.data); this.take(path,data); }); on('patch',e=>{ const {path,data}=JSON.parse(e.data); for(const k in data) this.take((path==='/'?'':path)+'/'+k,data[k],true); this.tell(); }); on('keep-alive'); on('cancel',()=>es.close()); }
  // no word for a while: some Wi-Fi keeps the line open and swallows what comes down it, so ask outright as well. Once it's been caught missing something, ask often and open a new line
  async check(){ if(this.shut||document.hidden) return; const quiet=Date.now()-Math.max(this.heard,this.since||0), open=this.es&&this.es.readyState===1&&this.heard>=this.since, deaf=Date.now()<this.deaf;
    if(open&&quiet<3500&&!deaf) return; if(quiet>45000||this.es?.readyState===2) this.connect(); if(await this.look()&&open&&!deaf){ this.deaf=Date.now()+30000; this.connect(); } }
  // read the whole room now. True if it held news that nobody had told us
  async look(){ if(this.asking||this.shut) return false; this.asking=true; let news=false; try{ const at=this.heard, r=await fetch(this.url(),{cache:'no-store',signal:AbortSignal.timeout?.(6000)}); if(r.ok){ this.down=0; const t=await r.json(), k=t?.s?t.s.k:-1; if(!this.shut&&(!t||k>=this.k)){ const mine=this.got; news=k!==this.k||Object.keys(t?.a?.['q'+k]||{}).some(p=>!mine[p]); if(t&&k===this.k&&Object.keys(mine).length) (t.a||={})['q'+k]={...mine,...t.a?.['q'+k]}; news=news&&this.heard===at; this.take('/',t); } } }catch{ this.down||=Date.now(); this.tell(); } this.asking=false; return news; }
  take(path,data,quiet){ const P=path.split('/').filter(Boolean); if(!P.length) this.tree=data; else { let o=this.tree||(this.tree={}); for(const k of P.slice(0,-1)) o=o[k]&&typeof o[k]==='object'?o[k]:(o[k]={}); const k=P[P.length-1]; if(data===null) delete o[k]; else o[k]=data; }
    this.gotFirst?.(); if(!quiet) this.tell(); }
  tell(){ this.read(); [...this.subs].forEach(f=>f(this)); }
  read(){ const t=this.tree||{}; this.k=t.s?t.s.k:-1; if(this.sj!==t.s?.j){ this.sj=t.s?.j; this.s=parse(this.sj); }
    this.sides=Object.entries(t.p||{}).map(([pid,v])=>({pid,at:v.at,...parse(v.j)})).filter(x=>x.k).sort((a,b)=>a.at-b.at||(a.pid<b.pid?-1:1)); this.got=t.a?.['q'+this.k]||{}; }
  watch(f){ this.subs.add(f); return ()=>this.subs.delete(f); }
  until(test){ return new Promise(ok=>{ const f=()=>{ if(test(this)){ this.subs.delete(f); ok(); } }; this.subs.add(f); f(); }); }

  // h = holding a piece, still typing a name
  get playing(){ return this.sides.filter(s=>s.k!=='tv'&&!s.h); }
  get screens(){ return this.sides.filter(s=>s.k==='tv'); }
  // whose button is it? whoever started the game, or if they've gone, whoever has been here longest. A big screen shares it with the first phone
  leads(pid){ const host=this.sides.find(s=>s.pid===this.s?.host&&!s.z); return host?.pid===pid&&host.k==='tv'||(this.leader||this.sides[0])?.pid===pid&&(!host||host.k==='tv'||host.pid===pid); }
  get leader(){ const up=this.playing.filter(s=>!s.z); return up.find(s=>s.pid===this.s?.host)||up[0]||this.playing[0]; }

  // what we write we know at once, without waiting to be told. If the room says no, we've missed something: look
  answer(pid,i,t){ const k=this.k, a={i,t:Math.round(t)}; return this.put(`a/q${k}/${pid}`,a).then(ok=>{ if(this.shut) return ok; if(!ok) this.look(); else if(this.k===k&&!this.got[pid]) this.take(`/a/q${k}/${pid}`,a); return ok; }); }
  async step(state){ const s={k:this.k+1,j:JSON.stringify(state)}; let ok=false; try{ ok=await this.put('s',s); }catch{ return false; } if(this.shut) return ok; if(!ok) await this.look(); else if(this.k<s.k) this.take('/s',s); return ok; }
  // a phone that's been put down or closed says so on its way out, and says when it's back, so nobody sits waiting for it
  nap(pid,side,z){ const at=this.tree?.p?.[pid]?.at; if(typeof at!=='number') return; fetch(this.url('p/'+pid,'print=silent'),{method:'PUT',keepalive:true,body:JSON.stringify({at,j:JSON.stringify({...side,z:z?1:0,w:this.k})})}).catch(()=>{}); }
  join(pid,side){ return this.put('p/'+pid,{at:this.tree?.p?.[pid]?.at??{'.sv':'timestamp'},j:JSON.stringify(side)}); }
  close(){ this.shut=true; this.es?.close(); clearInterval(this.beat); document.removeEventListener('visibilitychange',this.wake); removeEventListener('online',this.wake); removeEventListener('pageshow',this.wake); this.subs.clear(); }
  leave(pid){ const last=this.sides?.length<=1; this.close(); return this.put(last?'':'p/'+pid,null,1).catch(()=>{}); }
}

/* ---- the rules of a live game, worked out the same way on every phone ---- */
export const Rules={
  // everyone we're still waiting for: here, asked, awake, and not lost since last time
  waiting(r){ const s=r.s, up=new Map(r.playing.filter(p=>!p.z&&!((s.away||[]).includes(p.pid)&&!(p.w>=s.ak-1))).map(p=>[p.pid,p])); return s.who.filter(p=>up.has(p)&&!r.got[p]); },
  mark(r){ const s=r.s, A=r.got, g={}, gain={}, pts={...s.pts}; s.who.forEach(p=>{ if(A[p]) g[p]=A[p].i; });
    const right=s.who.filter(p=>g[p]===0), solo=right.length===1&&s.who.length>1&&!s.tied; let w=null, tied=s.tied||null, quick=null;
    if(tied){ if(right.length){ w=[...right].sort((a,b)=>A[a].t-A[b].t)[0]; quick=right.length>1?w:null; } }
    else { right.forEach(p=>{ gain[p]=Math.min(s.goal-(pts[p]||0),solo?2:1); pts[p]=(pts[p]||0)+gain[p]; }); const done=s.who.filter(p=>(pts[p]||0)>=s.goal); if(done.length===1) w=done[0]; else if(done.length) tied=done; }
    return {...s,ph:'m',g,gain,pts,right,solo,w,tied,quick,ak:r.k+1,away:s.who.filter(p=>!A[p])}; },
};
