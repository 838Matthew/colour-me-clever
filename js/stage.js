// The stage: one canvas behind everything. A sheet of wet paint for a backdrop, and the pieces standing on it.
import { T } from './turning.js';
import { crown, paperHat, MATS, dress, lin } from './figures.js';
import { Actor, Spring } from './moves.js';
import { Jose } from './jose.js';
import { festive } from './merry.js';
import { Pot } from './pot.js';
import { makeEnv } from './light.js';
import { Tree, Snow, TREE } from './tree.js';
import { Blocks } from './blocks.js';
import { Antics } from './antics.js';
import { turned, ring, pipe, merge, place, block, V3, TAU } from './turning.js';
const PI=Math.PI, HATS=['#FF3D8B','#FFC81A','#15B86C','#7C3FF2','#FF5E1F','#1D9DF2','#EA1F3D'];

const FLOOD_V='varying vec2 p; void main(){ p=uv; gl_Position=vec4(position.xy,.9999,1.); }';
const FLOOD_F=`precision highp float; varying vec2 p; uniform vec3 A,B,Ad,Bd; uniform float t,w,asp,foot,dir; uniform vec2 spot; uniform float dim; uniform sampler2D plate; uniform vec4 fit; uniform float show; uniform float wet;
float h(vec2 a){ return fract(sin(dot(a,vec2(41.3,289.1)))*43758.5453); }
float n(vec2 a){ vec2 i=floor(a),f=fract(a); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 a){ return n(a)*.55+n(a*2.03+7.)*.28+n(a*4.1+3.)*.17; }
// one coat of paint: colour c, its shadow d
// a wooden stage set, painted from floor to ceiling in this coat
vec3 built(vec3 c, vec3 d, vec2 q){
  vec2 v=(q-fit.xy)/fit.zw; if(wet>.5) v+=vec2(sin(v.y*5.+t*.21)+.6*sin(v.y*9.-v.x*4.+t*.13), cos(v.x*4.+t*.17)+.6*cos(v.x*7.+v.y*5.-t*.11))*.011;  // a tin of it, barely moving
  float L=texture2D(plate,vec2(clamp(v.x,0.,1.),clamp(v.y,.004,.996))).r;
  vec3 hi=mix(c,vec3(1.),.46), col=L<.5?mix(mix(c,d,.86)*.86,c,smoothstep(0.,1.,L*2.)):mix(c,hi,(L-.5)*2.);
  float g=length((q-spot)*vec2(asp,1.)*vec2(1.,.82)); col=mix(col,mix(c,vec3(1.),.22),.42*exp(-g*g*6.5));
  if(wet>.5){ vec3 k=mix(mix(c,d,.42),c,smoothstep(.10,.50,L)); return mix(k,mix(c,vec3(1.),.80),smoothstep(.60,.98,L)*.62); }
  float under=smoothstep(.015,.26,foot-q.y); if(asp>1.) under=max(under*.35,smoothstep(.40,.60,q.x)); col=mix(col,mix(c,d,.13),under*.88);  // the floor runs out into plain colour, where the words go
  return col;
}
vec3 coat(vec3 c, vec3 d, vec2 q){
  float bare=0.; if(show>0.){ float x=q.x*asp, run=pow(n(vec2(x*7.+9.,2.)),2.2)*.30+n(vec2(x*2.3,8.))*.14; bare=smoothstep(-.004,.004,q.y-(1.06-show*1.60+(.30-run))); if(bare>.999) return built(c,d,q); }  // wet paint runs down off the set
  vec2 u=vec2(q.x*asp,q.y);
  vec2 s=u*1.15+vec2(t*.028,-t*.018), k=vec2(fb(s+vec2(0.,t*.035)),fb(s+vec2(5.2,1.3)-t*.03));
  vec2 m=u*vec2(.95,.78)+k*2.3; float e=.014, v=fb(m), vx=fb(m+vec2(e,0.))-v, vy=fb(m+vec2(0.,e))-v;  // slow folds, as if the tin had just been stirred
  vec3 N=normalize(vec3(-vx*15.,-vy*15.,1.)); float sh=clamp(dot(N,normalize(vec3(-.42,.58,.70))),0.,1.);
  vec3 lt=mix(c,vec3(1.),.10), col=mix(mix(c,d,.10),lt,smoothstep(.30,.72,v));
  col=mix(col,mix(c,d,.34),(1.-smoothstep(.45,.80,sh))*.55);                                        // the far side of each fold
  col+=(pow(sh,18.)*.07+pow(sh,90.)*.20)*mix(c,vec3(1.),.62);                                       // and the wet shine along the top
  float g=length((q-spot)*vec2(asp,1.)*vec2(1.,.82)); col=mix(col,mix(c,vec3(1.),.24),.60*exp(-g*g*5.0));  // the light pools behind whoever is on
  col=mix(col,mix(c,d,.60),smoothstep(.30,1.35,g)*.42);
  float fl=smoothstep(foot+.030,foot-.12,q.y); col=mix(col,mix(c,d,.16),fl*.80);                    // and lies flat where they stand
  if(bare>0.) col=mix(col,built(c,d,q),bare);
  return col;
}
// the top edge settles into the plain colour, so it runs on into the phone's own bar
vec3 full(vec3 c, vec3 d, vec2 q){ return mix(coat(c,d,q),c,smoothstep(.90,1.,q.y)); }
void main(){
  vec2 q=p; vec3 col;
  if(w<=0.) col=full(A,Ad,q); else if(w>=1.) col=full(B,Bd,q); else {
    float x=q.x*asp, y=dir>0.?q.y:1.-q.y;
    float drip=pow(n(vec2(x*7.+3.,1.)),2.2)*.34+n(vec2(x*2.3,4.))*.16+.03*sin(x*9.+t*2.); // the leading edge runs
    float front=1.08-w*1.62+(.30-drip)*smoothstep(0.,.22,w);
    float e=y-front; vec3 a=full(A,Ad,q), b=full(B,Bd,q);
    float m=smoothstep(-.0016,.0016,e);
    a*=1.-.38*smoothstep(-.050,0.,e)*(1.-m);                                    // shadow the wet edge throws
    float lip=smoothstep(0.,.008,e)*(1.-smoothstep(.010,.046,e)); b=mix(b,mix(B,vec3(1.),.72),lip*.60);
    b=mix(b,mix(B,Bd,.5),(1.-smoothstep(0.,.007,e))*.55);
    col=mix(a,b,m);
  }
  col=mix(col,col*.62,dim*(1.-smoothstep(.90,1.,q.y)));
  col+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;                               // a little tooth, and no banding
  gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1.)),1.);
}`;
const srgb=h=>{ const n=parseInt(h.slice(1),16); return new T.Vector3((n>>16&255)/255,(n>>8&255)/255,(n&255)/255); };
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);

