// A dare: five of the questions a game has just had, in a link, with everybody's score so far. Whoever opens it is on the first question after a single tap, and the link they send back has them in the table as well.
import { BANK } from './bank.js';
import { store } from './store.js';
import { castById } from './cast.js';
import { pack, un64 } from './five.js';
const byId=new Map(BANK.map(q=>[q.id,q])), check=s=>{ let h=11; for(const c of s) h=(h*33+c.charCodeAt(0))%1296; return h.toString(36).padStart(2,'0'); };
const mix=L=>{ const a=[...L]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }, right=e=>[...e.marks].filter(x=>x==='1').length;
const MOST=8, known=ids=>ids.length===5&&new Set(ids).size===5&&ids.every(i=>byId.has(i)), clean=(s,n)=>un64(s).replace(/\s+/g,' ').slice(0,n).trim(), same=(a,b)=>!a.room===!b.room&&a.name.toLowerCase()===b.name.toLowerCase(), signed=body=>`${body}-${check(body)}`;
const opened=(hash,k)=>{ const m=new RegExp(`^#${k}=(.+)-([a-z0-9]{2})$`).exec(hash||''); return m&&check(m[1])===m[2]?m[1]:null; };
let asked=store.get('asked5',[]);
export const Dare={
  // every question from the bank, and whether anybody in the room knew it
  note(id,ok){ const q=byId.get(id); if(!q||q.t||asked.some(a=>a[0]===id)) return; asked=[...asked,[id,ok?1:0]].slice(-40); store.set('asked5',asked); },
  clear(){ asked=[]; store.del('asked5'); },
  // five of them, easiest first, with one or two that beat the whole room. A game that didn't have five gets well-known ones to make it up, and then nobody's score is claimed
  five(name){ const L=asked.map(([id,ok])=>({q:byId.get(id),ok})).filter(a=>a.q), miss=mix(L.filter(a=>!a.ok)).sort((a,b)=>a.q.l-b.q.l).slice(0,2), got=mix(L.filter(a=>a.ok)).slice(0,5-miss.length), all=[...got,...miss]; if(L.length>=5) all.push(...L.filter(a=>!all.includes(a)).slice(0,5-all.length));
    const whole=all.length===5; if(!whole) all.push(...mix(BANK.filter(q=>q.l===1&&!q.t&&!q.x&&!all.some(a=>a.q===q))).slice(0,5-all.length).map(q=>({q,ok:1}))); all.sort((a,b)=>b.ok-a.ok||a.q.l-b.q.l); return {ids:all.map(a=>a.q.id),list:[{room:1,name:name.slice(0,40),marks:whole?all.map(a=>a.ok).join(''):''}]}; },
  // the room it came from first, then everybody who's had a go since
  write({ids,list}){ return '#e='+signed([ids.join('.'),...list.map(e=>`${e.room?'g':'s'}${e.marks}.${pack(e.name)}`)].join('-')); },
  read(hash){ const old=opened(hash,'d'), now=opened(hash,'e'); if(old){ const m=/^([\w.]+)-([01]{5})?-([\w~]*)$/.exec(old), ids=m?.[1].split('.'); return m&&known(ids)?{ids,list:[{room:1,name:clean(m[3],40),marks:m[2]||''}]}:null; } // the first links that were sent had one score in them
    if(!now) return null; const [q,...E]=now.split('-'), ids=q.split('.'), list=E.slice(0,MOST).map(t=>{ const m=/^([gs])([01]{5})?\.([\w~]*)$/.exec(t); return m&&{room:m[1]==='g'?1:0,marks:m[2]||'',name:clean(m[3],m[1]==='g'?40:14)}; }); return known(ids)&&list.length&&list.every(Boolean)?{ids,list}:null; },
  // what this phone already knows about these five: who's played, and whether that includes us. 'me' is our own score here, 'sent' means the room it came from was this one
  had(d){ return store.get('dares',{})[d.ids.join('.')]||null; },
  keep(d,more={}){ const all=store.get('dares',{}), k=d.ids.join('.'), was=all[k]||{list:[]}, list=[...was.list]; delete all[k]; d.list.forEach(e=>{ if(!list.some(x=>same(x,e))) list.push({...e}); }); const room=list.filter(e=>e.room), rest=list.filter(e=>!e.room); const now={...was,...more,list:[...room.slice(0,1),...rest.slice(-(MOST-1))]}; store.set('dares',Object.fromEntries([...Object.entries(all),[k,now]].slice(-12))); return now; },
  // one of the five to put in the message, short enough to answer in your head
  hook(d){ const L=d.ids.map(i=>byId.get(i).q).filter(q=>q.length<76&&!/\b(these|which of|this)\b/i.test(q)); return L[0]||''; },
  // a finished game, small enough for a square code on the TV, so a phone can make the picture and send it
  pack(G,W,spoon,settled,d){ return '#g='+signed([d.ids.join('.'),d.list[0].marks||'x',settled?1:0,...G.players.map(p=>`${p.id}.${p.coats}.${W.includes(p)?'w':spoon.includes(p)?'s':'n'}.${p.tone?.id||''}.${pack(p.name.slice(0,24))}`)].join('-')); },
  unpack(hash,toneBy){ const t=opened(hash,'g'); if(!t) return null; const [q,marks,settled,...P]=t.split('-'), ids=q.split('.'), players=P.slice(0,8).map(x=>{ const [id,n,f,tone,name]=x.split('.'); return castById[id]&&/^\d{1,3}$/.test(n)&&{id,coats:+n,f,tone:tone?toneBy(tone):undefined,name:clean(name||'',24)||castById[id].name}; });
    if(!known(ids)||!/^([01]{5}|x)$/.test(marks)||!players.length||!players.every(Boolean)) return null; const winners=players.filter(p=>p.f==='w'), top=Math.max(1,...players.map(p=>p.coats)); players.forEach(p=>p.goal=top); return winners.length?{ids,marks:marks==='x'?'':marks,settled:settled==='1',G:{players,winners,show:{spoon:players.filter(p=>p.f==='s').map(p=>p.id)}}}:null; },
  questions:d=>d.ids.map(i=>byId.get(i)), right,
};
