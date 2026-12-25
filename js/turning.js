// The workshop: every shape starts here, as lathe turnings, rods and sawn blocks.
import * as T from '../vendor/three.module.min.js';
export { T };
export const V2=(x,y)=>new T.Vector2(x,y), V3=(x,y,z)=>new T.Vector3(x,y,z), TAU=Math.PI*2;
const bare=g=>{ g.deleteAttribute('uv'); return g; };
// profile: [r,y] points joined by a smooth curve; a third value of 1 marks a crisp turned edge
export function turned(profile, seg=44, steps=7){
  const runs=[]; let run=[profile[0]];
  for(let i=1;i<profile.length;i++){ run.push(profile[i]); if(profile[i][2]&&i<profile.length-1){ runs.push(run); run=[profile[i]]; } }
  runs.push(run);
  const pts=[];
  runs.forEach((r,ri)=>{
    if(r.length<3){ if(ri===0) pts.push(V2(r[0][0],r[0][1])); pts.push(V2(r[1][0],r[1][1])); return; }
    const c=new T.SplineCurve(r.map(p=>V2(p[0],p[1]))), P=c.getPoints((r.length-1)*steps);
    if(ri) P.shift(); P.forEach(p=>{ p.x=Math.max(0,p.x); pts.push(p); });
  });
  return bare(new T.LatheGeometry(pts,seg));
}
export const ball=(r,w=28,h=20)=>bare(new T.SphereGeometry(r,w,h));
export const ring=(R,r,a=12,b=48,arc=TAU)=>bare(new T.TorusGeometry(R,r,a,b,arc));
export const rod=(a,b,r0,r1,seg=10)=>{
  const d=b.clone().sub(a), g=bare(new T.CylinderGeometry(r1,r0,d.length(),seg,1));
  g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize())));
  g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2); return g;
};
export const pipe=(pts,r0,r1,n=30,m=14)=>{ // a bent, tapering rod with round ends
  const c=new T.CatmullRomCurve3(pts), F=c.computeFrenetFrames(n,false), P=[],I=[];
  for(let i=0;i<=n;i++){ const t=i/n, p=c.getPointAt(t), r=typeof r0==='function'?r0(t):r0+(r1-r0)*t; for(let j=0;j<=m;j++){ const a=j/m*TAU, x=Math.cos(a)*r, y=Math.sin(a)*r, N=F.normals[i],B=F.binormals[i]; P.push(p.x+N.x*x+B.x*y,p.y+N.y*x+B.y*y,p.z+N.z*x+B.z*y); } }
  for(let i=0;i<n;i++) for(let j=0;j<m;j++){ const a=i*(m+1)+j,b=a+1,d=a+m+1,e=d+1; I.push(a,d,b,b,d,e); }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); return g;
};
// a sheet given by f(u,v) -> [x,y,z]; thick > 0 gives it a back and an edge
export function sheet(f,nu,nv,thick=0,closeU=false){
  const make=(off,flip)=>{ const P=[],I=[]; for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) P.push(...f(i/nu,j/nv));
    for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1; flip?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c); }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals();
    if(closeU){ const N=g.attributes.normal; for(let j=0;j<=nv;j++){ const a=j*(nu+1),b=a+nu,v=V3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize(); N.setXYZ(a,v.x,v.y,v.z); N.setXYZ(b,v.x,v.y,v.z); } }
    if(off){ const p=g.attributes.position,N=g.attributes.normal; for(let i=0;i<p.count;i++) p.setXYZ(i,p.getX(i)+N.getX(i)*off,p.getY(i)+N.getY(i)*off,p.getZ(i)+N.getZ(i)*off); }
    return g; };
  if(!thick) return make(0,false);
  const A=make(0,false), B=make(thick,true), n=(nu+1)*nv, P=[],I=[]; // rim along v=1
  for(let i=0;i<=nu;i++){ const a=A.attributes.position,b=B.attributes.position,k=n+i; P.push(a.getX(k),a.getY(k),a.getZ(k),b.getX(k),b.getY(k),b.getZ(k)); }
  for(let i=0;i<nu;i++){ const a=i*2; I.push(a,a+2,a+1,a+1,a+2,a+3); }
  const R=new T.BufferGeometry(); R.setAttribute('position',new T.Float32BufferAttribute(P,3)); R.setIndex(I); R.computeVertexNormals();
  return merge([A,B,R]);
}
// a sawn block: a flat outline with rounded-over edges
export function sawn(shape,depth,bevel=.02,curve=14){ const g=bare(new T.ExtrudeGeometry(shape,{depth:Math.max(.001,depth-bevel*2),bevelEnabled:true,bevelSize:bevel,bevelOffset:-bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:curve})); g.translate(0,0,-depth/2+bevel); return g; }
export function outline(pts,closed=true){ const s=new T.Shape(); const c=new T.SplineCurve([...pts,pts[0]].map(p=>V2(p[0],p[1]))); s.setFromPoints(c.getPoints(pts.length*8)); return s; }
export function rrect(w,h,r,cx=0,cy=0){ const s=new T.Shape(), x=cx-w/2,y=cy-h/2; s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.absarc(x+w-r,y+r,r,-Math.PI/2,0); s.lineTo(x+w,y+h-r); s.absarc(x+w-r,y+h-r,r,0,Math.PI/2); s.lineTo(x+r,y+h); s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI); s.lineTo(x,y+r); s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5); return s; }
export const block=(w,h,d,r=.03)=>sawn(rrect(w,h,r),d,Math.min(r*.7,d*.3),6);
export function merge(list){
  let nv=0, ni=0; list.forEach(g=>{ if(!g.index){ const n=g.attributes.position.count, ix=new Uint32Array(n); for(let i=0;i<n;i++) ix[i]=i; g.setIndex(new T.BufferAttribute(ix,1)); } nv+=g.attributes.position.count; ni+=g.index.count; });
  const p=new Float32Array(nv*3), n=new Float32Array(nv*3), ix=new Uint32Array(ni); let o=0, q=0;
  list.forEach(g=>{ p.set(g.attributes.position.array,o*3); n.set(g.attributes.normal.array,o*3); const a=g.index.array; for(let i=0;i<a.length;i++) ix[q+i]=a[i]+o; o+=g.attributes.position.count; q+=a.length; });
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(p,3)); g.setAttribute('normal',new T.BufferAttribute(n,3)); g.setIndex(new T.BufferAttribute(ix,1)); return g;
}
export const place=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{ g.applyMatrix4(new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),Array.isArray(s)?V3(...s):V3(s,s,s))); return g; };
export const bend=(g,f)=>{ const p=g.attributes.position; for(let i=0;i<p.count;i++){ const q=f(p.getX(i),p.getY(i),p.getZ(i)); p.setXYZ(i,q[0],q[1],q[2]); } g.computeVertexNormals(); return g; };
export const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// a wood shaving: a ribbon that curls in on itself
export function shaving(turns=1.6,R=.09,w=.05,end=.35,n=22){
  const P=[],I=[]; for(let i=0;i<=n;i++){ const t=i/n, a=t*turns*TAU, r=R*(1-(1-end)*t), y=(t-.5)*w*1.5, ww=w*(.45+.55*Math.sin(Math.PI*(.12+.76*t))); P.push(Math.cos(a)*r,y-ww/2,Math.sin(a)*r,Math.cos(a)*r*1.0,y+ww/2,Math.sin(a)*r); }
  for(let i=0;i<n;i++){ const a=i*2; I.push(a,a+1,a+2,a+1,a+3,a+2); } const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