const AT={winw:[.303,.715],wint:[.5,.612],shopt:[.5,.60]}; // where in each picture they stand, across and down
export class Stage{
  constructor(canvas){
    this.canvas=canvas; const r=this.r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
    this.r.debug.checkShaderErrors=false; // asking whether each shader is all right holds everything up while the phone finds out
    r.toneMapping=T.NeutralToneMapping; r.toneMappingExposure=1.02; r.shadowMap.enabled=true; r.shadowMap.type=T.PCFShadowMap;
    const s=this.scene=new T.Scene(); s.environment=makeEnv(r); s.environmentIntensity=.95;
    const key=this.key=new T.DirectionalLight('#FFF4E4',2.0); key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.radius=6; key.shadow.bias=-.0008; key.shadow.normalBias=.022;
    const c=key.shadow.camera; c.left=-2.6;c.right=2.6;c.top=3.4;c.bottom=-1.6;c.near=.5;c.far=16; s.add(key,key.target); this.hemi=new T.HemisphereLight('#ffffff','#ffffff',.42); s.add(this.hemi);
    this.U={A:{value:srgb('#2A48F2')},B:{value:srgb('#2A48F2')},Ad:{value:srgb('#0B1880')},Bd:{value:srgb('#0B1880')},t:{value:0},w:{value:0},asp:{value:1},foot:{value:.5},spot:{value:new T.Vector2(.5,.6)},dim:{value:0},dir:{value:1},plate:{value:null},fit:{value:new T.Vector4(0,0,1,1)},show:{value:0},wet:{value:0}}; this.showS={x:0,t:0}; this.plates={};
    const q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:this.U,vertexShader:FLOOD_V,fragmentShader:FLOOD_F,depthWrite:false,depthTest:false,toneMapped:false})); q.frustumCulled=false; q.renderOrder=-10; s.add(q);
    this.floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.40,color:'#000'})); this.floor.rotation.x=-PI/2; this.floor.receiveShadow=true; s.add(this.floor);
    this.cam=new T.PerspectiveCamera(17,1,.5,60); this.actors=[]; this.pots=[]; this.jose=null; this.clock=0;
    // framing: how tall one unit is on screen (px), where the feet stand (px from top), and what x is centred
    this.f={u:new Spring(150,70,15.5),y:new Spring(400,70,15.5),x:new Spring(0,70,15.5),cx:new Spring(innerWidth/2,70,15.5)}; this.W=this.H=0; this.dimS=new Spring(0,90,16); this.spotY=new Spring(.6,60,14);
    this.drops=this.makeDrops(); this.blocks=new Blocks(this); this.speed=1; this.fill=0; this.resize();
  }
  resize(){ const w=innerWidth,h=innerHeight+this.fill,q=this.q??1; if(w===this.W&&h===this.H&&q===this.Q) return; this.W=w;this.H=h;this.Q=q; this.r.setPixelRatio(Math.min((devicePixelRatio||1)*(this.big||1),3,Math.sqrt(3.6e6/(w*h)))*q); this.r.setSize(w,h,false); this.cam.aspect=w/h; this.U.asp.value=w/h; }
  // one still picture of one piece, taken between two frames so nobody sees the stage change
  photo(w,h,{id,info,fill,bg,mood,crown:won,room,foot}){ const U=this.U, keep={}, f={}, sp=[], tone=[this.floor.material.color.clone(),this.hemi.groundColor.clone()]; for(const k of ['A','B','Ad','Bd','w','dim','plate','fit','show','wet','asp','foot','spot']){ const v=U[k].value; keep[k]=v&&v.clone&&!v.isTexture?v.clone():v; } for(const k in this.f){ f[k]=this.f[k].x; } const show=this.showS.x;
    const off=this.scene.children.filter(o=>o.visible&&o!==this.floor&&!o.isLight&&o.renderOrder!==-10); off.forEach(o=>o.visible=false); const a=new Actor(id); a.coat(fill); a.mood(mood); if(mood==='happy'){ a.arms.forEach((m,i)=>{ m.a.rotation.z=(i?1:-1)*2.45; m.el.rotation.z=(i?1:-1)*.35; }); } if(mood==='sad'){ a.arms.forEach((m,i)=>{ m.a.rotation.z=(i?1:-1)*.16; m.el.rotation.z=(i?-1:1)*.12; }); a.head.rotation.set(.20,0,-.10); } a.root.rotation.y=.12; this.scene.add(a.root); if(won){ this.crown=this.crown||crown(); const c=this.crown.clone(); c.position.y=-.03; a.crownSpot.add(c); }
    this.W=w; this.H=h; this.r.setPixelRatio(1); this.r.setSize(w,h,false); this.cam.aspect=w/h; U.asp.value=w/h; U.A.value=srgb(info.c); U.B.value=srgb(info.c); U.Ad.value=srgb(info.deep); U.Bd.value=srgb(info.deep); U.w.value=0; U.dim.value=0; U.plate.value=bg; U.wet.value=1; U.show.value=bg?1:0; this.showS.x=bg?1:0; this.f.u.x=Math.min(350,room/(a.height+(won?.24:0))); this.f.y.x=foot; this.f.x.x=0; this.f.cx.x=w/2; this.floor.material.color.set(info.deep); this.hemi.groundColor.set(info.c);
    this.place(); this.r.render(this.scene,this.cam); const c=document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d').drawImage(this.canvas,0,0);
    this.scene.remove(a.root); a.dispose(this.actors.some(x=>x.id===id)||!!this.shelf?.[id]); off.forEach(o=>o.visible=true); for(const k in keep) U[k].value=keep[k]; for(const k in f) this.f[k].x=f[k]; this.showS.x=show; this.floor.material.color.copy(tone[0]); this.hemi.groundColor.copy(tone[1]); this.W=this.H=0; this.resize(); this.place(); this.r.render(this.scene,this.cam); return c; }
  // everybody on the stage, feet on the floor and facing the front, in a picture of any size
  group(w,h,{u,foot,x=0}){ const f={}, was=this.actors.map(a=>({a,y:a.y,vy:a.vy,air:a.air,spinA:a.spinA,spinV:a.spinV,path:a.path})); was.forEach(({a})=>{ Object.assign(a,{y:a.floor,vy:0,air:false,spinA:0,spinV:0,path:null}); a.update(.0001); }); const jose=this.jose?.on&&this.jose; if(jose) jose.update(.0001); for(const k in this.f) f[k]=this.f[k].x; this.W=w; this.H=h; this.r.setPixelRatio(1); this.r.setSize(w,h,false); this.cam.aspect=w/h; this.U.asp.value=w/h; this.f.u.x=u; this.f.y.x=foot; this.f.x.x=x; this.f.cx.x=w/2; const fir=this.fir?.g.parent&&this.fir.g, tall=fir&&fir.scale.x; if(fir) fir.scale.setScalar(Math.min(this.fir.size,this.reach(h*.292,fir.position.z,u,foot)/TREE)); this.place(); this.r.render(this.scene,this.cam); if(fir) fir.scale.setScalar(tall); const nose=jose&&V3(jose.x,0,jose.z).project(this.cam);
    const c=document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d').drawImage(this.canvas,0,0); if(nose){ c.jose=(nose.x+1)/2*w; c.paws=(1-nose.y)/2*h; } was.forEach(({a,...s})=>Object.assign(a,s)); for(const k in f) this.f[k].x=f[k]; this.W=this.H=0; this.resize(); this.place(); this.r.render(this.scene,this.cam); return c; }
  // put a figure 'tall' px high with its feet at 'foot' px, looking at x
  frame({u,foot,x=0,cx=this.W/2,now=false}){ this.f.u.t=u; this.f.y.t=foot; this.f.x.t=x; this.f.cx.t=cx; if(now) for(const k in this.f){ this.f[k].x=this.f[k].t; this.f[k].v=0; } }
  // where a point on the glass is, at depth z behind it
  world(px,py,z=0){ const u=this.f.u.x, d=this.H/u/2/Math.tan(17*PI/360), k=u*d/(d-z), eye=1.95, sh=(1-2*this.f.y.x/this.H)-(0-eye)*u*2/this.H; return {x:this.f.x.x+(px-this.f.cx.x)/k, y:eye+((1-2*py/this.H-sh)*this.H/2)/k, k}; }
  toWorldX(px){ return (px-this.f.cx.t)/this.f.u.t+this.f.x.t; }
  flood(c,deep,{now=false,time=1.05,dir=1}={}){
    const U=this.U; if(this.floodC===c) return Promise.resolve(); this.floodC=c;
    this.floor.material.color.set(deep); this.hemi.groundColor.set(c); // the floor's colour bounces up onto the wood
    if(now){ U.A.value=srgb(c); U.Ad.value=srgb(deep); U.w.value=0; this.wave=null; return Promise.resolve(); }
    if(this.wave){ U.A.value=U.B.value; U.Ad.value=U.Bd.value; this.wave.done(); }
    U.B.value=srgb(c); U.Bd.value=srgb(deep); U.w.value=.0001; U.dir.value=dir;
    return new Promise(done=>{ this.wave={s:0,time,done:()=>{ this.wave=null; done(); }}; });
  }
  dim(v){ this.dimS.t=v; }
  // which set stands behind them: a name such as 3, or null for plain wet paint. Loads the tall or the wide one, whichever suits
  dressSet(k){ if(this.setK===k) return; this.setK=k; if(k==null){ this.showS.t=0; return; } const go=n=>{ if(this.setK!==k||!n) return; this.U.plate.value=n; this.U.wet.value=k==='paint'?1:0; this.showS.t=1; }; if(this.showS.x>0){ this.showS.t=0; this.after=()=>this.plate(k).then(go); } else this.plate(k).then(go); }
  plate(k,tall){ const w=this.W>this.H&&!tall?'w':'t', n=k+w; if(!this.plates[n]) this.plates[n]=new Promise(ok=>new T.TextureLoader().load(`img/set-${n}.webp`,x=>{ x.format=T.RedFormat; x.unpackAlignment=1; x.generateMipmaps=false; x.at=AT[n]||(w==='w'?[.36,.86]:[.5,.60]); x.minFilter=T.LinearFilter; x.wide=w==='w'; this.r.initTexture(x); ok(x); },undefined,()=>ok(null))); return this.plates[n]; }
  add(id,o={}){ const b=this.shelf&&this.shelf[id], a=b||new Actor(id); if(b){ delete this.shelf[id]; b.reset(); } Object.assign(a,o); a.dye(o.tone); a.coat(o.fill||0); a.root.visible=true; this.actors.push(a); this.scene.add(a.root); return a; }
  remove(a){ const i=this.actors.indexOf(a); if(i<0) return; this.actors.splice(i,1); this.scene.remove(a.root); a.crown=null; this.keep(a); }
  // back on the shelf, ready for next time. The shelf holds a dozen; whoever has been there longest makes room
  keep(a){ const s=this.shelf||(this.shelf={}); if(s[a.id]&&s[a.id]!==a) s[a.id].dispose(true); delete s[a.id]; s[a.id]=a; const ids=Object.keys(s); if(ids.length>12){ const o=s[ids[0]]; o.dispose(this.actors.some(x=>x.id===o.id)); delete s[ids[0]]; } }
  // carve these few before anybody asks for them, one at a time, so nothing hitches when they walk on
  ready(ids,more=[]){ const next=()=>{ if(document.hidden) return setTimeout(next,600); const id=ids.shift(); if(id){ if(!(this.shelf&&this.shelf[id])&&!this.actors.some(a=>a.id===id)){ const a=new Actor(id); a.coat(0); this.keep(a); this.r.compile(a.root,this.cam,this.scene); } } else { const f=more.shift(); if(!f) return; const g=f(this); if(g) this.r.compile(g,this.cam,this.scene); } setTimeout(next,140); }; setTimeout(next,140); }
  clear(but){ this.drama?.stop(); [...this.actors].forEach(a=>a!==but&&this.remove(a)); this.noPots(); this.takeTin(); this.noPuppy(); this.blocks.clear(); this.board(0); this.benches([]); this.roomKey=null; this.wipe(); }
  wipe(){ if(this.prints){ this.prints.count=0; this.pn=0; } }
  puppy(){ if(!this.jose) this.jose=new Jose(); this.jose.host(false).noel(festive()); this.jose.voice=null; this.jose.root.scale.setScalar(1); if(!this.jose.on){ this.jose.on=true; this.scene.add(this.jose.root); } return this.jose; }
  // whoever j is, they've been in the paint: a print every few steps
  track(j,col){ this.trail=j?{j,x:j.x,side:1,col}:null; }
  print(x,z,yaw,side){ if(!this.prints){ const pad=(a,b,r,s=1)=>{ const g=new T.SphereGeometry(1,12,8); g.scale(r*s,.007,r); g.translate(a,0,b); return g; }; const g=merge([pad(0,.012,.046,1.15),pad(-.052,-.030,.020),pad(-.019,-.058,.021),pad(.019,-.058,.021),pad(.052,-.030,.020)]); this.prints=new T.InstancedMesh(g,new T.MeshPhysicalMaterial({color:'#fff',roughness:.14,clearcoat:1,clearcoatRoughness:.05}),40); this.prints.frustumCulled=false; this.prints.receiveShadow=true; this.pn=0; this.prints.count=0; this.scene.add(this.prints); }
    const i=this.pn++%40, m=new T.Matrix4().makeRotationY(yaw+PI); m.setPosition(x,.004,z+side*.075); this.prints.setMatrixAt(i,m); this.prints.setColorAt(i,new T.Color(this.trail.col)); this.prints.count=Math.min(40,this.pn); this.prints.instanceMatrix.needsUpdate=true; this.prints.instanceColor.needsUpdate=true; }
  noPuppy(){ this.trail=null; if(this.jose&&this.jose.on){ this.jose.on=false; this.jose.walk=null; this.jose.script=[]; this.scene.remove(this.jose.root); } }
  // a paper hat, in whichever cracker colour stands out most from the paint. A real crown goes on instead of it
  hatOn(a,i=0,drop=true){ if(a.crown) return; const hue=c=>new T.Color(c).getHSL({}).h, own=hue((a.tone||a.info).c), far=HATS.map(c=>({c,d:Math.abs((hue(c)-own+1.5)%1-.5)})).sort((x,y)=>y.d-x.d), c=paperHat(far[i%3].c); a.crown=c; c.paper=true; c.sp=new Spring(drop?1.9:0,70,8); c.sp.t=0; c.rotation.y=i*1.7; c.rotation.z=(i%2?1:-1)*.07; a.crownSpot.add(c); }
  crownOn(a,drop=true){ if(!this.crown){ this.crown=crown(); } if(a.crown?.paper) this.crownOff(a); if(a.crown) return; const c=this.crown.clone(); a.crown=c; c.sp=new Spring(drop?2.4:0,95,9); c.sp.t=0; a.crownSpot.add(c); }
  crownOff(a){ if(a.crown){ a.crownSpot.remove(a.crown); a.crown=null; } }

  // ---- Christmas: a tree behind everybody, its star up at 'top' px. No room for it over their heads (over = how tall they are), no tree ----
  tree({top,x=0,z=-1.5,over=2.6,max=1.45,cols}){ if(!this.merry) return; const s=Math.min(max,this.reach(top,z,this.f.u.t,this.f.y.t)/TREE); if(s*TREE<over+.55) return this.noTree();
    this.fell(); const t=this.fir; if(!t.g.parent){ this.scene.add(t.g); t.k=t.v=0; } t.gone=false; t.size=s; t.g.position.set(x,0,z); if(cols&&t.cols!==cols.join()){ t.cols=cols.join(); t.paint(cols); } }
  reach(top,z,u,foot){ const d=this.H/u/2/Math.tan(17*PI/360); return 1.95+(foot-1.95*u-top)/(u*d/(d-z)); } // how tall a thing is that stands z behind and comes up to 'top' px
  fell(){ return (this.fir||(this.fir=new Tree())).g; } // cut and trimmed before it's needed
  noTree(){ if(this.fir) this.fir.gone=true; }

  // ---- benches, for a team to stand on: [width, x, height, depth] ----
  benches(L){ const k=L.map(b=>b[0].toFixed(2)+':'+b[2]).join('|'); if(this.benchK!==k){ this.benchK=k; (this.bench||[]).forEach(b=>{ this.scene.remove(b); b.geometry.dispose(); }); this.bench=L.map(([w,,y])=>{ const m=new T.Mesh(this.grained(merge([block(w,.11,.92,.045),place(block(.12,y-.05,.66,.03),-w/2+.34,-y/2,0),place(block(.12,y-.05,.66,.03),w/2-.34,-y/2,0)])),this.plankMat()); m.castShadow=m.receiveShadow=true; this.scene.add(m); return m; }); } L.forEach((b,i)=>this.bench[i].position.set(b[1],b[2]-.058,b[3])); }
  grained(g){ const p=g.attributes.position, rest=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ rest[i*3]=p.getY(i)*3; rest[i*3+1]=p.getX(i)*.55+3; rest[i*3+2]=p.getZ(i); } g.setAttribute('rest',new T.BufferAttribute(rest,3)); return g; }
  plankMat(){ if(this.pm) return this.pm; const u={uLevel:{value:-9},uSeed:{value:.31},uMetal:{value:0},uPaint:{value:lin('#fff')},uInk:{value:lin('#000')},uInkP:{value:lin('#000')},uGlow:{value:0},uFace:{value:0},uAtlas:{value:null},uCell:{value:new T.Vector2()},uFaceBox:{value:new T.Vector4(0,0,1,1)},uWoodA:{value:lin('#F3D3A8')},uWoodB:{value:lin('#CC9A66')}}; return this.pm=dress(new T.MeshPhysicalMaterial({roughness:.54,clearcoat:1,clearcoatRoughness:.05}),u); }

  // ---- a second shelf, for when a phone is too narrow for everyone in one row ----
  board(w,y,z=0){ if(!w){ if(this.plank) this.scene.remove(this.plank); this.plankW=0; return; } if(this.plankW!==w){ if(this.plank){ this.scene.remove(this.plank); this.plank.geometry.dispose(); } this.plank=new T.Mesh(this.grained(block(w,.13,1.25,.055)),this.plankMat()); this.plank.castShadow=this.plank.receiveShadow=true; this.plankW=w; } if(!this.plank.parent) this.scene.add(this.plank); this.plank.position.set(0,y-.068,z); }
  // ---- the big pots, for teams ----
  addPot(tone,goal,level=0){ const p=new Pot(tone,goal,t=>this.makeTin(t).g).set(level); this.pots.push(p); this.scene.add(p.g); return p; }
  noPots(){ this.pots.forEach(p=>{ this.scene.remove(p.g); p.dispose(); }); this.pots=[]; }
  spillPot(p,v,sound){ p.spill(v,{sound,drop:(...a)=>this.drop(...a)}); }
  // everyone in, and out again the same colour, as far up as the paint reached
  jumpIn(list,pot,f,spots,{sound=()=>{},each=()=>{},done=()=>{}}={}){ list.forEach((a,i)=>{ const T0=.2+i*.46, line=f>=1?a.height+.15:a.levelFor(Math.max(.02,f)), sink=pot.top-line, px=pot.x+(((i*2)%3)-1)*.34; a.rest().feel('happy').set({squash:-.17,lz:.1,rz:.1});
    a.run([[T0,()=>{ sound('leap'); a.set({squash:.06}).feel('wow'); a.leap(px,pot.z,{t:.66,up:1.75,arms:2.75,to:sink,then:()=>{ a.floor=sink; a.set({squash:0,legL:0,legR:0}); this.splash(px,pot.top,a.tone,34); sound('splash'); pot.plop(1.3); } }); }],[T0+.86,()=>{ a.coat(f); each(i); }],
      [T0+1.18,()=>{ const s=spots[i]; sound('out'); a.feel('laugh').set({squash:.1,lz:2.4,rz:2.4}); this.splash(px,pot.top,a.tone,12); a.leap(s[0],s[1],{t:.74,up:1.9,to:0,then:()=>{ a.floor=0; sound('land'); this.dripsFrom(a); a.happy(); if(i===list.length-1) setTimeout(done,500); }}); }]]); }); }
  // ---- the tin ----
  bringTin(info,x){ this.takeTin(); const t=this.makeTin(info); this.scene.add(t.g); this.tin={...t,x:new Spring(x+4,75,13),y:new Spring(0,200,12),rock:new Spring(0,120,8)}; this.tin.x.t=x; return this.tin; }
  makeTin(info){
    const g=new T.Group(); const steel=new T.MeshPhysicalMaterial({color:'#D7DBE0',metalness:1,roughness:.24}), paint=new T.MeshPhysicalMaterial({color:info.p||info.c,roughness:.10,clearcoat:1,clearcoatRoughness:.04,metalness:info.metal?.7:0});
    const cv=document.createElement('canvas'); cv.width=1600; cv.height=300; const q=cv.getContext('2d'); q.fillStyle='#FBF7EC'; q.fillRect(0,0,1600,300); q.fillStyle=info.c; q.fillRect(0,196,1600,104);
    q.textAlign='center'; for(const cx of [400,1200]){ q.fillStyle='#1B1712'; q.font='800 58px Funnel,sans-serif'; q.fillText(info.hue,cx,88); q.font='600 30px Funnel,sans-serif'; q.fillText('Colour Me Clever',cx,140); q.fillStyle=info.on; q.font='700 40px Funnel,sans-serif'; q.fillText('High gloss',cx,262); }
    const tx=new T.CanvasTexture(cv); tx.colorSpace=T.SRGBColorSpace; tx.anisotropy=8;
    const R=.62,H=.98, wall=new T.Mesh(turned([[0,0],[R-.02,0,1],[R+.012,.012],[R+.012,.035,1],[R,.045,1],[R,H-.045,1],[R+.022,H-.03],[R+.018,H,1],[R-.045,H,1],[R-.05,H-.12,1],[R-.05,H-.12]],64),steel);
    const lab=new T.Mesh(new T.CylinderGeometry(R+.006,R+.006,H-.24,64,1,true),new T.MeshPhysicalMaterial({map:tx,roughness:.42,clearcoat:.4})); lab.position.y=H/2; lab.rotation.y=-PI/2;
    const top=new T.Mesh(turned([[0,.012],[.3,.010],[R-.10,.0],[R-.052,.014]],64),paint); top.position.y=H-.115;
    const handle=new T.Mesh(pipe([V3(-R-.02,H-.13,0),V3(-R*.86,H-.52,R*.62),V3(0,H-.72,R*1.02),V3(R*.86,H-.52,R*.62),V3(R+.02,H-.13,0)],.013,.013,50,10),steel);
    [wall,lab,top,handle].forEach(m=>{ m.castShadow=true; m.receiveShadow=true; g.add(m); });
    return {g,top,surf:H-.105,R,paint};
  }
  sendTin(){ if(this.tin){ this.tin.x.t=this.tin.x.x+5; this.tin.leaving=this.clock+1.2; } }
  takeTin(){ if(this.tin){ this.scene.remove(this.tin.g); this.tin.g.traverse(o=>{ if(o.isMesh){ o.geometry.dispose(); o.material.dispose(); } }); this.tin=null; } }
  // in he goes, out she comes, one coat further up
  dip(a,from,to,{home=0,sound=()=>{},onPeak=()=>{}}={}){
    return new Promise(done=>{
      const tin=this.tin, X=tin.x.t, full=to>=1, line=full?a.height+.15:a.levelFor(to), sink=tin.surf-line;
      a.rest().feel('happy').set({headY:.55,squash:-.17,lz:.1,rz:.1});
      a.run([[.26,()=>{ sound('leap'); a.set({squash:.06,headY:.2}).feel('wow'); a.leap(X,0,{t:.62,up:1.55,arms:2.75,to:sink,then:()=>{ a.set({squash:0,legL:0,legR:0}); a.floor=sink; } }); }],
        [.26+.40,()=>{ this.splash(X,tin.surf,a.tone,full?46:26); sound('splash'); tin.rock.v+=3.2; tin.y.v-=1.6; }],
        [.26+.62+.10,()=>{ a.coat(to); onPeak(); }],
        [.26+.62+(full?.85:.34),()=>{ sound('out'); a.feel('laugh').set({squash:.1,lz:2.4,rz:2.4}); this.splash(X,tin.surf,a.tone,14); tin.rock.v-=2.4; a.leap(home,0,{t:.70,up:full?2.5:1.75,to:0,then:()=>{ a.floor=0; sound('land'); this.dripsFrom(a); a.happy(); this.sendTin(); setTimeout(done,full?500:900); }}); }]]);
    });
  }
  // ---- droplets ----
  makeDrops(){ const n=90, m=new T.InstancedMesh(new T.SphereGeometry(1,14,10),new T.MeshPhysicalMaterial({color:'#fff',roughness:.22,envMapIntensity:.8}),n); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.castShadow=true; m.frustumCulled=false; this.D=[...Array(n)].map(()=>({life:0})); this.scene.add(m); this.dn=0; m.count=n; return m; }
  drop(x,y,z,vx,vy,vz,r,col){ const d=this.D[this.dn=(this.dn+1)%this.D.length]; Object.assign(d,{x,y,z,vx,vy,vz,r,life:1,flat:0}); this.drops.setColorAt(this.dn,new T.Color(col)); if(this.drops.instanceColor) this.drops.instanceColor.needsUpdate=true; }
  splash(x,y,info,n=24){ for(let i=0;i<n;i++){ const a=Math.random()*TAU, s=.6+Math.random()*1.5; this.drop(x+Math.cos(a)*.38,y+.03,Math.sin(a)*.38,Math.cos(a)*s,2.4+Math.random()*3.1,Math.sin(a)*s,.022+Math.random()*.046,info.p||info.c); } }
  dripsFrom(a){ for(let i=0;i<7;i++) this.drop(a.x+(Math.random()-.5)*.6,.35+Math.random()*.3,.1+(Math.random()-.5)*.3,(Math.random()-.5)*1.4,1+Math.random(),(Math.random()-.3)*1.2,.02+Math.random()*.03,a.tone.c); }
  burst(x,y,cols,n=60){ for(let i=0;i<n;i++){ const a=Math.random()*TAU,s=1+Math.random()*3; this.drop(x,y,.2,Math.cos(a)*s,2.5+Math.random()*5,Math.sin(a)*s*.6,.025+Math.random()*.055,cols[i%cols.length]); } }

  // if a phone can't keep up, draw slightly fewer dots. But some are only being careful: Low Power Mode shows half the frames whatever we draw.
  // So try it, and if that didn't make it any quicker, put every dot back and leave it alone
  pace(dt){ if(dt>.3||this.paced) return; const P=this.P||(this.P={n:0,s:0}); if(++P.n<=20) return; P.s+=dt; if(P.n<110) return; const ft=P.s/90; P.n=0; P.s=0; this.q??=1;
    if(P.was){ if(ft>P.was*.90){ this.q=P.q; this.paced=true; return; } P.was=0; } if(ft>.0235&&this.q>.62){ P.was=ft; P.q=this.q; this.q*=.8; } }
  // keep real time even when a phone drops frames: several small steps, one picture
  tick(dt){ this.resize(); this.pace(dt); dt=Math.min(dt,.4); const n=Math.max(1,Math.ceil(dt/.034)); for(let i=0;i<n;i++) this.step(dt/n); this.r.render(this.scene,this.cam); }
  step(dt){
    this.clock+=dt; const U=this.U; U.t.value=this.clock;
    if(this.wave){ this.wave.s+=dt/this.wave.time; const s=Math.min(1,this.wave.s); U.w.value=Math.max(.0001,s<.5?2*s*s*.92+.08*s:1-Math.pow(1-s,2)*2*.92-.08*(1-s)); if(s>=1){ U.A.value=U.B.value; U.Ad.value=U.Bd.value; U.w.value=0; this.wave.done(); } }
    const n=Math.max(1,Math.ceil(dt/.01)), all=[this.f.u,this.f.y,this.f.x,this.f.cx,this.dimS,this.spotY,...(this.tin?[this.tin.x,this.tin.y,this.tin.rock]:[])]; for(let i=0;i<n;i++) all.forEach(s=>s.step(dt/n));
    U.dim.value=Math.max(0,this.dimS.x); const sh=this.showS; if(sh.x!==sh.t){ sh.x=sh.t>sh.x?Math.min(sh.t,sh.x+dt/1.15):Math.max(sh.t,sh.x-dt/.7); U.show.value=sh.x<=0?0:.0001+sh.x*sh.x*(3-2*sh.x); if(sh.x<=0&&this.after){ const f=this.after; this.after=null; f(); } }
    this.actors.forEach(a=>{ a.update(dt); if(a.crown){ const c=a.crown; for(let i=0;i<n;i++) c.sp.step(dt/n); c.position.y=Math.max(-.03,c.sp.x)-.03; c.rotation.y+=dt*(c.sp.x>.05?7:0); } });
    this.antics?.update(dt); if(this.drama) this.drama.update(dt);
    if(this.fir?.g.parent&&!this.fir.update(dt,this.clock)) this.scene.remove(this.fir.g);
    if(this.merry){ const on=!!this.snowy; if(on||this.flakes?.g.parent){ const s=this.flakes||(this.flakes=new Snow()), a=this.world(0,this.H,-2), b=this.world(this.W,0,-2); if(!s.g.parent) this.scene.add(s.g); if(!s.update(dt,this.clock,on,[a.x,b.x,Math.max(0,a.y),b.y])) this.scene.remove(s.g); } }
    this.blocks.update(dt); this.pots.forEach(p=>p.update(dt)); if(this.jose&&this.jose.on) this.jose.update(dt);
    if(this.trail&&Math.abs(this.trail.j.x-this.trail.x)>.21){ const t=this.trail; t.x=t.j.x; t.side=-t.side; this.print(t.j.x,t.j.z,t.j.j.yaw.t,t.side); }
    if(this.tin){ const t=this.tin; t.g.position.set(t.x.x,t.y.x*.1,0); t.g.rotation.z=t.rock.x*.06-(t.x.v)*.012; t.top.rotation.z=-t.rock.x*.09; t.top.rotation.x=Math.sin(this.clock*2.2)*.010; if(t.leaving&&this.clock>t.leaving) this.takeTin(); }
    const M=this._m||(this._m=new T.Matrix4()), Q=new T.Quaternion(), S=V3(0,0,0), P=V3(0,0,0); this.D.forEach((d,i)=>{ if(d.life>0){ if(!d.flat){ d.vy-=12*dt; d.x+=d.vx*dt; d.y+=d.vy*dt; d.z+=d.vz*dt; if(this.drama?.k?.sea>d.y&&d.vy<0) d.life=0; else if(d.y<.012&&d.vy<0){ d.flat=.001; d.y=.006; } } else { d.flat=Math.min(1,d.flat+dt*9); d.life-=dt*.55; }
        const k=d.flat?1+d.flat*.9:1, f=d.life>.35?1:Math.max(0,d.life/.35), st=d.flat?1:1+Math.min(.8,Math.abs(d.vy)*.10); P.set(d.x,d.y,d.z); S.set(d.r*k*f,d.flat?d.r*.16*f:d.r*st,d.r*k*f); } else { P.set(0,-9,0); S.set(0,0,0); } M.compose(P,Q,S); this.drops.setMatrixAt(i,M); }); this.drops.instanceMatrix.needsUpdate=true;
    this.place(); this.onframe&&this.onframe(dt);
  }
  place(){ // a long lens, shifted rather than tilted, so nobody leans
    const u=this.f.u.x, vis=this.H/u, half=17*PI/360, d=vis/2/Math.tan(half), c=this.cam, eye=1.95; c.position.set(this.f.x.x,eye,d); c.rotation.set(0,0,0); c.near=Math.max(.3,d-8); c.far=d+14; c.updateProjectionMatrix();
    // feet at world y=0 should land f.y px from the top
    const ndc=1-2*this.f.y.x/this.H, now=(0-eye)/(vis/2); c.projectionMatrix.elements[9]=-(ndc-now); c.projectionMatrix.elements[8]=-(2*this.f.cx.x/this.W-1); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    this.U.foot.value=1-this.f.y.x/this.H; this.U.spot.value.set(this.f.cx.x/this.W,1-(this.f.y.x-u*1.15)/this.H);
    if(this.showS.x>0&&this.U.plate.value){ const t=this.U.plate.value, A=t.image.width/t.image.height, wide=t.wide, st=t.at[1], wet=this.U.wet.value>0, feet=this.f.y.x, hi=this.W/A, z=Math.max(wide?1:1.04,wet?this.H/hi:feet/(st*hi),wide?this.H/hi:0), Wk=this.W*z, Hk=hi*z, top=Math.max(wet?this.H-Hk:-1e4,Math.min(0,feet-st*Hk)), left=Math.min(0,Math.max(this.W-Wk,this.f.cx.x-t.at[0]*Wk)); this.U.fit.value.set(left/this.W,1-(top+Hk)/this.H,Wk/this.W,Hk/this.H); }
    const k=this.key; k.position.set(this.f.x.x-3.0,6.4,5.4); k.target.position.set(this.f.x.x,.6,0); const w=Math.max(2.2,Math.min(5.5,this.W/u*.62)), sc=k.shadow.camera; if(Math.abs(sc.right-w)>.2){ sc.left=-w; sc.right=w; sc.top=w*.95; sc.bottom=-w*.62; sc.updateProjectionMatrix(); }
  }
}
