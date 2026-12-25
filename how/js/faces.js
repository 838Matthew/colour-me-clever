// Faces are painted with a brush, one small picture per expression, and swapped the way
// stop-motion animators swap a puppet's face. Black = ink, white = white paint, green = the inside of a mouth, clear = bare wood.
export const MOODS = ['calm','blink','happy','sad','wow','think','smug','laugh'];
const S = 256, FINE = 1.5, COLS = 4, ROWS = 2, INK='#000', WHITE='#fff', MOUTH='#0f0';

// g gap between eyes · e eye height · w eye width · v 1 = whites showing, 0 = a dab of ink
// b brow [thickness, tilt, lift] · m mouth width · my mouth height
const LOOK = {
  cherry:  {g:.31,e:.165,w:.112,v:1,b:[.034,.22,.04],m:.26,lash:1,cheek:1},
  terry:   {g:.34,e:.150,w:.115,v:1,b:[.055,-.05,-.01],m:.28,freck:1},
  clem:    {g:.36,e:.150,w:.092,v:0,b:[.030,.16,.03],m:.34,gap:1},
  amber:   {g:.30,e:.170,w:.112,v:1,b:[.040,-.10,.01],m:.24,lash:1},
  goldie:  {g:.32,e:.160,w:.100,v:0,b:[.026,.16,.04],m:.22,lash:1,freck:1},
  lemmy:   {g:.28,e:.150,w:.110,v:1,b:[.050,-.30,-.02],m:.20,pucker:1},
  lime:    {g:.30,e:.185,w:.125,v:1,b:[.030,.14,.04],m:.22},
  olive:   {g:.32,e:.175,w:.112,v:1,b:[.030,.24,.05],m:.22,lash:1},
  aqua:    {g:.34,e:.125,w:.090,v:0,b:[.060,.04,-.01],m:.26,nose:1},
  sky:     {g:.27,e:.170,w:.092,v:0,b:[.032,.06,.07],m:.18},
  navy:    {g:.445,e:.235,w:.200,v:1,b:[.050,-.12,-.045],m:0},
  vi:      {g:.29,e:.150,w:.094,v:0,b:[.026,.20,.05],m:.19,my:.755,holes:1,lash:1},
  rosie:   {g:.36,e:.145,w:.092,v:0,b:[.030,.12,.04],m:.24,cheek:1,lash:1},
  tickled: {g:.29,e:.165,w:.110,v:1,b:[.026,.24,.08],m:.30},
  maroon:  {g:.29,e:.145,w:.105,v:1,b:[.056,.10,.00],m:.22,stubble:1},
  chess:   {g:.38,e:.130,w:.100,v:1,b:[.062,.04,.00],m:.18,lids:1},
  umber:   {g:.30,e:.150,w:.090,v:0,b:[.036,.22,.01],m:.18,spec:1},
  coco:    {g:.32,e:.175,w:.125,v:1,b:[.040,-.06,.02],m:.30,gap:1},
  jett:    {g:.32,e:.145,w:.120,v:1,b:[.044,.10,.00],m:.24,bags:1,lids:1},
  earl:    {g:.30,e:.135,w:.088,v:0,b:[.050,.00,.02],m:.18,tash:1,mono:1},
  silver:  {g:.32,e:.150,w:.088,v:0,b:[.028,.12,.06],m:.26},
  ivory:   {g:.38,e:.150,w:.115,v:1,b:[.074,-.14,-.02],m:.30,chin:1},
};
function rnd(seed){ let s = seed*7919+13; return () => (s = (s*16807)%2147483647)/2147483647; }

