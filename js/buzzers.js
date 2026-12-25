// Twelve buzzers, made to be told apart with your eyes shut. Each is played by a handful of oscillators, so there's nothing to download: [name, how it's played]. t is when it starts, o is where the sound goes
const seq=(p,L,t)=>{ p.setValueAtTime(L[0][1],t); for(const [at,v,step] of L.slice(1)) step?p.setValueAtTime(v,t+at):p.linearRampToValueAtTime(v,t+at); };
function voice(c,o,t,{type='sine',f=[[0,440]],g=[[0,0],[.01,1],[.2,0]],filter,wob,trem,detune=0}){
  const s=c.createOscillator(), v=c.createGain(), end=t+g[g.length-1][0]; s.type=type; s.detune.value=detune; seq(s.frequency,f,t); seq(v.gain,g,t); let last=s;
  if(wob){ const l=c.createOscillator(), d=c.createGain(); l.frequency.value=wob[0]; if(wob[2]) seq(d.gain,wob[2],t); else d.gain.value=wob[1]; l.connect(d); d.connect(s.frequency); l.start(t); l.stop(end); }
  for(const [k,ff,q] of filter||[]){ const b=c.createBiquadFilter(); b.type=k; b.Q.value=q; Array.isArray(ff)?seq(b.frequency,ff,t):b.frequency.value=ff; last.connect(b); last=b; }
  if(trem){ const a=c.createGain(), l=c.createOscillator(), d=c.createGain(); a.gain.value=1-trem[1]/2; l.type=trem[2]||'sine'; l.frequency.value=trem[0]; d.gain.value=trem[1]/2; l.connect(d); d.connect(a.gain); last.connect(a); last=a; l.start(t); l.stop(end); }
  last.connect(v); v.connect(o); s.start(t); s.stop(end+.02); }
