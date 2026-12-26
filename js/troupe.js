// The director. One line of stage directions becomes a whole scene: who is on, what they carry, and what goes wrong.
//   Answer|set|cast and props|what happens|note
//   cast:   rosie@-1 navy@1 🪣@0 ledge:red*2@1,0,-.4   (id or picture, :colour, *size, ~ faces the other way, ! waits unseen, @x,y,z)
//   action: A walk 0; A kick 1 & 1 fly 3,2; B cry      (A to F the cast, 1 to 9 the props, ; then, & together, ~ do not wait, :2 take two seconds)
import { T,V3,TAU,turned,ball,ring,rod,pipe,block,merge,place } from './turning.js';
import { paint,wood,cut,disc,waves,hill,ground,cloud,crownOf,clamp,ease,PI } from './drama.js';
import { SHEET,CELL,GRID } from './props.js';
import { CAST } from './cast.js';
import { Sound } from './sound.js';
const {sin,cos,abs,min,max,floor,round,random,sign,hypot}=Math, D90=PI/2;
const HUE={ sand:'#E9C58B',red:'#E3202B',blue:'#1C6FE0',sky:'#5BC0F2',green:'#1FA83C',lime:'#8FD21E',yellow:'#FFC81E',orange:'#FF8010',pink:'#FF6FA8',purple:'#7B3BE2',white:'#FFF8EC',black:'#1D1D25',grey:'#8494AD',brown:'#8A5226',gold:'#F2B01E',navy:'#24346E',teal:'#0FA5A0',cream:'#F2DDB8',stone:'#B9AE98',ice:'#CFEBFF',silver:'#C9D0DA',mud:'#6B4320'};
const P=c=>paint(HUE[c]||c||'#FFF8EC');
const glow={}, lit=c=>glow[c]||(glow[c]=new T.MeshBasicMaterial({color:c}));

// ---- flat pictures, cut out and stood on the stage ----
const sheets=[], sheet=n=>sheets[n]||(sheets[n]=(()=>{ const t=new T.TextureLoader().load(`img/props-${n}.webp`); t.colorSpace=T.SRGBColorSpace; t.anisotropy=4; return new T.MeshBasicMaterial({map:t,alphaTest:.42,side:T.DoubleSide,toneMapped:false}); })());
export const warm=()=>{ for(let i=0;i<GRID[2];i++) sheet(i); };
const tints={}, tinted=(n,c)=>c?(tints[n+c]||(tints[n+c]=(()=>{ const m=sheet(n).clone(); m.color.set(HUE[c]||c); return m; })())):sheet(n);
function picture(k,p,ch,tone){ const c=SHEET[ch]; if(!c){ k.mesh(p,ball(.3),P('grey')); return {w:.6,h:.6}; } const [n,x,y,w,h]=c, W=GRID[0]*CELL, H=GRID[1]*CELL, s=1/max(w,h), g=new T.PlaneGeometry(w*s,h*s), uv=g.attributes.uv, u0=(x*CELL+(CELL-w)/2)/W, v0=1-(y*CELL+(CELL-h)/2+h)/H; for(let i=0;i<4;i++) uv.setXY(i,u0+uv.getX(i)*w/W,v0+uv.getY(i)*h/H); g.translate(0,h*s/2,0); const o=k.mesh(p,g,tinted(n,tone)); o.receiveShadow=false; return {w:w*s,h:h*s}; }

