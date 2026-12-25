// Jose the Feliz Navidog, who shows you round. He has a small picture of his own that is carried about the page, so he can run along a line of paint,
// stand on a button, or put his head round the side of the screen and sing.
import * as T from '../vendor/three.module.min.js';
import { Jose } from './jose.js';
import { makeEnv } from './light.js';
import { festive } from './merry.js';
import { Sound } from './sound.js';
const W=2.1, TOP=1.62, LOW=-.20, H=TOP-LOW, D=5.9, EYE=1.35, PI=Math.PI, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=t=>t*t*(3-2*t);
export { festive, Sound };
const breath=()=>new Promise(r=>setTimeout(r,34));
export class Guide{
  // built a piece at a time with a breath between, so whatever is on the screen keeps moving: await new Guide(host,calm,true).ready()
  // without that last true he's built on the spot, which is what a phone still running the 25 December morning version asks for
  constructor(host,calm,gently){
    this.calm=calm; const c=this.el=document.createElement('canvas'); c.className='jose'; c.setAttribute('aria-hidden','true'); c.style.transformOrigin=`50% ${TOP/H*100}%`; host.append(c);
    const r=this.r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true}); r.toneMapping=T.NeutralToneMapping; r.toneMappingExposure=1.02; r.shadowMap.enabled=true; r.shadowMap.type=T.PCFShadowMap; r.setClearColor(0,0);
    const s=this.scene=new T.Scene(); s.environmentIntensity=.95; const key=new T.DirectionalLight('#FFF4E4',2); key.position.set(-2.6,4.6,4.4); key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.radius=5; key.shadow.bias=-.0008; key.shadow.normalBias=.02; Object.assign(key.shadow.camera,{left:-1.2,right:1.2,top:1.5,bottom:-1,near:.5,far:12}); this.hemi=new T.HemisphereLight('#fff','#888',.42); s.add(key,this.hemi);
    const g=document.createElement('canvas'); g.width=g.height=128; const x=g.getContext('2d'), q=x.createRadialGradient(64,64,4,64,64,64); q.addColorStop(0,'rgba(8,2,24,.62)'); q.addColorStop(.45,'rgba(8,2,24,.30)'); q.addColorStop(1,'rgba(8,2,24,0)'); x.fillStyle=q; x.fillRect(0,0,128,128);
    this.shade=new T.Mesh(new T.PlaneGeometry(1.15,.86),new T.MeshBasicMaterial({map:new T.CanvasTexture(g),transparent:true,depthWrite:false,toneMapped:false})); this.shade.rotation.x=-PI/2; this.shade.position.set(.05,.002,0); s.add(this.shade);
    this.cam=new T.PerspectiveCamera(17,1,1,20); this.cam.position.set(0,EYE,D); const n=1/D; this.cam.projectionMatrix.makePerspective(-W/2*n,W/2*n,(TOP-EYE)*n,(LOW-EYE)*n,1,20); this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert();
    this.x=this.y=this.S=0; this.way=null; this.out=false; this.look={}; this.tilt=0; this.pop=null; if(!gently){ s.environment=makeEnv(r); this.carve(); this.dress(); this.go(); } }
  carve(){ this.j=new Jose(); }
  dress(){ const j=this.j; j.noel(festive()); j.root.position.set(0,0,0); this.scene.add(j.root); }
  go(){ let was=0; const tick=now=>{ this.raf=requestAnimationFrame(tick); if(document.hidden||!this.out) return void(was=now); const dt=Math.min(.05,(now-was)/1000||.016); was=now; this.step(dt); this.draw(); }; this.raf=requestAnimationFrame(tick); return this; }
  // its last step draws one small picture nobody sees, so the first real one is quick
  async ready(){ const {r,scene:s}=this; await breath(); s.environment=makeEnv(r); await breath(); this.carve(); await breath(); this.dress(); await breath();
    await r.compileAsync(s,this.cam); await breath(); this.S=60; this.draw(); await breath(); return this.go(); }
  size(){ const S=Math.round(this.S), k=Math.min(devicePixelRatio||1,3,Math.sqrt(1.5e6/(W*S*H*S))); if(S===this.buf) return; if(this.buf&&this.way) return; this.buf=S; this.r.setPixelRatio(k); this.r.setSize(W*S,H*S,true); }
  draw(){ this.size(); this.el.style.transform=`translate3d(${this.x-W/2*this.buf}px,${this.y-TOP*this.buf}px,0) rotate(${this.tilt}rad) scale(${this.S/this.buf})`; this.r.render(this.scene,this.cam); }
  ground(c){ this.hemi.groundColor.set(c); }
  // put him somewhere, just off the edge say, without anybody seeing him travel
  put(x,y,S){ Object.assign(this,{x,y,S,way:null,pop:null,tilt:0}); this.j.trot=0; return this; }
  show(){ this.out=true; this.el.classList.add('out'); return this; }
  hide(){ this.duck(); this.out=false; this.way=null; this.j.trot=0; this.el.classList.remove('out'); return this; }
  hits(x,y){ return this.out&&Math.abs(x-this.x)<.48*this.S&&y<this.y+6&&y>this.y-1.3*this.S; }
  pose(o){ this.look=o; const j=this.j; j.set({yaw:0,sit:0,headX:0,headY:0,paw:0,air:0,pitch:0,...o}); j.nextTilt=j.clock+(o.paw?1e9:1.5); return this; }
  // off to a new spot: a run if it's on the level, a leap if it isn't
  to(x,y,S,pose={},then){ if(this.pop) this.duck(); const dx=x-this.x, dy=y-this.y, far=Math.hypot(dx,dy), j=this.j, face=Math.sign(dx)||1; if(this.calm||far<3){ this.put(x,y,S); this.pose(pose); if(this.calm) for(const k in j.j){ j.j[k].x=j.j[k].t; j.j[k].v=0; } then&&then(); return this; }
    const run=Math.abs(dy)<12, T0=run?clamp(far/(S*4.4),.25,2.2):clamp(.46+far/1700,.5,.86); this.way={x0:this.x,y0:this.y,S0:this.S,x,y,S,run,t:run?0:-.10,T:T0,up:run?0:clamp(far*.22,34,130)+Math.max(0,dy)*.10,pose,then,far}; j.set({sit:0,paw:0,headX:0,headY:0,headZ:0,yaw:face*PI/2*(run?.94:clamp(.35+Math.abs(dx)/260,.35,.85))}); j.nextTilt=1e9; if(run){ Sound.play('paws'); } else j.j.squash.v-=2.6; return this; }
  step(dt){ const j=this.j, w=this.way, p=this.pop; if(p){ const goal=p.go?0:1; for(let i=0;i<3;i++){ p.v+=((goal-p.p)*(p.go?160:120)-p.v*(p.go?22:12.5))*dt/3; p.p+=p.v*dt/3; } const off=p.side<0?-p.S*1.25:innerWidth+p.S*1.25; this.x=off+(p.in-off)*p.p; this.tilt=-p.side*.50*p.p; if(p.go&&p.p<.02){ this.pop=null; this.tilt=0; this.out=false; this.el.classList.remove('out'); p.after&&p.after(false); } } if(w){ w.t+=dt; const t=clamp(w.t/w.T,0,1), e=w.run?t:t, k=ease(t);
      if(w.run){ j.trot=w.far/w.T/this.S*.55; this.x=w.x0+(w.x-w.x0)*e; this.y=w.y0+(w.y-w.y0)*e; }
      else if(w.t>0){ if(!w.off){ w.off=true; j.set({air:1}); j.j.squash.v+=3.2; Sound.play('leap'); } const v=(w.y-w.y0)-w.up*4*(1-2*t); this.x=w.x0+(w.x-w.x0)*e; this.y=w.y0+(w.y-w.y0)*e-w.up*4*t*(1-t); j.set({pitch:clamp(v/420,-.55,.55),air:t<.78?1:.2}); j.j.ear.t=clamp(-v/300,-1.2,1.2); }
      this.S=w.S0+(w.S-w.S0)*k; if(t>=1){ this.way=null; j.trot=0; Object.assign(this,{x:w.x,y:w.y,S:w.S}); j.j.ear.t=0; if(!w.run){ j.j.squash.v-=3.6; j.j.ear.v-=6; Sound.play('land'); } this.pose(w.pose); w.then&&w.then(); } }
    this.shade.material.opacity=clamp(this.shade.material.opacity+((w&&!w.run?0:1)-this.shade.material.opacity)*dt*14,0,1); j.update(dt); }
  // his head comes round the side of the screen, he sings his name, and he's off again. on(i,round) hears each syllable; after() is told when he's gone
  peek(side,{y,S,on,after}={}){ const j=this.j; if(this.calm) return; this.put(side<0?-S:innerWidth+S,y,S).show(); this.pose({yaw:-side*.30,sit:0}); this.pop={side,S,in:side<0?S*.03:innerWidth-S*.03,t:0,v:0,p:0,after}; j.script=[]; j.run([[.42,()=>{ j.sing(on); j.script.push([j.clock+3.83,()=>{ if(this.pop) this.pop.go=true; }]); }]]); return this; }
  duck(){ const p=this.pop; if(!p) return; this.pop=null; const j=this.j; j.script=[]; j.set({mouth:0,lean:0,headZ:0}); p.after&&p.after(true); this.tilt=0; }
  bark(n=1){ const j=this.j; for(let i=0;i<n;i++) setTimeout(()=>{ if(!i) Sound.play('bark'); j.bark(); if(!this.way) j.hopUp(1.7); },i*420); return this; }
  // not there: a shake of the head, so the hat swings
  no(){ const j=this.j; j.run([[0,()=>j.set({headY:.55})],[.13,()=>j.set({headY:-.55})],[.27,()=>j.set({headY:.4})],[.40,()=>j.set({headY:this.look.headY||0})]]); }
}

