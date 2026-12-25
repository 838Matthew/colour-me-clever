// The subject wheel: a turned beech rim, six wells of wet gloss, brass pegs, and a loaded paintbrush for a pointer.
import { T,V3,TAU,turned,ball,ring,place,merge } from './turning.js';
import { MATS } from './figures.js';
import { Spring } from './moves.js';
import { SUBJECTS, WELLS, ALL, hue } from './subjects.js';
const SIXTH=Math.PI/3, STEP=TAU/24, PEG=.955, TILT=.10, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const upright=g=>{ g.applyMatrix4(new T.Matrix4().makeRotationX(Math.PI/2)); return g; }; // off the lathe and onto its side
const gloss=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.13,clearcoat:1,clearcoatRoughness:.035,...o});

// one well of paint, heaped a little, with soft corners
function well(r0,r1,gap,high){
  const at=(r,side)=>{ const a=side*(SIXTH/2-Math.asin(gap/r)); return [Math.sin(a)*r,Math.cos(a)*r]; }, s=new T.Shape(), c=.055, mix=(p,q,d)=>{ const l=Math.hypot(q[0]-p[0],q[1]-p[1]); return [p[0]+(q[0]-p[0])*d/l,p[1]+(q[1]-p[1])*d/l]; };
  const A=at(r0,-1),B=at(r1,-1),C=at(r1,1),D=at(r0,1), turn=Math.PI/2, ao=SIXTH/2-Math.asin(gap/r1)-c/r1, ai=SIXTH/2-Math.asin(gap/r0)-c*.7/r0, on=(r,a)=>[Math.sin(a)*r,Math.cos(a)*r];
  s.moveTo(...mix(A,B,c*.7)); s.lineTo(...mix(B,A,c)); s.quadraticCurveTo(...B,...on(r1,-ao)); s.absarc(0,0,r1,turn+ao,turn-ao,true); s.quadraticCurveTo(...C,...mix(C,D,c)); s.lineTo(...mix(D,C,c*.7)); s.quadraticCurveTo(...D,...on(r0,ai)); s.absarc(0,0,r0,turn-ai,turn+ai,false); s.quadraticCurveTo(...A,...mix(A,B,c*.7));
  const line=s.getSpacedPoints(150).slice(0,-1), n=line.length, mid=(r0+r1)/2+.04, hs=[0,.16,.33,.50,.65,.77,.87,.94,.98], E=2.9, ts=[...hs.map(w=>[Math.pow(1-w*w,1/E),w]),[.24,Math.sqrt(1-Math.pow(.24,E))],[.12,1]], P=[], I=[];
  ts.forEach(([t,w])=>line.forEach(p=>P.push(p.x*t,mid+(p.y-mid)*t,high*w))); P.push(0,mid,high);
  for(let k=0;k<ts.length-1;k++) for(let i=0;i<n;i++){ const j=(i+1)%n,a=k*n+i,b=k*n+j,d=a+n,e=b+n; I.push(a,d,b,b,d,e); } const top=ts.length*n, L=(ts.length-1)*n; for(let i=0;i<n;i++) I.push(L+i,top,L+(i+1)%n);
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); if(g.attributes.normal.getZ(top)<0){ for(let i=0;i<I.length;i+=3){ const x=I[i+1]; I[i+1]=I[i+2]; I[i+2]=x; } g.setIndex(I); g.computeVertexNormals(); } return g;
}
// the six names, lettered round the rim
function lettering(names,t){ const S=2048, c=t?t.image:document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d'); x.translate(S/2,S/2); x.fillStyle='#2B1A0C'; x.textAlign='center'; x.textBaseline='middle';
  const R=.868*S/2; names.forEach((name,i)=>{ let f=.094*S/2; x.font=`800 ${f}px Funnel,sans-serif`; const gap=.012, wide=()=>[...name].reduce((a,ch)=>a+x.measureText(ch).width+f*gap,0); while(wide()>R*SIXTH*.90){ f-=1; x.font=`800 ${f}px Funnel,sans-serif`; } const w=wide(); x.save(); x.rotate(i*SIXTH-w/2/R); for(const ch of name){ const k=(x.measureText(ch).width+f*gap)/R; x.rotate(k/2); x.fillText(ch,0,-R+f*.03); x.rotate(k/2); } x.restore(); });
  t=t||new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; t.needsUpdate=true; return t; }

