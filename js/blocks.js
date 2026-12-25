// Number blocks: beech cubes that take a coat of the game's colour. They sit where the buttons are, jump to where they're needed, and land with a knock.
import { T, V3, block } from './turning.js';
import { dress, lin } from './figures.js';
import { Spring } from './moves.js';
const PI=Math.PI, WOOD=['#F0CDA0','#C99560'], CELL=256, ease=s=>s*s*(3-2*s);
let plates=null, cube=null, slab=null, shade=null;
// the ten numbers, painted once
function digits(){ if(plates) return plates; return plates=[0,1].map(k=>{ const c=document.createElement('canvas'); c.width=CELL*4; c.height=CELL*2; const g=c.getContext('2d'); g.font=`800 ${CELL*.92}px Funnel, sans-serif`; g.textAlign='center'; g.textBaseline='alphabetic'; for(let i=0;i<8&&k*8+i<10;i++){ const t=String(k*8+i), m=g.measureText(t); g.fillText(t,(i%4+.5)*CELL+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(Math.floor(i/4)+.5)*CELL+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2); } const t=new T.CanvasTexture(c); t.anisotropy=4; t.minFilter=T.LinearMipmapLinearFilter; return t; }); }
const rested=g=>{ const p=g.attributes.position, r=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ r[i*3]=p.getX(i); r[i*3+1]=p.getY(i)+.5; r[i*3+2]=p.getZ(i); } g.setAttribute('rest',new T.BufferAttribute(r,3)); return g; };
function shadow(){ if(shade) return shade; const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.filter='blur(9px)'; g.fillStyle='#000'; g.beginPath(); g.roundRect(26,26,76,76,18); g.fill(); return shade=new T.CanvasTexture(c); }