// a tapered brush stroke through points, slightly uneven like real bristles
function stroke(g, pts, w0, w1, r, col=INK){
  g.fillStyle=col;
  const N=26, L=[], R=[];
  for(let i=0;i<=N;i++){
    const t=i/N, n=pts.length-1, k=Math.min(n-1,Math.floor(t*n)), u=t*n-k;
    const p0=pts[Math.max(0,k-1)],p1=pts[k],p2=pts[k+1],p3=pts[Math.min(n,k+2)];
    const f=(a,b,c,d)=>.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u);
    const df=(a,b,c,d)=>.5*((-a+c)+2*(2*a-5*b+4*c-d)*u+3*(-a+3*b-3*c+d)*u*u);
    const x=f(p0[0],p1[0],p2[0],p3[0]), y=f(p0[1],p1[1],p2[1],p3[1]);
    let dx=df(p0[0],p1[0],p2[0],p3[0]), dy=df(p0[1],p1[1],p2[1],p3[1]); const l=Math.hypot(dx,dy)||1; dx/=l; dy/=l;
    const belly=Math.pow(Math.sin(Math.PI*(.12+.80*t)),.55), w=(w0+(w1-w0)*t)*belly*.5*(1+(r()-.5)*.08);
    L.push([x-dy*w,y+dx*w]); R.push([x+dy*w,y-dx*w]);
  }
  g.beginPath(); g.moveTo(...L[0]); for(const p of L) g.lineTo(...p); for(let i=N;i>=0;i--) g.lineTo(...R[i]); g.closePath(); g.fill();
  const s=pts[0], e=pts[pts.length-1]; oval(g,s[0],s[1],w0*.30,w0*.30,col); oval(g,e[0],e[1],w1*.24,w1*.24,col);
}
function oval(g,x,y,a,b,col,rot=0){ g.fillStyle=col; g.beginPath(); g.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),rot,0,7); g.fill(); }

