// The pieces: turned beech, dipped in gloss paint.
import { T,V3,TAU,turned,ball,ring,merge,place } from './turning.js';
import { faceAtlas, faceCell, eyesOf } from './faces.js';
import { HEADS } from './heads.js';
import { castById } from './cast.js';
export { T };
const lin=h=>new T.Color(h);

/* ---------- wood and paint ---------- */
const PRE=`
varying vec3 vRest; varying vec3 vNo; varying float vWy;
uniform float uDeep, uLevel, uFace, uSeed, uGlow, uMetal; uniform vec3 uPaint, uInk, uInkP, uWoodA, uWoodB; uniform sampler2D uAtlas; uniform vec2 uCell; uniform vec4 uFaceBox;
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float edgeOf(vec3 r){ return uLevel+(n3(vec3(r.xz*5.5,uSeed*7.))-.5)*.050+(n3(vec3(r.xz*15.,uSeed*3.))-.5)*.020-r.y; }
// a thick lip where the paint stops, and how steeply it rises over the width of one dot
float lipAt(float e){ return smoothstep(0.,.010,e)*(1.-.42*smoothstep(.014,.060,e))*.016; }
float gPaint=0.;
`;
const COLOR=`
if(vWy<uDeep) discard; // nothing shows below the floor: that part is in the tin
{
  vec3 q=vRest+vec3(uSeed*3.1,0.,uSeed*1.7);
  float warp=n3(q*vec3(2.4,.55,2.4))*.9+n3(q*vec3(5.,1.1,5.))*.28;
  float rings=smoothstep(-.75,.95,sin((length(q.xz-vec2(1.35+uSeed,.6))*26.+warp*9.)));
  float fibre=n3(q*vec3(62.,3.2,62.));
  float fleck=smoothstep(.71,.84,n3(q*vec3(46.,10.,46.)+9.));
  vec3 wood=mix(uWoodA,uWoodB,rings*.46+fibre*.30);
  wood*=1.-fleck*.20; wood*=.95+.10*n3(q*1.7);
  float e=edgeOf(vRest), aa=max(fwidth(vRest.y)*.9,.0015);
  gPaint=smoothstep(-aa,aa,e);
  float soak=smoothstep(-.022,0.,e)*(1.-gPaint);           // paint creeps into the grain just above the line
  wood=mix(wood,wood*mix(vec3(1.),uPaint*1.25,.55),soak*.75);
  vec3 col=mix(wood,uPaint,gPaint);
  if(uFace>.5 && vNo.z>.02){
    vec2 f=(vRest.xy-uFaceBox.xy)/uFaceBox.zw+.5;
    if(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.){
      vec4 t=texture2D(uAtlas,vec2((uCell.x+clamp(f.x,.004,.996))*.25,1.-(uCell.y+1.-clamp(f.y,.004,.996))*.5));
      float k=1./max(t.a,.01); vec3 dab=mix(mix(uInk,uInkP,gPaint),vec3(.93,.91,.87),clamp(t.r*k,0.,1.)); dab=mix(dab,vec3(.19,.012,.018),clamp((t.g-t.r)*k,0.,1.)); col=mix(col,dab,t.a);
    }
  }
  diffuseColor.rgb=col;
}
`;
function dress(mat,u){
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uDeep:{value:-.004}},u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 rest; varying vec3 vRest; varying vec3 vNo; varying float vWy;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=rest; vNo=normal; vWy=(modelMatrix*vec4(position,1.)).y;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+PRE)
      .replace('#include <color_fragment>',COLOR)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,mix(.20,.30,uMetal),gPaint);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=gPaint*uMetal*.92;')
      .replace('#include <normal_fragment_maps>',`
        { float e=edgeOf(vRest);
          float w=max(.0016,fwidth(e)*.8), rise=(lipAt(e+w)-lipAt(e-w))/(2.*w);
          vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1);
          vec3 nn=abs(det)*normal-sign(det)*rise*(dFdx(e)*r1+dFdy(e)*r2); float nl=dot(nn,nn); if(nl>1e-24) normal=nn*inversesqrt(nl); }`)
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=mix(vec3(1.,.82,.52)*.8,uPaint,gPaint)*uGlow;')
      // full gloss at the very rim would mirror a dark room that isn’t there, hence the F90
      .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=gPaint; material.clearcoatF90=.30;\n#endif');
  };
  mat.customProgramCacheKey=()=>'dip6'; return mat;
}
const M={
  mouth:new T.MeshPhysicalMaterial({color:'#3A0D16',roughness:.62}), tongue:new T.MeshPhysicalMaterial({color:'#D9576E',roughness:.34,clearcoat:.6,clearcoatRoughness:.25}),
  ink:new T.MeshPhysicalMaterial({color:'#17130F',roughness:.34,clearcoat:.8,clearcoatRoughness:.2}),
  gold:new T.MeshPhysicalMaterial({color:'#FFC42E',metalness:.78,roughness:.24,clearcoat:.8,clearcoatRoughness:.08,emissive:'#8A4E00',emissiveIntensity:.30}),
  card:new T.MeshStandardMaterial({color:'#FBF5E8',roughness:.55}),
};

