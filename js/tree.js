// The workshop at Christmas: a turned tree dipped in green gloss, hung with baubles in everybody's colours, and snow coming down.
import { T, turned, ball, merge, place, sawn, outline, V3, TAU } from './turning.js';
import { MATS, dress, lin } from './figures.js';

const N=5, RIM=[1.14,.94,.74,.54,.34], FOOT=.46, UP=.60, TOP=FOOT+N*UP-.02; // five skirts, each sitting on the one below
export const TREE=TOP+.50; // how tall it stands, star and all
const RING=[9,8,6,5,3], TINTS=['#FF2E43','#FFC42E','#1D8CFF','#FF4FA0','#FF7A1A','#FFFFFF','#8A4DFF','#22D3C5'];
const soft=()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const q=c.getContext('2d'), g=q.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'#fff'); g.addColorStop(.34,'rgba(255,255,255,.86)'); g.addColorStop(1,'rgba(255,255,255,0)'); q.fillStyle=g; q.fillRect(0,0,64,64); return new T.CanvasTexture(c); };
// how wide the tree is at a point part way up one skirt
const slope=(i,k)=>{ const a=RIM[i], b=i<N-1?RIM[i+1]*.60:.03; return b+(a-b)*Math.pow(1-k,1.35); };

export class Tree{
  constructor(){
    const g=this.g=new T.Group(), P=[[0,0],[.50,0,1],[.52,.03],[.50,.085,1],[.20,.11,1],[.15,.17],[.14,FOOT+.05,1]];
    for(let i=0;i<N;i++){ const y=FOOT+i*UP, r=RIM[i]; P.push([r*.62,y+.045,1],[r-.055,y-.004],[r-.012,y+.012],[r,y+.055]); for(const k of [.22,.44,.66,.84]) P.push([slope(i,k),y+.05+k*(UP-.02)]); P.push(i<N-1?[RIM[i+1]*.60,y+UP+.03,1]:[.012,y+UP-.02,1]); }
    P.push([0,TOP]);
    const geo=turned(P,56,4); geo.setAttribute('rest',geo.attributes.position.clone());
    const u=this.u={uLevel:{value:TOP-.32},uSeed:{value:.62},uMetal:{value:0},uPaint:{value:lin('#0B8F3A')},uInk:{value:lin('#000')},uInkP:{value:lin('#000')},uGlow:{value:0},uFace:{value:0},uAtlas:{value:null},uCell:{value:new T.Vector2()},uFaceBox:{value:new T.Vector4(0,0,1,1)},uWoodA:{value:lin('#F0CDA0')},uWoodB:{value:lin('#C99560')}};
    const body=new T.Mesh(geo,dress(new T.MeshPhysicalMaterial({roughness:.56,clearcoat:1,clearcoatRoughness:.05}),u)); g.add(body);
    // the star: sawn, gilded, standing on the point
    const pts=[...Array(10)].map((_,i)=>{ const a=i/10*TAU, r=i%2?.115:.262; return [Math.sin(a)*r,Math.cos(a)*r]; }), sh=new T.Shape(); pts.forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));
    const star=this.star=new T.Mesh(sawn(sh,.10,.035,2),new T.MeshPhysicalMaterial({color:'#FFD24A',metalness:.55,roughness:.26,clearcoat:.8,clearcoatRoughness:.08,emissive:'#B36B00',emissiveIntensity:.55})); star.position.y=TOP+.205; g.add(star);
    // baubles hang from the rim of each skirt
    const spots=[]; RING.forEach((n,i)=>{ for(let j=0;j<n;j++){ const a=(j+(i%2)*.5+.18)/n*TAU, r=RIM[i]-.035; spots.push([Math.sin(a)*r,FOOT+i*UP-.055,Math.cos(a)*r,.092-.007*i]); } });
    const B=this.baubles=new T.InstancedMesh(ball(1,20,14),new T.MeshPhysicalMaterial({color:'#fff',roughness:.16,clearcoat:1,clearcoatRoughness:.04,metalness:.15}),spots.length), m=new T.Matrix4(), q=new T.Quaternion(); spots.forEach(([x,y,z,r],i)=>{ m.compose(V3(x,y,z),q,V3(r,r,r)); B.setMatrixAt(i,m); }); B.frustumCulled=false; g.add(B);
    const caps=new T.Mesh(merge(spots.map(([x,y,z,r])=>place(ball(1,8,6),x,y+r*.96,z,0,0,0,[r*.30,r*.24,r*.30]))),MATS.gold); g.add(caps);
    // two strings of lights, winding up it, that take it in turns
    const S=[[],[]]; for(let k=0;k<54;k++){ const t=k/54, yy=t*N, i=Math.min(N-1,Math.floor(yy)), f=.16+.66*(yy-i), a=t*TAU*6.2, r=slope(i,f)+.012; S[k%2].push(V3(Math.sin(a)*r,FOOT+i*UP+.05+f*(UP-.02),Math.cos(a)*r)); }
    const dot=soft(); this.lights=S.map(L=>{ const b=new T.Mesh(merge(L.map(p=>place(ball(1,10,8),p.x,p.y,p.z,0,0,0,.026))),new T.MeshStandardMaterial({color:'#FFF1C9',emissive:'#FFDF8A',emissiveIntensity:1,roughness:.4})); g.add(b);
      const h=new T.Points(new T.BufferGeometry().setFromPoints(L.map(p=>p.clone().multiplyScalar(1).add(V3(p.x*.03,0,p.z*.03)))),new T.PointsMaterial({color:'#FFD98A',map:dot,size:1.35,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})); h.frustumCulled=false; g.add(h); return [b.material,h.material]; });
    [body,star,B].forEach(x=>{ x.castShadow=true; x.receiveShadow=x===body; }); this.paint(); this.k=0; this.v=0; this.size=1; g.scale.setScalar(.001);
  }
  paint(cols=[]){ const C=[...new Set([...cols,...TINTS])], c=new T.Color(), n=Math.max(cols.length,5); for(let i=0;i<this.baubles.count;i++) this.baubles.setColorAt(i,c.set(C[(i*3+Math.floor(i/7))%n])); this.baubles.instanceColor.needsUpdate=true; }
  update(dt,t){ // up it comes, with a bit of a bounce
    const n=Math.max(1,Math.ceil(dt/.01)), h=dt/n; for(let i=0;i<n;i++){ this.v+=((this.gone?0:1)-this.k)*110*h-this.v*13*h; this.k+=this.v*h; }
    if(this.gone&&this.k<.02) return false; const k=Math.max(.001,this.k)*this.size; this.g.scale.set(k,k*(1+this.v*.012),k); this.star.rotation.y=Math.sin(t*.9)*.5;
    this.lights.forEach(([b,p],i)=>{ const w=.5+.5*Math.sin(t*2.1+i*Math.PI); b.emissiveIntensity=.35+1.1*w; p.opacity=.10+.55*w; }); return true;
  }
}