/* ---- the words, letter by letter, popping up as he mouths them ---- */
const SUNG=[['Fe','liz'],['Na','vi','dog!']];
export const words=()=>SUNG.map((l,a)=>`<span class="ln">${l.map((s,b)=>`<b data-y="${a*2+b}">${[...s].map((c,n)=>`<i style="--n:${n};--r:${(n+b)%2?14:-14}deg">${c}</i>`).join('')}</b>`).join('')}</span>`).join('');
export const sung=el=>(i,round)=>{ const b=el.querySelector(`[data-y="${i}"]`); if(!b) return; if(b.classList.contains('on')){ b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); } else b.classList.add('on'); if(i===0) Sound.play('bells'); if(i===4&&round===1) Sound.play('bark'); };
export function carol({top,left,size}){ const d=document.createElement('div'); d.className='sung carol'; d.setAttribute('aria-hidden','true'); const v=document.createElement('i'); v.className='hush'; if(left==null) document.body.append(v); d.style.cssText=`top:${top}px;font-size:${size}px;`+(left==null?'':`left:${left}px;right:auto;text-align:left;rotate:-3deg;transform-origin:0 50%`); d.innerHTML=words(); document.body.append(d); return {on:sung(d),end(){ d.classList.add('off'); v.classList.add('off'); setTimeout(()=>{ d.remove(); v.remove(); },420); }}; }