export class Wheel{
  constructor(stage,six=[0,1,2,3,4,5],base='img/'){
    this.pics=ALL.map(c=>{ const t=new T.TextureLoader().load(`${base}s-${c}.webp`); t.colorSpace=T.SRGBColorSpace; t.anisotropy=4; return t; });
    this.stage=stage; const g=this.root=new T.Group(), w=this.disc=new T.Group(), wood=stage.plankMat(), add=(geo,mat,to=w,o={})=>{ const m=new T.Mesh(geo,mat); m.receiveShadow=true; Object.assign(m,o); to.add(m); return m; };
    const grain=geo=>{ const p=geo.attributes.position, rest=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ rest[i*3]=p.getX(i)*1.5; rest[i*3+1]=p.getY(i)*1.5+3; rest[i*3+2]=p.getZ(i)*1.5; } geo.setAttribute('rest',new T.BufferAttribute(rest,3)); return geo; };
    add(grain(upright(turned([[.79,-.07],[.79,.022,1],[.796,.040],[.812,.050,1],[.985,.050,1],[1.012,.040],[1.024,.012],[1.024,-.045,1],[1.0,-.075,1],[.79,-.075]],120))),wood);
    add(new T.CircleGeometry(.80,96),gloss('#FFF4E0',{roughness:.3}));
    add(ring(.797,.0115,12,120).translate(0,0,.046),MATS.gold);
    this.wells=WELLS.map((c,i)=>{ const h=new T.Group(); h.rotation.z=-i*SIXTH; w.add(h); const mat=gloss(c,{emissive:c,envMapIntensity:1.25}), m=add(this.geo||(this.geo=well(.205,.782,.0095,.092)),mat,h), tx=this.pics[six[i]];
      const card=this.card||(this.card=new T.PlaneGeometry(.40,.40)), shade=new T.Mesh(card,new T.MeshBasicMaterial({map:tx,color:'#000',transparent:true,opacity:.26,depthWrite:false})), icon=new T.Mesh(card,new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,toneMapped:false})); shade.position.set(0,.545,.096); icon.position.set(0,.545,.104); shade.renderOrder=2; icon.renderOrder=3; h.add(shade,icon);
      return {h,m,mat,icon,shade,c:new T.Color(c),lit:.16,up:new Spring(0,190,13),dark:new Spring(0,60,14)}; });
    const face=new T.RingGeometry(.80,.945,140,1), uv=face.attributes.uv, fp=face.attributes.position; for(let i=0;i<uv.count;i++) uv.setXY(i,(fp.getX(i)+1)/2,(fp.getY(i)+1)/2); const lt=add(face,new T.MeshPhysicalMaterial({map:this.names=lettering(six.map(c=>SUBJECTS[c])),transparent:true,depthWrite:false,roughness:.5,clearcoat:.6,clearcoatRoughness:.1})); lt.position.z=.0518; lt.renderOrder=1;
    const pin=upright(turned([[0,0],[.011,0,1],[.011,.034],[.020,.044],[.0215,.056],[.013,.068],[0,.071]],18,4)); this.pegs=new T.InstancedMesh(pin,MATS.gold,24); for(let i=0;i<24;i++) this.pegs.setMatrixAt(i,new T.Matrix4().makeTranslation(Math.sin(i*STEP)*PEG,Math.cos(i*STEP)*PEG,.049)); this.pegs.frustumCulled=false; w.add(this.pegs);
    add(ring(.172,.017,14,64).translate(0,0,.050),MATS.gold); this.hub=add(place(ball(.166,40,24),0,0,.03,0,0,0,[1,1,.62]),gloss('#fff')); 
    // the brush: stubby handle, brass collar, and hair that bends
    const b=this.brush=new T.Group(); b.position.set(0,1.105,.088); b.rotation.z=-TILT; this.hair=add(place(turned([[0,-.176],[.012,-.168],[.036,-.132],[.055,-.080],[.057,-.040],[.047,.004,1],[0,.004]],30,8),0,0,0,0,0,0,[1,1,.62]),gloss('#fff'),b,{castShadow:true}); this.soft=this.hair.geometry.attributes.position.array.slice();
    add(place(turned([[0,-.008],[.052,-.008,1],[.056,.0],[.053,.016,1],[.053,.040,1],[.057,.046],[.053,.052,1],[.044,.082,1],[0,.082]],30,3),0,0,0,0,0,0,[1,1,.66]),MATS.gold,b,{castShadow:true});
    this.grip=add(place(turned([[0,.076],[.041,.076,1],[.038,.10],[.048,.16],[.044,.23],[.026,.285],[0,.30]],30,8),0,0,0,0,0,0,[1,1,.8]),gloss('#FFFFFF'),b,{castShadow:true}); g.add(b);
    // what it stands on
    this.post=add(grain(turned([[0,-1],[.060,-1,1],[.052,-.94],[.070,-.80],[.046,-.66],[.050,-.2],[.056,0],[0,.02]],28)),wood,g,{castShadow:true}); this.post.position.z=-.13; this.foot=add(grain(turned([[0,0],[.30,0,1],[.315,.018],[.30,.040],[.18,.058],[.09,.085],[0,.09]],56)),wood,g,{castShadow:true}); this.foot.position.z=-.13;
    const sc=document.createElement('canvas'); sc.width=sc.height=256; const q=sc.getContext('2d'), rg=q.createRadialGradient(128,128,70,128,128,128); rg.addColorStop(0,'rgba(0,0,0,.62)'); rg.addColorStop(.42,'rgba(0,0,0,.42)'); rg.addColorStop(1,'rgba(0,0,0,0)'); q.fillStyle=rg; q.fillRect(0,0,256,256); const st=new T.CanvasTexture(sc); const sh=new T.Mesh(new T.PlaneGeometry(2.62,2.62),new T.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,opacity:.62})); sh.position.set(.055,-.085,-.22); sh.renderOrder=-4; g.add(sh);
    g.add(w); this.a=0; this.v=0; this.mode='idle'; this.flap=new Spring(0,820,21); this.drop=new Spring(0,95,12.5); this.at={x:0,y:0,R:100}; this.clock=0; this.nth=0; this.trail=[]; this.paint(six);
  }
  // these six are on it now. Done while the wheel is out of sight, so it's ready before it swings in
  load(six){ if(six.join()===this.six.join()) return this; lettering(six.map(c=>SUBJECTS[c]),this.names); this.paint(six); this.stage.r.initTexture(this.names); six.forEach(c=>this.pics[c].image&&this.stage.r.initTexture(this.pics[c])); return this; }
  paint(six){ this.six=[...six]; this.wells.forEach((k,i)=>{ const c=six[i], col=hue(c); k.c.set(col); k.mat.color.set(col); k.mat.emissive.set(col); k.lit=c%6?.16:.40; k.icon.material.map=k.shade.material.map=this.pics[c]; }); }
  // a fresh go, in this player's colours. It swings down into place from above
  set(info,{still=false}={}){ this.hub.material.color.set(info.p||info.c); this.hub.material.metalness=info.metal?.6:0; this.hair.material.color.set(info.p||info.c); this.hair.material.metalness=info.metal?.5:0; this.wells.forEach(k=>{ k.up.x=k.up.t=k.up.v=0; k.dark.x=k.dark.t=k.dark.v=0; }); { const S=TAU/6; this.a=(((Math.round(this.a/S-.5)+.5)*S+STEP/2)%TAU+TAU)%TAU; } this.v=0; this.mode='idle'; this.rest=this.a; this.away=0; this.drop.x=still?0:-1.25; this.drop.v=0; this.drop.t=0; this.onpeg=this.onland=null; this.stage.scene.add(this.root); return this; }
  angle(px,py){ return -Math.atan2(py-this.at.y,px-this.at.x); }
  over(px,py){ return Math.hypot(px-this.at.x,py-this.at.y)<this.at.R*1.12; }
  // your finger has it
  grab(px,py,t){ if(this.mode!=='idle'&&this.mode!=='held') return false; this.mode='held'; this.from=this.angle(px,py); this.trail=[[t,this.a]]; this.pull=0; return true; }
  drag(px,py,t){ if(this.mode!=='held') return; const n=this.angle(px,py); let d=n-this.from; if(d>Math.PI) d-=TAU; if(d<-Math.PI) d+=TAU; this.from=n; this.turnBy(d); this.pull+=Math.abs(d); this.trail.push([t,this.a]); while(this.trail.length>2&&t-this.trail[0][0]>90) this.trail.shift(); }
  letGo(t){ if(this.mode!=='held') return 0; const a=this.trail[0], b=this.trail[this.trail.length-1], dt=(b[0]-a[0])/1000; this.mode='idle'; this.rest=this.a; return t-b[0]>110||dt<=0?0:clamp((b[1]-a[1])/dt,-24,24); }
  // set off at v and come to rest with well i under the brush. The run is as long as the push deserves, give or take what it needs to land
  spin(i,v,{wind=false,quick=false}={}){ const dir=Math.sign(v)||1, fast=clamp(Math.abs(v),quick?7:9.5,19), jig=([-1.5,-.5,.5,1.5][Math.floor(Math.random()*4)]+(Math.random()-.5)*.5)*STEP;
    const go=()=>{ const P=this.P=2.55, want=fast*(quick?1.1:2.55+fast*.062)/P, goal=i*SIXTH+jig, raw=this.a+dir*want, k=Math.round((raw-goal)/TAU), end=goal+k*TAU, far=(end-this.a)*dir<Math.PI*1.1?end+dir*TAU:end; this.a0=this.a; this.end=far; this.gap=far-this.a; this.T=Math.abs(this.gap)*P/fast; this.s=0; this.mode='run'; this.rush=1; this.won=i; this.dir=dir; };
    if(wind){ this.mode='wind'; this.wt=0; this.w0=this.a; this.wdir=dir; this.then=go; } else go(); }
  hurry(){ this.rush=2.6; }
  turnBy(d){ const b=this.a; this.a+=d; const n=Math.floor(this.a/STEP)-Math.floor(b/STEP); if(n){ this.kick=(this.kick||0)+1; this.onpeg&&this.onpeg(clamp(Math.abs(this.v)/13,.06,1)); } }
  out(){ this.away=.0001; }
  gone(){ this.stage.scene.remove(this.root); this.mode='idle'; }
  update(dt){ this.clock+=dt; const n=Math.max(1,Math.ceil(dt/.006)), h=dt/n; let push=0;
    for(let k=0;k<n;k++){ const was=this.a;
      if(this.mode==='idle'){ this.turnBy((this.rest+Math.sin(this.clock*1.25)*.035-this.a)*Math.min(1,h*5)); }
      else if(this.mode==='wind'){ this.wt+=h; const s=Math.min(1,this.wt/.34); this.turnBy(this.w0-this.wdir*.30*Math.sin(s*Math.PI/2)-this.a); if(s>=1) this.then(); }
      else if(this.mode==='run'){ this.s+=h*this.rush/this.T; const s=Math.min(1,this.s), left=Math.pow(1-s,this.P); this.turnBy(this.a0+this.gap*(1-left)-this.a); if(Math.abs(this.v)<.62&&s>.5||s>=1){ this.mode='rock'; this.rv=(this.a-was)/h; this.rt=0; } }
      else if(this.mode==='rock'){ this.rt+=h; this.rv+=((this.end-this.a)*46-this.rv*5.6)*h; this.turnBy(this.rv*h); if(!this.landed&&this.rt>.42){ this.landed=true; this.onland&&this.onland(this.won); } if(this.rt>2.2){ this.mode='done'; } }
      if(this.mode==='run') this.landed=false;
      this.v+=((this.a-was)/h-this.v)*Math.min(1,h*60);
      // each peg pushes the hair aside, then lets it go
      const dir=Math.sign(this.v), into=dir?(((this.a*dir)%STEP)+STEP)%STEP/STEP:0, busy=Math.abs(this.v)>.10; this.flap.t=busy&&into<.52?-dir*(.35+into*1.15)*Math.min(1,.45+Math.abs(this.v)/5):0; this.flap.step(h); this.drop.step(h);
      this.wells.forEach(q=>{ q.up.step(h); q.dark.step(h); }); }
    if(this.away) this.away+=dt; const A=this.at, H=innerHeight, lift=this.away?Math.pow(this.away/.34,2.1)*H*.95:0, q=this.stage.world(A.x,A.y+this.drop.x*H*.72-lift,-.95), s=A.R/q.k; this.root.scale.setScalar(s); this.root.position.set(q.x,q.y,-.95); const tall=Math.max(.6,this.stage.world(A.x,A.y,-.95).y/s); this.post.scale.y=tall-.03; this.foot.position.y=-tall; this.disc.rotation.z=this.a;
    this.brush.rotation.z=-TILT+this.flap.x*.10; const p=this.hair.geometry.attributes.position, o=this.soft, f=clamp(this.flap.x,-1.3,1.3); if(Math.abs(f-(this.bent??9))>.002){ this.bent=f; for(let i=0;i<p.count;i++){ const y=o[i*3+1], t=clamp(-y/.176,0,1); p.setX(i,o[i*3]+f*.105*t*t); p.setY(i,y+Math.abs(f)*.022*t*t); } p.needsUpdate=true; }
    const cs=Math.cos(this.a), sn=Math.sin(this.a); this.wells.forEach((k,i)=>{ const b=-this.a+i*SIXTH, dx=.012, dy=-.018; k.shade.position.x=dx*Math.cos(b)-dy*Math.sin(b); k.shade.position.y=.545+dx*Math.sin(b)+dy*Math.cos(b); const u=k.up.x, d=k.dark.x; k.h.scale.set(1+u*.035,1+u*.035,1+u*.6); k.h.position.z=u*.03; k.icon.scale.setScalar(1+u*.20); k.shade.scale.setScalar(1+u*.20); k.mat.color.copy(k.c).multiplyScalar(1-d*.62); k.mat.emissiveIntensity=k.lit*(1-d)+u*.10; k.icon.material.color.setScalar(1-d*.5); });
  }
  // the winner rises, and the light goes off everybody else
  crown(i){ this.wells.forEach((k,j)=>{ if(i===j){ k.up.t=1; k.up.v=9; } else k.dark.t=1; }); }
}