function breath(c,o,t,{g,filter}){ const n=Math.ceil(c.sampleRate*(g[g.length-1][0]+.02)), b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=Math.random()*2-1; const s=c.createBufferSource(), v=c.createGain(); s.buffer=b; seq(v.gain,g,t); let last=s; for(const [k,f,q] of filter){ const x=c.createBiquadFilter(); x.type=k; x.frequency.value=f; x.Q.value=q; last.connect(x); last=x; } last.connect(v); v.connect(o); s.start(t); }
const bell=(c,o,t,f,len,g)=>[[1,1],[2.76,.5],[5.4,.28],[8.9,.12]].forEach(([k,a])=>voice(c,o,t,{f:[[0,f*k]],g:[[0,0],[.004,g*a],[len*.25/Math.sqrt(k),g*a*.35],[len/Math.sqrt(k),0]]}));
export const BUZZERS=[
  ['The duck',(c,o,t)=>[0,.24].forEach(d=>[['bandpass',1150,5,2.6],['bandpass',2300,7,1.5]].forEach(([k,f,q,g])=>voice(c,o,t+d,{type:'sawtooth',f:[[0,210],[.04,265],[.19,175]],g:[[0,0],[.012,g],[.12,g*.8],[.2,0]],filter:[[k,f,q]]})))],
  ['The cow',(c,o,t)=>[['bandpass',[[0,300],[.35,620],[1.15,330]],3,1.5],['bandpass',[[0,800],[.4,1100],[1.15,700]],5,.8],['lowpass',260,1,.55]].forEach(([k,f,q,g])=>voice(c,o,t,{type:'sawtooth',f:[[0,118],[.18,168],[.7,160],[1.2,104]],g:[[0,0],[.10,g*.7],[.4,g],[.9,g*.8],[1.25,0]],filter:[[k,f,q]],wob:[5,2]}))],
  ['The car horn',(c,o,t)=>[[0,.13],[.2,.42]].forEach(([d,n])=>[392,494].forEach(f=>voice(c,o,t+d,{type:'square',f:[[0,f]],g:[[0,0],[.012,.32],[n,.32],[n+.035,0]],filter:[['lowpass',2400,.8]]})))],
  ['The doorbell',(c,o,t)=>{ bell(c,o,t,659,1.0,.55); bell(c,o,t+.36,523,1.3,.6); }],
  ['The spring',(c,o,t)=>{ voice(c,o,t,{type:'triangle',f:[[0,130],[.9,310]],g:[[0,0],[.008,1],[.35,.55],[.95,0]],wob:[13,60,[[0,95],[.9,20]]]}); voice(c,o,t,{f:[[0,260],[.9,620]],g:[[0,0],[.008,.5],[.3,.25],[.8,0]],wob:[13,120,[[0,190],[.9,40]]]}); }],
  ['The siren',(c,o,t)=>['triangle','square'].forEach((type,i)=>voice(c,o,t,{type,f:[[0,520],[.22,980],[.44,520],[.66,980],[.88,520],[1.05,900]],g:[[0,0],[.02,i?.11:.8],[.98,i?.11:.8],[1.08,0]],filter:i?[['lowpass',2600,.7]]:null}))],
  ['The cuckoo',(c,o,t)=>[[0,784],[.34,622]].forEach(([d,f])=>{ voice(c,o,t+d,{f:[[0,f*.985],[.03,f]],g:[[0,0],[.03,.85],[.2,.75],[.3,0]]}); voice(c,o,t+d,{f:[[0,f*2]],g:[[0,0],[.03,.18],[.28,0]]}); breath(c,o,t+d,{g:[[0,0],[.012,.35],[.08,.06],[.28,0]],filter:[['bandpass',f*2.2,3]]}); })],
  ['The bicycle bell',(c,o,t)=>[0,.40].forEach(d=>{ for(let i=0;i<6;i++) [2093,2794,5274].forEach((f,j)=>voice(c,o,t+d+i*.045,{f:[[0,f]],g:[[0,0],[.003,[.34,.24,.10][j]],[.09,.08],[i>4?.42:.12,0]]})); })],
  ['The ship',(c,o,t)=>[82,123.5,164].forEach((f,i)=>voice(c,o,t,{type:'sawtooth',f:[[0,f*.96],[.12,f]],g:[[0,0],[.09,[.7,.5,.4][i]],[1.0,[.7,.5,.4][i]],[1.3,0]],filter:[['lowpass',1500,1]]}))],
  ['The swanee whistle',(c,o,t)=>{ voice(c,o,t,{f:[[0,430],[.42,1750],[.5,1750],[.98,330]],g:[[0,0],[.03,.75],[.9,.65],[1.0,0]],wob:[7,14]}); breath(c,o,t,{g:[[0,0],[.03,.07],[.9,.06],[1.0,0]],filter:[['bandpass',1800,1]]}); }],
  ['The sheep',(c,o,t)=>[['bandpass',900,4,1.6],['bandpass',1900,6,1.1],['bandpass',3000,7,.5]].forEach(([k,f,q,g])=>voice(c,o,t,{type:'sawtooth',f:[[0,300],[.12,335],[.85,285]],g:[[0,0],[.05,g],[.7,g*.85],[.9,0]],filter:[[k,f,q]],wob:[8.5,16],trem:[8.5,.75]}))],
  ['The fanfare',(c,o,t)=>[[0,392,.10],[.13,392,.10],[.26,392,.10],[.39,523,.5]].forEach(([d,f,n])=>[0,7].forEach(x=>voice(c,o,t+d,{type:'sawtooth',detune:x,f:[[0,f*.97],[.025,f]],g:[[0,0],[.018,.42],[n,.34],[n+.05,0]],filter:[['lowpass',[[0,900],[.03,3200],[n+.05,1500]],1.2]]})))],
];
// evened out by measuring them (work/nxs/buzz.js), so that nobody's is louder than anybody else's
export const LEVEL=[1.25,1.45,.8,.75,1,.46,.47,.8,1,.45,1.6,1];
export const buzz=(c,o,i,t=c.currentTime)=>{ const v=c.createGain(); v.gain.value=LEVEL[i]; v.connect(o); BUZZERS[i][1](c,v,t); };