// ---- things made in the workshop: each stands on the floor with its middle at 0 ----
const leg=(x,z,h,t=.06)=>place(rod(V3(0,0,0),V3(0,h,0),t,t*.85,14),x,0,z);
const MADE={
  table:(k,p,c)=>{ k.mesh(p,merge([place(block(1.5,.10,.8,.03),0,.82,0),...[[-.62,.28],[.62,.28],[-.62,-.28],[.62,-.28]].map(([x,z])=>leg(x,z,.8))]),c?P(c):wood('#D9A05E','#9A6230')); return {w:1.5,h:.87}; },
  box:(k,p,c)=>{ k.mesh(p,place(block(1,1,.8,.04),0,.5,0),c?P(c):wood()); return {w:1,h:1}; },
  ledge:(k,p,c)=>{ k.mesh(p,place(block(1.3,1.5,.9,.04),0,.75,0),P(c||'stone')); return {w:1.3,h:1.5}; },
  wall:(k,p,c)=>{ const m=[]; for(let r=0;r<6;r++) for(let i=0;i<3;i++) m.push(place(block(.40,.19,.24,.03),-.42+i*.42+(r%2?.10:-.06),.10+r*.21,0)); k.mesh(p,merge(m),P(c||'#C4572E')); return {w:1.3,h:1.26}; },
  fence:(k,p,c)=>{ const m=[-.75,-.45,-.15,.15,.45,.75].map(x=>place(cut([[-.10,0],[.10,0],[.10,.85],[0,1.02],[-.10,.85]],.06),x,0,0)); m.push(place(block(1.8,.09,.05,.01),0,.30,-.05),place(block(1.8,.09,.05,.01),0,.68,-.05)); k.mesh(p,merge(m),P(c||'white')); return {w:1.8,h:.8}; },
  gate:(k,p,c)=>{ k.mesh(p,merge([place(block(1.3,.12,.08,.02),0,.25,0),place(block(1.3,.12,.08,.02),0,.60,0),place(block(1.3,.12,.08,.02),0,.95,0),place(block(.14,1.15,.12,.02),-.72,.57,0),place(block(.14,1.15,.12,.02),.72,.57,0)]),wood('#C98B52','#8A5226')); return {w:1.5,h:1.1}; },
  stairs:(k,p,c)=>{ k.mesh(p,merge([0,1,2,3,4].map(i=>place(block(.42,.30*(i+1),.9,.02),-.84+i*.42,.15*(i+1),0))),P(c||'cream')); return {w:2.1,h:1.5}; },
  plank:(k,p,c)=>{ k.mesh(p,place(block(2.2,.10,.42,.03),0,.05,0),wood('#D9A05E','#9A6230')); return {w:2.2,h:.1}; },
  seesaw:(k,p,c)=>{ k.mesh(p,place(cut([[-.3,0],[.3,0],[0,.42]],.4),0,0,0),P(c||'red')); return {w:.6,h:.42}; },
  pole:(k,p,c)=>{ k.mesh(p,rod(V3(0,0,0),V3(0,3,0),.05,.05,14),c?P(c):wood()); return {w:.1,h:3}; },
  stick:(k,p,c)=>{ k.mesh(p,rod(V3(0,0,0),V3(0,1.2,0),.035,.03,12),c?P(c):wood()); return {w:.08,h:1.2}; },
  rope:(k,p,c)=>{ k.mesh(p,rod(V3(-.5,0,0),V3(.5,0,0),.025,.025,8),P(c||'cream')); return {w:1,h:.05}; },
  cord:(k,p,c)=>{ k.mesh(p,rod(V3(0,0,0),V3(0,7,0),.018,.018,8),P(c||'cream')); return {w:.05,h:.1}; },
  hole:(k,p,c)=>{ const o=k.mesh(p,place(ball(1,40,12),0,.012,0,0,0,0,[.62,.012,.30]),lit('#0B0A14')); o.castShadow=false; return {w:1.2,h:.03}; },
  puddle:(k,p,c)=>{ const o=k.mesh(p,place(ball(1,40,12),0,.012,0,0,0,0,[.66,.014,.30]),P(c||'#4FB4FF')); o.castShadow=false; return {w:1.3,h:.03}; },
  pond:(k,p,c)=>{ k.mesh(p,place(ball(1,40,12),0,.01,.0,0,0,0,[1.25,.03,.55]),P('#7BC45A')); const o=k.mesh(p,place(ball(1,40,12),0,.03,.03,0,0,0,[1.12,.03,.46]),P(c||'#3FA9F5')); o.castShadow=false; return {w:2.5,h:.05}; },
  mat:(k,p,c)=>{ k.mesh(p,place(block(1.8,.04,.8,.02),0,.02,.1),P(c||'red')); return {w:1.8,h:.04}; },
  pot:(k,p,c)=>{ k.mesh(p,turned([[0,.10],[.40,.14],[.56,.42],[.50,.74],[.58,.80],[.50,.82],[.40,.72],[0,.70]],36),P(c||'black')); k.mesh(p,merge([[-.3,.15],[.3,.15],[0,-.3]].map(([x,z])=>leg(x,z,.2,.05))),P(c||'black')); return {w:1.1,h:.82}; },
  bucket:(k,p,c)=>{ k.mesh(p,turned([[0,0],[.24,0],[.33,.55],[.36,.57],[.31,.58],[.24,.10],[0,.08]],32),P(c||'silver')); k.mesh(p,place(ring(.33,.016,8,30,PI),0,.55,0),P('grey')); return {w:.7,h:.6}; },
  tin:(k,p,c)=>{ k.mesh(p,place(turned([[0,0],[.30,0],[.30,.50],[.27,.52],[.26,.46],[0,.46]],36),0,0,0),P('silver')); k.mesh(p,turned([[.303,.10],[.318,.11],[.318,.38],[.303,.39]],36),P(c||'red')); k.mesh(p,place(turned([[0,0],[.262,0],[0,.02]],30),0,.462,0),P(c||'red')); k.mesh(p,merge([0,1,2].map(i=>place(ball(1),-.12+i*.12,.42-.03*(i%2),.29,0,0,0,[.045,.10+.03*(i%2),.04]))),P(c||'red')); return {w:.6,h:.52}; },
  barrel:(k,p,c)=>{ k.mesh(p,turned([[0,0],[.36,0],[.46,.35],[.46,.65],[.36,1.0],[0,1.0]],36),c?P(c):wood('#C98B52','#8A5226')); k.mesh(p,merge([.18,.82].map(y=>place(ring(.415,.028,8,36),0,y,0,D90,0,0))),P('grey')); return {w:.92,h:1}; },
  sack:(k,p,c)=>{ k.mesh(p,turned([[0,0],[.38,.03],[.46,.30],[.36,.62],[.12,.76],[.10,.80],[.22,.95],[0,.90]],26),P(c||'#C9A06A')); return {w:.9,h:.95}; },
  cage:(k,p,c)=>{ const m=[]; for(let i=0;i<7;i++) m.push(place(rod(V3(0,0,0),V3(0,2.7,0),.035,.035,10),-.9+i*.3,0,.55)); m.push(place(block(2.0,.10,.1,.02),0,2.7,.55),place(block(2.0,.10,.1,.02),0,.05,.55)); k.mesh(p,merge(m),P(c||'grey')); return {w:2,h:2.75}; },
  ghost:(k,p,c)=>{ const m=glow.sheet||(glow.sheet=new T.MeshPhysicalMaterial({color:'#F4F6FF',transparent:true,opacity:.72,roughness:.6})); k.mesh(p,turned([[.62,0],[.56,.10],[.50,.7],[.45,1.2],[.48,1.5],[.40,1.95],[.20,2.15],[0,2.2]],26),m); k.mesh(p,merge([place(ball(1),-.14,1.62,.42,0,0,0,[.06,.09,.05]),place(ball(1),.14,1.62,.42,0,0,0,[.06,.09,.05]),place(ball(1),0,1.36,.43,0,0,0,[.07,.10,.04])]),P('#241056')); return {w:1.2,h:2.2}; },
  sheet:(k,p,c)=>{ k.mesh(p,place(ball(1,30,18),0,.14,0,0,0,0,[1.05,.24,.45]),P(c||'white')); return {w:2,h:.3}; },
  brolly:(k,p,c)=>{ k.mesh(p,place(turned([[0,.36],[.30,.30],[.56,.10],[.62,0],[.55,.05],[.28,.24],[0,.29]],10),0,1.05,0),P(c||'red')); k.mesh(p,merge([rod(V3(0,.02,0),V3(0,1.42,0),.02,.02,8),place(ring(.08,.02,8,18,PI),.08,.02,0,PI,0,0)]),wood('#7A4A22','#4E2C10')); return {w:1.2,h:1.45}; },
  lamp:(k,p,c)=>{ k.mesh(p,merge([turned([[0,0],[.22,0],[.22,.10],[.10,.18],[.055,.4],[.05,2.5],[.09,2.58],[0,2.6]],24),place(block(.62,.05,.05,.02),0,2.28,0)]),P('#1D2B4A')); k.mesh(p,turned([[0,2.6],[.13,2.6],[.20,2.96],[0,2.98]],6),lit('#FFE27A')); k.mesh(p,place(turned([[0,0],[.25,0],[0,.20]],6),0,2.96,0),P('#1D2B4A')); return {w:.6,h:3.1}; },
  raft:(k,p,c)=>{ k.mesh(p,merge([place(block(2.3,.16,.9,.04),0,.08,0),...[-.66,.10].map(x=>place(block(.60,.05,.60,.03),x,.17,0))]),wood('#C98B52','#8A5226')); k.mesh(p,place(ball(.08),.97,.22,0),P('gold')); return {w:2.3,h:.18}; },
  berg:(k,p,c)=>{ k.mesh(p,cut([[-1.1,-1],[-1.0,.35],[-.72,.9],[-.42,1.05],[-.18,1.95],[.10,2.3],[.40,1.6],[.72,1.35],[1.0,.4],[1.1,-1]],.3,.05),P('ice')); return {w:2.2,h:2.3}; },
  boat:(k,p,c)=>{ k.mesh(p,cut([[-1.15,.62],[1.15,.62],[.85,0],[-.85,0]],.7,.04),P(c||'red')); k.mesh(p,place(cut([[-1.2,0],[1.2,0],[1.2,.10],[-1.2,.10]],.76,.02),0,.60,0),P('white')); return {w:2.4,h:.66}; },
  ship:(k,p,c)=>{ k.mesh(p,cut([[-1.7,1.1],[-1.55,.95],[1.2,.95],[1.75,1.25],[1.35,0],[-1.3,0]],.5,.04),P(c||'brown')); k.mesh(p,merge([place(rod(V3(0,0,0),V3(0,2.3,0),.05,.04,12),-.45,.9,-.3),place(rod(V3(0,0,0),V3(0,1.9,0),.05,.04,12),.65,.9,-.3)]),wood()); k.mesh(p,merge([place(cut([[-.65,0],[.65,0],[.52,1.0],[-.52,1.0]],.05),-.45,1.75,-.22),place(cut([[-.5,0],[.5,0],[.4,.8],[-.4,.8]],.05),.65,1.65,-.22)]),P('white')); return {w:3.4,h:1}; },
  car:(k,p,c)=>{ k.mesh(p,merge([place(block(1.75,.42,.80,.16),0,.42,0)]),P(c||'red')); k.mesh(p,merge([place(ball(.09),.84,.48,.26),place(ball(.09),.84,.48,-.26)]),P('#FFF3C4')); const W=[-.54,.54].map(x=>{ const w=k.mesh(p,merge([place(disc(.22,.12),0,0,.36),place(disc(.22,.12),0,0,-.48),place(block(.30,.05,.06),0,0,.46)]),P('black')); w.position.set(x,.22,0); return w; }); return {w:1.75,h:.62,seat:.42,wheels:W}; },
  bus:(k,p,c)=>{ k.mesh(p,merge([place(block(3.0,1.5,.9,.12),0,1.0,0)]),P(c||'red')); k.mesh(p,merge([-1.1,-.55,0,.55,1.1].map(x=>place(block(.42,.5,.04,.03),x,1.3,.45))),P('ice')); const W=[-.9,.9].map(x=>{ const w=k.mesh(p,merge([place(disc(.28,.12),0,0,.40),place(block(.36,.06,.06),0,0,.48)]),P('black')); w.position.set(x,.28,0); return w; }); return {w:3,h:1.75,wheels:W}; },
  cart:(k,p,c)=>{ k.mesh(p,merge([place(block(1.7,.12,.8,.03),0,.55,0),place(block(1.7,.34,.06,.02),0,.74,-.38),place(block(.06,.34,.8,.02),-.83,.74,0)]),c?P(c):wood()); const W=[-.5,.5].map(x=>{ const w=k.mesh(p,merge([ring(.30,.05,10,30),place(block(.56,.06,.05),0,0,0),place(block(.06,.56,.05),0,0,0)]),P('brown')); w.position.set(x,.32,.42); return w; }); return {w:1.7,h:.62,wheels:W}; },
  hay:(k,p,c)=>{ k.mesh(p,turned([[0,0],[1.0,0],[1.05,.3],[.8,.95],[.35,1.4],[0,1.5]],22),P('#EBC04A')); const m=[]; for(let i=0;i<34;i++){ const a=i*2.4,y=.1+(i%9)*.14,r=1.02-y*.62; m.push(place(rod(V3(0,0,0),V3(.10,.20,0),.016,.01,5),cos(a)*r,y,abs(sin(a))*r,0,a,0)); } k.mesh(p,merge(m),P('#FFE07A')); return {w:2.1,h:1.5}; },
  heap:(k,p,c)=>{ k.mesh(p,place(ball(1,36,18),0,0,0,0,0,0,[1.0,.62,.6]),P(c||'mud')); return {w:2,h:.62}; },
  hillock:(k,p,c)=>{ k.mesh(p,place(ball(1,40,20),0,0,0,0,0,0,[1.5,1.05,.8]),P(c||'green')); return {w:3,h:1.05}; },
  stalk:(k,p,c)=>{ const L=[]; for(let i=0;i<30;i++) L.push(V3(sin(i*.8)*.16,i*.22,cos(i*.8)*.10)); k.mesh(p,pipe(L,.12,.09,120,12),P('#2E9E2A')); k.mesh(p,merge(Array.from({length:14},(_,i)=>place(ball(1,18,10),(i%2?1:-1)*.36,.3+i*.44,.05,0,0,(i%2?1:-1)*.4,[.28,.05,.16]))),P('#5CC93A')); return {w:.8,h:6}; },
  boulder:(k,p,c)=>{ k.mesh(p,merge([place(ball(1.0,20,14),0,1,0),...[[.6,.6,.5],[-.5,.7,.5],[.2,-.7,.7],[-.8,-.2,.6]].map(([x,y,z])=>place(ball(.28,14,10),x,y+1,z))]),P(c||'#A89A7E')); return {w:2,h:2,roll:1}; },
  ball:(k,p,c)=>{ k.mesh(p,place(ball(.5,36,20),0,.5,0),P(c||'red')); return {w:1,h:1,roll:.5}; },
  egg:(k,p,c)=>{ k.mesh(p,place(ball(1,30,20),0,.5,0,0,0,0,[.37,.5,.37]),P(c||'cream')); return {w:.75,h:1}; },
  ring:(k,p,c)=>{ k.mesh(p,place(ring(.40,.08,16,40),0,.46,0),P(c||'gold')); return {w:.95,h:.95}; },
  house:(k,p,c)=>{ k.mesh(p,place(block(1.7,1.15,1.0,.04),0,.58,0),P(c||'white')); k.mesh(p,merge([place(cut([[-1.05,0],[1.05,0],[0,.78]],1.1),0,1.14,0),place(block(.22,.5,.22,.02),.5,1.7,-.1)]),P(c==='red'?'brown':'#C0472A')); k.mesh(p,merge([place(block(.40,.72,.05,.02),0,.38,.51),place(block(.32,.32,.05,.02),-.56,.66,.51),place(block(.32,.32,.05,.02),.56,.66,.51)]),P('#1C6FC0')); return {w:2.1,h:1.9}; },
  tower:(k,p,c)=>{ k.mesh(p,merge([place(turned([[0,0],[.62,0],[.54,.2],[.50,2.2],[.64,2.3],[.64,2.62],[0,2.62]],28),0,0,0),...Array.from({length:8},(_,i)=>place(block(.20,.24,.14,.02),cos(i/8*TAU)*.55,2.72,sin(i/8*TAU)*.55))]),P(c||'stone')); k.mesh(p,merge([place(cut([[-.14,0],[.14,0],[.14,.32],[0,.46],[-.14,.32]],.05),0,1.5,.50)]),P('#241056')); return {w:1.3,h:2.65}; },
  spire:(k,p,c)=>{ k.mesh(p,turned([[0,0],[.60,0],[.52,.2],[.48,2.6],[.62,2.7],[.62,3.0],[0,3.0]],28),P(c||'cream')); k.mesh(p,turned([[0,3.0],[.72,3.0],[0,4.2]],28),P('#7B3BE2')); k.mesh(p,place(cut([[-.20,0],[.20,0],[.20,.42],[0,.62],[-.20,.42]],.05),0,2.0,.49),P('#241056')); return {w:1.3,h:3}; },
  block:(k,p,c)=>{ k.mesh(p,place(block(.9,3.0,.7,.03),0,1.5,0),P(c||'grey')); k.mesh(p,merge(Array.from({length:15},(_,i)=>place(block(.16,.24,.03,.01),-.26+(i%3)*.26,.45+floor(i/3)*.52,.36))),P('#FFE27A')); return {w:.9,h:3}; },
  bed:(k,p,c)=>{ k.mesh(p,merge([place(block(2.3,.16,1.0,.04),0,.36,0),place(block(.12,1.05,1.05,.04),-1.15,.52,0),place(block(.12,.70,1.05,.04),1.15,.35,0)]),wood()); k.mesh(p,place(block(2.1,.18,.92,.07),0,.50,0),P('white')); k.mesh(p,place(block(.5,.14,.7,.06),-.82,.62,0),P('ice')); k.mesh(p,place(block(1.35,.20,.98,.07),.36,.53,0),P(c||'blue')); return {w:2.4,h:.62}; },
  throne:(k,p,c)=>{ k.mesh(p,merge([place(block(1.0,.55,.8,.04),0,.28,-.1),place(cut([[-.55,0],[.55,0],[.55,1.7],[.3,1.95],[0,2.2],[-.3,1.95],[-.55,1.7]],.14),0,0,-.5),place(block(.14,.9,.8,.04),-.52,.45,-.1),place(block(.14,.9,.8,.04),.52,.45,-.1)]),P(c||'gold')); k.mesh(p,merge([place(block(.78,.10,.66,.04),0,.58,-.05),place(block(.72,1.0,.06,.03),0,1.2,-.42)]),P('red')); return {w:1.2,h:.62}; },
  chair:(k,p,c)=>{ k.mesh(p,merge([place(block(.7,.09,.6,.03),0,.55,0),place(block(.7,.9,.08,.03),0,1.0,-.28),...[[-.29,.24],[.29,.24],[-.29,-.24],[.29,-.24]].map(([x,z])=>leg(x,z,.55,.045))]),c?P(c):wood()); return {w:.7,h:.60}; },
  desk:(k,p,c)=>{ k.mesh(p,merge([place(block(1.6,.10,.8,.03),0,.82,0),place(block(.42,.78,.7,.03),-.55,.39,0),place(block(.10,.78,.7,.03),.72,.39,0)]),c?P(c):wood('#B87A44','#7A4A22')); return {w:1.6,h:.87}; },
  arch:(k,p,c)=>{ k.mesh(p,merge([place(block(.34,2.4,.5,.03),-.92,1.2,0),place(block(.34,2.4,.5,.03),.92,1.2,0),place(block(2.3,.36,.56,.04),0,2.55,0)]),P(c||'stone')); return {w:2.3,h:2.7}; },
  door:(k,p,c)=>{ k.mesh(p,merge([place(block(.12,2.7,.2,.02),-.66,1.35,0),place(block(.12,2.7,.2,.02),.66,1.35,0),place(block(1.5,.14,.22,.02),0,2.72,0)]),P('white')); k.mesh(p,merge([place(block(1.2,2.6,.10,.02),0,1.3,0)]),P(c||'green')); k.mesh(p,merge([place(block(.42,.85,.05,.03),-.27,1.95,.05),place(block(.42,.85,.05,.03),.27,1.95,.05),place(block(.42,.9,.05,.03),-.27,.75,.05),place(block(.42,.9,.05,.03),.27,.75,.05)]),P(c||'green')); k.mesh(p,place(ball(.07),.46,1.28,.12),P('gold')); return {w:1.4,h:2.8}; },
  mirror:(k,p,c)=>{ k.mesh(p,place(ball(1,36,18),0,1.35,0,0,0,0,[.72,1.05,.08]),P(c||'gold')); k.mesh(p,place(ball(1,36,18),0,1.35,.05,0,0,0,[.58,.88,.06]),P('#BFE6FF')); k.mesh(p,place(block(.9,.12,.5,.04),0,.06,0),P(c||'gold')); k.mesh(p,leg(0,0,.4,.07),P(c||'gold')); return {w:1.4,h:2.4}; },
  frame:(k,p,c)=>{ k.mesh(p,place(block(1.5,1.15,.10,.03),0,.58,0),P('gold')); k.mesh(p,place(block(1.22,.88,.04,.01),0,.58,.05),P(c||'white')); return {w:1.5,h:1.15}; },
  sign:(k,p,c)=>{ k.mesh(p,rod(V3(0,0,0),V3(0,1.1,0),.05,.05,12),wood()); k.mesh(p,place(cut([[-.6,-.24],[.45,-.24],[.72,0],[.45,.24],[-.6,.24]],.08),0,1.15,.04),P(c||'white')); return {w:1.3,h:1.4}; },
  bridge:(k,p,c)=>{ const m=[]; for(let i=0;i<13;i++){ const a=(i-6)/6; m.push(place(block(.27,.10,.9,.02),a*1.6,.62*(1-a*a)+.05,0,0,0,-a*.75)); m.push(place(rod(V3(0,0,0),V3(0,.45,0),.025,.025,8),a*1.6,.62*(1-a*a)+.05,-.42)); } k.mesh(p,merge(m),c?P(c):wood()); return {w:3.4,h:.72}; },
  web:(k,p,c)=>{ const m=[]; for(let i=0;i<8;i++) m.push(rod(V3(0,0,0),V3(cos(i/8*TAU)*1.1,sin(i/8*TAU)*1.1,0),.012,.012,5)); for(let r=1;r<5;r++) for(let i=0;i<8;i++){ const a=i/8*TAU,b=(i+1)/8*TAU,q=r*.24; m.push(rod(V3(cos(a)*q,sin(a)*q,0),V3(cos(b)*q,sin(b)*q,0),.010,.010,5)); } k.mesh(p,place(merge(m),0,1.2,0),P('white')); return {w:2.2,h:2.3}; },
  grave:(k,p,c)=>{ k.mesh(p,cut([[-.38,0],[.38,0],[.38,.75],[.22,1.0],[0,1.08],[-.22,1.0],[-.38,.75]],.18),P(c||'stone')); return {w:.8,h:1.1}; },
  bush:(k,p,c)=>{ k.mesh(p,merge([place(ball(.52),0,.48,0),place(ball(.40),-.52,.36,.05),place(ball(.42),.52,.36,.04),place(ball(.34),-.24,.78,0),place(ball(.34),.28,.76,0)]),P(c||'#2E9E3A')); return {w:1.7,h:1.1}; },
  tree:(k,p,c)=>{ k.mesh(p,turned([[0,0],[.26,0],[.17,.3],[.14,1.5],[0,1.5]],20),wood('#9A6230','#5E3A18')); k.mesh(p,merge([place(ball(.72),0,2.1,0),place(ball(.52),-.62,1.85,.05),place(ball(.54),.62,1.86,.04),place(ball(.46),-.3,2.6,0),place(ball(.46),.34,2.58,0)]),P(c||'#2E9E3A')); return {w:2.2,h:3}; },
  palm:(k,p,c)=>{ k.mesh(p,pipe([V3(0,0,0),V3(.10,.9,0),V3(.02,1.8,0),V3(.22,2.6,0)],.10,.08,30,10),wood('#B07A48','#7A4A22')); k.mesh(p,merge(Array.from({length:7},(_,i)=>{ const a=i/7*TAU; return place(ball(1,18,10),.22+cos(a)*.48,2.62-abs(cos(a))*.10,sin(a)*.30,0,-a,-.32,[.52,.05,.14]); })),P('#2E9E2A')); return {w:1.5,h:2.7}; },
  pine:(k,p,c)=>{ k.mesh(p,leg(0,0,.4,.12),wood('#9A6230','#5E3A18')); k.mesh(p,merge([[.72,.35,.9],[.56,.9,.8],[.38,1.4,.75]].map(([r,y,h])=>place(turned([[0,0],[r,0],[0,h]],26),0,y,0))),P(c||'#1E7A3C')); return {w:1.4,h:2.2}; },
  isle:(k,p,c)=>{ k.mesh(p,place(ball(1,40,20),0,-.25,0,0,0,0,[1.6,.62,.8]),P('#F2D08A')); return {w:3.2,h:.36}; },
  twister:(k,p,c)=>{ k.mesh(p,merge(Array.from({length:11},(_,i)=>place(ring(.10+i*.075,.055,8,30),sin(i*.9)*.08,.1+i*.30,0,D90+.12))),P(c||'grey')); return {w:1.8,h:3.3,whirl:9}; },
  dino:(k,p,c)=>{ const R=P(c||'#7FA52A'); k.mesh(p,merge([place(turned([[0,-.9],[.30,-.8],[.56,-.2],[.52,.35],[.30,.75],[0,.85]],30),0,1.35,0,0,0,-.55),place(pipe([V3(-.42,1.15,0),V3(-1.0,1.05,0),V3(-1.6,1.35,0)],.34,.05,20,14),0,0,0),place(pipe([V3(.25,1.75,0),V3(.52,2.2,0),V3(.72,2.55,0)],.34,.26,16,14),0,0,0),place(block(.98,.40,.52,.16),1.08,2.74,0),place(block(.86,.16,.46,.07),1.0,2.38,0,0,0,-.22),...[.24,-.24].map(z=>place(rod(V3(-.1,1.1,z),V3(-.05,.1,z),.24,.10,14),0,0,0)),...[.24,-.24].map(z=>place(block(.46,.12,.24,.05),.04,.06,z))]),R); k.mesh(p,merge(Array.from({length:7},(_,i)=>place(turned([[0,0],[.045,0],[0,-.12]],8),.78+i*.11,2.56,.20))),P('white')); k.mesh(p,place(ball(.10),.86,2.93,.22),P('white')); k.mesh(p,place(ball(.05),.90,2.94,.30),P('black')); return {w:2.6,h:2.95}; },
  fin:(k,p,c)=>{ k.mesh(p,cut([[-.34,-.4],[-.28,0],[-.02,.52],[.22,.62],[.16,.26],[.30,0],[.32,-.4]],.12,.03),P(c||'#5B6B80')); return {w:.6,h:.62}; },
  arrowhead:(k,p,c)=>{ k.mesh(p,cut([[-.2,0],[.2,0],[0,.4]],.08),P(c||'red')); return {w:.4,h:.4}; },
  curtain:(k,p,c)=>{ k.mesh(p,merge(Array.from({length:6},(_,i)=>place(rod(V3(0,0,0),V3(0,3.4,0),.17,.15,16),-.75+i*.3,0,0))),P(c||'red')); return {w:1.8,h:3.4}; },
  wheel:(k,p,c)=>{ k.mesh(p,place(merge([ring(.55,.07,12,40),...[0,1,2,3].map(i=>place(block(1.05,.07,.06),0,0,0,0,0,i*PI/4))]),0,.62,0),c?P(c):wood()); return {w:1.2,h:1.2,roll:.62}; },
  bell:(k,p,c)=>{ k.mesh(p,turned([[0,1],[.12,1],[.26,.86],[.34,.4],[.52,.12],[.52,.06],[0,.10]],34),P(c||'gold')); k.mesh(p,place(ball(.10),0,.04,0),P('brown')); return {w:1,h:1}; },
  net:(k,p,c)=>{ const m=[]; for(let i=0;i<9;i++){ m.push(rod(V3(-1+i*.25,0,0),V3(-1+i*.25,1.2,0),.012,.012,5)); if(i<6) m.push(rod(V3(-1,i*.24,0),V3(1,i*.24,0),.012,.012,5)); } k.mesh(p,merge(m),P(c||'white')); return {w:2,h:1.2}; },
  nail:(k,p,c)=>{ k.mesh(p,merge([rod(V3(0,-.4,0),V3(0,.9,0),.05,.05,14),place(turned([[0,0],[.20,0],[.20,.08],[0,.08]],24),0,.88,0)]),P(c||'silver')); return {w:.4,h:.96}; },
  needle:(k,p,c)=>{ k.mesh(p,merge([rod(V3(0,0,0),V3(0,1.3,0),.008,.045,12),place(ring(.09,.028,8,20),0,1.4,0,0,0,0,[.7,1.3,1])]),P(c||'silver')); return {w:.2,h:1.5}; },
  straw:(k,p,c)=>{ k.mesh(p,rod(V3(-.5,0,0),V3(.5,.05,0),.03,.03,8),P(c||'gold')); return {w:1,h:.1}; },
  line:(k,p,c)=>{ k.mesh(p,place(block(.20,.02,1.9,.005),0,.01,.1),P(c||'white')); return {w:.2,h:.02}; },
  letterbox:(k,p,c)=>{ k.mesh(p,turned([[0,0],[.40,0],[.40,.12],[.34,.14],[.34,1.45],[.42,1.5],[.40,1.62],[0,1.72]],30),P(c||'red')); k.mesh(p,place(block(.40,.07,.06,.01),0,1.25,.32),P('black')); return {w:.84,h:1.7}; },
  shelf:(k,p,c)=>{ k.mesh(p,place(block(1.5,.09,.5,.02),0,.05,0),c?P(c):wood()); return {w:1.5,h:.1}; },
  trap:(k,p,c)=>{ k.mesh(p,merge([place(block(1.2,.08,.7,.02),0,.04,0)]),wood()); k.mesh(p,merge([place(ring(.30,.03,8,24,PI),.2,.08,0),place(block(.16,.05,.16,.01),-.25,.10,0)]),P('silver')); return {w:1.2,h:.12}; },
  drum:(k,p,c)=>{ k.mesh(p,turned([[0,0],[.46,0],[.46,.62],[0,.64]],34),P(c||'red')); k.mesh(p,merge([place(ring(.46,.04,8,36),0,.05,0,D90,0,0),place(ring(.46,.04,8,36),0,.60,0,D90,0,0)]),P('gold')); return {w:.95,h:.64}; },
  swingseat:(k,p,c)=>{ k.mesh(p,merge([rod(V3(-.4,0,0),V3(-.4,5,0),.02,.02,8),rod(V3(.4,0,0),V3(.4,5,0),.02,.02,8)]),P('cream')); k.mesh(p,place(block(1,.08,.4,.02),0,0,0),wood()); return {w:1,h:.05}; },
  cliff:(k,p,c)=>{ k.mesh(p,cut([[-1.4,-5],[-1.5,1.4],[.5,1.4],[.72,1.2],[.4,.6],[.55,0],[.3,-5]],.9,.05),P(c||'#A65A2A')); return {w:2,h:1.4}; },
  // things to wear
  crown:(k,p,c)=>{ k.mesh(p,place(crownOf(),0,.02,0,0,0,0,1.5),P('gold')); return {w:.7,h:.5}; },
  witchhat:(k,p,c)=>{ k.mesh(p,turned([[0,0],[.52,0],[.50,.04],[.24,.06],[.20,.30],[.05,.80],[0,.82]],30),P(c||'black')); return {w:1,h:.8}; },
  tophat:(k,p,c)=>{ k.mesh(p,turned([[0,0],[.46,0],[.46,.05],[.29,.06],[.31,.62],[0,.63]],34),P(c||'black')); k.mesh(p,turned([[.292,.08],[.306,.08],[.306,.20],[.292,.20]],34),P('red')); return {w:.9,h:.63}; },
  brim:(k,p,c)=>{ k.mesh(p,turned([[0,.02],[.56,.0],[.58,.05],[.28,.07],[.25,.30],[0,.32]],30),P(c||'#5A3A1C')); return {w:1.1,h:.32}; },
  helmet:(k,p,c)=>{ k.mesh(p,turned([[.50,-.30],[.50,-.05],[.40,.16],[.20,.28],[0,.31]],32),P(c||'silver')); k.mesh(p,cut([[-.05,0],[.05,0],[.05,.5],[-.05,.5]],.5),P('red')); return {w:1,h:.5}; },
  halo:(k,p,c)=>{ k.mesh(p,place(ring(.32,.045,12,40),0,.30,0,D90,0,0),lit('#FFE27A')); return {w:.7,h:.4}; },
  horns:(k,p,c)=>{ k.mesh(p,merge([-1,1].map(s=>pipe([V3(s*.26,-.06,0),V3(s*.50,.10,0),V3(s*.44,.40,0)],.09,.015,18,10))),P(c||'red')); return {w:1,h:.4}; },
  bunny:(k,p,c)=>{ k.mesh(p,merge([-1,1].map(s=>place(ball(1),s*.18,.36,0,0,0,-s*.14,[.12,.44,.08]))),P(c||'white')); k.mesh(p,merge([-1,1].map(s=>place(ball(1),s*.18,.34,.06,0,0,-s*.14,[.06,.32,.05]))),P('pink')); return {w:.7,h:.8}; },
  ears:(k,p,c)=>{ k.mesh(p,merge([-1,1].map(s=>place(turned([[0,0],[.18,0],[0,.36]],20),s*.28,-.04,0,0,0,-s*.25))),P(c||'brown')); return {w:.8,h:.3}; },
  wig:(k,p,c)=>{ k.mesh(p,merge(Array.from({length:14},(_,i)=>{ const a=i/14*TAU; return place(ball(.17),cos(a)*.42,-.08+(i%2)*.05,sin(a)*.36-.05); }).concat([place(ball(.30),0,.06,0)])),P(c||'white')); return {w:1,h:.3}; },
  plait:(k,p,c)=>{ k.mesh(p,merge(Array.from({length:22},(_,i)=>place(ball(.13),.50+sin(i)*.03,.05-i*.18,.05))),P(c||'gold')); return {w:.4,h:.2}; },
  sprout:(k,p,c)=>{ k.mesh(p,merge(Array.from({length:7},(_,i)=>place(rod(V3(0,0,0),V3(0,.42,0),.05,.02,8),0,0,0,0,i*.9,.3+(i%2)*.4))),P(c||'black')); return {w:.6,h:.4}; }
};

