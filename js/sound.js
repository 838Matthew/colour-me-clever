// Everything you hear, apart from the buzzers, is a recording: a concert marimba, blocks of wood, a tin, a dog, something thick being fallen into.
import { buzz } from './buzzers.js';
// The tunes are played live on the marimba, and every piece has its own key, so each player sounds like themselves.
const FILES=['tap','knock','land','lock','whoosh','splash','out','tin','ting','bark','paws','fall','cards','pour','clap','snap'], BARS=[41,48,55,59,65,72,79,83,89,96];
let ctx=null, mic=null, wave=null, bus=null, room=null, raw={}, buf={}, busy={};
const names=[...FILES,...BARS.map(n=>'m'+n)];
// fetched quietly while the title is up, decoded at the first touch
const fetched=Promise.all(names.map(n=>fetch(new URL('../snd/'+n+'.mp3',import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>{ raw[n]=b; }).catch(()=>{})));
function decodeAll(){ fetched.then(()=>names.forEach(n=>{ const b=raw[n]; if(!b||buf[n]) return; raw[n]=null; try{ const p=ctx.decodeAudioData(b,d=>{ buf[n]=d; },()=>{}); p&&p.catch&&p.catch(()=>{}); }catch{} })); }
function hit(n,{g=1,r=1,t=0,pan=0,wet=0,fade=0}={}){ const b=buf[n]; if(!b||!ctx) return; const s=ctx.createBufferSource(), v=ctx.createGain(), at=ctx.currentTime+t; s.buffer=b; s.playbackRate.value=r; v.gain.setValueAtTime(g,at); if(fade) v.gain.setTargetAtTime(0,at+fade,.12); let o=v; if(pan&&ctx.createStereoPanner){ const p=ctx.createStereoPanner(); p.pan.value=pan; v.connect(p); o=p; } s.connect(v); o.connect(bus); if(wet&&room){ const w=ctx.createGain(); w.gain.value=wet; o.connect(w); w.connect(room); } s.start(at); return s; }
const bar=(note,t=0,g=.5,wet=.22)=>{ let b=BARS[0]; for(const m of BARS) if(Math.abs(m-note)<Math.abs(b-note)) b=m; hit('m'+b,{g:g*(note<56?1.15:1),r:Math.pow(2,(note-b)/12),t,pan:Math.max(-.5,Math.min(.5,(note-70)/40)),wet}); };
const jig=()=>.96+Math.random()*.08;
export const Sound={
  on:true, key:60,
  unlock(){ if(!this.on) return; if(!ctx){ const C=window.AudioContext||window.webkitAudioContext; if(!C) return; try{ ctx=new C({latencyHint:'interactive'}); }catch{ return; }
      const c=ctx.createDynamicsCompressor(); c.threshold.value=-12; c.ratio.value=5; c.attack.value=.003; c.release.value=.16; bus=ctx.createGain(); bus.gain.value=.9; bus.connect(c); c.connect(ctx.destination);
      // a small wooden room, so nothing sounds as if it's inside the phone
      const n=Math.floor(ctx.sampleRate*.75), ir=ctx.createBuffer(2,n,ctx.sampleRate); for(let k=0;k<2;k++){ const d=ir.getChannelData(k); let lp=0; for(let i=0;i<n;i++){ lp+=((Math.random()*2-1)-lp)*(.55-.42*i/n); d[i]=lp*Math.pow(1-i/n,3.6); } } room=ctx.createConvolver(); room.buffer=ir; const rg=ctx.createGain(); rg.gain.value=.55; room.connect(rg); rg.connect(bus); decodeAll(); }
    if(ctx.state!=='running') ctx.resume().catch(()=>{}); },
  set(v){ this.on=v; if(ctx){ v?ctx.resume().catch(()=>{}):ctx.suspend().catch(()=>{}); } },
  voice(i){ this.key=57+(i*5)%12; }, // each piece's own key
  note(i,g=.5){ if(this.on&&ctx) bar(this.key+i,0,g); },
  tone(n,g=.6){ if(this.on&&ctx) bar(n,0,g,.3); }, // one exact note, for the tunes
  buzz(i){ if(this.on&&ctx) buzz(ctx,bus,i); }, // somebody's own buzzer
  // José talking: part of one recording, from a to b seconds. Gives back how to stop it, and when it ends
  async open(bytes){ return ctx?new Promise((r,x)=>{ const p=ctx.decodeAudioData(bytes,r,x); p&&p.catch&&p.catch(x); }):null; },
  get awake(){ return this.on&&!!ctx&&ctx.state==='running'; },
  speak(b,a,z){ if(!this.awake) return null; if(!mic){ mic=ctx.createAnalyser(); mic.fftSize=512; const g=ctx.createGain(); g.gain.value=1.25; mic.connect(g); g.connect(bus); } const s=ctx.createBufferSource(), v=ctx.createGain(), at=ctx.currentTime+.02, n=Math.min(b.duration-a,z-a); s.buffer=b; v.gain.setValueAtTime(0,at); v.gain.linearRampToValueAtTime(1,at+.012); v.gain.setValueAtTime(1,at+n-.03); v.gain.linearRampToValueAtTime(0,at+n); s.connect(v); v.connect(mic); s.start(at,Math.max(0,a),n); return {ms:n*1000+20,stop(){ try{ v.gain.cancelScheduledValues(0); v.gain.setTargetAtTime(0,ctx.currentTime,.02); s.stop(ctx.currentTime+.09); }catch{} }}; },
  // how wide his mouth should be this moment, 0 to 1
  loud(){ if(!mic) return 0; const d=wave||(wave=new Float32Array(mic.fftSize)); mic.getFloatTimeDomainData(d); let e=0; for(let i=0;i<d.length;i++) e+=d[i]*d[i]; return Math.min(1,Math.max(0,Math.sqrt(e/d.length)*5.6-.06)); },
  play(n,i=0){ if(!this.on||!ctx) return; const now=ctx.currentTime; if(busy[n]&&now-busy[n]<.045) return; busy[n]=now; const k=this.key;
    switch(n){
      case 'tap': hit('tap',{g:.55,r:jig()}); break;
      case 'pick': hit('tap',{g:.35,r:1.1}); bar(k+[0,4,7,12][i]||k,0,.42); break;
      case 'peg': hit('knock',{g:.10+.30*Math.min(1,i),r:1.9+.5*Math.min(1,i)+Math.random()*.12}); hit('tap',{g:.12+.2*Math.min(1,i),r:1.5}); break; // a peg going by, or a card
      case 'lock': hit('lock',{g:.8}); bar(k-12,.02,.5); break;
      case 'suspense': { let t=.05, j=0; while(t<1.32){ const u=t/1.32; bar(k-12+(j%2?7:0),t+(Math.random()-.5)*.008,.10+.38*u*u,.3); t+=.105-.035*u; j++; } break; }
      case 'right': [0,4,7,12,16].forEach((s,j)=>bar(k+s,j*.075,.42+.05*j,.3)); hit('ting',{g:.34,t:.34,r:Math.pow(2,((k%12)-9)/12),wet:.3}); break;
      case 'wrong': bar(k-3,0,.5,.3); bar(k-4,.17,.46,.3); bar(k-9,.36,.6,.3); hit('knock',{g:.4,r:.7,t:.36}); break;
      case 'steal': bar(k,0,.4); bar(k+3,.1,.42); bar(k+7,.2,.46); break;
      case 'chosen': [0,7,12].forEach((s,j)=>bar(k+s,j*.09,.5,.3)); break;
      case 'leap': hit('whoosh',{g:.5,r:.92+Math.random()*.16}); break;
      case 'splash': hit('splash',{g:.95,r:jig(),wet:.15}); break;
      case 'out': hit('out',{g:.7,r:jig()}); hit('whoosh',{g:.35,t:.05}); break;
      case 'land': hit('land',{g:.6,r:jig(),wet:.12}); break;
      case 'tin': hit('tin',{g:.5,t:.30,wet:.1}); break;
      case 'crown': hit('ting',{g:.42,r:1,t:.28,wet:.35}); hit('ting',{g:.30,r:1.335,t:.40,wet:.35}); break;
      case 'bells': for(let j=0;j<8;j++) hit('ting',{g:(j%2?.09:.17)*(1-j/14),t:j*.115,r:1.9+(j%2?.24:0)+Math.random()*.05,wet:.3}); break; // sleigh bells
      case 'tug': [0,.42].forEach((t,j)=>hit('cards',{g:.35+.2*j,r:.7+.1*j,t})); break;
      case 'snap': hit('snap',{g:.8,r:jig(),wet:.25}); break;
      case 'groan': bar(k+7,0,.42,.3); bar(k+4,.13,.42,.3); bar(k-5,.30,.55,.35); break;
      case 'win': { [[0,0],[0,.13],[0,.26],[4,.39],[7,.65],[4,.78],[7,.91],[12,1.17],[16,1.17],[19,1.17],[24,1.30]].forEach(([s,t])=>bar(k+s,t,.52,.35)); for(let j=0;j<16;j++) bar(k-12+(j%2?7:0),1.17+j*.07,.34*(1-j/20),.3); hit('clap',{g:.8,t:.9}); break; }
      case 'bark': hit('bark',{g:.6,r:1.12*jig(),wet:.15}); break;
      case 'paws': hit('paws',{g:.55,r:1.15}); break;
      case 'fall': hit('fall',{g:.6,r:jig()}); break;
      case 'swap': hit('cards',{g:.8}); break;
      case 'wood': hit('knock',{g:.9,r:.85+((k-57)/12)*.5,wet:.1}); break;
      case 'letter': bar(k+[0,2,4,7,9,12,14,16,19,21,24,26,28,31][i],0,.55,.3); break;
      case 'pour': hit('pour',{g:.42,r:.9+Math.random()*.2}); break;
    } } };
document.addEventListener('visibilitychange',()=>{ if(ctx&&Sound.on) document.hidden?ctx.suspend().catch(()=>{}):ctx.resume().catch(()=>{}); });
