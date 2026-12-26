// Movement. Every joint is a spring, so a pose is only ever a wish and the wood catches up in its own time.
import { Figure } from './figures.js';
import { T } from './turning.js';
const PI=Math.PI, G=15;
class Spring{ constructor(v=0,k=170,c=17){ this.x=v; this.v=0; this.t=v; this.k=k; this.c=c; } step(d){ this.v+=((this.t-this.x)*this.k-this.v*this.c)*d; this.x+=this.v*d; } }
const JOINTS={ // name: [rest, stiffness, damping]
  yaw:[0,70,13], leanX:[0,150,15], leanZ:[0,130,13], squash:[0,340,15],
  headX:[0,150,13], headY:[0,110,14], headZ:[0,120,11],
  lx:[0,130,12], lz:[.46,130,11], le:[-.22,170,13], lex:[0,150,13],
  rx:[0,130,12], rz:[.46,130,11], re:[-.22,170,13], rex:[0,150,13],
  legL:[0,170,15], legR:[0,170,15], topY:[0,190,11], topZ:[0,120,8], bounce:[0,160,12],
  cl:[0,150,15], cr:[0,150,15], // how far each hand is over its eye
};
let nth=0;
export class Actor extends Figure{
  constructor(id){
    super(id); this.j={}; for(const k in JOINTS) this.j[k]=new Spring(...JOINTS[k]);
    this.clock=nth++*1.7; this.y=0; this.vy=0; this.spinA=0; this.spinV=0; this.air=false; this.base='calm'; this.nextBlink=1+Math.random()*3; this.nextGlance=2+Math.random()*3; this.script=[]; this.topSpin=0; this.topV=0; this.energy=1;
    this.x=0; this.z=0; this.path=null; this.floor=0; this.onLand=null; this.glowT=0; this.face=0;
  }
  // how high the top of the head is, hat and all, standing still
  summit(){ if(!this.peak){ this.root.updateMatrixWorld(true); const b=new T.Box3(), c=this.crown; if(c) this.crownSpot.remove(c); b.setFromObject(this.root); if(c) this.crownSpot.add(c); this.peak=(b.max.y-this.root.position.y)/this.root.scale.y; } return this.peak+(this.crown?this.crown.paper?.36:.2:0); }
  reset(){ this.brave=this.low=false; this.clear=0; this.dye(null); for(const k in JOINTS){ const j=this.j[k]; j.x=j.t=JOINTS[k][0]; j.v=0; } this.y=this.vy=this.x=this.z=this.spinA=this.spinV=this.floor=this.face=this.topV=0; this.air=false; this.path=null; this.script=[]; this.shaking=false; this.onLand=null; this.climb=null; while(this.crownSpot.children.length) this.crownSpot.remove(this.crownSpot.children[0]); this.crown=null; this.feel('calm'); }
  set(o){ for(const k in o) this.j[k].t=o[k]; return this; }
  kick(o){ for(const k in o) this.j[k].v+=o[k]; return this; }
  rest(){ for(const k in JOINTS) if(k!=='yaw') this.j[k].t=JOINTS[k][0]; return this; }
  feel(m){ if(m==='sad'&&this.brave) m='wow'; this.base=m; this.mood(m); this.nextBlink=this.clock+1.4+Math.random()*2.5; return this; }
  run(list){ this.script=list.map(([t,f])=>[this.clock+t,f]); return this; }
  jump(v){ if(this.low) v*=.62; /* a shelf overhead */ if(this.clear) v=Math.min(v,Math.sqrt(2*G*this.clear)); /* never into the heading */ this.vy=v; this.air=true; this.kick({squash:3.2}); return this; }
  // ---- moves ----
  idle(m='calm'){ this.loop=null; return this.rest().feel(m).run([]); }
  wave(){ return this.rest().feel('happy').set({rz:2.55,re:.15,headZ:-.10}).run([[.28,()=>this.set({rz:2.15})],[.46,()=>this.set({rz:2.75})],[.64,()=>this.set({rz:2.15})],[.82,()=>this.set({rz:2.75})],[1.05,()=>this.idle('calm')]]); }
  happy(){ return this.rest().feel('laugh').set({squash:-.16,lz:.2,rz:.2}).run([
    [.13,()=>{ this.set({squash:0,lz:2.45,rz:2.45,le:.05,re:.05,headX:-.18}); this.jump(4.6); this.topPop(); }],
    [.88,()=>{ this.set({lz:1.6,rz:1.6,squash:-.12}); }],[1.0,()=>{ this.set({lz:2.5,rz:2.5,squash:0,headZ:.12}); this.jump(3.9); }],
    [1.75,()=>this.set({lz:2.5,rz:2.5,headZ:-.10})],[2.0,()=>this.set({headZ:.08,headX:0})],[2.5,()=>this.idle('happy')]]); }
  cheer(){ return this.rest().feel('happy').set({lz:2.45,rz:2.45,le:.05,re:.05,headX:-.12}).run([[.1,()=>this.jump(3.2)],[.7,()=>this.jump(2.8)],[1.25,()=>this.set({lz:2.2,rz:2.9})],[1.5,()=>this.set({lz:2.9,rz:2.2})],[1.9,()=>this.idle('happy')]]); }
  // holding something up for everybody to see, and rather proud of it
  brandish(){ return this.rest().feel('happy').set({lz:2.80,le:.05,headZ:.06}).run([[.35,()=>this.set({lz:2.55})],[.6,()=>this.set({lz:2.95})],[.85,()=>this.set({lz:2.60})],[1.1,()=>this.set({lz:2.80})]]); }
  clap(n=6){ const s=[]; this.rest().feel('happy').set({lx:-1.15,rx:-1.15,lz:.05,rz:.05,le:.55,re:.55}); for(let i=0;i<n;i++){ s.push([.22+i*.24,()=>this.set({le:.95,re:.95})],[.34+i*.24,()=>this.set({le:.45,re:.45})]); } s.push([.3+n*.24,()=>this.idle('happy')]); return this.run(s); }
  // got it wrong: a gasp, a hand over the face, a shake of the head, and then they laugh it off
  oops(){ return this.rest().feel('wow').set({headX:-.12,lz:1.5,rz:1.5,le:.6,re:.6}).run([[.36,()=>this.set({cr:1,lz:.36,rz:.46,le:-.22,re:-.22,headX:.20,leanX:.08})],[.75,()=>this.set({headY:.20})],[1.0,()=>this.set({headY:-.20})],[1.25,()=>this.set({headY:.12})],[1.5,()=>this.rest().feel('laugh').set({headX:-.10})],[2.3,()=>this.idle('happy')]]); }
  think(){ return this.rest().feel('think').set({headZ:.15,headX:-.06,headY:.14,rx:-1.35,rz:-.10,re:1.05,rex:-1.15,lx:-.55,lz:.02,le:.95,lex:-.85}).run([]); }
  nervous(){ return this.rest().feel('wow').set({lx:-1.5,rx:-1.5,lz:-.04,rz:-.04,le:.42,re:.42,lex:-1.35,rex:-1.35,squash:-.05,headX:.05}).run([]).tremble(); }
  // both hands over the eyes. Now and then one slips for a peep, and goes straight back
  noPeeking(){ const cover=()=>this.rest().feel('calm').set({cl:1,cr:1,headX:.10,leanX:.05,squash:-.05}), peep=()=>{ const l=Math.random()<.5, s=l?-1:1; this.feel('smug').set({[l?'cl':'cr']:.52,headZ:-s*.10,headX:.04}); this.script.push([this.clock+.75,cover],[this.clock+3.4+Math.random()*2.6,peep]); }; cover(); return this.run([[2.2,peep]]); }
  peekaboo(){ this.happy(); this.script[this.script.length-1][1]=()=>this.noPeeking(); return this; }
  look(){ this.rest().feel('laugh').set({lz:1.7,rz:1.7,le:.5,re:.5}).run([[.7,()=>this.idle('happy')]]); return this.jump(2.8); }
  tremble(){ this.shakeT=this.clock; this.shaking=true; return this; }
  shrug(){ return this.rest().feel('smug').set({lz:1.15,rz:1.15,le:.9,re:.9,headZ:.20,squash:.03}).run([[.7,()=>this.idle()]]); }
  spin(turns=2){ return this.rest().feel('laugh').set({squash:-.18,lz:1.2,rz:-.6}).run([[.16,()=>{ this.set({squash:0,lz:1.5,rz:1.5,le:0,re:0}); this.jump(5.4); this.spinV=turns*2*PI/.72; this.spinTo=this.spinA+turns*2*PI; this.topPop(); }],[.86,()=>{ this.set({lz:2.45,rz:2.45,headX:-.14}); }],[1.7,()=>this.idle('happy')]]); }
  dance(){ let n=0; const step=()=>{ const s=n%2?1:-1; this.set({leanZ:s*.13,headZ:-s*.17,lz:n%4<2?2.6:1.0,rz:n%4<2?1.0:2.6,squash:-.07,legL:s>0?-.32:0,legR:s>0?0:-.32}); if(n%8===7){ this.jump(4.8); this.spinV=2*PI/.64; this.spinTo=this.spinA+2*PI; } else if(n%2===0) this.jump(1.9); n++; this.script.push([this.clock+.34,()=>this.set({squash:.05})],[this.clock+.42,step]); }; this.rest().feel('laugh'); this.run([]); step(); return this; }
  // the paint creeps up to a new line, rather than jumping there
  rise(f,secs=.45){ this.climb={from:this.u.uLevel.value<0?.04:this.u.uLevel.value,to:this.levelFor(f),s:0,secs}; this.fill=f; return this; }
  topPop(){ this.kick({topY:2.4,topZ:2.0}); this.topV+=16; this.glowT=1; return this; }
  // a leap along an arc to (x,z), optionally down to a different floor
  leap(x,z,{t=.62,up=1.5,to=0,arms=2.2,then}={}){ if(this.clear&&up<2) up=Math.min(up,this.clear+.1); this.path={x0:this.x,z0:this.z,y0:this.y,x1:x,z1:z,y1:to,up,t,s:0,then}; this.air=true; this.set({legL:-.45,legR:.35,lz:arms,rz:arms,le:.05,re:.05,squash:.08}); return this; }
  update(dt){
    this.clock+=dt; const c=this.clock, J=this.j;
    while(this.script.length&&this.script[0][0]<=c){ const f=this.script.shift()[1]; f(); this.script.sort((a,b)=>a[0]-b[0]); }
    let n=Math.max(1,Math.ceil(dt/.009)), d=dt/n; for(let i=0;i<n;i++) for(const k in J) J[k].step(d);
    if(this.path){ const p=this.path; p.s=Math.min(1,p.s+dt/p.t); const s=p.s; this.x=p.x0+(p.x1-p.x0)*s; this.z=p.z0+(p.z1-p.z0)*s; this.y=p.y0+(p.y1-p.y0)*s+4*p.up*s*(1-s); J.leanZ.t=-(p.x1-p.x0)*.16*(1-2*s); if(s>=1){ this.path=null; this.air=false; J.leanZ.t=0; this.set({legL:0,legR:0}); J.squash.v-=4.4; p.then&&p.then(); } }
    else if(this.air){ this.vy-=G*dt; this.y+=this.vy*dt; const u=this.vy*.055; J.legL.t=-.16; J.legR.t=.16; if(this.y<=this.floor){ this.y=this.floor; this.air=false; J.squash.v-=Math.min(5.5,Math.abs(this.vy)*.95); J.topY.v+=Math.abs(this.vy)*.28; J.legL.t=J.legR.t=0; this.vy=0; this.onLand&&this.onLand(); } }
    if(this.climb){ const m=this.climb; m.s=Math.min(1,m.s+dt/m.secs); this.u.uLevel.value=m.from+(m.to-m.from)*(1-Math.pow(1-m.s,3)); if(m.s>=1) this.climb=null; }
    if(this.spinV){ this.spinA+=this.spinV*dt; if(this.spinA>=this.spinTo){ this.spinA=this.spinTo%(2*PI); this.spinV=0; } }
    const still=!this.script.length&&!this.air&&!this.path, b=Math.sin(c*1.9), q=still?1:.3;
    // glancing about and blinking
    if(c>this.nextGlance&&this.base==='calm'&&still){ this.set({headY:(Math.random()-.5)*.7,headZ:(Math.random()-.5)*.14,headX:(Math.random()-.5)*.12}); this.nextGlance=c+1.6+Math.random()*3; }
    if(c>this.nextBlink){ if(this._mood==='blink'){ this.mood(this.base); this.nextBlink=c+1.6+Math.random()*3.4; } else if(['calm','think','smug','sad'].includes(this.base)){ this.mood('blink'); this.nextBlink=c+.12; } else this.nextBlink=c+1; }
    const tr=this.shaking&&this.base==='wow'?Math.sin(c*46)*.012:(this.shaking=false,0);
    const sq=J.squash.x+b*.008*q, sy=1+sq, sx=1-sq*.55;
    this.root.position.set(this.x+tr,this.y,this.z); this.root.rotation.y=J.yaw.x+this.face; this.hop.rotation.y=this.spinA;
    this.bod.scale.set(sx,sy,sx); this.bod.position.y=.30*(1+sq*.7); this.bod.rotation.set(J.leanX.x,0,J.leanZ.x+Math.sin(c*.95)*.012*q);
    this.legs.forEach((l,i)=>{ l.position.y=.33*(1+sq*.5); l.scale.y=1+sq*.5; l.rotation.x=(i?J.legR:J.legL).x; });
    const [L,R]=this.arms, sway=Math.sin(c*1.9+.6)*.03*q;
    L.a.rotation.set(J.lx.x,0,-(J.lz.x+sway)); L.el.rotation.set(J.lex.x,0,-J.le.x); R.a.rotation.set(J.rx.x,0,J.rz.x+sway); R.el.rotation.set(J.rex.x,0,J.re.x);
    this.neck.rotation.set(J.headX.x+J.leanX.x*-.2,J.headY.x,J.headZ.x+Math.sin(c*.95+1)*.014*q);
    this.neck.scale.set(1/Math.sqrt(sx),1+(sy-1)*-.35,1/Math.sqrt(sx));
    if(J.cl.x>.004||J.cr.x>.004||this.shut){ this.shut=J.cl.x>.004||J.cr.x>.004; this.shield(J.cl.x,J.cr.x); }
    if(this.top){ this.topV*=Math.pow(.18,dt); this.topSpin+=this.topV*dt; this.top.position.y=Math.max(0,J.topY.x); this.top.rotation.z=J.topZ.x*.12; this.top.rotation.y=['olive','umber'].includes(this.id)?this.topSpin:0; }
    if(this.prop){ this.topV*=Math.pow(.35,dt); this.prop.rotation.z+=dt*(7+this.topV*2.2); }
    if(this.info.id==='lime'||this.info.id==='amber'){ this.glowT*=Math.pow(.42,dt); const glad=this.base==='happy'||this.base==='laugh'; this.glow.value=this.info.id==='lime'?(glad?.85:.05+.5*this.glowT):((glad?.9:.12)*(.5+.5*Math.sin(c*11))); }
  }
}
export { Spring };