export class Snow{
  constructor(n=110){ this.n=n; const p=this.p=new Float32Array(n*3), s=new Float32Array(n); this.f=[...Array(n)].map((_,i)=>{ s[i]=.45+Math.random()*Math.random()*1.3; return {x:Math.random(),y:Math.random(),z:-2.6+Math.random()*4,v:.30+s[i]*.30,a:Math.random()*TAU,w:.03+Math.random()*.06}; });
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage)); g.setAttribute('aS',new T.BufferAttribute(s,1)); const m=this.m=new T.PointsMaterial({color:'#fff',map:soft(),size:.74,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
    m.onBeforeCompile=x=>{ x.vertexShader=x.vertexShader.replace('#include <common>','#include <common>\nattribute float aS;').replace('gl_PointSize = size;','gl_PointSize = size*aS;'); }; this.g=new T.Points(g,m); this.g.frustumCulled=false; this.g.renderOrder=5; this.o=0; }
  // fills whatever the phone can see: box is [left, right, floor, top]
  update(dt,t,on,[l,r,b,h]){ this.o+=((on?1:0)-this.o)*Math.min(1,dt*(on?1.1:4)); this.m.opacity=.92*this.o; if(!on&&this.o<.01) return false; const W=r-l+1, H=h-b+.4;
    this.f.forEach((f,i)=>{ f.y-=f.v*dt/H; if(f.y<0){ f.y+=1; f.x=Math.random(); } this.p[i*3]=l-.5+f.x*W+Math.sin(t*.7+f.a)*f.w*3; this.p[i*3+1]=b+f.y*H; this.p[i*3+2]=f.z; }); this.g.geometry.attributes.position.needsUpdate=true; return true; }
}