// ---- where it happens: colours, and scenery behind ----
const roofs=(k,c,z=-1.5,late=0)=>{ const p=k.prop('down',late); p.position.z=z; ground(k,p,merge(Array.from({length:22},(_,i)=>i*1.3-13.6).map((x,i)=>place(cut([[-.66,-6],[.66,-6],[.66,.7+(i%2)*.3],[0,1.35+(i%2)*.3],[-.66,.7+(i%2)*.3]],.1),x,0,0))),paint(c)); };
const land=(k,pts,c,z=-1.2,late=0)=>{ const p=k.prop('down',late); p.position.z=z; ground(k,p,hill(pts),paint(c)); return p; };
const stars=(k,n=9)=>{ const p=k.prop('up'); k.mesh(p,merge(Array.from({length:n},(_,i)=>place(ball(.026+(i%3)*.010,10,8),-2.2+((i*1.37)%4.4),2.5+((i*.83)%1.5),-1.9))),lit('#FFF6D0')); return p; };
const moon=(k,x=1.4,y=3.1)=>{ const p=k.prop('up',.1); k.mesh(p,disc(.36),lit('#FFF3C4')); p.position.set(x,y,-1.9); };
const sun=(k,x=-1.5,y=3.1)=>{ const p=k.prop('up',.1); k.mesh(p,disc(.38),P('yellow')); p.position.set(x,y,-1.9); k.string(p,0,.36); };
const seaway=(k,d,cs)=>{ const L=[[-.95,.02,.70],[-.45,-.03,.78],[.80,-.22,.92]].map(([z,y,e],i)=>{ const p=k.prop('down',i*.08); p.position.set(0,y,z); ground(k,p,waves(.12,e,-6,16),paint(cs[i])); return p; }); k.sea=.02; d.back.push(t=>L.forEach((p,i)=>{ p.position.x=sin(t*(.8+i*.2)+i*2)*.28; p.position.y=[.02,-.03,-.22][i]+sin(t*1.7+i*1.4)*.05; })); };
const peaks=(k,c='#5C7FC0',cap='#FFF8EC')=>{ const p=k.prop('down'); p.position.z=-1.9; const M=[[-2.4,2.2],[-.9,1.6],[.7,2.4],[2.3,1.8],[-4.2,1.7],[-6.1,2.3],[-8.2,1.6],[-10.1,2.2],[4.0,2.3],[5.8,1.6],[7.7,2.2],[9.6,1.8],[11.4,2.3]]; ground(k,p,merge(M.map(([x,h])=>place(cut([[-1.25,-6],[1.25,-6],[1.25,0],[0,h],[-1.25,0]],.10),x,0,0))),paint(c)); if(cap) ground(k,p,merge(M.map(([x,h])=>place(cut([[-.27,h*.78],[-.10,h*.72],[0,h*.79],[.12,h*.71],[.27,h*.78],[0,h]],.06),x,0,.07))),paint(cap)); };
const pines=(k,c,z=-1.7)=>{ const p=k.prop('down'); p.position.z=z; ground(k,p,merge(Array.from({length:25},(_,i)=>i*1.08-13).map((x,i)=>place(cut([[-.10,-6],[.10,-6],[.10,1.2],[.62,1.1],[.2,1.8],[.5,1.8],[0,2.9],[-.5,1.8],[-.2,1.8],[-.62,1.1],[-.10,1.2]],.1),x,(i%3)*.25-.2,0))),paint(c)); };
const blocks=(k,c,lights)=>{ const p=k.prop('down'); p.position.z=-1.6; const M=[...Array.from({length:14},(_,i)=>{ const j=i%7, s=i<7?-1:1; return [s*(4.05+j*.88),1.5+((j*1.7+i)%1.5),.82]; }),[-2.3,1.6,.8],[-1.45,2.5,.7],[-.55,1.9,.7],[.35,2.9,.7],[1.25,2.1,.8],[2.2,2.7,.8],[3.1,1.8,.9],[-3.2,2.2,.8]]; ground(k,p,merge(M.map(([x,h,w])=>place(cut([[-w/2,-6],[w/2,-6],[w/2,h],[-w/2,h]],.1),x,0,0))),paint(c)); if(lights) ground(k,p,merge(M.flatMap(([x,h],i)=>Array.from({length:4},(_,j)=>place(block(.10,.14,.03,.01),x-.16+(j%2)*.30,h-.35-floor(j/2)*.42-(i%2)*.2,.06)))),lit(lights)); };
const pillars=(k,c,n=5)=>{ const p=k.prop('down'); p.position.z=-1.6; ground(k,p,merge([...Array.from({length:n},(_,i)=>place(turned([[0,0],[.26,0],[.26,.12],[.17,.18],[.15,2.7],[.26,2.8],[.26,2.95],[0,2.95]],20),(i-(n-1)/2)*1.15,0,0)),place(block(n*1.2,.28,.5,.03),0,3.08,0)]),paint(c)); };
const wall=(k,c,late=0)=>{ const p=k.prop('down',late); p.position.z=-1.7; ground(k,p,place(block(40,.16,.1,.02),0,.10,0),paint(c)); };
const deck=(k,c1,c2)=>{ const p=k.prop('down'); ground(k,p,place(block(30,.3,2.0,.04),0,-.16,-.1),wood(c1,c2)); };
const SETS={
  sea:{c:'#3FB9E8',d:'#0A5E86',on:'#00231F',b:(k,d)=>{ seaway(k,d,['#0E77A8','#1590C4','#22A9DC']); sun(k); }},
  nightsea:{c:'#16305F',d:'#040B22',b:(k,d)=>{ seaway(k,d,['#0B2E5A','#114478','#1A5E9A']); stars(k); moon(k); }},
  storm:{c:'#43507A',d:'#141B36',b:(k,d)=>{ seaway(k,d,['#1B355E','#24497A','#2F5F99']); cloud(k,-1.1,3.0,-1.4,1.1); cloud(k,1.1,3.3,-1.5,1.2,.1); d.rain=1; }},
  under:{c:'#1178B4',d:'#062C5E',b:(k,d)=>{ land(k,[[-6,.2],[-2,.5],[0,.25],[2,.55],[6,.2]],'#E3C079',-1.3); const p=k.prop('down',.1); p.position.z=-1.1; ground(k,p,merge([-2.1,-1.7,1.6,2.1].map((x,i)=>place(pipe([V3(0,-.5,0),V3(.18,.5,0),V3(-.12,1.1,0),V3(.10,1.7+i%2*.4,0)],.08,.02,24,8),x,0,0))),paint('#1E9E5A')); d.bubbles=1; }},
  beach:{c:'#7FD3EC',d:'#2E88AE',on:'#00223A',b:(k,d)=>{ const s=k.prop('down'); s.position.z=-1.6; ground(k,s,waves(.10,.7,-6,16),paint('#2F9BD0')); land(k,[[-6,.05],[-2,.12],[2,.04],[6,.10]],'#F0D190',-1.1); sun(k); }},
  snow:{c:'#8FC6EE',d:'#3B78A8',on:'#00223A',b:(k,d)=>{ land(k,[[-6,.7],[-2.4,.35],[0,.7],[2.4,.3],[6,.8]],'#EAF6FF',-1.6); land(k,[[-6,.1],[-1,.22],[2,.06],[6,.2]],'#FFFFFF',-1.0,.1); d.snow=1; }},
  desert:{c:'#F6B65A',d:'#B5601A',on:'#2B1000',b:(k,d)=>{ land(k,[[-6,.3],[-2.6,.9],[-.4,.3],[1.8,1.0],[6,.3]],'#E09A3E',-1.7); land(k,[[-6,.12],[-1,.2],[2.4,.06],[6,.3]],'#EDB458',-1.1,.1); sun(k,1.4,3.0); }},
  egypt:{c:'#F6C76A',d:'#B0701E',on:'#2B1000',b:(k,d)=>{ const p=k.prop('down'); p.position.z=-1.9; ground(k,p,merge([[-1.7,1.9],[.6,2.5],[2.5,1.5]].map(([x,h])=>place(cut([[-h*.85,-6],[h*.85,-6],[h*.85,0],[0,h],[-h*.85,0]],.1),x,0,0))),paint('#D99A3E')); land(k,[[-6,.12],[-1,.2],[2.4,.06],[6,.3]],'#EDB458',-1.1,.1); }},
  street:{c:'#4A6BC4',d:'#1B2F73',b:(k,d)=>{ roofs(k,'#3A4F96'); wall(k,'#2C3D7A'); }},
  nightstreet:{c:'#27356E',d:'#090F2C',b:(k,d)=>{ roofs(k,'#1A2553'); stars(k); moon(k); }},
  village:{c:'#8AD0F4',d:'#2B7FB4',on:'#00223A',b:(k,d)=>{ land(k,[[-6,.8],[-2,.5],[1,.9],[6,.6]],'#7CCB5A',-1.9); roofs(k,'#C9764A',-1.7,.1); land(k,[[-6,.05],[0,.12],[6,.05]],'#5DB548',-1.2,.15); }},
  city:{c:'#F7A24A',d:'#9A3E12',on:'#2B1000',b:(k,d)=>{ blocks(k,'#C7642C'); }},
  nightcity:{c:'#1E2A66',d:'#070B28',b:(k,d)=>{ blocks(k,'#141C4A','#FFD95A'); stars(k,5); }},
  future:{c:'#3B1E78',d:'#0E0430',b:(k,d)=>{ blocks(k,'#22104E','#38E0C8'); stars(k,5); }},
  night:{c:'#1B2A5E',d:'#060B26',b:(k,d)=>{ stars(k,12); moon(k); land(k,[[-6,.3],[-2,.6],[1,.3],[6,.6]],'#132048',-1.6); }},
  forest:{c:'#247F4C',d:'#0A3A20',b:(k,d)=>{ pines(k,'#155A32'); land(k,[[-6,.05],[0,.14],[6,.05]],'#196339',-1.2,.1); }},
  darkforest:{c:'#22315E',d:'#070C22',b:(k,d)=>{ pines(k,'#131D42'); stars(k,6); moon(k); }},
  jungle:{c:'#17804A',d:'#05391F',b:(k,d)=>{ [-2.1,1.9].forEach((x,i)=>{ const p=k.prop('down',i*.1); p.position.set(x,0,-1.4); MADE.palm(k,p); }); land(k,[[-6,.7],[-2,1.3],[.5,.8],[2.5,1.4],[6,.8]],'#137A42',-1.8); land(k,[[-6,.05],[0,.14],[6,.05]],'#1C8A4C',-1.2,.1); }},
  hills:{c:'#7CCBF5',d:'#1E72A8',on:'#00223A',b:(k,d)=>{ land(k,[[-6,.5],[-2.4,1.0],[0,.5],[2.2,1.1],[6,.5]],'#8CD05E',-1.8); land(k,[[-6,-.05],[-2,.2],[1.5,.10],[6,.25]],'#4DB848',-1.1,.1); cloud(k,-1.3,3.0,-1.5,.8,.1); }},
  mountains:{c:'#8CCDF5',d:'#1E72A8',on:'#00223A',b:(k,d)=>{ peaks(k); land(k,[[-6,-.05],[-2,.2],[1.5,.10],[6,.25]],'#4DB848',-1.1,.1); }},
  peaks:{c:'#9CC8E8',d:'#3D7098',on:'#00223A',b:(k,d)=>{ peaks(k,'#7D97BE'); land(k,[[-6,-.05],[-2,.2],[1.5,.10],[6,.25]],'#F4FAFF',-1.1,.1); d.snow=1; }},
  space:{c:'#1A1650',d:'#04031A',b:(k,d)=>{ stars(k,18); const p=k.prop('up',.1); k.mesh(p,ball(.5),P('orange')); k.mesh(p,place(ring(.78,.05,8,50),0,0,0,1.25,.2,0),P('cream')); p.position.set(1.5,3.0,-1.9); p.scale.setScalar(.7); }},
  moonland:{c:'#20205A',d:'#05051E',b:(k,d)=>{ stars(k,14); land(k,[[-6,.2],[-2,.5],[.5,.2],[2.6,.6],[6,.2]],'#B9C0D0',-1.5); const p=k.prop('up',.1); k.mesh(p,ball(.42),P('blue')); k.mesh(p,merge([place(ball(.2),-.15,.15,.27),place(ball(.16),.2,-.12,.28)]),P('green')); p.position.set(-1.4,3.0,-1.9); }},
  cave:{c:'#8A5A2E',d:'#2E1808',b:(k,d)=>{ land(k,[[-6,2.6],[-3.4,1.9],[-2.0,2.7],[-.4,2.1],[1.2,2.8],[2.6,2.0],[6,2.7]],'#6E431E',-1.7); }},
  fire:{c:'#D8401A',d:'#4E0A06',b:(k,d)=>{ land(k,[[-6,1.2],[-3,.7],[-1.6,1.6],[0,.8],[1.6,1.7],[3,.7],[6,1.3]],'#8E1E0E',-1.7); }},
  volcano:{c:'#C25418',d:'#7A1E0C',b:(k,d)=>{ const p=k.prop('down'); p.position.z=-1.9; ground(k,p,cut([[-9,-6],[9,-6],[.5,2.6],[-.5,2.6]],.1),paint('#7A3A22')); ground(k,p,place(cut([[-.6,2.72],[.6,2.72],[.7,2.2],[.3,1.7],[.1,2.1],[-.2,1.4],[-.5,2.1]],.06),0,0,.08),lit('#FFC21E')); }},
  stage:{c:'#A81E3C',d:'#3C0512',b:(k,d)=>{ [-2.5,innerWidth>=760&&innerWidth>innerHeight?9:2.5].forEach((x,i)=>{ const p=k.prop(i?'right':'left',.05); p.position.set(x,0,-1.1); MADE.curtain(k,p,'#D42A44'); }); deck(k,'#D9A05E','#9A6230'); }},
  disco:{c:'#8E2A78',d:'#380A36',b:(k,d)=>{ deck(k,'#D9A05E','#9A6230'); const p=k.prop('up'); p.position.set(0,3.6,-1.0); k.mesh(p,ball(.28,14,10),P('#E8EEF8')); k.string(p,0,.26); d.back.push(t=>p.rotation.y=t); }},
  room:{c:'#E9A23C',d:'#9A5410',on:'#2B1000',b:(k,d)=>{ wall(k,'#FFF1D6'); const p=k.prop('up',.1); p.position.set(-1.35,2.1,-1.7); MADE.frame(k,p,'#7FD3EC'); p.scale.setScalar(.8); }},
  bedroom:{c:'#6C5BD0',d:'#241B66',b:(k,d)=>{ wall(k,'#CFC8FF'); const p=k.prop('up',.1); p.position.set(1.3,2.0,-1.75); k.mesh(p,place(block(1.15,1.3,.06,.03),0,.55,0),P('white')); k.mesh(p,merge([[-.26,.26],[.26,.26],[-.26,.86],[.26,.86]].map(([x,y])=>place(block(.44,.52,.03,.01),x,y,.04))),P('#16305F')); k.mesh(p,place(ball(.09),.3,.95,.07),lit('#FFF3C4')); }},
  kitchen:{c:'#3FB59A',d:'#0E5A4A',on:'#00291F',b:(k,d)=>{ wall(k,'#E8FFF6'); const p=k.prop('down'); p.position.z=-1.7; ground(k,p,merge(Array.from({length:104},(_,i)=>place(block(.52,.52,.04,.02),-15.3+(i%52)*.6,1.75+floor(i/52)*.6,0))),paint('#5BC7AE')); }},
  office:{c:'#7FB0D8',d:'#274C6E',on:'#00223A',b:(k,d)=>{ wall(k,'#E6F0F8'); const p=k.prop('up',.1); p.position.set(0,1.9,-1.75); k.mesh(p,merge([-1.6,-.55,.5,1.55].map(x=>place(block(.92,1.2,.05,.02),x,.6,0))),P('#BFE6FF')); }},
  palace:{c:'#7A3FB8',d:'#2A0E58',b:(k,d)=>{ pillars(k,'#E9D8FF'); const p=k.prop('down',.1); k.mesh(p,place(block(5,.03,.8,.01),0,.0,.2),P('red')); }},
  temple:{c:'#6FBBEA',d:'#1F6A9A',on:'#00223A',b:(k,d)=>{ pillars(k,'#FFF6E2'); land(k,[[-6,-.02],[0,.06],[6,-.02]],'#E3D3A6',-1.1); }},
  castle:{c:'#8FABD8',d:'#2D4470',on:'#081A38',b:(k,d)=>{ const p=k.prop('down'); p.position.z=-1.7; const m=[place(block(34,1.9,.2,.02),0,.95,0)]; for(let i=0;i<58;i++) m.push(place(block(.34,.34,.2,.02),-16.24+i*.57,2.05,0)); ground(k,p,merge(m),paint('#A9B4C6')); land(k,[[-6,.02],[0,.10],[6,.02]],'#5DB548',-1.1,.1); }},
  garden:{c:'#9ADCF0',d:'#2E86A8',on:'#00223A',b:(k,d)=>{ const p=k.prop('down'); p.position.z=-1.7; ground(k,p,merge(Array.from({length:104},(_,i)=>place(cut([[-.13,0],[.13,0],[.13,1.0],[0,1.18],[-.13,1.0]],.06),-16.6+i*.32,.2,0))),paint('#FFFFFF')); land(k,[[-6,.2],[-2,.34],[1,.26],[6,.34]],'#46B85A',-1.4,.1); ground(k,k.prop('down',.15),merge(Array.from({length:12},(_,i)=>place(ball(.10,14,10),-2.4+i*.45,.36+(i%3)*.08,-1.3))),paint('#FF6FA8')); sun(k); }},
  farm:{c:'#8AD0F4',d:'#2B7FB4',on:'#00223A',b:(k,d)=>{ land(k,[[-6,.7],[-2,.4],[1,.8],[6,.5]],'#A7D85A',-1.9); const p=k.prop('down',.1); p.position.set(1.7,0,-1.6); ground(k,p,cut([[-.95,0],[.95,0],[.95,1.2],[.55,1.85],[0,2.1],[-.55,1.85],[-.95,1.2]],.2),paint('#C93A2A')); ground(k,p,merge([place(block(.72,.9,.05,.02),0,.46,.12)]),paint('#FFF8EC')); land(k,[[-6,.02],[0,.10],[6,.02]],'#6CBF45',-1.2,.12); }},
  field:{c:'#5CB8E8',d:'#1C6A98',on:'#00223A',b:(k,d)=>{ land(k,[[-6,.4],[0,.45],[6,.4]],'#37A24A',-1.6); land(k,[[-6,.05],[0,.10],[6,.05]],'#46B85A',-1.1,.1); cloud(k,-1.3,3.0,-1.5,.8); cloud(k,1.4,3.3,-1.5,.6,.1); }},
  sky:{c:'#6EC1F2',d:'#2477B4',on:'#00223A',b:(k,d)=>{ [[-1.5,.4,.9],[1.4,1.0,1.0],[-1.2,2.6,.8],[1.2,3.3,.7]].forEach(([x,y,s],i)=>cloud(k,x,y,-1.5,s,i*.06)); }},
  graveyard:{c:'#4A5588',d:'#12183A',b:(k,d)=>{ moon(k); land(k,[[-6,.4],[-2,.7],[1,.3],[6,.6]],'#2E3A66',-1.6); [-1.8,1.7].forEach((x,i)=>{ const p=k.prop('down',i*.1); p.position.set(x,.02,-1.1); MADE.grave(k,p); }); }},
  prison:{c:'#5E6A78',d:'#1C232C',b:(k,d)=>{ wall(k,'#7D8A99'); const p=k.prop('up',.1); p.position.set(0,2.2,-1.7); k.mesh(p,place(block(1.1,.8,.05,.02),0,.4,0),P('#BFE6FF')); k.mesh(p,merge([-.36,-.12,.12,.36].map(x=>place(rod(V3(0,0,0),V3(0,.8,0),.03,.03,8),x,0,.06))),P('black')); }},
  court:{c:'#A8673A',d:'#42200C',b:(k,d)=>{ wall(k,'#6E3A1A'); pillars(k,'#C98B52',4); }},
  ice:{c:'#A9DDF8',d:'#4A93C4',on:'#00223A',b:(k,d)=>{ peaks(k,'#CFEBFF','#FFFFFF'); const p=k.prop('down'); ground(k,p,place(block(12,.12,2.2,.02),0,-.07,-.1),paint('#E2F6FF')); }},
  lab:{c:'#5FC2C8',d:'#175A62',on:'#00262B',b:(k,d)=>{ wall(k,'#E2FBFF'); }},
  shop:{c:'#D43B68',d:'#8E1E44',b:(k,d)=>{ wall(k,'#FFE4EC'); const p=k.prop('up',.1); p.position.set(0,2.7,-1.7); k.mesh(p,merge(Array.from({length:7},(_,i)=>place(ball(1),-1.8+i*.6,0,0,0,0,0,[.31,.30,.12]))),P('white')); }},
  red:{c:'#D8283C',d:'#5E0814'}, blue:{c:'#2A78E0',d:'#0C2F78'}, green:{c:'#18823F',d:'#07401C'}, purple:{c:'#7B3BE2',d:'#2C0E6E'}, orange:{c:'#C8580C',d:'#8E3A08'}, pink:{c:'#D23C7A',d:'#7E1448'}, teal:{c:'#0B827D',d:'#04443F'}, yellow:{c:'#F8BE2A',d:'#A8620A',on:'#2B1000'}
};