function face(g, id, mood){
  const k=LOOK[id], r=rnd(id.charCodeAt(0)*31+id.length+MOODS.indexOf(mood)), s=S, X=.5*s, EY=(k.m?.40:.50)*s, MY=(k.my||.735)*s;
  const glad=mood==='happy'||mood==='laugh', half=k.g*.5*s*1.12;
  const lidded=mood==='smug'||(k.lids&&(mood==='calm'||mood==='think'));
  [-1,1].forEach(sx=>{
    const x=X+sx*half, w=k.w*s, h=k.e*s;
    if(mood==='blink'){ stroke(g,[[x-w*.66,EY+3],[x,EY+9],[x+w*.66,EY+3]],8,8,r); lashes(x,h*.10,sx,1); return; }
    if(glad){ stroke(g,[[x-w*.70,EY+h*.22],[x-w*.34,EY-h*.24],[x+w*.34,EY-h*.24],[x+w*.70,EY+h*.22]],13,13,r); return; }
    const lk = mood==='think' ? [w*.17,-h*.15] : mood==='sad' ? [-sx*w*.06,h*.12] : [0,0];
    if(k.v){
      const hh=h*(mood==='wow'?.64:lidded?.46:.52), ww=w*(mood==='wow'?.58:.52);
      g.save(); if(lidded){ g.beginPath(); g.rect(x-w,EY-hh*.22,w*2,hh*2); g.clip(); }
      oval(g,x,EY,ww+3.2,hh+3.2,INK); oval(g,x,EY,ww,hh,WHITE);
      const pr=w*(mood==='wow'?.17:.245); oval(g,x+lk[0]-sx*w*.05,EY+lk[1]+1,pr,pr*1.16,INK); oval(g,x+lk[0]-sx*w*.05-pr*.34,EY+lk[1]-pr*.42,pr*.30,pr*.30,WHITE);
      g.restore(); if(lidded) stroke(g,[[x-ww*1.18,EY-hh*.10],[x,EY-hh*.27],[x+ww*1.18,EY-hh*.10]],9,8,r);
      if(!lidded) lashes(x,hh,sx,0); else lashes(x,hh*.2,sx,0);
    } else {
      let hh=h*(mood==='wow'?.60:lidded?.34:.50), yy=EY+(lidded?4:0);
      oval(g,x+lk[0]*.7,yy+lk[1]*.8,w*.44,hh,INK); oval(g,x+lk[0]*.7-w*.13,yy+lk[1]*.8-hh*.36,w*.135,w*.15,WHITE);
      if(lidded) stroke(g,[[x-w*.70,yy-hh*.8],[x,yy-hh*1.1],[x+w*.70,yy-hh*.8]],8,7,r); else lashes(x,hh,sx,0);
    }
  });
  function lashes(x,hh,sx,shut){ if(!k.lash) return; const w=k.w*s, o=sx, a=shut?6:-hh*.55; stroke(g,[[x+o*w*.42,EY+a],[x+o*w*.74,EY+a-7],[x+o*w*1.0,EY+a-(shut?2:10)]],8,3,r); if(!shut) stroke(g,[[x+o*w*.50,EY+a+11],[x+o*w*.84,EY+a+7],[x+o*w*1.10,EY+a+7]],7,3,r); }
  [-1,1].forEach(sx=>{
    const x=X+sx*half*1.02, w=(k.m?.082:.095)*s, th=k.b[0]*s; let tilt=k.b[1]*w, lift=k.b[2]*s;
    if(mood==='sad'){ tilt=.62*w; lift-=.004*s; } if(mood==='wow'){ lift+=.050*s; tilt=.18*w; }
    if(glad){ lift+=.022*s; tilt=.10*w; }
    if(mood==='think'){ if(sx>0) lift+=.050*s; else { lift-=.010*s; tilt=-.24*w; } }
    if(mood==='smug'){ if(sx<0) lift+=.045*s; else tilt=-.22*w; }
    const y=EY-k.e*s*.56-.040*s-lift;
    stroke(g,[[x-w,y+sx*-tilt],[x,y-.016*s],[x+w,y+sx*tilt]],sx<0?th*.8:th,sx<0?th:th*.8,r);
  });
  if(k.spec){ g.strokeStyle=INK; g.lineWidth=6; [-1,1].forEach(q=>{ g.beginPath(); g.arc(X+q*half,EY+2,.108*s,0,7); g.stroke(); }); g.beginPath(); g.moveTo(X-half+.108*s,EY); g.quadraticCurveTo(X,EY-9,X+half-.108*s,EY); g.stroke(); }
  if(k.mono){ g.strokeStyle=INK; g.lineWidth=5.5; g.beginPath(); g.arc(X+half,EY+2,.098*s,0,7); g.stroke(); g.lineWidth=2.6; g.beginPath(); g.moveTo(X+half+.09*s,EY+.05*s); g.quadraticCurveTo(X+half+.13*s,EY+.20*s,X+half+.075*s,EY+.34*s); g.stroke(); }
  if(k.nose) stroke(g,[[X-1,EY+.05*s],[X+9,EY+.150*s],[X-4,EY+.185*s]],8,10,r);
  const dot=(x,y,q)=>oval(g,x*s,y*s,q,q,INK);
  if(k.freck){ g.globalAlpha=.6; [[.225,.555],[.27,.60],[.31,.55],[.69,.55],[.73,.60],[.775,.555]].forEach(p=>dot(p[0],p[1],3.6)); g.globalAlpha=1; }
  if(k.cheek){ g.globalAlpha=.75; [-1,1].forEach(q=>{ for(let i=0;i<3;i++) stroke(g,[[X+q*(.235+i*.032)*s,(.575+.0*i)*s],[X+q*(.215+i*.032)*s,.625*s]],5,4,r); }); g.globalAlpha=1; }
  if(k.spot2) dot(.34,.655,4.6);
  if(k.bags&&!glad) [-1,1].forEach(q=>stroke(g,[[X+q*half-.045*s,EY+k.e*s*.60],[X+q*half,EY+k.e*s*.60+7],[X+q*half+.045*s,EY+k.e*s*.60]],5,5,r));
  if(k.stubble){ g.globalAlpha=.5; for(let i=0;i<46;i++){ const a=Math.PI*(.08+.84*r()), q=.18+.075*r(); dot(.5+Math.cos(a)*q*1.35,.70+Math.sin(a)*q,2.1); } g.globalAlpha=1; }
  if(k.holes) [-1,1].forEach(q=>{ const x=X+q*.300*s,y=.72*s; stroke(g,[[x+q*7,y-.105*s],[x-q*5,y-.075*s],[x+q*3,y],[x+q*11,y+.075*s],[x-q*1,y+.105*s]],8,8,r); dot((x+q*8)/s,(y-.095*s)/s,6); dot((x-q*1)/s,(y+.095*s)/s,6); });
  if(!k.m) return;
  const mw=k.m*.5*s;
  if(k.tash){
    const ty=MY-.058*s+(glad?-4:mood==='sad'?4:0), up=mood==='sad'?12:-12;
    [-1,1].forEach(q=>stroke(g,[[X-q,ty],[X+q*.10*s,ty+8],[X+q*.19*s,ty+2],[X+q*.245*s,ty+up]],31,4,r)); }
  const my=k.tash?MY+.062*s:MY, M=k.tash?.6:1;
  switch(mood){
    case 'happy': grin(X,my-10,mw*1.06*M,.135*s*M); break;
    case 'laugh': grin(X,my-14,mw*1.2*M,.195*s*M); break;
    case 'sad': stroke(g,[[X-mw*.8,my+12],[X-mw*.3,my-5],[X+mw*.3,my-5],[X+mw*.8,my+12]],11,11,r); break;
    case 'wow': oval(g,X,my+3,.048*s,.066*s,INK); oval(g,X,my+4,.036*s,.053*s,MOUTH); break;
    case 'think': stroke(g,[[X-mw*.35,my+4],[X+mw*.1,my+1],[X+mw*.7,my-7]],10,9,r); break;
    case 'smug': stroke(g,[[X-mw*.7,my+1],[X-mw*.05,my+8],[X+mw*.55,my+1],[X+mw*1.0,my-15]],10,8,r); break;
    default: if(k.pucker) stroke(g,[[X-mw*.8,my+3],[X-mw*.2,my-5],[X+mw*.25,my+5],[X+mw*.8,my-3]],11,11,r);
      else stroke(g,[[X-mw*.90,my-7],[X-mw*.34,my+7],[X+mw*.34,my+7],[X+mw*.90,my-7]],10,10,r);
  }
  if(k.chin) stroke(g,[[X-9,.885*s],[X,.898*s],[X+9,.885*s]],6,6,r);
  function grin(x,y,w,h){
    const path=()=>{ g.beginPath(); g.moveTo(x-w,y); g.quadraticCurveTo(x,y+h*.20,x+w,y); g.quadraticCurveTo(x+w*.80,y+h*1.05,x,y+h*1.08); g.quadraticCurveTo(x-w*.80,y+h*1.05,x-w,y); g.closePath(); };
    g.fillStyle=MOUTH; path(); g.fill(); g.lineWidth=5; g.strokeStyle=INK; g.lineJoin='round'; g.stroke(); g.save(); path(); g.clip(); g.fillStyle=WHITE; g.beginPath(); g.moveTo(x-w*.88,y); g.quadraticCurveTo(x,y+h*.24,x+w*.88,y); g.lineTo(x+w*.70,y+h*.34); g.quadraticCurveTo(x,y+h*.56,x-w*.70,y+h*.34); g.closePath(); g.fill();
    if(k.gap){ g.fillStyle=INK; g.fillRect(x-3.2,y,6.4,h*.6); } g.restore();
    stroke(g,[[x-w*1.10,y-5],[x-w,y+1],[x-w*.92,y+6]],8,7,r); stroke(g,[[x+w*.92,y+6],[x+w,y+1],[x+w*1.10,y-5]],7,8,r); }
}
export function faceAtlas(id){
  const c=document.createElement('canvas'); c.width=S*COLS*FINE; c.height=S*ROWS*FINE; const g=c.getContext('2d'); g.scale(FINE,FINE);
  MOODS.forEach((m,i)=>{ g.save(); g.beginPath(); g.rect((i%COLS)*S,Math.floor(i/COLS)*S,S,S); g.clip(); g.translate((i%COLS)*S,Math.floor(i/COLS)*S); face(g,id,m); g.restore(); });
  return c;
}
export const faceCell = m => { const i=MOODS.indexOf(m); return [i%COLS, Math.floor(i/COLS)]; };
// where the eyes are on the face, as shares of the picture: how far out, how far up from the middle, how tall
export const eyesOf = id => { const k=LOOK[id]; return {x:k.g*.56, y:k.m?.10:0, h:k.e}; };
