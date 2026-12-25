// The name, sawn out of beech and dipped letter by letter.
import { T,V3,sawn } from './turning.js';
import { dress, lin } from './figures.js';
import { Spring } from './moves.js';
import { LETTERS } from './letters.js';
const ROWS=['Colour','Me','Clever'], EM=.86, TRACK=-.022, LEAD=.80;
export class Logo{
  constructor(cols){
    this.root=new T.Group(); this.L=[]; let n=0; this.w=0;
    ROWS.forEach((row,ri)=>{ let x=0; for(const ch of row){ const G=LETTERS[ch], shapes=this.shape(G.d), geo=sawn(shapes,.20,.022,10); geo.scale(EM,EM,EM);
        const p=geo.attributes.position, rest=new Float32Array(p.count*3), low=0; for(let i=0;i<p.count;i++){ rest[i*3]=p.getX(i)+n*1.37; rest[i*3+1]=p.getY(i)+3; rest[i*3+2]=p.getZ(i); } geo.setAttribute('rest',new T.BufferAttribute(rest,3));
        const c=cols[n%cols.length], u={uLevel:{value:3-.4},uSeed:{value:(n*.37)%1},uMetal:{value:0},uPaint:{value:lin(c)},uInk:{value:lin('#000')},uInkP:{value:lin('#000')},uGlow:{value:0},uFace:{value:0},uAtlas:{value:null},uCell:{value:new T.Vector2()},uFaceBox:{value:new T.Vector4(0,0,1,1)},uWoodA:{value:lin('#F3D3A8')},uWoodB:{value:lin('#CC9A66')}};
        const m=new T.Mesh(geo,dress(new T.MeshPhysicalMaterial({roughness:.54,clearcoat:1,clearcoatRoughness:.05}),u)); m.castShadow=false; m.receiveShadow=true; const g=new T.Group(); g.position.set(x*EM,-ri*LEAD*EM,0); m.position.x=0; g.add(m); this.root.add(g);
        this.L.push({g,m,u,home:g.position.clone(),mid:G.w*EM/2,y:new Spring(0,150,11.5),r:new Spring(0,130,9),lvl:new Spring(0,40,9),fill:[.34,.52,.27,.45,.60,.38,.44,.30,.58,.36,.50,.26,.42,.55][n]}); x+=G.w+TRACK; n++; } this.w=Math.max(this.w,x*EM); });
    this.h=(LEAD*2+.72)*EM; this.clock=0; this.queue=[];
  }
  shape(d){ const P=new T.ShapePath(); let cur=[0,0]; d.forEach(([k,...a])=>{ if(k==='M') P.moveTo(...a); else if(k==='L') P.lineTo(...a); else if(k==='Q') P.quadraticCurveTo(...a); else if(k==='C') P.bezierCurveTo(...a); else if(k==='Z') P.currentPath.closePath(); }); return P.toShapes(false); }
  drop(){ this.L.forEach((l,i)=>{ l.y.x=l.y.t=5.5; l.y.v=0; l.r.x=(i%2?1:-1)*.5; l.lvl.x=l.lvl.t=-.06; }); this.queue=this.L.map((l,i)=>[this.clock+.10+i*.055,()=>{ l.y.t=0; l.r.t=0; }]).concat(this.L.map((l,i)=>[this.clock+1.15+i*.05,()=>{ l.lvl.t=l.fill; }])); return this; }
  settle(){ this.L.forEach(l=>{ l.y.x=l.y.t=0; l.r.x=l.r.t=0; l.lvl.x=l.lvl.t=l.fill; }); return this; }
  nudge(i){ const l=this.L[i]; if(!l) return; l.y.v+=3.4; l.r.v+=(Math.random()-.5)*7; l.lvl.t=Math.min(.95,l.lvl.t>.8?.2:l.lvl.t+.2); }
  update(dt){ this.clock+=dt; while(this.queue.length&&this.queue[0][0]<=this.clock) this.queue.shift()[1](); const n=Math.max(1,Math.ceil(dt/.01)); this.L.forEach((l,i)=>{ for(let k=0;k<n;k++){ l.y.step(dt/n); l.r.step(dt/n); l.lvl.step(dt/n); } if(l.y.x<0&&l.y.t===0&&l.y.v<-1.2){ l.y.v*=-.34; l.y.x=0; } l.g.position.set(l.home.x,l.home.y+l.y.x,l.home.z); l.m.rotation.z=l.r.x*.35; l.m.position.set(0,0,0); l.u.uLevel.value=3+l.lvl.x*EM; }); }
}
