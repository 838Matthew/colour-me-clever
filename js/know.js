// Who knows what. Every answer is remembered on this device, by name, and the next questions lean towards what people know.
import { store } from './store.js';
import { Dare } from './dare.js';

const LAST=12, clean=n=>String(n||'').trim().toLowerCase(), half=a=>((a?.[0]||0)+1.1)/((a?.[1]||0)+2);
let all=store.get('know',{}), lost=store.get('lost',[]);
const of=p=>p&&!p.t&&all[clean(p.name)];

export const Know={
  // p was asked something: c the subject (or none), k the round, l how hard, ok whether they knew it
  mark(p,{c,k,l=1,ok}){ if(!p||p.t||p.k==='team'||!clean(p.name)) return; const P=all[clean(p.name)]??={n:p.name,s:{},r:{},l:{},late:''}, add=(o,x)=>{ const a=o[x]??=[0,0]; a[0]+=ok?1:0; a[1]++; }; P.n=p.name; P.id=p.id; if(c!=null) add(P.s,c); if(k) add(P.r,k); add(P.l,l); P.late=(P.late+(ok?1:0)).slice(-LAST); store.set('know',all); },
  // a whole table answered the same question. The ones nobody knew are worth looking at again
  table(who,right,{q,...m}){ if(q) Dare.note(q,right.length); who.forEach(p=>this.mark(p,{...m,ok:right.includes(p)})); if(q&&!right.length&&who.length){ lost=[q,...lost.filter(x=>x!==q)].slice(0,40); store.set('lost',lost); } },
  // how it's been going lately, 0 to 1, or nothing until there's enough to go on
  form(p){ const P=of(p); return P&&P.late.length>=4?[...P.late].filter(x=>x==='1').length/P.late.length:null; },
  // which kind of question somebody should get on their own go: 0 gentler, 1 as usual, and now and then a stretch for anybody who's flying
  kind(p){ const f=this.form(p); return p.head||f!=null&&f<.45?0:1; },
  flying(p){ const P=of(p); return !p.head&&!!P&&P.late.length>=8&&this.form(p)>.85; },
  stuck(L){ return L.some(p=>{ const f=this.form(p); return p.head||f!=null&&f<.35; }); },
  // one subject out of these. For anybody finding it hard going, more likely to be one of theirs
  lean(p,L){ const P=of(p), f=this.form(p), pull=p?.head||f!=null&&f<.55?3:1, w=L.map(c=>(P?half(P.s[c]):.55)**pull); let r=Math.random()*w.reduce((a,b)=>a+b,0); return L[Math.max(0,w.findIndex(x=>(r-=x)<=0))]; },
  // subjects for a table, in an order that gives whoever's behind something they know early on
  order(L,behind){ const left=[...L], out=[]; while(left.length) out.push(left.splice(left.indexOf(this.lean(behind,left)),1)[0]); return out; },
  // what somebody's best at: up to n subjects they've done well in, best first
  best(name,n=3){ const P=all[clean(name)]; return P?Object.entries(P.s).filter(([,a])=>a[1]>=2&&a[0]/a[1]>=.5).sort((a,b)=>half(b[1])-half(a[1])||b[1][1]-a[1][1]).slice(0,n).map(([c])=>+c):[]; },
  get people(){ return Object.values(all).filter(P=>P.late.length>=3).sort((a,b)=>a.n.localeCompare(b.n)); },
  // plain words to paste to whoever writes the questions
  words(SUBJECTS,name,ask){ const line=(o,f)=>Object.entries(o).sort((a,b)=>half(b[1])-half(a[1])).map(([k,a])=>`${f(k)} ${a[0]}/${a[1]}`).join(', '); return ['Colour Me Clever, what we know (right/asked)',...this.people.map(P=>`${P.n}. ${line(P.s,c=>SUBJECTS[c])}${Object.keys(P.r).length?`. Rounds: ${line(P.r,name)}`:''}. By level: ${line(P.l,l=>`L${l}`)}`),...(lost.length?['Nobody knew:',...lost.slice(0,25).map(ask).filter(Boolean).map(q=>'- '+q)]:[])].join('\n'); },
  forget(){ all={}; lost=[]; store.del('know'); store.del('lost'); },
};
