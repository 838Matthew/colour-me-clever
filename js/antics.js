// What the pieces get up to while everybody's thinking: peering at next door's answer, nudging, whispering,
// coming right up to the glass for a look. Anything the game asks of a piece ends its mischief at once.
const R=Math.random, among=l=>l[Math.floor(R()*l.length)];
const free=a=>a.root.visible&&!a.script.length&&!a.air&&!a.path&&!a.spinV&&['calm','think','happy'].includes(a.base)&&a.j.cl.t<.01&&a.j.cr.t<.01;
// plays a list of [seconds, what] on one piece, then puts it back exactly as it stood
function act(a,list,end){
  const was={}, mood=a.base; for(const k in a.j) was[k]=a.j[k].t; let now=mood; const mine=f=>()=>{ if(a.base!==now) return void(a.script=[]); f(a); now=a.base; };
  a.run([...list.map(([t,f])=>[t,mine(f)]),[end,mine(()=>{ a.set(was).feel(mood); })]]);
}
const to=(s,v)=>s>0?{rz:v}:{lz:v}, el=(s,v)=>s>0?{re:v,rex:0,rx:0}:{le:v,lex:0,lx:0};
const TWO={
  // a long look at next door's answer, caught, and suddenly very interested in the ceiling
  peer(a,b,s){ act(a,[[0,a=>a.feel('smug').set({headY:s*.5,leanZ:-s*.10})],[.55,a=>a.set({headY:s*.85,leanZ:-s*.24,headX:.10,headZ:-s*.10})],[1.75,a=>a.feel('calm').set({headY:-s*.55,leanZ:s*.06,headX:-.34,headZ:s*.10}).kick({squash:-1.2})],[2.35,a=>a.set({headY:-s*.75})],[2.75,a=>a.set({headY:-s*.35})]],3.3);
    act(b,[[1.5,b=>b.feel('wow').set({headY:-s*.75,leanZ:-s*.05}).kick({squash:1.4})],[2.5,b=>b.feel('smug').set({headZ:s*.16})]],3.5); },
  // an elbow in the ribs, and one straight back
  nudge(a,b,s){ act(a,[[0,a=>a.feel('smug').set({headY:s*.6,...to(s,.5),...el(s,1.5)})],[.35,a=>a.set({leanZ:-s*.16,...to(s,1.15)}).kick({leanZ:-s*2})],[.55,a=>a.set({leanZ:0,...to(s,.3)})],[1.3,a=>a.feel('laugh').kick({leanZ:s*3.4,squash:-1.6})],[1.5,a=>a.set({headX:-.12})]],2.6);
    act(b,[[.42,b=>b.feel('wow').kick({leanZ:-s*3.2,squash:-1.4}).set({headY:-s*.6})],[.95,b=>b.feel('smug').set({...to(-s,.5),...el(-s,1.5)})],[1.22,b=>b.set({leanZ:s*.16,...to(-s,1.15)})],[1.45,b=>b.feel('laugh').set({leanZ:0,...to(-s,.3)})]],2.6); },
  // a whisper, and it's a good one
  whisper(a,b,s){ act(a,[[0,a=>a.feel('smug').set({headY:s*.75,leanZ:-s*.22,headZ:-s*.08,...to(s,2.1),...el(s,.9)})],[.5,a=>a.kick({headX:1.2})],[.8,a=>a.kick({headX:-1.2})],[1.1,a=>a.kick({headX:1.2})],[1.6,a=>a.feel('laugh').set({leanZ:0,headY:s*.3,...to(s,.2)})]],2.7);
    act(b,[[.25,b=>b.set({leanZ:s*.12,headZ:s*.16,headY:s*.1})],[1.5,b=>b.feel('wow').set({leanZ:0,headY:-s*.5,headX:-.08}).kick({squash:1.6})],[1.95,b=>b.feel('laugh').set({headX:-.2,headY:0}).kick({squash:-2})],[2.25,b=>b.kick({squash:-1.6})]],2.9); },
};
const ONE={
  // right up to the glass for a good look at whoever's playing
  glass(a){ const x=a.x, z=a.z, y=a.y, rest=['lz','rz','le','re','squash','leanZ'].map(k=>[k,a.j[k].t]);
    act(a,[[0,a=>{ a.feel('wow').leap(x,z+.8,{t:.42,up:.22,to:y,arms:.5}); a.out={x,z,at:z+.8}; }],[.55,a=>a.set({headX:.12,leanX:.17,lz:.9,rz:.9,le:1.2,re:1.2,headY:-.35})],[1.15,a=>a.set({headY:.35})],[1.7,a=>a.feel('smug').set({headY:0,headZ:.16})],[2.2,a=>{ a.feel('laugh').set({leanX:0,headX:-.08}); a.out=null; a.leap(x,z,{t:.42,up:.3,to:y,arms:1.2}); }],[2.75,a=>a.set(Object.fromEntries(rest))]],2.9); },
  // a little shuffle when it thinks nobody's looking
  shuffle(a){ const steps=[[0,a=>a.feel('happy').set({lz:.7,rz:.7,le:1.3,re:1.3})]]; for(let i=0;i<7;i++){ const s=i%2?1:-1; steps.push([.12+i*.24,a=>a.set({leanZ:s*.13,headZ:-s*.18,legL:s>0?-.25:0,legR:s>0?0:-.25}).kick({squash:-1.1})]); } steps.push([1.95,a=>a.feel('wow').set({leanZ:0,headZ:0,legL:0,legR:0,headY:.6})],[2.4,a=>a.feel('calm').set({headY:-.2,headX:-.26,lz:.12,rz:.12})]); act(a,steps,3); },
  // checks both ways, then has a private giggle
  giggle(a){ act(a,[[0,a=>a.feel('smug').set({headY:-.7})],[.55,a=>a.set({headY:.7})],[1.05,a=>a.feel('laugh').set({headY:0,headX:.14,lz:.3,rz:.3,lx:-1.3,rx:-1.3,le:1.25,re:1.25})],[1.2,a=>a.kick({squash:-1.7})],[1.42,a=>a.kick({squash:-1.7})],[1.64,a=>a.kick({squash:-1.7})],[1.86,a=>a.kick({squash:-1.7})]],2.5); },
  // up on tiptoe, neck stretched, to read the question
  stretch(a){ act(a,[[0,a=>a.feel('think').set({squash:.13,headX:.16,leanX:.08,headZ:.12})],[.6,a=>a.set({headY:-.3})],[1.0,a=>a.set({headY:.3})],[1.5,a=>a.feel('wow').set({squash:-.04,headX:-.12,leanX:0,headY:0}).kick({squash:2})]],2.3); },
};
// what José says when he catches them at it
const CAUGHT={peer:'No peeking!',whisper:'I can see you whispering.',giggle:'Ooh, somebody looks very sure.',stretch:'Don’t look at me. I’m only the host.'};
export class Antics{
  constructor(stage){ this.stage=stage; this.wait=2.2; this.last=''; this.told=0; this.say=()=>{}; }
  // one bit of mischief at a time, never twice running
  update(dt){
    for(const a of this.stage.actors) if(a.out&&!a.script.length&&!a.path&&!a.air){ const o=a.out; a.out=null; if(a.x===o.x&&a.z===o.at) a.leap(o.x,o.z,{t:.3,up:.15,to:a.y,arms:a.j.lz.t}); } // called away while it was at the glass: straight back to its place
    if((this.wait-=dt)>0) return; const S=this.stage, all=S.actors.filter(free); this.wait=.6;
    if(S.drama?.k||!all.length||all.length<S.actors.length*.6) return;
    const low=all.filter(a=>a.y<.05), pairs=[]; for(const a of all) for(const b of all) if(a!==b&&Math.abs(a.y-b.y)<.05&&Math.abs(a.z-b.z)<.3&&Math.abs(a.x-b.x)<1.35) pairs.push([a,b]);
    const names=[...(pairs.length?[...Object.keys(TWO),...Object.keys(TWO)]:[]),...Object.keys(ONE)].filter(n=>n!==this.last&&(n!=='glass'||low.length)), n=among(names); this.last=n;
    if(TWO[n]){ const [a,b]=among(pairs); TWO[n](a,b,Math.sign(b.x-a.x)); } else ONE[n](among(n==='glass'?low:all));
    this.wait=4.2+R()*3.2; const j=S.jose, t=performance.now(); if(CAUGHT[n]&&j?.on&&j.topper?.visible&&t-this.told>50000&&R()<.5){ this.told=t; setTimeout(()=>this.say(CAUGHT[n]),1500); }
  }
}
export { ONE, TWO };
