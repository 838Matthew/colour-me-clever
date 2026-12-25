// The big pot: a glass paint kettle everyone fills together. The level is the score.
import { T, V3, TAU, turned, ring, pipe, merge, place } from './turning.js';
import { Spring } from './moves.js';
const PI=Math.PI, R=1.02, H=1.34, BASE=.085, BRIM=H-.115, M=56, K=8;
const heightOf=f=>BASE+(BRIM-BASE)*Math.max(0,Math.min(1.02,f));
const steel=new T.MeshPhysicalMaterial({color:'#DDE1E6',metalness:1,roughness:.20});
const shine=new T.MeshPhysicalMaterial({color:'#000',roughness:.035,clearcoat:1,clearcoatRoughness:.02,blending:T.AdditiveBlending,transparent:true,depthWrite:false,envMapIntensity:.9}); // nothing but reflections
const pane=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.085,depthWrite:false,side:T.DoubleSide});
const thick=new T.MeshPhysicalMaterial({color:'#EAF3F6',roughness:.08,transparent:true,opacity:.42,clearcoat:1,depthWrite:false});
export class Pot{
  constructor(tone,goal,tin){
    this.tone=tone; this.goal=goal; this.g=new T.Group(); this.x=0; this.z=0; this.clock=0; this.f=new Spring(0,34,8.5); this.tx=new Spring(0,60,3.4); this.tz=new Spring(0,60,3.4); this.rock=new Spring(0,130,7); this.slide=new Spring(0,60,13); this.rip=0; this.jobs=[];
    const paint=this.paint=new T.MeshPhysicalMaterial({color:tone.p||tone.c,roughness:.13,clearcoat:1,clearcoatRoughness:.04,metalness:tone.metal?.75:0});
    // the paint itself: a side that climbs and a top that moves
    const n=(M+1)*2+(M+1)*K, P=this.P=new Float32Array(n*3), N=this.N=new Float32Array(n*3), I=[]; let o=0; for(let i=0;i<M;i++) I.push(i,i+1,M+1+i,i+1,M+2+i,M+1+i); const t0=(M+1)*2; for(let k=0;k<K-1;k++) for(let i=0;i<M;i++){ const a=t0+k*(M+1)+i,b=a+M+1; I.push(a,b,a+1,b,b+1,a+1); }
    const g=this.geo=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal',new T.BufferAttribute(N,3).setUsage(T.DynamicDrawUsage)); g.setIndex(I); this.body=new T.Mesh(g,paint); this.body.castShadow=this.body.receiveShadow=true; this.body.frustumCulled=false;
    const wall=turned([[R,.05],[R,.10,1],[R,H-.02,1],[R,H-.02]],72), foot=turned([[0,0],[R-.05,0,1],[R,.035],[R,.075,1],[R-.05,.082,1],[0,.080]],72);
    const inner=new T.Mesh(wall,pane), gl=new T.Mesh(wall,shine), ft=new T.Mesh(foot,thick); inner.renderOrder=2; gl.renderOrder=3; ft.castShadow=true;
    const rim=new T.Mesh(merge([place(ring(R+.004,.034,14,80),0,H,0,PI/2),place(ring(R+.010,.013,10,80),0,H-.075,0,PI/2)]),steel); rim.castShadow=true;
    const ear=s=>place(ring(.075,.020,10,24),s*(R+.045),H-.17,0,0,PI/2); const handle=new T.Mesh(merge([ear(-1),ear(1),pipe([V3(-R-.05,H-.23,0),V3(-R*.95,H-.62,R*.72),V3(0,H-.88,R*1.13),V3(R*.95,H-.62,R*.72),V3(R+.05,H-.23,0)],.016,.016,60,10)]),steel); handle.castShadow=true;
    // a mark for every measure, longest at the top
    const line=new T.MeshBasicMaterial({color:tone.on,transparent:true,opacity:.92}), marks=[], under=[]; for(let i=1;i<=goal;i++){ const full=i===goal, big=full||i%4===0, arc=full?.46:big?.24:.13, y=heightOf(i/goal); const at=(r,t,k)=>place(place(ring(r,t,6,24,arc*k),0,y,0,PI/2,0,-PI/2-arc*k/2),0,0,0,0,PI,0); marks.push(at(R+.012,full?.014:.0105,1)); under.push(at(R+.004,full?.024:.019,1.05)); }
    const mk=new T.Mesh(merge(marks),line), shade=this.shade=new T.MeshBasicMaterial({color:tone.deep,transparent:true,opacity:.5,depthWrite:false}), sh=new T.Mesh(merge(under),shade); sh.renderOrder=4; mk.renderOrder=5;
    this.g.add(this.body,inner,gl,ft,rim,handle,sh,mk); this.line=line; this.own=[g,wall,foot,rim.geometry,handle.geometry,mk.geometry,sh.geometry,shade,paint,line]; this.makeTin=tin; this.lap(0);
  }
  dye(t){ this.tone=t; this.paint.color.set(t.p||t.c); this.paint.metalness=t.metal?.75:0; this.line.color.set(t.on); this.shade.color.set(t.deep); }
  get top(){ return heightOf(this.f.x); } // where the surface is now
  set(v){ this.f.x=this.f.t=v/this.goal; this.f.v=0; return this; }
  to(v){ this.f.t=Math.max(0,Math.min(1,v/this.goal)); return this; }
  // tip in n measures: a tin swings over, the paint falls, the level climbs
  pour(n,v,{sound=()=>{},done}={}){ const tin=this.makeTin(this.tone); tin.scale.setScalar(.62); this.g.add(tin); if(!this.str) this.stream(); const T0=.62, L=.55+n*.42; this.job={tin,t:0,T0,L,n,v,wet:0,sound,done,from:this.f.t}; sound('leap'); return this; }
  // someone knocks it
  spill(v,{sound=()=>{},drop}={}){ this.rock.v+=5.4; this.tx.v+=3.4; this.rip=.05; this.jobs.push([this.clock+.10,()=>{ sound('splash'); this.to(v); const y=H; for(let i=0;i<26;i++){ const a=(Math.random()-.5)*1.5+(i%2?0:PI), s=.6+Math.random()*1.5; drop&&drop(this.x+Math.cos(a)*R,y-.05,this.z+Math.sin(a)*R*.8+.2,Math.cos(a)*s,.9+Math.random()*2.3,Math.sin(a)*s*.5+.5,.03+Math.random()*.06,this.tone.p||this.tone.c); } }]); return this; }
  plop(k=1){ this.rip=Math.min(.11,this.rip+.06*k); this.tx.v+=(Math.random()-.5)*1.6*k; this.tz.v+=(Math.random()-.5)*1.6*k; this.rock.v+=(Math.random()-.5)*2.2*k; }
  stream(){ const m=14,n=30, g=new T.BufferGeometry(), I=[]; for(let j=0;j<n;j++) for(let i=0;i<m;i++){ const a=j*(m+1)+i,b=a+m+1; I.push(a,a+1,b,b,a+1,b+1); } g.setAttribute('position',new T.BufferAttribute(new Float32Array((m+1)*(n+1)*3),3)); g.setAttribute('normal',new T.BufferAttribute(new Float32Array((m+1)*(n+1)*3),3)); g.setIndex(I); this.str=new T.Mesh(g,this.paint); this.str.frustumCulled=false; this.str.castShadow=true; this.str.visible=false; this.g.add(this.str); this.own.push(g); }
  run(x0,y0,y1,x1,head,tail){ const m=14,n=30,p=this.str.geometry.attributes.position,q=this.str.geometry.attributes.normal,c=this.clock; const top=y0+(y1-y0)*tail, bot=y0+(y1-y0)*head; for(let j=0;j<=n;j++){ const s=j/n, y=top+(bot-top)*s, u=(y0-y)/Math.max(.01,y0-y1), end=Math.min(1,Math.min(s,1-s)*9+(head>=1&&s>.5?1:0)+(tail<=0&&s<.5?1:0)), r=(.150-.062*Math.pow(u,.6)+.012*Math.sin(y*7+c*24)+.03*Math.pow(Math.max(0,u-.86)/.14,2))*Math.sqrt(Math.max(0,end)), cx=x0+(x1-x0)*(1-Math.pow(1-Math.min(1,u*2.2),2))+.010*Math.sin(y*4+c*17); for(let i=0;i<=m;i++){ const a=i/m*TAU, k=j*(m+1)+i; p.setXYZ(k,cx+Math.cos(a)*r,y,Math.sin(a)*r); q.setXYZ(k,Math.cos(a),0,Math.sin(a)); } } p.needsUpdate=q.needsUpdate=true; }
  lap(){ const P=this.P,N=this.N,c=this.clock, y=this.top, ax=this.tx.x*.16, az=this.tz.x*.16, A=this.rip, r0=R-.022; let o=0; const h=(x,z,r)=>y+ax*x+az*z+A*Math.cos(8.5*r-15*c)*Math.exp(-1.1*r)+.0035*Math.sin(x*5+c*1.7)*Math.cos(z*4-c*1.3);
    for(let i=0;i<=M;i++){ const a=i/M*TAU, x=Math.sin(a), z=Math.cos(a); P[o]=x*r0; P[o+1]=BASE; P[o+2]=z*r0; N[o]=x; N[o+1]=0; N[o+2]=z; const k=o+(M+1)*3; P[k]=x*r0; P[k+1]=Math.min(H-.01,h(x*r0,z*r0,r0)); P[k+2]=z*r0; N[k]=x; N[k+1]=0; N[k+2]=z; o+=3; }
    o=(M+1)*6; const e=.03; for(let k=0;k<K;k++){ const r=r0*(1-k/(K-1)); for(let i=0;i<=M;i++){ const a=i/M*TAU, x=Math.sin(a)*r, z=Math.cos(a)*r, v=h(x,z,r); P[o]=x; P[o+1]=Math.min(H-.01,v)+(k?0:0); P[o+2]=z; const nx=-(h(x+e,z,Math.hypot(x+e,z))-v)/e*2.2, nz=-(h(x,z+e,Math.hypot(x,z+e))-v)/e*2.2, l=Math.hypot(nx,1,nz); N[o]=nx/l; N[o+1]=1/l; N[o+2]=nz/l; o+=3; } }
    this.geo.attributes.position.needsUpdate=this.geo.attributes.normal.needsUpdate=true; }
  update(dt){
    this.clock+=dt; const n=Math.max(1,Math.ceil(dt/.01)); for(let i=0;i<n;i++) [this.f,this.tx,this.tz,this.rock,this.slide].forEach(s=>s.step(dt/n)); this.rip*=Math.pow(.10,dt);
    while(this.jobs.length&&this.jobs[0][0]<=this.clock) this.jobs.shift()[1]();
    const J=this.job; if(J){ J.t+=dt; const t=J.t, end=J.T0+J.L, inn=Math.min(1,t/.5), up=Math.min(1,Math.max(0,(t-end-.12)/.5)), e=x=>x*x*(3-2*x), tip=e(Math.min(1,Math.max(0,(t-.30)/.36)))*(1-e(Math.min(1,Math.max(0,(t-end+.10)/.34)))), th=.12+tip*1.86, s=.62, w=.62*s, hh=.98*s, cx=.86+(1-(1-Math.pow(1-inn,3)))*2.4+up*up*2.2, cy=H+1.02+(1-inn)*(1-inn)*1.4+up*up*1.6;
      J.tin.rotation.z=th; const co=Math.cos(th), si=Math.sin(th); J.tin.position.set(cx+si*hh*.5,cy-co*hh*.5,0); const lx=J.tin.position.x+co*-w-si*hh, ly=J.tin.position.y+si*-w+co*hh; // the lip it leaves by
      const a=t-J.T0; if(a>0){ const fall=ly-this.top, tf=Math.sqrt(2*fall/15), head=Math.min(1,Math.pow(a/tf,2)*.9+a/tf*.1), b=t-end, tail=b>0?Math.min(1,Math.pow(b/tf,2)*.9+b/tf*.1):0; this.str.visible=tail<1; if(tail<1){ if(J.lx==null||b<=0){ J.lx=lx; J.ly=ly; } this.run(J.lx+.05,J.ly,this.top-.01,J.lx-.16,head,tail); } if(head>=1&&tail<1){ if(!J.wet){ J.wet=1; J.sound('pour'); } this.rip=Math.max(this.rip,.030); this.to(J.from*this.goal+(J.v-J.from*this.goal)*Math.min(1,Math.max(0,(a-tf)/(J.L)))); } if(tail>=1&&!J.over){ J.over=1; this.to(J.v); this.plop(.4); J.done&&J.done(); } }
      if(up>=1&&(J.over||a>4)){ this.g.remove(J.tin); J.tin.traverse(o=>{ if(o.isMesh){ o.geometry.dispose(); o.material.dispose(); } }); this.job=null; this.str.visible=false; } }
    this.lap(); this.g.position.set(this.x+this.slide.x,0,this.z); this.g.rotation.z=this.rock.x*.045;
  }
  dispose(){ this.own.forEach(x=>x.dispose()); }
}
export const POT={R,H};