/* ---------- the parts every piece shares ---------- */
const G={};
function shared(){
  if(G.body) return;
  G.body=turned([[0,.27],[.16,.275],[.275,.32],[.325,.44],[.318,.58],[.272,.73],[.212,.865],[.165,.945,1],[.150,.952],[.150,.966,1],[.168,.974],[.150,1.005],[.06,1.03],[0,1.032]]);
  G.leg=turned([[0,-.02],[.082,-.01],[.092,.06],[.088,.16],[.098,.27],[.10,.33],[0,.34]],24).translate(0,-.33,0);
  const foot=ball(1,30,20), p=foot.attributes.position; // flat-soled clog
  for(let i=0;i<p.count;i++) if(p.getY(i)<-.35) p.setY(i,-.35+(p.getY(i)+.35)*.12);
  foot.computeVertexNormals(); G.foot=place(foot,0,.047,.052,0,0,0,[.128,.130,.182]).translate(0,-.33,0);
  G.upper=turned([[0,.066],[.040,.056],[.066,.016],[.060,-.03],[.046,-.08],[.045,-.16],[.056,-.200],[.040,-.232],[0,-.240]],22);
  G.lower=turned([[0,.044],[.036,.034],[.050,.002],[.043,-.05],[.045,-.13],[.056,-.175],[.046,-.198],[0,-.204]],22);
  G.hand=merge([place(ball(.095,26,18),0,-.262,0,0,0,0,[1,1.08,.92]),place(ball(.042,16,12),0,-.235,.086)]);
  G.neck=ball(.115,24,16);
}
const NECK=1.045, SHY=.838, SHX=.268, HIPX=.130, ARM=[.238,.262], DOWN=V3(0,-1,0);
const atlases={};
export class Figure{
  constructor(id){
    shared(); this.id=id; this.tone=this.info=castById[id];
    const def=this.def=HEADS[id](), fs=.80*(def.fs||1);
    this.height=NECK+def.h;
    if(!atlases[id]){ const t=new T.CanvasTexture(faceAtlas(id)); t.anisotropy=4; t.minFilter=T.LinearMipmapLinearFilter; t.onUpdate=()=>{ t.onUpdate=null; t.image.width=t.image.height=0; }; atlases[id]=t; } // the phone's copy is enough; let go of ours
    const U=this.u={ uLevel:{value:-1}, uSeed:{value:(id.charCodeAt(0)*7+id.charCodeAt(1)*3+id.length)%17/17}, uMetal:{value:this.info.metal||0}, uPaint:{value:lin(this.info.p||this.info.c)}, uInk:{value:lin('#1E120A')}, uInkP:{value:lin(this.info.ink)},
      uWoodA:{value:lin('#F0CDA0')}, uWoodB:{value:lin('#C99560')}, uGlow:{value:0}, uAtlas:{value:atlases[id]}, uCell:{value:new T.Vector2()}, uFaceBox:{value:new T.Vector4(0,NECK+def.face[1],fs,fs)} };
    const mk=(face,o={},b={})=>dress(new T.MeshPhysicalMaterial({roughness:.56,metalness:0,clearcoat:1,clearcoatRoughness:.05,...b}),{...U,uFace:{value:face},...o});
    this.glow={value:0};
    const kit={ wood:mk(0), head:mk(1), glow:null, shaving:null, water:null };
    const mat=m=>{ if(M[m]) return M[m]; if(kit[m]) return kit[m];
      if(m==='glow') return kit.glow=mk(0,{uGlow:this.glow},{side:T.DoubleSide});
      if(m==='shaving') return kit.shaving=mk(0,{uWoodA:{value:lin('#EDB65E')},uWoodB:{value:lin('#B97A2C')}},{side:T.DoubleSide});
      if(m==='water') return kit.water=new T.MeshPhysicalMaterial({color:'#2BA9F0',roughness:.08,clearcoat:1,clearcoatRoughness:.03}); };
    this.kit=kit;
    const grp=(p,x=0,y=0,z=0)=>{ const g=new T.Group(); g.position.set(x,y,z); if(p) p.add(g); return g; };
    const mesh=(p,geo,m)=>{ const o=new T.Mesh(geo,m); o.castShadow=true; o.receiveShadow=true; p.add(o); return o; };
    const root=this.root=new T.Group(), hop=this.hop=grp(root), bod=this.bod=grp(hop,0,.30,0);
    this.legs=[-1,1].map(s=>{ const g=grp(hop,s*HIPX,.33,0); mesh(g,G.leg.clone(),kit.wood); mesh(g,G.foot.clone(),kit.wood); return g; });
    mesh(bod,G.body.clone().translate(0,-.30,0),kit.wood);
    this.arms=[-1,1].map(s=>{ const sh=grp(bod,s*SHX,SHY-.30,0), a=grp(sh); a.rotation.z=s*.46; const up=mesh(a,G.upper.clone(),kit.wood); const el=grp(a,0,-ARM[0],0), lo=mesh(el,G.lower.clone(),kit.wood), hand=mesh(el,G.hand.clone(),kit.wood); el.rotation.z=-s*.22; return {s,sh,a,el,up,lo,hand}; });
    const nk=this.neck=grp(bod,0,NECK-.30,0); mesh(nk,G.neck.clone(),kit.wood);
    const hg=this.head=grp(nk); mesh(hg,def.head,kit.head);
    (def.extra||[]).forEach(([g,m])=>mesh(hg,g,mat(m)));
    if(def.top){ const t=grp(hg,def.top.x||0,def.top.y,0); if(def.top.tilt){ t.rotation.x=def.top.tilt[0]; t.rotation.z=def.top.tilt[1]; } this.top=grp(t); mesh(this.top,def.top.geo,kit.wood); }
    if(def.jaw){ this.jaw=grp(hg,0,def.jaw.y,def.jaw.z); mesh(this.jaw,def.jaw.geo.translate(0,-def.jaw.y,-def.jaw.z),kit.wood); (def.jaw.more||[]).forEach(([g,m])=>mesh(this.jaw,g.translate(0,-def.jaw.y,-def.jaw.z),mat(m))); }
    if(def.spin){ const q=def.spin, t=grp(hg,q.m[0],q.m[1],q.m[2]); t.rotation.set(q.m[3],q.m[4],q.m[5]); this.prop=grp(t,...q.at); mesh(this.prop,q.geo,mat(q.mat)); }
    this.crownSpot=grp(hg,0,def.crown??def.h,0);
    root.updateMatrixWorld(true); // where every point sits at rest: grain, paint line and face all key off it
    root.traverse(o=>{ if(!o.isMesh) return; const p=o.geometry.attributes.position, a=new Float32Array(p.count*3), v=V3(0,0,0); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld); a[i*3]=v.x;a[i*3+1]=v.y;a[i*3+2]=v.z; } o.geometry.setAttribute('rest',new T.BufferAttribute(a,3)); });
    this.mood('calm');
  }
  // where each eye is on the wood, found once by looking straight at the face
  eyes(){ if(this._eyes) return this._eyes; const f=this.def, fs=.80*(f.fs||1), e=eyesOf(this.id), ray=new T.Raycaster(), m=new T.Mesh(f.head,new T.MeshBasicMaterial()); return this._eyes=[-1,1].map(s=>{ const x=s*e.x*fs, y=f.face[1]+e.y*fs; ray.set(V3(x,y,3),V3(0,0,-1)); const hit=ray.intersectObject(m)[0]; return {x,y,z:hit?hit.point.z:.3,h:e.h*fs}; }); }
  // hands over the eyes, k from 0 (wherever the arm was) to 1 (covered). The arms grow as long as they need to
  shield(kl,kr){ this.neck.updateMatrix(); this.eyes().forEach((e,i)=>{ const k=Math.max(0,Math.min(1.06,i?kr:kl)), A=this.arms[i], s=A.s, big=Math.max(1.2,Math.min(1.5,e.h/.115)), hr=.095*big, on=1+(big-1)*Math.min(1,k);
      const to=V3(e.x+s*.012,e.y-.004,e.z+hr*.72).applyMatrix4(this.neck.matrix).sub(A.sh.position), D=to.length(), long=Math.max(1,D/((ARM[0]+ARM[1])*.94)), g=1+(long-1)*Math.min(1,k), a=ARM[0]*long, b=ARM[1]*long;
      const along=(a*a-b*b+D*D)/(2*D), out=Math.sqrt(Math.max(0,a*a-along*along)), dir=to.clone().divideScalar(D), pole=V3(s*1,-.55,.35); pole.addScaledVector(dir,-pole.dot(dir)).normalize(); const elbow=dir.clone().multiplyScalar(along).addScaledVector(pole,out);
      const qa=new T.Quaternion().setFromUnitVectors(DOWN,elbow.clone().normalize()), back=elbow.clone().sub(to).normalize(), thumb=V3(-s*.35,.9,-.25); thumb.addScaledVector(back,-thumb.dot(back)).normalize();
      const qb=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(back.clone().cross(thumb),back,thumb)).premultiply(qa.clone().invert());
      A.a.quaternion.slerp(qa,k); A.el.quaternion.slerp(qb,k); const w=1+(on-1)*.8; A.up.scale.set(w,g,w); A.lo.scale.set(w,g,w); A.el.position.y=-ARM[0]*g; A.hand.scale.setScalar(on); A.hand.position.y=-ARM[1]*(g-on); }); }
  mood(m){ if(m===this._mood) return; this._mood=m; const c=faceCell(m); this.u.uCell.value.set(c[0],c[1]); if(this.jaw) this.jaw.rotation.x={happy:.26,laugh:.40,wow:.34,sad:.0,smug:.06}[m]||0; }
  levelFor(f){ return f<=0?-1:f>=1?this.height+.2:.10+(this.height-.10)*f; } // 0 = bare wood, 1 = head to toe
  // in a team, everyone goes in the same paint
  dye(t){ this.tone=t||this.info; const u=this.u, i=this.tone; u.uPaint.value=lin(i.p||i.c); u.uInkP.value=lin(i.ink); u.uMetal.value=i.metal||0; }
  coat(f){ this.climb=null; this.fill=f; this.u.uLevel.value=this.levelFor(f); }
  dispose(twin){ if(!twin){ atlases[this.id]?.dispose(); delete atlases[this.id]; } this.root.traverse(o=>{ if(o.isMesh) o.geometry.dispose(); }); Object.values(this.kit).forEach(m=>m&&m.dispose()); }
}
export function crown(){
  const g=new T.Group(), n=60, m=5, P=[],I=[];
  const top=a=>{ const k=(a/TAU*m)%1; return .085+.115*Math.pow(1-Math.abs(k-.5)*2,.9); };
  [[.250,1],[.226,-1]].forEach(([r,s])=>{ const o=P.length/3; for(let i=0;i<=n*2;i++){ const a=i/(n*2)*TAU, h=top(a), fl=1+.16*h/.2; P.push(Math.sin(a)*r,0,Math.cos(a)*r, Math.sin(a)*r*fl,h,Math.cos(a)*r*fl); } for(let i=0;i<n*2;i++){ const a=o+i*2; s>0?I.push(a,a+2,a+3,a,a+3,a+1):I.push(a,a+3,a+2,a,a+1,a+3); } });
  const o2=(n*2+1)*2; for(let i=0;i<n*2;i++){ const a=i*2, b=o2+i*2; I.push(a+1,a+3,b+3,a+1,b+3,b+1, a,b,b+2,a,b+2,a+2); }
  const band=new T.BufferGeometry(); band.setAttribute('position',new T.Float32BufferAttribute(P,3)); band.setIndex(I); const flat=band.toNonIndexed(); flat.computeVertexNormals();
  const beads=[place(ring(.249,.0145,10,64),0,.012,0,Math.PI/2,0,0)]; for(let i=0;i<m;i++){ const a=(i+.5)/m*TAU; beads.push(ball(.030,16,12).translate(Math.sin(a)*.290,.215,Math.cos(a)*.290)); }
  [flat,merge(beads)].forEach(geo=>{ const x=new T.Mesh(geo,M.gold); x.castShadow=true; g.add(x); });
  return g;
}
// a paper hat out of a cracker: tissue, eight points, a bit crumpled
const tissue={};
export function paperHat(c){
  if(!G.hat){ const n=96, m=8, P=[], I=[], up=a=>{ const k=(a/TAU*m)%1; return .075+.155*(1-Math.abs(k-.5)*2); };
    for(let r=0;r<=4;r++) for(let i=0;i<=n;i++){ const a=i/n*TAU, t=r/4, h=up(a)*t, R=.252+.030*t+.0055*Math.sin(a*m*2+1)*(.4+t)+.0045*Math.sin(a*19+t*7); P.push(Math.sin(a)*R,h+.004*Math.sin(a*13),Math.cos(a)*R); }
    for(let r=0;r<4;r++) for(let i=0;i<n;i++){ const a=r*(n+1)+i, b=a+n+1; I.push(a,a+1,b+1,a,b+1,b); }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setIndex(I); G.hat=g.toNonIndexed(); G.hat.computeVertexNormals(); }
  const m=tissue[c]??=new T.MeshPhysicalMaterial({color:c,roughness:.62,side:T.DoubleSide,emissive:c,emissiveIntensity:.16,sheen:.5,sheenRoughness:.6,sheenColor:new T.Color('#fff')});
  const h=new T.Group(), x=new T.Mesh(G.hat,m); x.castShadow=true; h.add(x); return h;
}
export { M as MATS, dress, lin };
