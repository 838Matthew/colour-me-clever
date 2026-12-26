import { store } from './store.js';
import { Sound } from './sound.js';
import { PATTER } from './patter.js';
// The quiz master's voice. José was recorded reading every question, its answers and all his own lines, so he sounds the same everywhere.
// Anything that has no recording, such as somebody's name, is only read out when a person has asked for everything to be, and then it's the phone's own voice.
const S=window.speechSynthesis, U=window.SpeechSynthesisUtterance, $=(s,e)=>e.querySelector(s), $$=(s,e)=>[...e.querySelectorAll(s)];
const LOUD='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.4v5.2h3.4L12 18.6V5.4L7.4 9.4Z" fill="currentColor"/><path class="w1" d="M15.4 9.2a4 4 0 0 1 0 5.6"/><path class="w2" d="M18.2 6.6a7.7 7.7 0 0 1 0 10.8"/></svg>';
let voice=null, keep=[], turn=0, busy=false, heard=false, dumb=false, put=()=>{}, tell=()=>{};
// the nicest British voice on this phone. Some come and go with the internet, so ones that live on the phone go first when there isn't any
const GOOD=/serena|kate|stephanie|martha|arthur|oliver|jamie|google uk english female|sonia|libby|ryan/i, NICE=/premium|enhanced|natural/i, ODD=/eloquence|grandma|grandpa|rocko|shelley|sandy|flo|eddy|reed|compact.*siri/i;
const rate=v=>(/^en[-_]GB/i.test(v.lang)?60:/^en[-_](IE|AU|NZ)/i.test(v.lang)?22:/^en/i.test(v.lang)?12:-99)+(NICE.test(v.name+v.voiceURI)?25:0)+(GOOD.test(v.name)?10:0)-(ODD.test(v.name+v.voiceURI)?40:0)+(v.localService?(navigator.onLine?4:80):0)+(v.default?1:0);
const all=()=>S.getVoices().filter(v=>/^en/i.test(v.lang)&&!ODD.test(v.name+v.voiceURI)).sort((a,b)=>rate(b)-rate(a)), look=()=>{ const L=all(), mine=store.get('voice.name',''); if(L.length) voice=L.find(v=>v.voiceURI===mine)||L[0]; };
const FROM={GB:'British',IE:'Irish',AU:'Australian',NZ:'New Zealand',US:'American',IN:'Indian',ZA:'South African',CA:'Canadian'};
const plain=t=>t.replace(/[“”"]/g,'').replace(/_{2,}|\u2026{2,}/g,' blank ').replace(/\s*[–—]\s*/g,', ').replace(/\bNo\. ?(?=\d)/g,'number ').replace(/(\d)\s?km²/g,'$1 square kilometres').replace(/(\d)\s?km\b/g,'$1 kilometres').replace(/(\d)\s?kg\b/g,'$1 kilos').replace(/°C/g,' degrees').replace(/\s+/g,' ').trim();
/* ---- José's recordings: jose/list.json says which file every line is in, and where in it ---- */
const ROOT=new URL('../jose/',import.meta.url), talk=!!(window.AudioContext||window.webkitAudioContext), bare=t=>plain(t).replace(/\.$/,'');
let said=null, byText=null, bank=[], now=null, tape=null, talking=false; const tapes=new Map();
const list=()=>said||(said=fetch(new URL('list.json',ROOT)).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>{ byText=new Map(Object.entries(d?.lines||{})); const has=d?.asks||{}; bank.forEach(q=>{ if(has[q.id]) byText.set('?'+bare(q.q),q); }); bank.has=has; if(!d) said=null; else setTimeout(()=>store.get('voice.kept',0)?haul():stock(d),9000); }));
// his own lines are fetched quietly while there's internet, so the host never loses his voice
let stocked=false; const stock=async d=>{ if(stocked||!navigator.serviceWorker?.controller) return; stocked=true; for(const f of new Set(Object.values(d.lines).map(l=>l[0]).filter(f=>f.startsWith('h-')))){ try{ await (await fetch(new URL(f+'.mp3',ROOT))).arrayBuffer(); }catch{ stocked=false; return; } await new Promise(r=>setTimeout(r,250)); } };
// every recording there is, on this phone for good, so he can read the questions with no internet. Carries on where it was. tell(how many are in, out of how many)
const files=d=>[...new Set([...Object.values(d.lines).map(l=>l[0]),...Object.keys(d.asks)])];
let hauling=null; const haul=(tell=()=>{})=>hauling?(hauling.tell=tell,hauling):hauling=Object.assign((async()=>{ await null; try{ const d=await fetch(new URL('list.json',ROOT)).then(r=>r.json()), c=await caches.open('jose-4'), got=new Set((await c.keys()).map(r=>new URL(r.url).pathname)), all=files(d), todo=all.filter(f=>!got.has(new URL(f+'.mp3',ROOT).pathname)); let n=all.length-todo.length, bad=0; hauling.tell(n,all.length);
  await Promise.all([1,2,3,4,5,6,7,8].map(async()=>{ while(todo.length&&bad<6){ const f=todo.shift(); try{ const r=await fetch(new URL(f+'.mp3',ROOT)); if(!r.ok) throw r.status; await r.arrayBuffer(); n++; bad=0; hauling.tell(n,all.length); }catch{ bad++; todo.push(f); await new Promise(r=>setTimeout(r,900)); } } })); if(bad) return false; store.set('voice.kept',1); return true; }catch{ return false; }finally{ hauling=null; } })(),{tell});
// a few are kept ready to play. The browser keeps every one it has heard, so they work without internet the next time
const fetchTape=f=>{ if(tapes.has(f)) return tapes.get(f); const p=fetch(new URL(f+'.mp3',ROOT)).then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&Sound.open(b)).catch(()=>null); tapes.set(f,p); p.then(b=>{ if(!b) tapes.delete(f); }); if(tapes.size>14) tapes.delete(tapes.keys().next().value); return p; };
// where a line is: [file, from, to] in hundredths of a second
const find=t=>{ if(!byText) return null; const k=bare(t), q=byText.get('?'+k); if(q){ now=q; return [q.id,...bank.has[q.id].slice(0,2)]; } if(now){ const i=now.o.findIndex(o=>bare(o)===k); if(i>=0) return [now.id,...bank.has[now.id].slice(2+i*2,4+i*2)]; } return byText.get(k)||byText.get(k.replace(/\bJose\b/g,'José'))||null; };
const anyOf=k=>{ const L=PATTER[k]; return L[Math.floor(Math.random()*L.length)]; };
export const Voice={
  can:talk||!!S&&!!U, hosting:false, pref:null,
  // on for as long as José is hosting, unless somebody has turned him off
  get on(){ return this.can&&(this.pref??this.hosting); },
  get loud(){ return store.get('ease.loud',false)&&!!S&&!!U; },
  init(o){ put=o.put; tell=o.tell; bank=o.bank||[]; this.pref=o.on; if(S&&U){ look(); S.addEventListener?.('voiceschanged',look); } if(this.on) list(); else setTimeout(list,12000); },
  any:anyOf,
  haul, get spare(){ return this.can&&talk&&!!navigator.serviceWorker?.controller&&!store.get('voice.kept',0); }, // he could still be put on this phone for good
  knows:id=>!!bank.has?.[id], // there's a recording of this question
  get reading(){ return busy===true; }, // a question, not just a word thrown in
  // his mouth: how wide, or -1 when he isn't talking
  mouth:()=>talking?Sound.loud():-1,
  // one of his own lines, thrown in while something else is going on. Never over the top of a question
  chip(k){ if(this.on&&(!busy||busy==='chip')&&Sound.awake){ this.say([[PATTER[k]?anyOf(k):k,null]]); busy='chip'; } },
  // the first words have to come from a tap. This says nothing, in time for the first question
  wake(){ if(this.on) list(); if(!this.loud||!this.on||heard) return; heard=true; try{ const u=new U(' '); u.volume=0; S.speak(u); }catch{} },
  set(v){ this.pref=!!v; put(this.pref); if(!this.on) this.stop(); else list(); },
  // the next voice this phone has, by name and where it's from
  another(){ look(); const L=all().slice(0,14); if(!L.length) return ''; voice=L[(L.indexOf(voice)+1)%L.length]; store.set('voice.name',voice.voiceURI); return `${voice.name.replace(/\s*\(.*/,'').split(' ').slice(0,3).join(' ')}, ${FROM[voice.lang.slice(3,5).toUpperCase()]||'English'}`; },
  stop(){ turn++; tape?.stop(); tape=null; talking=false; if(busy){ busy=false; try{ S?.cancel(); }catch{} } keep.forEach(e=>e.classList.remove('spoken')); keep=[]; },
  // one line in José's voice. Gives back false if there's no recording of it, or no way to hear it
  async tape(t,me){ const at=find(t); if(!at||!Sound.awake) return false; const b=await Promise.race([fetchTape(at[0]),new Promise(r=>setTimeout(r,3500))]); if(me!==turn) return true; if(!b) return false; const p=tape=Sound.speak(b,at[1]/100+.02,at[2]/100+.10); if(!p) return false; talking=true; await new Promise(r=>setTimeout(r,p.ms)); if(me===turn){ talking=false; tape=null; } return true; },
  // the same, in the phone's own voice
  async robot(t){ if(voice==null) look(); return new Promise(r=>{ const u=this.u=new U(plain(t)); if(voice) u.voice=voice; u.lang=voice?voice.lang:'en-GB'; u.rate=.98; let on=false, end=0; const fin=v=>{ clearTimeout(end); r(v); }; u.onstart=()=>{ on=true; clearTimeout(end); end=setTimeout(()=>fin(true),2500+t.length*140); }; u.onend=()=>fin(true); u.onerror=()=>fin(on); end=setTimeout(()=>fin(on),3600); try{ S.speak(u); }catch{ fin(false); } }); },
  // lines: [words, the thing on screen to light up while they're said, a number or letter to say first]
  async say(lines,done=()=>{}){ this.stop(); if(!this.can||!this.on) return; const me=++turn, loud=this.loud&&!dumb; busy=true; await Promise.race([list(),new Promise(r=>setTimeout(r,2500))]); if(me!==turn) return; const first=lines.map(l=>find(l[0])).filter(Boolean); first.slice(0,6).forEach(f=>fetchTape(f[0])); await new Promise(r=>setTimeout(r,60));
    for(const [t,e,n] of lines){ if(me!==turn) return; if(e&&(!e.isConnected||e.classList.contains('drop')||e.hidden)) continue; const has=!!find(t); if(!has&&!loud) continue; e&&(e.classList.add('spoken'),keep.push(e));
      if(has&&n&&!await this.tape(n+'.',me)&&loud) await this.robot(n+'.'); if(me!==turn) return; let ok=has&&await this.tape(t,me); if(me!==turn) return; if(!ok&&loud){ ok=await this.robot(has||!n?t:`${n}. ${t}`); if(!ok){ dumb=true; tell(); } }
      e&&e.classList.remove('spoken'); if(me!==turn) return; await new Promise(r=>setTimeout(r,e&&e.matches('.q')?240:n?130:170)); }
    if(me===turn){ busy=false; done(); } },
  // every screen comes past here on its way in
  meet(el,crowd=false,say=[]){ this.stop(); if(!this.can) return; if(!document.contains(el)) return; const q=$('.q',el); if(q) now=null; const ans=$$('.answers .ans',el);
    if(q&&ans.length&&!$('.answers .key',el)&&!el.matches('.pad')){ const spot=$('.spot',el), stop=$('.top [data-pause]',el), up=crowd&&stop, b=document.createElement('button'); b.className=up?'hear round glass press':'hear chip glass press'; b.innerHTML=`<span class="lit"></span>${LOUD}<span></span>`; const w=b.lastElementChild;
      const show=()=>{ b.setAttribute('aria-pressed',this.on); const t=!this.on?'Read it out':busy?'Stop reading':'Hear it again'; up?b.setAttribute('aria-label',t):w.textContent=t; b.classList.toggle('talking',this.on&&busy); };
      const go=()=>{ this.say([...say.map(t=>[t,null]),[q.textContent,q],...ans.filter(a=>!a.classList.contains('drop')).map(a=>[$('b+span',a).textContent,a,{1:'One',2:'Two',3:'Three',4:'Four'}[$('b',a).textContent]||$('b',a).textContent])],()=>b.isConnected&&show()); show(); };
      b.addEventListener('click',e=>{ e.stopPropagation(); if(!this.on){ this.set(true); go(); } else if(busy){ this.set(false); show(); } else go(); }); if(up){ const two=document.createElement('span'); two.className='two'; stop.replaceWith(two); two.append(b,stop); } else spot.append(b); show();
      el.addEventListener('click',e=>{ if(busy&&e.target.closest('.press')&&!e.target.closest('.hear,[data-pause]')){ this.stop(); show(); } },true);
      if(this.on) setTimeout(()=>{ if(el.isConnected&&!el.classList.contains('leave')&&this.on&&!busy) go(); },720); }
    else if(this.on&&!el.matches('.home,.fanned,.ready,.tune:not(.answer),.pad')) setTimeout(()=>{ if(!el.isConnected||el.classList.contains('leave')||!this.on||busy) return; const w=e=>e.textContent.trim(), end=t=>/[.!?…]$/.test(t)?t:t+'.', L=say.map(t=>[t,null]), add=(s,n=9)=>$$(s,el).filter(e=>e.offsetWidth&&w(e)).slice(0,n).forEach(e=>L.push([end(w(e)),null]));
      if($('.story .lede',el)){ add('h1',1); add('.story .lede',1); } else { add('h1,.q',1); add('.what',1); $$('.steps li,.how li',el).forEach(l=>L.push([end(w($('span',l))),l])); add('.quote',1); add('.slab span'); add('.lede:not(.clue)',1); $$('.names>div',el).forEach(d=>{ const n=$('b',d), c=$('strong',d); if(n&&c) L.push([`${w(n)}, ${w(c)}.`,null]); }); } this.say(L); },700); },
};
document.addEventListener('visibilitychange',()=>document.hidden&&Voice.stop());
addEventListener('pagehide',()=>Voice.stop());