// ---- the people and things on stage ----
const MOODS=['happy','sad','smug','think','wow','blink','calm','laugh'];
const POSE={ up:{lz:2.6,rz:2.6}, out:{lz:1.6,rz:1.6}, down:{lx:0,rx:0,lz:.2,rz:.2,le:0,re:0}, reach:{lx:-1.5,rx:-1.5,lz:0,rz:0}, beg:{lx:-1.4,rx:-1.4,lz:-.15,rz:-.15,le:.3,re:.3,headX:-.2}, high:{lx:-2.85,rx:-2.85,lz:.05,rz:.05}, hips:{lz:.9,rz:.9,le:-1.6,re:-1.6}, cross:{lx:-.9,rx:-.9,lz:-.2,rz:-.2,le:1.2,re:1.2}, cover:{lx:-1.5,rx:-1.5,lz:-.04,rz:-.04,le:.42,re:.42,lex:-1.35,rex:-1.35}, hide:{cl:1,cr:1}, right:{rz:1.6}, left:{lz:1.6}, salute:{rz:2.2,re:1.9}, chin:{rx:-1.35,rz:-.10,re:1.05,rex:-1.15,headZ:.15}, bow:{leanX:.75,headX:.3}, back:{leanX:-.45,headX:-.3}, tall:{squash:.10,headX:-.15}, small:{squash:-.20,headX:.2}, nose:{headX:-.42}, foot:{legR:-1.0}, zombie:{lx:-1.5,rx:-1.35,headZ:.3} };
const SIT={legL:-1.45,legR:-1.45};

