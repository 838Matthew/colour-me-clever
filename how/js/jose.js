// Jose: a multipoo puppy, three or four months old, carved in honey-stained wood, with a coat of curled shavings.
import { T,V3,TAU,turned,ball,ring,pipe,sawn,rrect,merge,place,bend,seeded,shaving } from './turning.js';
import { dress, lin, MATS } from './figures.js';
import { Spring } from './moves.js';
const PI=Math.PI;
export class Jose{
  constructor(){
    const r=seeded(77), U={uLevel:{value:-9},uSeed:{value:.31},uMetal:{value:0},uPaint:{value:lin('#fff')},uInk:{value:lin('#000')},uInkP:{value:lin('#000')},uGlow:{value:0},uFace:{value:0},uAtlas:{value:null},uCell:{value:new T.Vector2()},uFaceBox:{value:new T.Vector4(0,0,1,1)}};
    const wood=(a,b,o={})=>dress(new T.MeshPhysicalMaterial({roughness:.52,clearcoat:.0,...o}),{...U,uWoodA:{value:lin(a)},uWoodB:{value:lin(b)}});
    const honey=wood('#E8AC5C','#BE7A30'), pale=wood('#F2CE94','#D9A45E'), curlA=wood('#F0AE50','#B5691E',{side:T.DoubleSide,roughness:.46}), curlB=wood('#D98F38','#96521A',{side:T.DoubleSide,roughness:.46});
    this.collar=new T.MeshPhysicalMaterial({color:'#EE2424',roughness:.22,clearcoat:1,clearcoatRoughness:.06});
    const eyeM=new T.MeshPhysicalMaterial({color:'#120C08',roughness:.08,clearcoat:1,clearcoatRoughness:.02}), white=new T.MeshBasicMaterial({color:'#ffffff'}), pink=new T.MeshPhysicalMaterial({color:'#F0708A',roughness:.35,clearcoat:.6});
    const grp=(p,x=0,y=0,z=0)=>{ const g=new T.Group(); g.position.set(x,y,z); if(p) p.add(g); return g; };
    const mesh=(p,geo,m)=>{ const o=new T.Mesh(geo,m); o.castShadow=true; o.receiveShadow=true; p.add(o); return o; };
    // curls scattered over an ellipsoid; keep(dir) says where the coat grows
    const coat=(p,n,c,rad,size,keep=()=>true,mA=curlA,mB=curlB)=>{ const A=[],B=[]; for(let i=0;i<n;i++){ const y=1-2*(i+.5)/n, q=Math.sqrt(1-y*y), a=i*2.39996, d=V3(q*Math.cos(a),y,q*Math.sin(a)); if(!keep(d)) continue;
        const s=size*(.78+.5*r()), g=shaving(1.7+r()*.9,s*.86,s*.58,.42+.25*r(),20); const Q=new T.Quaternion().setFromUnitVectors(V3(1,0,0),d), W=new T.Quaternion().setFromAxisAngle(d,r()*TAU), E=new T.Quaternion().setFromEuler(new T.Euler((r()-.5)*.7,(r()-.5)*.7,(r()-.5)*.7));
        g.applyMatrix4(new T.Matrix4().compose(V3(c[0]+d.x*rad[0],c[1]+d.y*rad[1],c[2]+d.z*rad[2]),W.multiply(Q).multiply(E),V3(1,1,1))); (r()<.62?A:B).push(g); }
      if(A.length) mesh(p,merge(A),mA); if(B.length) mesh(p,merge(B),mB); };
    const root=this.root=new T.Group(), hop=this.hop=grp(root), bod=this.bod=grp(hop,0,.36,-.16); // pivot at the hips
    mesh(bod,place(ball(1,30,22),0,.035,.17,0,0,0,[.205,.200,.315]),honey); coat(bod,300,[0,.035,.17],[.205,.198,.312],.056,d=>d.y>-.72);
    this.legs=[[-.115,.30],[.115,.30],[-.125,-.02],[.125,-.02]].map(([x,z],i)=>{ const front=i<2, g=grp(front?bod:hop,x,front?-.04:.34,front?z:z-.16); const L=.32;
      mesh(g,merge([turned([[0,.02],[.055,.0],[.062,-.10],[.050,-.20],[.056,-L+.05],[0,-L+.03]],20),place(ball(.072,20,14),0,-L+.055,.022,0,0,0,[1,.78,1.22])]),honey); coat(g,40,[0,-.075,0],[.066,.085,.066],.040); coat(g,12,[0,-.235,.0],[.056,.022,.056],.030); return g; });
    const tl=this.tail=grp(bod,0,.13,-.13); mesh(tl,pipe([V3(0,0,0),V3(0,.11,-.07),V3(0,.22,-.05)],.028,.018,16,10),honey); coat(tl,64,[0,.225,-.045],[.060,.070,.060],.050);
    const nk=this.neck=grp(bod,0,.155,.385); this.band=mesh(nk,place(ring(.128,.028,14,40),0,.035,.0,PI/2+.35,0,0),this.collar); mesh(nk,place(turned([[0,-.012],[.046,-.012],[.050,0],[.046,.012],[0,.012]],24),0,-.050,.135,PI/2-.25,0,0),MATS.gold);
    const hd=this.head=grp(nk,0,.215,.055);
    mesh(hd,place(ball(.225,34,26),0,.02,0,0,0,0,[1.06,.98,1]),honey);
    mesh(hd,merge([place(ball(1,28,20),0,-.058,.195,0,0,0,[.105,.078,.110]),place(ball(1,20,14),-.040,-.080,.255,0,0,0,[.052,.046,.046]),place(ball(1,20,14),.040,-.080,.255,0,0,0,[.052,.046,.046])]),pale);
    mesh(hd,place(ball(1,22,16),0,-.018,.300,0,0,0,[.041,.030,.026]),eyeM);
    coat(hd,330,[0,.03,-.01],[.232,.225,.222],.054,d=>!(d.z>.34&&d.y<.50)&&!(d.z>.62&&d.y<.80)&&d.y>-.80);
    coat(hd,16,[0,-.085,.13],[.150,.060,.060],.034,d=>Math.abs(d.x)>.45);       // cheeks
    coat(hd,14,[0,.150,.165],[.105,.040,.050],.040,d=>d.z>-.2);                   // fringe
    this.eyes=[-1,1].map(s=>{ const g=grp(hd,s*.088,.040,.202); mesh(g,ball(.036,22,16),eyeM); const w=mesh(g,ball(.0105,10,8),white); w.position.set(-.012,.014,.030); w.castShadow=false; const w2=mesh(g,ball(.005,8,6),white); w2.position.set(.012,-.012,.032); return g; });
    // a jaw that opens, dark inside; shut, it's tucked up into his chin
    this.jaw=grp(hd,0,-.098,.165); const gum=new T.MeshPhysicalMaterial({color:'#4A0F16',roughness:.4,clearcoat:.5}); mesh(this.jaw,place(ball(1,22,14),0,-.012,.050,0,0,0,[.060,.030,.074]),pale); mesh(this.jaw,place(ball(1,22,14),0,.008,.050,0,0,0,[.052,.026,.066]),gum); mesh(this.jaw,place(ball(1,18,12),0,.022,.062,0,0,0,[.034,.018,.048]),pink); this.jaw.visible=false;
    this.tongue=grp(hd,0,-.118,.225); mesh(this.tongue,place(ball(1,18,12),0,-.022,.026,.5,0,0,[.028,.046,.011]),pink); this.tongue.scale.setScalar(.001);
    this.ears=[-1,1].map(s=>{ const g=grp(hd,s*.195,.115,.0); mesh(g,place(bend(ball(1,24,16),(x,y,z)=>[x*.040+s*.016,y*.145-.115,z*(.085+.018*y)]),0,0,0,0,0,s*.16),honey); coat(g,80,[s*.040,-.130,0],[.050,.140,.088],.044,d=>d.x*s>-.45); return g; });
    this.note=grp(hd,0,-.105,.325); mesh(this.note,place(sawn(rrect(.24,.165,.014),.010,.003,4),0,-.05,0,-.15,0,.05),MATS.card); this.note.visible=false;
    // where every bit of wood sat in the plank, so the grain runs through him
    const grain=()=>{ root.updateMatrixWorld(true); root.traverse(o=>{ if(!o.isMesh||o.geometry.attributes.rest) return; const p=o.geometry.attributes.position,a=new Float32Array(p.count*3),v=V3(0,0,0); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld); a[i*3]=v.x+r()*.0;a[i*3+1]=v.y;a[i*3+2]=v.z; } o.geometry.setAttribute('rest',new T.BufferAttribute(a,3)); }); }; grain();
    this.shop={grp,mesh,coat,wood,grain,r};
    const S=(v,k,c)=>new Spring(v,k,c); this.j={yaw:S(.0,60,12),sit:S(0,90,13),headX:S(0,140,12),headY:S(0,110,12),headZ:S(0,120,10),squash:S(0,320,14),tongue:S(0,120,14),ear:S(0,90,7),flop:S(0,60,5),air:S(0,190,20),paw:S(0,200,20),pitch:S(0,120,16),mouth:S(0,420,24),lean:S(0,70,8.5)}; root.rotation.order='ZYX';
    this.x=0;this.y=0;this.z=0;this.vy=0;this.clock=0;this.gait=0;this.walk=null;this.trot=0;this.wag=1;this.script=[];this.was=-1;this.nod=0;this.nextBlink=2;this.nextTilt=2;this.calm=true;
  }
  set(o){ for(const k in o) this.j[k].t=o[k]; return this; }
  run(l){ this.script=l.map(([t,f])=>[this.clock+t,f]); return this; }
  wear(c){ this.collar.color.set(c); }
  // Christmas: a Santa hat dipped in red, trimmed with white shavings, and a tinsel collar. Made the first time they're wanted
  noel(on=true){ if(!on&&!this.hat) return this; if(!this.hat){ const {grp,mesh,coat,wood,grain,r}=this.shop, red=new T.MeshPhysicalMaterial({color:'#E3121F',roughness:.24,clearcoat:1,clearcoatRoughness:.07}), snowA=wood('#FFFDF6','#EFE6D6',{side:T.DoubleSide,roughness:.5}), snowB=wood('#FBF3E4','#DDD0BA',{side:T.DoubleSide,roughness:.5});
      const hat=this.hat=grp(this.head,.030,.185,-.030); hat.rotation.set(-.20,0,-.16);
      // one smooth skin over a line that bends more towards the tip, so it flops about
      const M=20,W=30,P=new Float32Array(M*W*3),Q=new Float32Array(M*W*3),I=[]; for(let a=0;a<M-1;a++) for(let b=0;b<W;b++){ const c=(b+1)%W; I.push(a*W+b,a*W+W+b,a*W+c,a*W+c,a*W+W+b,a*W+W+c); } const skin=new T.BufferGeometry(); skin.setAttribute('position',new T.BufferAttribute(P,3)); skin.setAttribute('normal',new T.BufferAttribute(Q,3)); skin.setIndex(I); mesh(hat,skin,red).frustumCulled=false; const g=grp(hat);
      this.flop=k=>{ let x=0,y=0,A=0; for(let a=0;a<M;a++){ const s=a/(M-1), R=.022+.143*Math.pow(1-s,.92)+.012*Math.sin(s*PI); A=(2.7+k)*Math.pow(s,1.45); if(a){ x+=Math.sin(A)*.44/(M-1); y+=Math.cos(A)*.44/(M-1); } for(let b=0;b<W;b++){ const q=b/W*TAU, u=Math.cos(q), v=Math.sin(q), i=(a*W+b)*3; P[i]=x+u*R*Math.cos(A); P[i+1]=y-u*R*Math.sin(A); P[i+2]=v*R; const nx=u*Math.cos(A)+.33*Math.sin(A), ny=-u*Math.sin(A)+.33*Math.cos(A), n=Math.hypot(nx,ny,v); Q[i]=nx/n; Q[i+1]=ny/n; Q[i+2]=v/n; } } skin.attributes.position.needsUpdate=skin.attributes.normal.needsUpdate=true; g.position.set(x+Math.sin(A)*.030,y+Math.cos(A)*.030,0); g.rotation.z=-A; }; this.flop(0);
      const pom=grp(g); mesh(pom,ball(.050,18,12),snowA); coat(pom,84,[0,0,0],[.052,.052,.052],.038,()=>true,snowA,snowB);
      mesh(hat,place(ring(.160,.030,12,44),0,.004,0,PI/2,0,0),snowA); for(let k=0;k<30;k++){ const a=k/30*TAU; coat(hat,9,[Math.cos(a)*.162,.006,Math.sin(a)*.162],[.026,.030,.026],.040,()=>true,snowA,snowB); }
      // tinsel: a few hundred slivers of foil round a ring
      const tin=this.tinsel=grp(this.neck,0,.018,.006); tin.rotation.x=.35; const foil=(c,n,l)=>{ const G=[]; for(let i=0;i<n;i++){ const a=r()*TAU, b=r()*TAU, s=l*(.7+.6*r()), w=.0052+.003*r(), g=new T.PlaneGeometry(w,s,1,3); g.translate(0,s/2,0); const cu=(r()-.5)*7; bend(g,(x,y,z)=>[x,y,z+cu*y*y]); g.deleteAttribute('uv'); const d=V3(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)).add(V3((r()-.5)*.9,(r()-.5)*.9,(r()-.5)*.9)).normalize(), q=new T.Quaternion().setFromUnitVectors(V3(0,1,0),d).multiply(new T.Quaternion().setFromAxisAngle(V3(0,1,0),r()*TAU)); g.applyMatrix4(new T.Matrix4().compose(V3(Math.cos(a)*.142,(r()-.5)*.03,Math.sin(a)*.142),q,V3(1,1,1))); G.push(g); } return mesh(tin,merge(G),new T.MeshPhysicalMaterial({color:c,metalness:1,roughness:.2,side:T.DoubleSide,envMapIntensity:1.5})); };
      foil('#10A845',860,.092); foil('#F4F7FF',330,.100); foil('#FFC93A',150,.086); grain(); }
    this.hat.visible=this.tinsel.visible=on; this.band.visible=!on; return this; }
  // the host of the show: a little top hat, a bow tie, and a microphone on a stand
  host(on=true){ if(!on&&!this.topper) return this; if(!this.topper){ const {grp,mesh,grain}=this.shop, ink=new T.MeshPhysicalMaterial({color:'#1A1230',roughness:.26,clearcoat:1,clearcoatRoughness:.06}), red=new T.MeshPhysicalMaterial({color:'#E3121F',roughness:.24,clearcoat:1,clearcoatRoughness:.07}), steel=new T.MeshPhysicalMaterial({color:'#D9DDE6',metalness:1,roughness:.28}), net=new T.MeshPhysicalMaterial({color:'#8E94A3',metalness:1,roughness:.55});
      const h=this.topper=grp(this.head,.045,.262,-.020); h.rotation.set(-.12,0,-.20);
      mesh(h,turned([[0,.225],[.100,.225],[.116,.219],[.121,.206],[.112,.150],[.106,.080],[.108,.030],[.116,.016],[.160,.010],[.186,.022],[.194,.016],[.186,.002],[.150,-.010],[0,-.010]],44),ink); mesh(h,turned([[.105,.090],[.1190,.088],[.1200,.040],[.1200,.024],[.106,.024]],44),red);
      const b=this.bow=grp(this.neck,0,-.028,.158); b.rotation.x=.18; b.scale.setScalar(1.3); const wing=s=>{ const g=bend(ball(1,26,18),(x,y,z)=>{ const k=(x*s+1)/2; return [s*(.012+.100*k),y*(.020+.052*k),z*(.020+.012*k)+.010*Math.cos(y*7)*k]; }); g.computeVertexNormals(); return g; }; mesh(b,merge([wing(-1),wing(1)]),red); mesh(b,place(ball(1,18,12),0,0,.012,0,0,0,[.026,.030,.024]),red);
      const m=this.mic=grp(this.root,.165,0,.56); mesh(m,turned([[0,.030],[.030,.030],[.060,.022],[.112,.014],[.118,.006],[.112,0],[0,0]],32),ink); mesh(m,place(turned([[0,.60],[.010,.60],[.012,.58],[.012,0],[0,0]],14),0,.02,0),steel); const hd=grp(m,0,.655,0); hd.rotation.set(-.62,-.42,0); mesh(hd,turned([[0,-.115],[.020,-.112],[.027,-.040],[.034,-.020],[0,-.018]],22),ink); mesh(hd,place(ball(1,24,18),0,.030,0,0,0,0,[.056,.062,.056]),net); mesh(hd,place(ring(.055,.0065,10,30),0,.022,0,PI/2,0,0),steel); mesh(hd,place(ring(.057,.0045,10,30),0,.030,0,0,0,0),steel); mesh(hd,place(ring(.057,.0045,10,30),0,.030,0,0,PI/2,0),steel); grain(); }
    this.topper.visible=this.bow.visible=this.mic.visible=on; if(on&&this.hat) this.hat.visible=this.tinsel.visible=false; this.band.visible=!on; return this; }
  goTo(x,z=0,speed=1.7,then){ const dx=x-this.x,dz=z-this.z,L=Math.hypot(dx,dz); if(L<.02){ then&&then(); return this; } this.set({sit:0}); this.walk={x,z,speed,then}; this.j.yaw.t=Math.atan2(dx,dz); return this; }
  sit(yaw=0){ return this.set({sit:1,yaw}); }
  hopUp(v=3){ this.vy=v; this.j.squash.v+=2.5; return this; }
  bark(){ this.set({headX:-.34}); this.j.squash.v-=1.8; this.j.ear.v+=5; return this.run([[.11,()=>this.set({headX:.02})],[.27,()=>{ this.set({headX:-.34}); this.j.squash.v-=1.8; }],[.38,()=>this.set({headX:0})]]); }
  // Feliz Navidog, mouthed: one syllable at a time, tilting from side to side about 'lean'. on(i,round) hears each syllable
  sing(on=()=>{},{lean=0,rounds=2}={}){ const l=[], beat=[0,.27,.62,.83,1.06], bar=1.86; for(let k=0;k<rounds;k++) beat.forEach((b,i)=>{ const s=(i+k)%2?1:-1; l.push([k*bar+b,()=>{ this.set({mouth:i===4?1.15:.85,headZ:s*.30,lean:lean+s*.13}); this.j.squash.v+=1.5; this.j.ear.v+=s*2.5; on(i,k); }],[k*bar+b+(i===4?.52:.15),()=>this.set({mouth:.06})]); }); l.push([rounds*bar-.1,()=>this.set({mouth:0,headZ:0,lean})]); this.nextTilt=this.clock+rounds*bar+1; this.wag=3; return this.run(l); }
  please(){ this.set({tongue:1}); this.wag=3; this.hopUp(3); return this.run([[.55,()=>this.hopUp(2.6)],[1.1,()=>{ this.wag=2; }],[2.4,()=>{ this.set({tongue:0}); this.wag=1; }]]); }
  update(dt){
    this.clock+=dt; const c=this.clock,J=this.j; while(this.script.length&&this.script[0][0]<=c) this.script.shift()[1]();
    const n=Math.max(1,Math.ceil(dt/.009)); for(let i=0;i<n;i++) for(const k in J) J[k].step(dt/n);
    let mv=0; if(this.walk){ const w=this.walk,dx=w.x-this.x,dz=w.z-this.z,L=Math.hypot(dx,dz),s=w.speed*dt; mv=1; if(L<=s){ this.x=w.x;this.z=w.z;this.walk=null; w.then&&w.then(); } else { this.x+=dx/L*s; this.z+=dz/L*s; this.gait+=dt*w.speed*8.2; } }
    if(this.trot){ mv=1; this.gait+=dt*this.trot*8.2; } // running on the spot, for whoever is moving the picture
    if(this.vy||this.y>0){ this.vy-=15*dt; this.y+=this.vy*dt; if(this.y<=0){ this.y=0; J.squash.v-=Math.min(5,Math.abs(this.vy)); J.ear.v-=this.vy*2; this.vy=0; } }
    if(c>this.nextTilt&&!mv){ this.set({headZ:(Math.random()-.5)*.7,headY:(Math.random()-.5)*.5}); this.nextTilt=c+1.4+Math.random()*2.6; } if(mv) this.set({headZ:0,headY:0});
    const shut=c>this.nextBlink; if(c>this.nextBlink+.11) this.nextBlink=c+1.5+Math.random()*3; this.eyes.forEach(e=>e.scale.y=shut?.12:1);
    const sit=J.sit.x, g=this.gait, amp=mv?.62:0, bob=mv?Math.abs(Math.sin(g))*.035:0, sq=J.squash.x+Math.sin(c*3.1)*.008;
    this.root.position.set(this.x,this.y,this.z); this.root.rotation.set(0,J.yaw.x,J.lean.x);
    this.bod.position.set(0,.36+bob-.175*sit,-.16-.06*sit); this.bod.rotation.x=-.66*sit+(mv?Math.sin(g*2)*.03:0); this.bod.scale.set(1-sq*.5,1+sq,1-sq*.5);
    const L=this.legs, up=J.air.x, tap=J.paw.x*(.75+.5*Math.sin(c*9)); this.hop.rotation.x=J.pitch.x; L[0].rotation.x=Math.sin(g)*amp+.66*sit*.93-up*1.05; L[1].rotation.x=-Math.sin(g)*amp+.66*sit*.93-up*.9-tap; L[2].rotation.x=-Math.sin(g)*amp-1.22*sit+up*.95; L[3].rotation.x=Math.sin(g)*amp-1.22*sit+up*.8;
    [2,3].forEach(i=>{ L[i].position.y=.34-.27*sit; L[i].position.z=-.18+.02*sit; L[i].rotation.z=(i===2?-1:1)*.28*sit; });
    this.neck.rotation.set(J.headX.x+.60*sit+(mv?Math.sin(g*2+1)*.05:0),J.headY.x,J.headZ.x);
    this.ears.forEach((e,i)=>{ const s=i?1:-1; e.rotation.z=s*(.10+J.ear.x*.5+(mv?Math.abs(Math.sin(g+.6))*.22:0)+Math.abs(J.headZ.x)*.2); e.rotation.x=-J.headX.x*.5; });
    if(this.hat?.visible){ const k=J.flop, a=-J.headZ.x*.9-J.headY.x*.35-(mv?Math.sin(g*2)*.22:0)-this.vy*.10+Math.sin(c*1.7)*.05; k.t=a; this.flop(Math.max(-2.2,Math.min(1.1,k.x*1.5))); }
    this.tail.rotation.z=Math.sin(c*(7+this.wag*4))*(.28+.16*this.wag); this.tail.rotation.x=.12*sit;
    if(this.voice){ const v=this.voice(); if(v>=0){ if(v>.14&&this.was<=.14){ J.squash.v+=.55; J.ear.v+=1.4; if(c>this.nod){ this.nod=c+.5+Math.random()*.7; this.set({headX:-.05+(Math.random()-.5)*.20,headZ:(Math.random()-.5)*.34,headY:(Math.random()-.5)*.34}); } } this.was=v; J.mouth.t=v; this.nextTilt=c+1.2; } else if(this.was>=0){ this.was=-1; J.mouth.t=0; this.set({headX:0}); } }
    { const m=Math.max(0,J.mouth.x); this.jaw.visible=m>.03; this.jaw.rotation.x=m*.62; this.jaw.position.y=-.098-m*.030; }
    this.tongue.scale.setScalar(Math.max(.001,J.tongue.x));
  }
}
