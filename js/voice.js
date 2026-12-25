import { store } from './store.js';
// The phone as quiz master: it reads the question, then each answer, then what the answer was. It's the phone's own voice, so it works without internet.
const S=window.speechSynthesis, U=window.SpeechSynthesisUtterance, $=(s,e)=>e.querySelector(s), $$=(s,e)=>[...e.querySelectorAll(s)];
const LOUD='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.4v5.2h3.4L12 18.6V5.4L7.4 9.4Z" fill="currentColor"/><path class="w1" d="M15.4 9.2a4 4 0 0 1 0 5.6"/><path class="w2" d="M18.2 6.6a7.7 7.7 0 0 1 0 10.8"/></svg>';
let voice=null, keep=[], turn=0, busy=false, heard=false, dumb=false, put=()=>{}, tell=()=>{};
// the nicest British voice on this phone. Some come and go with the internet, so ones that live on the phone go first when there isn't any
const GOOD=/serena|kate|stephanie|martha|arthur|oliver|jamie|google uk english female|sonia|libby|ryan/i, NICE=/premium|enhanced|natural/i, ODD=/eloquence|grandma|grandpa|rocko|shelley|sandy|flo|eddy|reed|compact.*siri/i;
const rate=v=>(/^en[-_]GB/i.test(v.lang)?60:/^en[-_](IE|AU|NZ)/i.test(v.lang)?22:/^en/i.test(v.lang)?12:-99)+(NICE.test(v.name+v.voiceURI)?25:0)+(GOOD.test(v.name)?10:0)-(ODD.test(v.name+v.voiceURI)?40:0)+(v.localService?(navigator.onLine?4:80):0)+(v.default?1:0);
const all=()=>S.getVoices().filter(v=>/^en/i.test(v.lang)&&!ODD.test(v.name+v.voiceURI)).sort((a,b)=>rate(b)-rate(a)), look=()=>{ const L=all(), mine=store.get('voice.name',''); if(L.length) voice=L.find(v=>v.voiceURI===mine)||L[0]; };
const FROM={GB:'British',IE:'Irish',AU:'Australian',NZ:'New Zealand',US:'American',IN:'Indian',ZA:'South African',CA:'Canadian'};
const plain=t=>t.replace(/[“”"]/g,'').replace(/_{2,}|\u2026{2,}/g,' blank ').replace(/\s*[–—]\s*/g,', ').replace(/\bNo\. ?(?=\d)/g,'number ').replace(/(\d)\s?km²/g,'$1 square kilometres').replace(/(\d)\s?km\b/g,'$1 kilometres').replace(/(\d)\s?kg\b/g,'$1 kilos').replace(/°C/g,' degrees').replace(/\s+/g,' ').trim();
export const Voice={
  can:!!S&&!!U, on:false,
  init(o){ put=o.put; tell=o.tell; this.on=this.can&&!!o.on; if(this.can){ look(); S.addEventListener?.('voiceschanged',look); } },
  // the first words have to come from a tap. This says nothing, in time for the first question
  wake(){ if(!this.can||!this.on||heard) return; heard=true; try{ const u=new U(' '); u.volume=0; S.speak(u); }catch{} },
  set(v){ this.on=this.can&&!!v; put(this.on); if(!this.on) this.stop(); },
  // the next voice this phone has, by name and where it's from
  another(){ look(); const L=all().slice(0,14); if(!L.length) return ''; voice=L[(L.indexOf(voice)+1)%L.length]; store.set('voice.name',voice.voiceURI); return `${voice.name.replace(/\s*\(.*/,'').split(' ').slice(0,3).join(' ')}, ${FROM[voice.lang.slice(3,5).toUpperCase()]||'English'}`; },
  stop(){ turn++; if(busy){ busy=false; try{ S.cancel(); }catch{} } keep.forEach(e=>e.classList.remove('spoken')); keep=[]; },
  // lines: [words, the thing on screen to light up while they're said]
  async say(lines,done=()=>{}){ this.stop(); if(!this.can) return; this.wake(); const me=++turn; busy=true; look(); await new Promise(r=>setTimeout(r,70)); let any=false;
    for(const [t,e] of lines){ if(me!==turn) return; if(e&&(!e.isConnected||e.classList.contains('drop')||e.hidden)) continue; e&&(e.classList.add('spoken'),keep.push(e));
      const ok=await new Promise(r=>{ const u=this.u=new U(plain(t)); if(voice) u.voice=voice; u.lang=voice?voice.lang:'en-GB'; u.rate=.98; let on=false, end=0; const fin=v=>{ clearTimeout(end); r(v); }; u.onstart=()=>{ on=any=true; clearTimeout(end); end=setTimeout(()=>fin(true),2500+t.length*140); }; u.onend=()=>fin(true); u.onerror=()=>fin(on||any); end=setTimeout(()=>fin(on),any?4000:3200); try{ S.speak(u); }catch{ fin(false); } });
      e&&e.classList.remove('spoken'); if(me!==turn) return; if(!ok&&!any){ busy=false; dumb=true; this.set(false); tell(); done(); return; } await new Promise(r=>setTimeout(r,e&&e.matches('.q')?260:90)); }
    if(me===turn){ busy=false; done(); } },
  // every screen comes past here on its way in
  meet(el,crowd=false){ this.stop(); if(!this.can||dumb) return; const q=$('.q',el), ans=$$('.answers .ans',el);
    if(q&&ans.length&&!$('.answers .key',el)&&!el.matches('.pad')){ const spot=$('.spot',el), stop=$('.top [data-pause]',el), up=crowd&&stop, b=document.createElement('button'); b.className=up?'hear round glass press':'hear chip glass press'; b.innerHTML=`<span class="lit"></span>${LOUD}<span></span>`; const w=b.lastElementChild;
      const show=()=>{ b.setAttribute('aria-pressed',this.on); const t=!this.on?'Read it out':busy?'Stop reading':'Hear it again'; up?b.setAttribute('aria-label',t):w.textContent=t; b.classList.toggle('talking',this.on&&busy); };
      const go=()=>{ this.say([[q.textContent,q],...ans.filter(a=>!a.classList.contains('drop')).map(a=>[`${$('b',a).textContent}. ${$('b+span',a).textContent}.`,a])],()=>b.isConnected&&show()); show(); };
      b.addEventListener('click',e=>{ e.stopPropagation(); if(!this.on){ this.set(true); go(); } else if(busy){ this.set(false); show(); } else go(); }); if(up){ const two=document.createElement('span'); two.className='two'; stop.replaceWith(two); two.append(b,stop); } else spot.append(b); show();
      el.addEventListener('click',e=>{ if(busy&&e.target.closest('.press')&&!e.target.closest('.hear,[data-pause]')){ this.stop(); show(); } },true);
      if(this.on) setTimeout(()=>{ if(el.isConnected&&!el.classList.contains('leave')&&this.on&&!busy) go(); },720); }
    else if(this.on&&!el.matches('.home,.fanned,.ready,.tune:not(.answer),.pad')) setTimeout(()=>{ if(!el.isConnected||el.classList.contains('leave')||!this.on||busy) return; const w=e=>e.textContent.trim(), end=t=>/[.!?…]$/.test(t)?t:t+'.', L=[], add=(s,n=9)=>$$(s,el).filter(e=>e.offsetWidth&&w(e)).slice(0,n).forEach(e=>L.push([end(w(e)),null]));
      if($('.story .lede',el)){ add('h1',1); add('.story .lede',1); } else { add('h1,.q',1); add('.quote',1); add('.slab span'); add('.lede:not(.clue)',1); $$('.names>div',el).forEach(d=>{ const n=$('b',d), c=$('strong',d); if(n&&c) L.push([`${w(n)}, ${w(c)}.`,null]); }); } this.say(L); },700); },
};
document.addEventListener('visibilitychange',()=>document.hidden&&Voice.stop());
addEventListener('pagehide',()=>Voice.stop());