class Thing{
  constructor(d,o){ Object.assign(this,o); this.d=d; this.q0={x:o.x,y:o.y,z:o.z,r:o.r||0,s:o.size,sx:1,sy:1,v:!o.wait,flip:o.flip?-1:1,yaw:0}; this.reset(); }
  reset(){ this.q={...this.q0}; this.tie=this.tie0||null; this.shaking=0; this.spinner=0; this.bobbing=0; this.a?.path&&(this.a.path=null); if(this.a){ const a=this.a; a.script=[]; a.air=false; a.vy=0; a.spinA=a.spinV=0; a.shaking=false; this.d.k.cry(a,0); this.d.k.run(a,0); a.set({cl:0,cr:0}); a.rest().feel(this.mood0||'calm'); this.legs=0; this.held=null; } }
  get high(){ return this.a?(this.a.height||2.3)*this.q.s:(this.h||1)*this.q.s*this.q.sy; }
  place(t,dt){ const q=this.q, d=this.d; let {x,y,z,r}=q, sh=this.shaking?sin(t*46)*.03*this.shaking:0;
    if(this.tie){ const T0=this.tie, o=T0.to; let p; if(T0.how==='hand'){ const w=d.k.at(o.a.arms[T0.right].el,V3(0,-.30,0)); p=[w.x,w.y-this.high*(T0.grip??.34),w.z+.12]; } else if(T0.how==='head'){ const w=d.k.at(o.a.crownSpot,V3(0,T0.dy||0,0)); p=[w.x,w.y-.06*o.q.s,w.z+(this.pic?(T0.dy<-.2?.62:.10):0)]; r+=o.a.neck.rotation.z*.8+o.q.r; } else p=[o.q.x+T0.dx*(T0.keep?1:1),o.q.y+T0.dy,o.q.z+T0.dz]; [x,y,z]=p; if(T0.how!=='hand'&&T0.how!=='head') r+=o.q.r*(T0.turn||0); q.x=x; q.y=y; if(T0.how==='with') q.z=z; else z=p[2]; }
    if(this.bobbing) y+=sin(t*3+this.n)*.07*this.bobbing;
    if(this.a){ const a=this.a, lift=abs(sin(r))*.36*q.s+(this.legs?0:0); a.x=x+sh; a.z=z; a.floor=y+lift; if(!a.air&&!d.k.runners.some(u=>u.a===a&&u.speed)) a.y=a.floor; a.face=q.yaw; a.root.rotation.z=r; a.root.scale.set(max(.001,q.s*q.sx),max(.001,q.s*q.sy),max(.001,q.s*q.sx)); a.root.visible=q.v; if(this.legs) a.set(SIT); }
    else if(this.dog){ const j=this.dog; j.x=x+sh; j.y=y; j.z=z; j.root.scale.setScalar(max(.001,q.s*(this.dogS||1))); j.root.rotation.z=r; j.root.visible=q.v; }
    else { const o=this.o; o.position.set(x+sh,y+(this.pivot?this.h*q.s*q.sy*.5:0),z); o.rotation.z=r; if(this.pic){ this.inner.scale.x=q.flip; } if(this.whirl) o.rotation.y=t*this.whirl; if(this.spinner){ q.r+=dt*this.spinner; } o.scale.set(max(.001,q.s*q.sx),max(.001,q.s*q.sy),max(.001,q.s)); o.visible=q.v&&!(this.tie0&&this.tie===this.tie0&&!this.tie.to.q.v); if(this.pivot) this.inner.position.y=-this.h/2; if(this.wheels&&dt){ const v=(x-(this.lx??x))/dt; this.wheels.forEach(w=>w.rotation.z-=v*dt*4); } this.lx=x; }
  }
}

