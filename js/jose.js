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
    const coat=(p,n,c,rad,size,keep=()=>true,tight=1)=>{ const A=[],B=[]; for(let i=0;i<n;i++){ const y=1-2*(i+.5)/n, q=Math.sqrt(1-y*y), a=i*2.39996, d=V3(q*Math.cos(a),y,q*Math.sin(a)); if(!keep(d)) continue;
        const s=size*(.78+.5*r()), g=shaving((1.7+r()*.9)*tight,s*.86,s*.58,.42+.25*r(),20); const Q=new T.Quaternion().setFromUnitVectors(V3(1,0,0),d), W=new T.Quaternion().setFromAxisAngle(d,r()*TAU), E=new T.Quaternion().setFromEuler(new T.Euler((r()-.5)*.7,(r()-.5)*.7,(r()-.5)*.7));
        g.applyMatrix4(new T.Matrix4().compose(V3(c[0]+d.x*rad[0],c[1]+d.y*rad[1],c[2]+d.z*rad[2]),W.multiply(Q).multiply(E),V3(1,1,1))); (r()<.62?A:B).push(g); }
      if(A.length) mesh(p,merge(A),curlA); if(B.length) mesh(p,merge(B),curlB); };
    const root=this.root=new T.Group(), hop=this.hop=grp(root), bod=this.bod=grp(hop,0,.36,-.16); // pivot at the hips
    mesh(bod,place(ball(1,30,22),0,.035,.17,0,0,0,[.205,.200,.315]),honey); coat(bod,300,[0,.035,.17],[.205,.198,.312],.056,d=>d.y>-.72);
    this.legs=[[-.115,.30],[.115,.30],[-.125,-.02],[.125,-.02]].map(([x,z],i)=>{ const front=i<2, g=grp(front?bod:hop,x,front?-.04:.34,front?z:z-.16); const L=.32;
      mesh(g,merge([turned([[0,.02],[.055,.0],[.062,-.10],[.050,-.20],[.056,-L+.05],[0,-L+.03]],20),place(ball(.072,20,14),0,-L+.055,.022,0,0,0,[1,.78,1.22])]),honey); coat(g,40,[0,-.075,0],[.066,.085,.066],.040); coat(g,12,[0,-.235,.0],[.056,.022,.056],.030); return g; });
    const tl=this.tail=grp(bod,0,.13,-.13); mesh(tl,pipe([V3(0,0,0),V3(0,.11,-.07),V3(0,.22,-.05)],.028,.018,16,10),honey); coat(tl,64,[0,.225,-.045],[.060,.070,.060],.050);
    const nk=this.neck=grp(bod,0,.155,.385); mesh(nk,place(ring(.128,.028,14,40),0,.035,.0,PI/2+.35,0,0),this.collar); mesh(nk,place(turned([[0,-.012],[.046,-.012],[.050,0],[.046,.012],[0,.012]],24),0,-.050,.135,PI/2-.25,0,0),MATS.gold);
    const hd=this.head=grp(nk,0,.215,.055);
    mesh(hd,place(ball(.225,34,26),0,.02,0,0,0,0,[1.06,.98,1]),honey);
    mesh(hd,merge([place(ball(1,28,20),0,-.058,.195,0,0,0,[.105,.078,.110]),place(ball(1,20,14),-.040,-.080,.255,0,0,0,[.052,.046,.046]),place(ball(1,20,14),.040,-.080,.255,0,0,0,[.052,.046,.046])]),pale);
    mesh(hd,place(ball(1,22,16),0,-.018,.300,0,0,0,[.041,.030,.026]),eyeM);
    coat(hd,330,[0,.03,-.01],[.232,.225,.222],.054,d=>!(d.z>.34&&d.y<.50)&&!(d.z>.62&&d.y<.80)&&d.y>-.80);
    coat(hd,16,[0,-.085,.13],[.150,.060,.060],.034,d=>Math.abs(d.x)>.45);       // cheeks
    coat(hd,14,[0,.150,.165],[.105,.040,.050],.040,d=>d.z>-.2);                   // fringe
    this.eyes=[-1,1].map(s=>{ const g=grp(hd,s*.088,.040,.202); mesh(g,ball(.036,22,16),eyeM); const w=mesh(g,ball(.0105,10,8),white); w.position.set(-.012,.014,.030); w.castShadow=false; const w2=mesh(g,ball(.005,8,6),white); w2.position.set(.012,-.012,.032); return g; });
    this.tongue=grp(hd,0,-.118,.225); mesh(this.tongue,place(ball(1,18,12),0,-.022,.026,.5,0,0,[.028,.046,.011]),pink); this.tongue.scale.setScalar(.001);
    this.ears=[-1,1].map(s=>{ const g=grp(hd,s*.195,.115,.0); mesh(g,place(bend(ball(1,24,16),(x,y,z)=>[x*.040+s*.016,y*.145-.115,z*(.085+.018*y)]),0,0,0,0,0,s*.16),honey); coat(g,80,[s*.040,-.130,0],[.050,.140,.088],.044,d=>d.x*s>-.45); return g; });
    this.note=grp(hd,0,-.105,.325); mesh(this.note,place(sawn(rrect(.24,.165,.014),.010,.003,4),0,-.05,0,-.15,0,.05),MATS.card); this.note.visible=false;
    root.updateMatrixWorld(true);
    root.traverse(o=>{ if(!o.isMesh) return; const p=o.geometry.attributes.position,a=new Float32Array(p.count*3),v=V3(0,0,0); for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld); a[i*3]=v.x+r()*.0;a[i*3+1]=v.y;a[i*3+2]=v.z; } o.geometry.setAttribute('rest',new T.BufferAttribute(a,3)); });
    const S=(v,k,c)=>new Spring(v,k,c); this.j={yaw:S(.0,60,12),sit:S(0,90,13),headX:S(0,140,12),headY:S(0,110,12),headZ:S(0,120,10),squash:S(0,320,14),tongue:S(0,120,14),ear:S(0,90,7)};
    this.x=0;this.y=0;this.z=0;this.vy=0;this.clock=0;this.gait=0;this.walk=null;this.wag=1;this.script=[];this.nextBlink=2;this.nextTilt=2;this.calm=true;
  }
  set(o){ for(const k in o) this.j[k].t=o[k]; return this; }
  run(l){ this.script=l.map(([t,f])=>[this.clock+t,f]); return this; }
  wear(c){ this.collar.color.set(c); }
  goTo(x,z=0,speed=1.7,then){ const dx=x-this.x,dz=z-this.z,L=Math.hypot(dx,dz); if(L<.02){ then&&then(); return this; } this.set({sit:0}); this.walk={x,z,speed,then}; this.j.yaw.t=Math.atan2(dx,dz); return this; }
  sit(yaw=0){ return this.set({sit:1,yaw}); }
  hopUp(v=3){ this.vy=v; this.j.squash.v+=2.5; return this; }
  bark(){ this.set({headX:-.34}); this.j.squash.v-=1.8; this.j.ear.v+=5; return this.run([[.11,()=>this.set({headX:.02})],[.27,()=>{ this.set({headX:-.34}); this.j.squash.v-=1.8; }],[.38,()=>this.set({headX:0})]]); }
  please(){ this.set({tongue:1}); this.wag=3; this.hopUp(3); return this.run([[.55,()=>this.hopUp(2.6)],[1.1,()=>{ this.wag=2; }],[2.4,()=>{ this.set({tongue:0}); this.wag=1; }]]); }
  update(dt){
    this.clock+=dt; const c=this.clock,J=this.j; while(this.script.length&&this.script[0][0]<=c) this.script.shift()[1]();
    const n=Math.max(1,Math.ceil(dt/.009)); for(let i=0;i<n;i++) for(const k in J) J[k].step(dt/n);
    let mv=0; if(this.walk){ const w=this.walk,dx=w.x-this.x,dz=w.z-this.z,L=Math.hypot(dx,dz),s=w.speed*dt; mv=1; if(L<=s){ this.x=w.x;this.z=w.z;this.walk=null; w.then&&w.then(); } else { this.x+=dx/L*s; this.z+=dz/L*s; this.gait+=dt*w.speed*8.2; } }
    if(this.vy||this.y>0){ this.vy-=15*dt; this.y+=this.vy*dt; if(this.y<=0){ this.y=0; J.squash.v-=Math.min(5,Math.abs(this.vy)); J.ear.v-=this.vy*2; this.vy=0; } }
    if(c>this.nextTilt&&!mv){ this.set({headZ:(Math.random()-.5)*.7,headY:(Math.random()-.5)*.5}); this.nextTilt=c+1.4+Math.random()*2.6; } if(mv) this.set({headZ:0,headY:0});
    const shut=c>this.nextBlink; if(c>this.nextBlink+.11) this.nextBlink=c+1.5+Math.random()*3; this.eyes.forEach(e=>e.scale.y=shut?.12:1);
    const sit=J.sit.x, g=this.gait, amp=mv?.62:0, bob=mv?Math.abs(Math.sin(g))*.035:0, sq=J.squash.x+Math.sin(c*3.1)*.008;
    this.root.position.set(this.x,this.y,this.z); this.root.rotation.y=J.yaw.x;
    this.bod.position.set(0,.36+bob-.175*sit,-.16-.06*sit); this.bod.rotation.x=-.66*sit+(mv?Math.sin(g*2)*.03:0); this.bod.scale.set(1-sq*.5,1+sq,1-sq*.5);
    const L=this.legs; L[0].rotation.x=Math.sin(g)*amp+.66*sit*.93; L[1].rotation.x=-Math.sin(g)*amp+.66*sit*.93; L[2].rotation.x=-Math.sin(g)*amp-1.22*sit; L[3].rotation.x=Math.sin(g)*amp-1.22*sit;
    [2,3].forEach(i=>{ L[i].position.y=.34-.27*sit; L[i].position.z=-.18+.02*sit; L[i].rotation.z=(i===2?-1:1)*.28*sit; });
    this.neck.rotation.set(J.headX.x+.60*sit+(mv?Math.sin(g*2+1)*.05:0),J.headY.x,J.headZ.x);
    this.ears.forEach((e,i)=>{ const s=i?1:-1; e.rotation.z=s*(.10+J.ear.x*.5+(mv?Math.abs(Math.sin(g+.6))*.22:0)+Math.abs(J.headZ.x)*.2); e.rotation.x=-J.headX.x*.5; });
    this.tail.rotation.z=Math.sin(c*(7+this.wag*4))*(.28+.16*this.wag); this.tail.rotation.x=.12*sit;
    this.tongue.scale.setScalar(Math.max(.001,J.tongue.x));
  }
}