class Block{
  constructor(set,n,o){ this.set=set; this.n=n; this.o=o; const flat=n==null; cube||=rested(block(1,1,1,.15)); slab||=rested(block(1,1,.7,.24));
    this.u={uLevel:{value:-1},uSeed:{value:((n??3)*.137+(set.made=(set.made||0)+1)*.291)%1},uMetal:{value:0},uPaint:{value:lin('#fff')},uInk:{value:lin('#1E120A')},uInkP:{value:lin('#fff')},uWoodA:{value:lin(WOOD[0])},uWoodB:{value:lin(WOOD[1])},uGlow:{value:0},uFace:{value:flat?0:1},uAtlas:{value:flat?null:digits()[n>>3]},uCell:{value:new T.Vector2((n??0)%4,Math.floor((n??0)%8/4))},uFaceBox:{value:new T.Vector4(0,.42,.74,.74)},uDeep:{value:-99}};
    this.g=new T.Mesh(flat?slab:cube,dress(new T.MeshPhysicalMaterial({roughness:.56,metalness:0,clearcoat:1,clearcoatRoughness:.05}),this.u)); this.g.castShadow=this.g.receiveShadow=false;
    this.sh=new T.Mesh(new T.PlaneGeometry(1.68,1.68),new T.MeshBasicMaterial({map:shadow(),transparent:true,depthWrite:false,opacity:.42,toneMapped:false})); this.sh.renderOrder=-5;
    this.press=new Spring(0,420,19); this.big=new Spring(0,210,17); this.big.t=1; this.lvl=new Spring(-.06,60,15); this.wob=new Spring(0,170,7); this.rot=[0,0,0]; this.wait=o.delay||0; this.age=0; this.at=V3(0,0,0); this.size=.1; this.state=o.el?'pin':'stand'; this.g.visible=this.sh.visible=false; }
  dye(tone,delay=0,to){ this.dip={tone,left:delay,to:to??(this.n==null?1.3:.80)}; return this; }
  paint(t){ this.tone=t; this.u.uPaint.value=lin(t.p||t.c); this.u.uInkP.value=lin(t.on); this.u.uMetal.value=(t.metal||0)*(this.n==null?.10:.34); }
  // off the button, over and over, and down on its mark at (x,z)
  leap(x,z,{size=.86,t=.52,up=1.25,then}={}){ this.path={p:this.at.clone(),s0:this.size,x,z,s1:size,t,up,s:0,then}; this.state='fly'; this.sh.visible=false; this.g.castShadow=this.g.receiveShadow=true; return this; }
  // knocked over and away
  tumble(dir=1){ this.state='fall'; this.v=[dir*(1.4+Math.random()),3.4+Math.random()*1.2,1.2+Math.random()]; this.w=[4+Math.random()*3,Math.random()*3,-dir*(4+Math.random()*4)]; this.end=1.15; return this; }
  no(){ this.wob.v+=9; return this; }
  leave(){ if(!this.off){ this.off=true; this.big.t=0; this.big.k=420; this.big.c=34; } }
  update(dt){ if((this.wait-=dt)>0) return true; this.age+=dt; const n=Math.max(1,Math.ceil(dt/.009)); for(let i=0;i<n;i++) [this.press,this.big,this.lvl,this.wob].forEach(s=>s.step(dt/n)); const S=this.set.stage;
    if(this.dip&&(this.dip.left-=dt)<=0){ if(this.tone!==this.dip.tone){ this.paint(this.dip.tone); this.lvl.x=-.06; this.lvl.v=0; } this.lvl.t=this.dip.to; this.dip=null; this.press.v+=5; } this.u.uLevel.value=this.lvl.x;
    const el=this.o.el; if(el&&this.state==='pin'){ if(!this.off&&(!el.isConnected||el.closest('.leave'))) this.leave(); const r=el.getBoundingClientRect(); if(r.width){ const w=S.world(r.left+r.width/2,r.top+r.height/2,this.o.z||0), size=Math.min(r.width,r.height)*(this.o.fill||.9)/w.k; this.wx=this.n==null?r.width/r.height*.96:1; this.size=size; this.at.set(w.x,w.y-size*.03,this.o.z||0); }
      if(this.drop){ const d=this.drop; d.vy-=26*dt; d.y+=d.vy*dt; d.r+=d.vr*dt; if(d.y<=0){ d.y=0; if(d.n++<2&&d.vy<-1.6){ d.vy*=-.34; d.vr=0; this.press.v+=Math.min(6,-d.vy*2); this.o.knock?.(d.n); } else { this.press.v+=1.5; this.drop=null; } } if(d.n) d.r+=(0-d.r)*Math.min(1,dt*18); this.at.y+=d.y; this.rot[0]=d.r; this.rot[2]=d.r*.35; } else this.rot=[0,0,0]; }
    else if(this.state==='fly'){ const p=this.path; p.s=Math.min(1,p.s+dt/p.t); const s=p.s, e=ease(s); this.size=p.s0+(p.s1-p.s0)*e; this.at.set(p.p.x+(p.x-p.p.x)*s,p.p.y+(p.s1/2-p.p.y)*s+4*p.up*s*(1-s),p.p.z+(p.z-p.p.z)*s+3.2*s*(1-s)); this.rot=[-2*PI*e,.5*Math.sin(s*PI),(p.x-p.p.x)*-.10*Math.sin(s*PI)]; if(s>=1){ this.state='stand'; this.rot=[0,0,0]; this.press.v+=7.5; p.then?.(); } }
    else if(this.state==='fall'){ this.v[1]-=15*dt; this.at.x+=this.v[0]*dt; this.at.y+=this.v[1]*dt; this.at.z+=this.v[2]*dt; this.w.forEach((w,i)=>this.rot[i]+=w*dt); const h=this.size*.55; if(this.at.y<h&&this.v[1]<0){ this.at.y=h; this.v[1]*=-.38; this.v[0]*=.7; this.w=this.w.map(w=>w*.55); this.o.thud?.(); } if((this.end-=dt)<0) this.leave(); }
    else if(this.jump){ this.jump.v-=15*dt; this.jump.y+=this.jump.v*dt; if(this.jump.y<=0){ this.jump=null; this.press.v+=5; } this.at.y=this.size/2+(this.jump?.y||0); }
    const sq=this.press.x, b=Math.max(.0001,this.big.x)*this.size, sy=1-sq*.30, sx=1+sq*.14, stands=this.state==='stand'; this.g.visible=true; this.g.position.set(this.at.x,this.at.y-(stands?b*(1-sy)/2:0),this.at.z-(this.state==='pin'?sq*b*.35:0)); this.g.scale.set(b*sx*(this.wx||1),b*sy,b*sx); this.g.rotation.set(this.rot[0],this.rot[1],this.rot[2]+this.wob.x*.35);
    this.sh.visible=this.state==='pin'; if(this.sh.visible){ const up=this.drop?.y||0; this.sh.position.set(this.at.x+b*.05,this.at.y-up-b*.10,this.at.z-b*.5); this.sh.scale.set(b*(this.wx||1),b,1); this.sh.material.opacity=.42/(1+up*2.2)*Math.min(1,this.big.x); }
    return !(this.off&&this.big.x<.03); }
}
export class Blocks{
  constructor(stage){ this.stage=stage; this.all=[]; }
  add(n,o={}){ const b=new Block(this,n,o); this.all.push(b); this.stage.scene.add(b.g,b.sh); return b; }
  // dropped in from above, turning as they come, to where el is
  fallTo(el,n,o={}){ const b=this.add(n,{el,...o}); b.big.x=1; b.drop={y:o.height||4,vy:-2,r:o.turn||-7.2,vr:9,n:0}; return b; }
  clear(){ this.all.forEach(b=>b.leave()); }
  update(dt){ this.all=this.all.filter(b=>{ if(b.update(dt)) return true; this.stage.scene.remove(b.g,b.sh); b.g.material.dispose(); b.sh.geometry.dispose(); b.sh.material.dispose(); return false; }); }
}