export function direct(line,extra={}){
  const [a,set,cast,action,note='']=line.split('|').map(s=>s.trim()), S=SETS[set]||SETS.blue, toks=cast.split(/\s+/).filter(Boolean).map(token);
  if(!SETS[set]) console.error('no set',set,a);
  // how wide the stage must be: everyone who starts on it, and everywhere they are sent
  let X=1.25, Y=2.7; const seen=toks.map((o,i)=>[abs(o.x)+(CAST.some(c=>c.id===o.id)?.55:.45)*min(o.size,3),o.y+(CAST.some(c=>c.id===o.id)?2.5:1.1)*o.size]); seen.forEach(([x,y],i)=>{ if(abs(toks[i].x)<2.6&&!toks[i].wait) X=max(X,x); if(toks[i].y<3.4) Y=max(Y,min(y,4.4)); });
  return {id:extra.id||a,a,s:note,l:1,...extra,on:S.on,c:S.c,deep:S.d,w:min(4.9,X*2+.25),h:min(4.4,Y+.35),make(k){ return new Direct(k,S,toks,action,a); }};
}
const token=s=>{ const o={src:s,x:0,y:0,z:0,size:1}; let m; if(s[0]==='!'){ o.wait=1; s=s.slice(1); } if(m=s.match(/\+([^@]+)/)){ o.wear=m[1].split('+'); s=s.replace(m[0],''); } if(m=s.match(/@([-\d.,]+)$/)){ const [x,y=0,z]=m[1].split(',').map(Number); o.x=x; o.y=y||0; o.z=z; s=s.slice(0,m.index); } if(m=s.match(/\*([\d.]+)/)){ o.size=+m[1]; s=s.replace(m[0],''); } if(s.includes('~')){ o.flip=1; s=s.replace('~',''); } if(m=s.match(/:([#\w]+)$/)){ o.tone=m[1]; s=s.slice(0,m.index); } o.id=s; return o; };

class Direct{
  constructor(k,S,toks,action,name){
    this.k=k; this.back=[]; this.tw=[]; this.name=name; this.people=[]; this.stuff=[]; this.all=[]; S.b&&S.b(k,this); this.rains=this.rain||0; this.snows=this.snow||0; this.n=0; this.shock=0;
    toks.forEach((o,i)=>{ const late=.15+i*.07; if(o.z===undefined||isNaN(o.z)) o.z=null;
      if(CAST.some(c=>c.id===o.id)){ const a=k.piece(o.id,{size:o.size,late,...(o.tone?{tone:HUE[o.tone]?{c:HUE[o.tone],p:HUE[o.tone]}:undefined}:{})}); this.people.push(new Thing(this,{...o,z:o.z??0,a,n:i})); }
      else if(o.id==='jose'){ const j=k.dog({late}); this.people.push(new Thing(this,{...o,z:o.z??.35,dog:j,n:i})); }
      else this.stuff.push(this.thing(o,i,late));
    });
    this.all=[...this.people,...this.stuff];
    this.people.forEach(p=>(p.wear||[]).forEach(w=>{ const t=this.thing({...token(w),x:p.x,y:9},9,.1); t.size0=t.q0.s; t.tie0=t.tie={to:p,how:'head',dy:0}; this.stuff.w=1; this.all.push(t); }));
    this.beats=this.plan(action);
  }
  thing(o,i,late){ const p=this.k.prop(o.y>1.2?'up':o.x<-.3?'left':o.x>.3?'right':'up',late), outer=new T.Group(), inner=new T.Group(); p.add(outer); outer.add(inner); const f=MADE[o.id], b=f?f(this.k,inner,o.tone):picture(this.k,inner,o.id,o.tone); if(!f&&!SHEET[o.id]) console.error('no prop',o.id,'in',this.name); const flat=['hole','puddle','mat','pond','isle','sheet'].includes(o.id), big=b.w>1.55||b.h>2; return new Thing(this,{...o,z:o.z??(f?(flat?.15:big?-.75:['wall','door','arch','fence','gate','box','ledge','house','bridge'].includes(o.id)?-.40:.30):.42),o:outer,inner,pic:!f,pivot:!f||b.roll,...b,n:i}); }
  who(s){ if(s==='*') return this.people; const r=[...s].map(c=>c>='A'&&c<='H'?this.people[c.charCodeAt(0)-65]:c>='1'&&c<='9'?this.stuff[+c-1]:null); if(r.some(x=>!x)) console.error('nobody called',s,'in',this.name); return r.filter(Boolean); }
  plan(action){
    const beats=[[0,()=>{ this.tw=[]; this.all.forEach(t=>t.reset()); this.rains=this.rain||0; this.snows=this.snow||0; this.people.forEach(p=>p.a&&this.look(p)); }]]; let t=.9;
    for(const step of action.split(';').map(s=>s.trim()).filter(Boolean)){ let long=0; for(let part of step.split('&').map(s=>s.trim())){ let hold=null, free=false, m; if(m=part.match(/\s*:([\d.]+)$/)){ hold=+m[1]; part=part.slice(0,m.index); } if(part.endsWith('~')){ free=true; part=part.slice(0,-1).trim(); } const w=part.split(/\s+/); let d;
        if(WORLD[w[0]]){ const [len,f]=WORLD[w[0]](this,...w.slice(1)); beats.push([t,f]); d=len; }
        else { const L=this.who(w[0]), v=w[1], args=w.slice(2); d=0; L.forEach((o,i)=>{ const r=this.verb(o,v,args,hold,i); if(!r) return; const at=t+(L.length>1&&['cheer','jump','cry','happy','laugh','hop','clap','drop'].includes(v)?i*.10:0); beats.push([at,r[1]]); d=max(d,r[0]); }); }
        d=hold??d; if(!free) long=max(long,d); }
      t+=long; }
    this.len=t+1.5; beats.sort((a,b)=>a[0]-b[0]); return beats; }
  look(p){ const near=this.people.filter(o=>o!==p&&o.q.v&&abs(o.q.x)<3).sort((a,b)=>abs(a.q.x-p.q.x)-abs(b.q.x-p.q.x))[0]; if(near&&p.a) p.q.yaw=sign(near.q.x-p.q.x)*.35; }
  go(o,to,secs,{arc=0,kind=ease,end,trail}={}){ const f={...o.q}; o.tie=null; this.tw=this.tw.filter(w=>!(w.o===o&&w.m)); this.tw.push({o,m:1,t:0,d:max(.05,secs),f:u=>{ const e=kind(u); for(const k in to) o.q[k]=f[k]+(to[k]-f[k])*e; if(arc) o.q.y=f.y+((to.y??f.y)-f.y)*e+4*arc*u*(1-u); },end}); }
  turn(o,to,secs,end){ const f={...o.q}; this.tw.push({o,t:0,d:max(.05,secs),f:u=>{ const e=ease(u); for(const k in to) o.q[k]=f[k]+(to[k]-f[k])*e; },end}); }
  each(t,dt){
    for(const w of this.tw){ w.t+=dt; const u=min(1,w.t/w.d); w.f(u); if(u>=1){ w.done=1; w.end&&w.end(); } } if(this.tw.some(w=>w.done)) this.tw=this.tw.filter(w=>!w.done);
    this.back.forEach(f=>f(t)); this.all.forEach(o=>{ if(!o.tie) o.place(t,dt); }); this.all.forEach(o=>{ if(o.tie){ o.place(t,dt); } });
    const s=this.k.s; this.n+=dt*(this.rains?60:this.snows?14:this.bubbles?5:0); while(this.n>1){ this.n--; if(this.rains) s.drop((random()-.5)*5,4.2,(random()-.7)*1.8,-.25,-3.2,0,.018,'#9FD4FF'); else if(this.snows) s.drop((random()-.5)*5,4.2,(random()-.7)*1.6,(random()-.5)*.8,-.2,0,.030,'#FFFFFF'); else s.drop((random()-.5)*4,.3,-.6,0,5+random()*2,0,.035,'#BFE6FF'); }
    if(this.shock>0){ this.shock=max(0,this.shock-dt*1.6); this.k.g.position.set(sin(t*70)*.05*this.shock,abs(sin(t*53))*.05*this.shock,0); }
  }
  spray(x,y,cols,n=26,force=1){ for(let i=0;i<n;i++) this.k.s.drop(x+(random()-.5)*.4,y,.35,(random()-.5)*4*force,(.6+random()*3)*force,(random()-.2)*1.6,.026+random()*.04,cols[i%cols.length]); }
  // one direction for one person or thing: [how long to wait, what to do]
  verb(o,v,args,hold,i){
    const A=o.a, N=args.map(x=>+x), Q=o.q, d=this, k=this.k, num=(j,e)=>args[j]!==undefined&&!isNaN(N[j])?N[j]:e, spot=s=>{ if(s===undefined) return null; const m=String(s).match(/^([A-H1-9])([+-][\d.]+)?$/); if(m&&!/^\d/.test(s)||/^#/.test(s)){ const T0=d.who(m?m[1]:s[1])[0]; return {o:T0,dx:m&&m[2]?+m[2]:0}; } return null; };
    const XY=(s,oldY)=>{ const p=spot(s); if(p) return ()=>[p.o.q.x+p.dx,null]; if(/^#\d/.test(s||'')) { const m=s.match(/^#(\d)([+-][\d.]+)?/), T0=d.who(m[1])[0]; return ()=>[T0.q.x+(m[2]?+m[2]:0),null]; } const [x,y]=String(s??'').split(',').map(Number); return ()=>[isNaN(x)?o.q.x:x,isNaN(y)?null:y]; };
    const far=(s,sp)=>{ const f=XY(s); return {f,sp}; };
    if(A&&MOODS.includes(v)&&!args.length){ if(v==='laugh') return [.9,()=>{ A.feel('laugh').set({headX:-.2,leanX:-.12}); A.kick({squash:2}); }]; return [v==='think'?1.0:.6,()=>{ if(v==='think'&&!o.legs) A.set({headZ:.15}); if(v==='wow') A.kick({squash:3}); A.feel(v); }]; }
    if(A&&POSE[v]) return [.55,()=>{ if(v==='down') A.rest(); A.set(POSE[v]); }];
    if(args[0]&&args[0][0]==='+'&&/^(walk|run|sneak|dash|go|crawl)$/.test(v)) (args=args.slice())[0]=String((o.px??o.x)+parseFloat(args[0].slice(1)));
    if(!A&&/^(sit|kneel|sleep|look|hit|punch|bash|kick|stamp|shove|gasp|cheer|clap|dance|wave|shrug|party|sing|laugh|happy|sad|smug|think|cry|wail|faint|bow|melt|nod|no|out|up|cover|tall|tremble|shiver|trip)$/.test(v)) v={faint:'fall',trip:'fall',sleep:'flat',cheer:'jump',party:'jump',clap:'jump',dance:'jump',stamp:'jump',kick:'jump',happy:'jump',laugh:'jump',sing:'bob'}[v]||'shake';
    switch(v){
      // getting about
      case 'walk': case 'run': case 'sneak': case 'dash': case 'go': case 'crawl': { const {f}=far(args[0]), sp={walk:1.7,run:3.4,sneak:1.0,dash:6.5,go:2.4,crawl:1.0}[v]; let est=1; const x1=parseFloat(args[0]); est=isNaN(x1)?1:abs(x1-(o.px??o.x))/sp; if(!isNaN(x1)) o.px=x1; else { const p=spot(args[0]); if(p){ const tx=(p.o.px??p.o.x)+p.dx; est=abs(tx-(o.px??o.x))/sp; o.px=tx; } } const D=hold||clamp(est,.35,3.4); return [D,()=>{ const [x,y]=f(), s=sign(x-o.q.x)||1; if(A){ o.legs=0; if(v==='sneak'||v==='crawl') A.set({leanX:.3,headX:-.1}); k.run(A,v==='run'?1.3:v==='dash'?1.8:v==='sneak'?.5:.75); o.q.yaw=s*.75; } else if(o.pic&&v!=='go') o.hopping=1; d.go(o,{x,...(y!==null?{y}:{})},D,{kind:u=>u,end:()=>{ if(A){ k.run(A,0); o.q.yaw=s*.2; if(v==='sneak'||v==='crawl') A.set({leanX:0,headX:0}); } }}); }]; }
      case 'off': { const w=args[0]||(o.x<0?'L':'R'), to={L:{x:-4.6},R:{x:4.6},U:{y:6.5},D:{y:-4.5}}[w], D=hold||(A?1.3:1.0); return [D,()=>{ if(A&&(w==='L'||w==='R')){ o.legs=0; k.run(A,1.4); o.q.yaw=w==='L'?-.8:.8; } d.go(o,to,D,{kind:u=>u*u*.6+u*.4,end:()=>{ if(A) k.run(A,0); }}); if(w==='U'||w==='D') Sound.play('whoosh'); }]; }
      case 'hop': case 'leap': { const {f}=far(args[0]); const x1=parseFloat(args[0]); if(!isNaN(x1)) o.px=x1; const up=num(1,v==='leap'?1.3:.7), D=hold||(v==='leap'?.75:.5); return [D,()=>{ const [x,y]=f(); if(A){ o.legs=0; A.set({legL:-.45,legR:.35,lz:2.0,rz:2.0}); } Sound.play('leap'); d.go(o,{x,...(y!==null?{y}:{})},D,{arc:up,kind:u=>u,end:()=>{ if(A){ A.set({legL:0,legR:0,lz:.3,rz:.3}); A.kick({squash:-4.4}); } Sound.play('land'); }}); }]; }
      case 'fly': { const {f}=far(args[0]); const D=hold||1.4, x1=parseFloat(args[0]); if(!isNaN(x1)) o.px=x1; return [D,()=>{ const [x,y]=f(); d.go(o,{x,...(y!==null?{y}:{})},D); }]; }
      case 'fling': { const {f}=far(args[0]); const D=hold||.7, x1=parseFloat(args[0]); if(!isNaN(x1)) o.px=x1; return [D,()=>{ const [x,y]=f(); Sound.play('whoosh'); const r=o.q.r; d.go(o,{x,...(y!==null?{y}:{}),r:r-sign(x-o.q.x||1)*TAU},D,{arc:num(1,1),kind:u=>u,end:()=>{ o.q.r=r; A&&A.kick({squash:-4}); }}); }]; }
      case 'rise': return [hold||1.2,()=>{ o.q.v=true; d.go(o,{y:o.q.y+num(0,1)},hold||1.2); }];
      case 'sink': return [hold||1.4,()=>{ d.go(o,{y:o.q.y-num(0,1.5)},hold||1.4); }];
      case 'drop': return [hold||.55,()=>{ const y=num(0,o.q0.y); o.q.v=true; o.tie=null; o.q.y=max(5.5,y+4); d.go(o,{y},hold||.5,{kind:u=>u*u,end:()=>{ Sound.play('land'); d.shock=max(d.shock,o.size>1.2?1:.4); if(A) A.kick({squash:-6}); else { o.q.sy=.8; d.turn(o,{sy:1},.25); } d.spray(o.q.x,y+.05,['#FFFFFF','#E8DCC0'],8,.6); }}); }];
      case 'roll': { const {f}=far(args[0]); const x1=parseFloat(args[0]), D=hold||clamp(abs((isNaN(x1)?0:x1)-(o.px??o.x))/2.6,.5,2.6); if(!isNaN(x1)) o.px=x1; return [D,()=>{ const [x]=f(), R=(o.roll||.5)*o.q.s; if(A){ A.feel('wow'); const x0=o.q.x, y0=o.q.y, r0=o.q.r, h=1.05*o.q.s, th=-(sign(x-x0)||1)*2*PI*Math.max(1,Math.round(abs(x-x0)/2.4)); o.tie=null; d.tw=d.tw.filter(w=>!(w.o===o&&w.m)); d.tw.push({o,m:1,t:0,d:max(.05,D),f:u=>{ const a=th*u; o.q.x=x0+(x-x0)*u+h*Math.sin(a); o.q.y=y0+h-h*Math.cos(a); o.q.r=r0+a; },end:()=>{ o.q.x=x; o.q.y=y0; o.q.r=r0; }}); return; } d.go(o,{x,r:o.q.r-(x-o.q.x)/R},D,{kind:u=>u}); }]; }
      case 'pull': { const s=num(0,-1); return [1,()=>{ A&&A.set({leanZ:s*-.25,lx:-1.4,rx:-1.4,lz:0,rz:0}); }]; }
      // falling, turning, changing size
      case 'fall': { const s=num(0,(o.px??o.x)>.2?-1:1); return [hold||.6,()=>{ if(A){ o.legs=0; A.feel('wow').set({lz:2,rz:2}); } d.turn(o,{r:-s*D90,x:o.q.x-(abs(o.q.x)<.7&&A?s*1.0*o.q.s:0)},hold||.45,()=>{ Sound.play('land'); d.shock=max(d.shock,.4); A&&A.kick({squash:-3}); }); }]; }
      case 'lie': { const s=num(0,(o.px??o.x)>.2?-1:1); return [.5,()=>{ o.legs=0; A&&A.rest(); d.turn(o,{r:-s*D90},.4); }]; }
      case 'faint': { const s=num(0,(o.px??o.x)>.2?-1:1); return [1.5,()=>{ if(A) A.feel('blink').set({headX:-.4,rz:2.2,re:1.9,leanZ:s*.1}); d.turn(o,{r:-s*D90,x:o.q.x-(abs(o.q.x)<.7?s*1.0*o.q.s:0)},1.1,()=>{ Sound.play('land'); d.shock=.3; }); }]; }
      case 'stand': return [.45,()=>{ o.legs=0; d.turn(o,{r:0},.35); A&&A.rest(); }];
      case 'tip': return [hold||.6,()=>{ d.turn(o,{r:-num(0,90)*PI/180},hold||.5); }];
      case 'spin': { const n=num(0,2); return [hold||n*.45,()=>{ if(A){ A.spinV=n*TAU/(hold||n*.45); A.spinTo=A.spinA+n*TAU; A.set({lz:1.6,rz:1.6}); } else d.turn(o,{r:o.q.r-n*TAU},hold||n*.45,()=>o.q.r=0); }]; }
      case 'whirl': return [.2,()=>{ o.spinner=-num(0,8); }];
      case 'grow': return [hold||.8,()=>{ d.turn(o,{s:o.q0.s*num(0,1.5)},hold||.7); Sound.play('pick'); }];
      case 'shrink': return [hold||.8,()=>{ d.turn(o,{s:o.q0.s*num(0,.4)},hold||.7); }];
      case 'stretch': return [hold||.8,()=>{ d.turn(o,{sy:num(0,1.6)},hold||.7); }];
      case 'wide': return [hold||.8,()=>{ d.turn(o,{sx:num(0,1.6)},hold||.7); }];
      case 'flat': return [.3,()=>{ d.turn(o,{sy:.14,sx:1.5},.1); A&&A.feel('blink'); d.shock=.6; }];
      case 'flip': return [.2,()=>{ o.q.flip*=-1; }];
      case 'face': { const s=num(0,0); return [.35,()=>{ d.turn(o,{yaw:s},.3); }]; }
      case 'upside': return [.6,()=>{ d.turn(o,{r:PI,y:o.q.y+o.high},.5); }];
      case 'swing': { const n=num(0,.6); return [hold||1.6,()=>{ d.tw.push({o,t:0,d:hold||1.6,f:u=>{ o.q.r=sin(u*TAU*2)*n*(1-u*.5); },end:()=>o.q.r=0}); }]; }
      // there and not there
      case 'show': case 'pop': return [.35,()=>{ o.q.v=true; o.q.sx=o.q.sy=.2; Sound.play('pick'); d.tw.push({o,t:0,d:.32,f:u=>{ const e=1+Math.pow(1-u,2)*-.8+sin(u*PI)*.28; o.q.sx=o.q.sy=e; },end:()=>o.q.sx=o.q.sy=1}); if(v==='pop') d.spray(o.q.x,o.q.y+o.high*.5,['#FFE27A','#FFFFFF','#FF6FA8'],22); }];
      case 'hide': return [.1,()=>{ o.q.v=false; }];
      case 'vanish': return [.45,()=>{ d.spray(o.q.x,o.q.y+o.high*.5,['#FFFFFF','#FFE27A','#C9B8FF'],30); o.q.v=false; Sound.play('ting'); }];
      case 'burst': return [.45,()=>{ const c=args[0]?args[0].split(',').map(x=>HUE[x]||x):['#FF8010','#FFE27A','#E3202B']; d.spray(o.q.x,o.q.y+o.high*.5,c,46,1.5); o.q.v=false; d.shock=.9; Sound.play('snap'); }];
      // moods and gestures
      case 'cry': return [1.4,()=>{ if(A){ if(!k.tears) return void A.oops(); A.feel('sad').set({headX:.3,lz:.6,rz:.6}); k.cry(A,16,.8); } }];
      case 'wail': return [1.9,()=>{ if(A){ A.feel('sad').set({lz:2.5,rz:2.5,headX:-.3}); k.cry(A,40,1.4); Sound.play('groan'); d.after(o,.9,()=>A.set({lz:1.2,rz:1.2,headX:.3})); } }];
      case 'dry': return [.2,()=>{ A&&k.cry(A,0); }];
      case 'gasp': return [.8,()=>{ if(A) A.feel('wow').set(POSE.cover).kick({squash:4}); }];
      case 'shiver': case 'tremble': return [1,()=>{ if(A) A.feel('wow').set({lx:-.6,rx:-.6,lz:-.2,rz:-.2,le:1,re:1}).tremble(); o.shaking=.6; d.after(o,1.6,()=>o.shaking=0); }];
      case 'shake': return [hold||.8,()=>{ o.shaking=num(0,1.4); d.after(o,hold||.8,()=>o.shaking=0); }];
      case 'bob': return [.1,()=>{ o.bobbing=num(0,1); }];
      case 'cheer': return [1.5,()=>{ if(A){ o.legs=0; A.cheer(); Sound.play('cheer'); } else o.dog?.bark?.(); }];
      case 'party': return [1.9,()=>{ A&&A.happy(); }];
      case 'wave': return [1.1,()=>{ A&&A.wave(); }];
      case 'clap': return [1.5,()=>{ A&&A.clap(); }];
      case 'dance': return [2.6,()=>{ A&&A.dance(); }];
      case 'shrug': return [.9,()=>{ A&&A.shrug(); }];
      case 'jump': return [.8,()=>{ if(A){ A.feel('happy').set({lz:2.4,rz:2.4}); A.jump(num(0,4)); d.after(o,.7,()=>A.set({lz:.3,rz:.3})); } else d.go(o,{x:o.q.x},.5,{arc:.6}); }];
      case 'bark': return [.5,()=>{ (o.dog)?.bark?.(); Sound.play('bark'); }];
      case 'nod': return [.9,()=>{ [0,.3,.6].forEach(s=>d.after(o,s,()=>A.set({headX:.35}))); [.15,.45,.75].forEach(s=>d.after(o,s,()=>A.set({headX:-.05}))); }];
      case 'no': return [1.0,()=>{ [0,.4].forEach(s=>d.after(o,s,()=>A.set({headY:.55}))); [.2,.6].forEach(s=>d.after(o,s,()=>A.set({headY:-.55}))); d.after(o,.85,()=>A.set({headY:0})); }];
      case 'sit': return [.45,()=>{ o.legs=1; if(o.drop0!==1){ d.turn(o,{y:max(o.q.y-.28*o.q.s,o.q.y>0.05?o.q.y-.0:-.28*o.q.s)},.25); } }];
      case 'kneel': return [.5,()=>{ A&&A.set({legL:1.2,legR:-1.2}); d.turn(o,{y:o.q.y-.24*o.q.s},.3); }];
      case 'sleep': return [1.0,()=>{ A&&A.feel('blink').set({headX:.35,headZ:.25}); if(A) A.nextBlink=1e9; }];
      case 'point': { const s=args[0]==='L'?0:1; return [.6,()=>{ A&&A.set(s?{rx:-.5,rz:1.45,headY:.4}:{lx:-.5,lz:1.45,headY:-.4}); }]; }
      case 'look': { const s=args[0]; return [.5,()=>{ A&&A.set({headY:s==='L'?-.7:s==='R'?.7:0,headX:s==='U'?-.4:s==='D'?.45:0}); }]; }
      case 'hit': case 'punch': { const s=args[0]==='L'?0:1; return [.55,()=>{ const J=s?['rx','rz']:['lx','lz']; A.set({[J[0]]:-2.4,[J[1]]:.4}); d.after(o,.22,()=>{ A.set({[J[0]]:-.7,[J[1]]:.5}); A.kick({leanX:3}); Sound.play('knock'); }); }]; }
      case 'bash': return [1.2,()=>{ [0,.4,.8].forEach(s=>{ d.after(o,s,()=>A.set({rx:-2.5,rz:.3})); d.after(o,s+.2,()=>{ A.set({rx:-.8}); Sound.play('knock'); }); }); }];
      case 'kick': return [.55,()=>{ A.set({legR:.8,leanX:-.2}); d.after(o,.2,()=>{ A.set({legR:-1.3,leanX:-.1}); Sound.play('knock'); }); d.after(o,.5,()=>A.set({legR:0,leanX:0})); }];
      case 'stamp': return [1.0,()=>{ [0,.35,.7].forEach(s=>{ d.after(o,s,()=>A.set({legR:-.9})); d.after(o,s+.17,()=>{ A.set({legR:0}); A.kick({squash:-2}); Sound.play('land'); d.shock=.3; }); }); }];
      case 'shove': return [.6,()=>{ A.set({lx:-1.5,rx:-1.5,lz:0,rz:0,leanX:.35}); d.after(o,.5,()=>A.set({leanX:0})); }];
      case 'hug': { const {f}=far(args[0]); return [1.0,()=>{ const T0=spot(args[0])?.o; if(T0){ const s=sign(T0.q.x-o.q.x)||1; d.go(o,{x:T0.q.x-s*.62},.35,{kind:u=>u}); o.q.yaw=s*.9; T0.q.yaw=-s*.9; T0.a?.set({lx:-1.2,rx:-1.2,lz:0,rz:0,le:.5,re:.5}).feel('happy'); } A.feel('happy').set({lx:-1.2,rx:-1.2,lz:0,rz:0,le:.5,re:.5}); }]; }
      case 'kiss': return [1.1,()=>{ const T0=spot(args[0])?.o; if(T0){ const s=sign(T0.q.x-o.q.x)||1; d.go(o,{x:T0.q.x-s*.66},.35,{kind:u=>u}); o.q.yaw=s*1.2; T0.q.yaw=-s*1.2; } A.feel('blink').set({leanX:.15}); d.after(o,.5,()=>{ Sound.play('pick'); d.spray(o.q.x+.3,o.high*.8,['#FF6FA8','#E3202B'],12,.8); T0?.a?.feel('wow'); }); }];
      case 'eat': return [1.4,()=>{ const T0=args[0]&&(/^\d$/.test(args[0])?d.who(args[0])[0]:spot(args[0])?.o); A&&A.feel('happy').set({lx:-1.6,rx:-1.6,lz:-.05,rz:-.05,le:.5,re:.5}); [0,.35,.7].forEach(s=>d.after(o,s,()=>{ A&&A.kick({headX:3,squash:1.5}); Sound.play('knock'); if(T0){ T0.q.s*=.62; d.spray(T0.q.x,T0.q.y+.3,['#E8B96A','#FFF1D6'],8,.6); } })); d.after(o,1.05,()=>{ if(T0) T0.q.v=false; }); }];
      case 'sing': return [1.8,()=>{ A&&A.feel('laugh').set({lz:1.5,rz:1.5,headX:-.25}); for(let j=0;j<4;j++) d.after(o,j*.4,()=>{ Sound.note?.([0,4,7,12][j],.5); d.spray(o.q.x,o.q.y+o.high,['#FFE27A','#38E0C8','#FF6FA8'],5,.8); }); }];
      case 'trip': return [.8,()=>{ A&&A.feel('wow').set({lz:2.2,rz:2.2}); d.turn(o,{r:-.7},.25,()=>d.turn(o,{r:0},.35)); Sound.play('land'); }];
      case 'melt': return [hold||1.8,()=>{ A&&A.feel('sad'); d.turn(o,{sy:.12,sx:1.7},hold||1.6); }];
      case 'dye': return [.4,()=>{ const c=HUE[args[0]]||args[0]; A?.dye?.({c,p:c}); Sound.play('splash'); d.spray(o.q.x,o.q.y+o.high*.7,[c],30); }];
      case 'paint': return [.4,()=>{ const c=HUE[args[0]]||args[0]; d.spray(o.q.x,o.q.y+o.high*.6,[c],34); Sound.play('splash'); }];
      // holding, wearing, riding
      case 'hold': case 'take': case 'carry': { const T0=/^\d/.test(args[0])?d.who(args[0][0])[0]:spot(args[0])?.o, r=args[1]==='L'?0:1; return [.35,()=>{ if(!T0) return; T0.q.v=true; T0.tie={to:o,how:'hand',right:r,grip:args[2]!==undefined?+args[2]:undefined}; if(v==='carry') A.set(POSE.high); else A.set(r?{rx:-1.0,rz:.45}:{lx:-1.0,lz:.45}); Sound.play('pick'); }]; }
      case 'lift': { const T0=/^\d/.test(args[0])?d.who(args[0][0])[0]:spot(args[0])?.o; return [.7,()=>{ if(!T0) return; A.set(POSE.high).kick({squash:-2}); T0.tie=null; d.go(T0,{x:o.q.x,y:o.q.y+o.high+.12},.6,{end:()=>T0.tie={to:o,how:'top',dx:0,dy:o.high+.12,dz:0}}); }]; }
      case 'wear': { const T0=d.who(args[0])[0]; return [.35,()=>{ T0.q.v=true; T0.tie={to:o,how:'head',dy:num(1,0)}; Sound.play('peg'); }]; }
      case 'let': case 'free': return [.1,()=>{ o.tie=null; }];
      case 'on': { const T0=/^\d/.test(args[0])?d.who(args[0][0])[0]:spot(args[0])?.o, dy=num(1,null); return [.5,()=>{ const y=T0.q.y+(dy??(T0.seat?T0.seat*T0.q.s:T0.high)); if(A) A.set({legL:-.45,legR:.35,lz:2,rz:2}); Sound.play('leap'); d.go(o,{x:T0.q.x+num(2,0),y},.45,{arc:.4,kind:u=>u,end:()=>{ if(A){ A.set({legL:0,legR:0,lz:.4,rz:.4}); A.kick({squash:-3}); } o.tie={to:T0,how:'top',dx:num(2,0),dy:y-T0.q.y,dz:o.q.z-T0.q.z}; }}); }]; }
      case 'in': { const T0=/^\d/.test(args[0])?d.who(args[0][0])[0]:spot(args[0])?.o; return [.5,()=>{ Sound.play('leap'); d.go(o,{x:T0.q.x,y:T0.q.y-num(1,.3)},.45,{arc:1.0,kind:u=>u,end:()=>{ o.q.z=T0.q.z-.15; o.tie={to:T0,how:'top',dx:0,dy:-num(1,.3),dz:-.15}; }}); }]; }
      case 'with': { const T0=/^\d/.test(args[0])?d.who(args[0][0])[0]:spot(args[0])?.o; return [.05,()=>{ o.tie={to:T0,how:'top',dx:o.q.x-T0.q.x,dy:o.q.y-T0.q.y,dz:o.q.z-T0.q.z}; }]; }
      case 'throw': { const T0=/^\d/.test(args[0])?d.who(args[0][0])[0]:spot(args[0])?.o, {f}=far(args[1]); return [.95,()=>{ A.set({rx:-2.7,rz:.3}); d.after(o,.25,()=>{ A.set({rx:-.6}); const [x,y]=f(); Sound.play('whoosh'); T0.q.v=true; T0.tie=null; const p=k.at(A.arms[1].el,V3(0,-.3,0)); if(T0.q.y>7||!T0.q.v) { T0.q.x=p.x; T0.q.y=p.y; } d.go(T0,{x,y:y??0,r:T0.a?-TAU*sign(x-T0.q.x):T0.q.r-TAU*sign(x-T0.q.x)},.65,{arc:.9,kind:u=>u,end:()=>{ T0.q.r=0; Sound.play('land'); }}); }); }]; }
      case 'say': case 'dream': return [1.6,()=>d.bubble(o,args[0],v==='dream',hold||1.7)];
    }
    console.error('no such move',v,'in',this.name); return null;
  }
  after(o,s,f){ if(!s) return f(); this.tw.push({o:null,t:0,d:s,f:()=>{},end:f}); }
  bubble(o,ch,dream,secs){ this.bub||(this.bub={}); const key=ch+(dream?'?':''); let b=this.bub[key]; if(!b){ const g=new T.Group(); this.k.g.add(g); this.k.mesh(g,place(ball(1,36,18),0,.52,-.08,0,0,0,[.56,.50,.06]),P('white')); this.k.mesh(g,dream?merge([place(ball(.10),-.34,.0,-.08),place(ball(.06),-.48,-.18,-.08)]):place(cut([[-.42,.32],[-.12,.10],[-.52,-.14]],.06),0,0,-.10),P('white')); const p=new T.Group(); g.add(p); picture(this.k,p,ch); if(!SHEET[ch]) console.error('no prop',ch,'in',this.name); p.scale.setScalar(.62); p.position.set(0,.22,.05); b=this.bub[key]=g; } const side=o.q.x>.9?-1:1; Sound.play('pick'); const T0={t:0}; this.tw.push({o:null,t:0,d:secs,f:u=>{ const s=u<.12?u/.12*1.1:u>.92?(1-u)/.08:1; b.visible=true; b.scale.set(max(.001,s),max(.001,s),1); b.position.set(o.q.x+side*.62,o.q.y+min(o.high,2.7)*.98-(o.legs?.1:0),.75); b.children.forEach((c,i)=>{ if(i<2) c.scale.x=side; }); },end:()=>{ b.visible=false; }}); }
}
// what happens to the whole stage
const WORLD={
  wait:(d,s=1)=>[+s,()=>{}], rain:(d,s)=>[.6,()=>{ d.rains=s==='off'?0:1; }], snow:(d,s)=>[.6,()=>{ d.snows=s==='off'?0:1; }],
  quake:(d,s=1.4)=>[.8,()=>{ d.shock=+s; Sound.play('land'); }], bang:(d,x=0,y=1)=>[.5,()=>{ d.spray(+x,+y,['#FF8010','#FFE27A','#E3202B','#FFFFFF'],60,1.6); d.shock=1.2; Sound.play('snap'); }],
  splash:(d,x=0,c='#4FC3FF')=>[.4,()=>{ d.spray(+x,.1,[HUE[c]||c,'#DFF4FF'],40,1.5); Sound.play('splash'); }],
  sparks:(d,x=0,y=1.5,c='#FFE27A')=>[.35,()=>{ d.spray(+x,+y,[HUE[c]||c,'#FFFFFF'],26,1.1); Sound.play('ting'); }], dust:(d,x=0)=>[.2,()=>d.spray(+x,.05,['#E8DCC0','#C9B48A'],18,.7)],
  confetti:(d)=>[.8,()=>{ for(let i=0;i<70;i++) d.k.s.drop((random()-.5)*4,4+random(),(random()-.5),(random()-.5),-.5,0,.035,['#E3202B','#FFC81E','#1C6FE0','#1FA83C','#FF6FA8'][i%5]); Sound.play('win'); }],
  snd:(d,n)=>[0,()=>Sound.play(n)]
};
export const NAMES={sets:Object.keys(SETS),made:Object.keys(MADE)};
