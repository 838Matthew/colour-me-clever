// Today's five: the same five questions for everyone, one go each, and a result you can paste to each other.
import { BANK } from './bank.js';
import { DAYS } from './days.js';
import { castById } from './cast.js';
const byId=Object.fromEntries(BANK.map(q=>[q.id,q])), keys=Object.keys(DAYS), date=n=>new Date(Math.floor(n/1e4),Math.floor(n/100)%100-1,n%100);
// the day each of these questions is for
export const DUE=Object.fromEntries(Object.entries(DAYS).flatMap(([d,l])=>l.map(i=>[i,+d])));
const SPECIAL={1224:'Christmas Eve',1225:'Christmas Day',1226:'Boxing Day',1231:'New Year’s Eve',101:'New Year’s Day',106:'Twelfth Night'};
const BLOCK={cherry:'🟥',terry:'🟧',clem:'🟧',amber:'🟧',goldie:'🟨',lemmy:'🟨',lime:'🟩',olive:'🟩',aqua:'🟦',sky:'🟦',navy:'🟦',vi:'🟪',rosie:'🩷',tickled:'🩷',maroon:'🟥',chess:'🟫',umber:'🟫',coco:'🟫',jett:'⬛',earl:'🩶',silver:'🩶',ivory:'⬜'};
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'~').replace(/\//g,'_').replace(/=+$/,'');
export const pack=b64;
export const un64=s=>{ try{ return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/~/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))); }catch{ return ''; } };
const check=s=>{ let h=7; for(const c of s) h=(h*31+c.charCodeAt(0))%1296; return h.toString(36).padStart(2,'0'); };
export const score=e=>[...e.marks].filter(m=>m==='1').length;
export const inWords=t=>t<60?`${t} second${t===1?'':'s'}`:`${Math.floor(t/60)} min ${t%60} s`;
export class Five{
  constructor(store){ this.store=store; }
  today(){ const d=new Date(); return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate(); }
  special(day){ return SPECIAL[day%1e4]||''; }
  name(day){ return SPECIAL[day%1e4]||date(day).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}); }
  questions(day){ const set=DAYS[day]||DAYS[keys[3+((Math.round(date(day)/864e5)%(keys.length-3))+keys.length-3)%(keys.length-3)]]; return set.map(i=>byId[i]); }
  all(){ return this.store.get('five',{}); }
  list(day){ return [...(this.all()[day]||[])].sort((a,b)=>score(b)-score(a)||a.time-b.time); }
  add(day,e){ const all=this.all(), l=all[day]||(all[day]=[]), i=l.findIndex(x=>x.id===e.id&&x.name.toLowerCase()===e.name.toLowerCase()); if(i>=0){ if(l[i].own) return false; l[i]=e; } else l.push(e); this.store.set('five',all); return true; }
  // a result that came from another phone, checked before it's let in. true = we hadn't seen it
  take(day,e,ours=false){ const name=String(e?.name||'').slice(0,14).trim(), time=Math.round(+e?.time); if(!(day>20261200&&day<21000000)||!castById[e?.id]||!/^[01]{5}$/.test(e.marks)||!name||!(time>=0&&time<9999)) return false; const was=(this.all()[day]||[]).find(x=>x.id===e.id&&x.name.toLowerCase()===name.toLowerCase()); if(was){ if(ours&&!was.own){ const all=this.all(); all[day].find(x=>x.id===e.id&&x.name.toLowerCase()===name.toLowerCase()).own=1; this.store.set('five',all); return true; } return false; } return this.add(day,{id:e.id,name,marks:e.marks,time,...(ours?{own:1}:{})}); }
  // how many days on the trot, counting back from today, or from yesterday if today's still to come
  run(e,day=this.today()){ const all=this.all(), has=n=>(all[n]||[]).some(x=>x.own&&x.id===e.id&&x.name.toLowerCase()===e.name.toLowerCase()), num=d=>d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate(), d=date(day); let n=0; if(!has(day)) d.setDate(d.getDate()-1); while(has(num(d))){ n++; d.setDate(d.getDate()-1); } return n; }
  // Monday to Sunday of this week: played, missed, today or still to come
  week(e,day=this.today()){ const all=this.all(), num=d=>d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate(), d=date(day); d.setDate(d.getDate()-(d.getDay()+6)%7); return [...'MTWTFSS'].map(l=>{ const n=num(d); d.setDate(d.getDate()+1); return {l,on:(all[n]||[]).some(x=>x.own&&x.id===e.id&&x.name.toLowerCase()===e.name.toLowerCase()),now:n===day,later:n>day}; }); }
  // everyone's points over every day played
  soFar(){ const T={}; Object.values(this.all()).forEach(l=>l.forEach(e=>{ const k=e.id+'|'+e.name.toLowerCase(), t=T[k]||(T[k]={id:e.id,name:e.name,points:0,days:0,time:0}); t.points+=score(e); t.days++; t.time+=e.time; })); return Object.values(T).sort((a,b)=>b.points-a.points||a.time-b.time); }
  days(){ return Object.keys(this.all()).length; }
  // one result, small enough to ride along in a link
  line(day,e){ const body=`${day}-${e.id}-${e.marks}-${e.time}-${b64(e.name)}`; return `${body}-${check(body)}`; }
  write(day,list){ return `Colour Me Clever, ${this.name(day)}\n`+list.map(e=>`${e.name} got ${score(e)} out of 5 in ${inWords(e.time)}\n${[...e.marks].map(m=>m==='1'?BLOCK[e.id]:'🪵').join('')}\ncmc-${this.line(day,e)}`).join('\n\n'); }
  // reads any number of results out of whatever was pasted, even a whole chat
  read(text){ const out=[]; for(const m of String(text).matchAll(/cmc-((\d{8})-([a-z]+)-([01]{5})-(\d{1,4})-([\w~]+))-([a-z0-9]{2})/g)){ const name=un64(m[6]).slice(0,14).trim(); if(check(m[1])===m[7]&&castById[m[3]]&&name) out.push({day:+m[2],e:{id:m[3],name,marks:m[4],time:+m[5]}}); } return out; }
}
