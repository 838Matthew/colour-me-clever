// Wet paint over a picture. It runs off in three goes, and then the whole lot slides away.
const VS=`attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FS=`precision highp float;varying vec2 v;uniform sampler2D pic,film;uniform vec3 c;uniform vec2 px;uniform float slip;uniform float asp;
float n1(float x){return sin(x*7.3+1.2)*.5+sin(x*15.1+4.)*.3+sin(x*29.7)*.2;}
float raw(vec2 u){float s=slip*(1.32+.3*n1(u.x))-.0;u.y-=s;if(u.y<0.)return .6*smoothstep(-.02,.0,u.y);return texture2D(film,clamp(u,0.,1.)).r;}
float h(vec2 u){vec2 e=px*1.6;return (raw(u)*4.+(raw(u+vec2(e.x,0.))+raw(u-vec2(e.x,0.))+raw(u+vec2(0.,e.y))+raw(u-vec2(0.,e.y)))*2.+raw(u+e)+raw(u-e)+raw(u+vec2(e.x,-e.y))+raw(u+vec2(-e.x,e.y)))/16.;}
void main(){
  float a=h(v),w=.055;float cover=smoothstep(.30-w*.5,.30+w*.5,a);
  vec3 under=texture2D(pic,v).rgb;
  float sh=smoothstep(.12,.42,h(v-vec2(.012/asp,.018)));under*=1.-.42*sh*(1.-cover);
  vec2 d=px*2.2;vec2 g=vec2(h(v+vec2(d.x,0.))-h(v-vec2(d.x,0.)),h(v+vec2(0.,d.y))-h(v-vec2(0.,d.y)));
  vec2 q=vec2(v.x*asp,v.y);g+=.010*vec2(cos(q.x*9.+sin(q.y*3.)*1.4),sin(q.x*5.+q.y*2.6));
  vec3 N=normalize(vec3(-g*2.6,.34));
  vec3 L=normalize(vec3(-.45,-.72,.62)),H=normalize(L+vec3(0.,0.,1.));
  float df=.80+.30*dot(N,L),sp=pow(max(dot(N,H),0.),70.)*.9+pow(max(dot(N,normalize(vec3(.5,-.25,1.))),0.),26.)*.10;
  vec3 paint=c*df;paint=mix(paint,vec3(1.),clamp(sp,0.,.92));
  gl_FragColor=vec4(mix(under,paint,cover),1.);
}`;

export class Wet{
  // pic: a canvas. keep: [x,y,r], the bit that gives it away, covered until last
  constructor(pic,color,keep,random=Math.random,still=false){
    this.asp=pic.width/pic.height; this.still=still; this.color=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255);
    const el=this.el=document.createElement('canvas'); el.className='wet'; el.setAttribute('role','img'); el.setAttribute('aria-label','A picture under wet paint'); el.width=pic.width; el.height=pic.height;
    const F=this.film=document.createElement('canvas'), big=300; F.width=Math.round(this.asp>1?big:big*this.asp); F.height=Math.round(this.asp>1?big/this.asp:big); this.x=F.getContext('2d');
    this.pic=pic; this.runs=[]; this.slip=0; this.stage=0; this.plan(keep||[.5,.5,.14],random); this.open(); this.draw();
  }
  // works out where it will run, so each go uncovers about the right amount and the giveaway goes last
  plan([kx,ky,kr],random){
    const N=48, seen=new Uint8Array(N*N), a=this.asp; this.goes=[]; let clear=0;
    [[.17,.052],[.42,.066],[.74,.082]].forEach(([goal,r0],s)=>{ const go=[]; let tries=0;
      while(clear/(N*N)<goal&&tries++<400){
        const r=r0*(.7+random()*.7), x=random(), y0=random()<.3?-.06:random()*.75, len=.16+random()*(.3+.16*s), y1=Math.min(1.08,y0+len), sway=(random()-.5)*.09, cells=[]; let bad=false;
        for(let j=0;j<N&&!bad;j++) for(let i=0;i<N;i++){ const u=(i+.5)/N, v=(j+.5)/N, t=Math.max(0,Math.min(1,(v-y0)/(y1-y0))), cx=x+sway*Math.sin(t*3), dx=(u-cx)*Math.max(1,a), cy=Math.max(y0,Math.min(y1,v)), dy=(v-cy)*Math.max(1,1/a); if(dx*dx+dy*dy<r*r){ if(s<2&&Math.hypot((u-kx)*Math.max(1,a),(v-ky)*Math.max(1,1/a))<kr*(s?.72:1)+.01){ bad=true; break; } if(!seen[j*N+i]) cells.push(j*N+i); } }
        if(bad||cells.length<9) continue; cells.forEach(c=>seen[c]=1); clear+=cells.length; go.push({x,y0,y1,r,sway,late:go.length*.16+random()*.25,took:1.1+len*1.7+random()*.5,t:0});
      } this.goes.push(go); });
  }
  open(){
    const g=this.g=this.el.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:true}); if(!g) return;
    const sh=(t,s)=>{ const o=g.createShader(t); g.shaderSource(o,s); g.compileShader(o); return o; }, P=g.createProgram(); g.attachShader(P,sh(g.VERTEX_SHADER,VS)); g.attachShader(P,sh(g.FRAGMENT_SHADER,FS)); g.linkProgram(P); if(!g.getProgramParameter(P,g.LINK_STATUS)){ this.g=null; return; } g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P,0,'p'); const at=g.getAttribLocation(P,'p'); g.enableVertexAttribArray(at); g.vertexAttribPointer(at,2,g.FLOAT,false,0,0);
    const tex=(unit,src)=>{ g.activeTexture(g.TEXTURE0+unit); const t=g.createTexture(); g.bindTexture(g.TEXTURE_2D,t); for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D,k,v); if(src) g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src); };
    const U=n=>g.getUniformLocation(P,n); tex(0,this.pic); tex(1,null); g.uniform1i(U('pic'),0); g.uniform1i(U('film'),1); g.uniform3fv(U('c'),this.color); g.uniform2f(U('px'),1/this.film.width,1/this.film.height); g.uniform1f(U('asp'),this.asp); this.uSlip=U('slip'); g.viewport(0,0,this.el.width,this.el.height);
  }
  draw(){
    const x=this.x, W=this.film.width, H=this.film.height, S=Math.min(W,H); x.globalCompositeOperation='source-over'; x.fillStyle='rgb(150,150,150)'; x.fillRect(0,0,W,H); x.lineCap='round'; x.lineJoin='round';
    const path=r=>{ const end=r.y0+(r.y1-r.y0)*r.t, n=14; x.beginPath(); for(let i=0;i<=n;i++){ const y=r.y0+(end-r.y0)*i/n, t=(y-r.y0)/(r.y1-r.y0); x.lineTo((r.x+r.sway*Math.sin(t*3))*W,y*H); } };
    const on=this.runs.filter(r=>r.t>0);
    // the paint that has run down gathers in a fat bead at the bottom of each run
    for(const r of on){ const y=r.y0+(r.y1-r.y0)*r.t, cx=(r.x+r.sway*Math.sin(r.t*3))*W, cy=y*H+r.r*S*.75, R=r.r*S*1.5*Math.min(1,.35+r.t), g=x.createRadialGradient(cx,cy,0,cx,cy,R); g.addColorStop(0,'rgba(255,255,255,.75)'); g.addColorStop(.6,'rgba(255,255,255,.3)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(cx-R,cy-R,2*R,2*R); }
    for(const r of on){ const grow=Math.min(1,.3+r.t*2.2); path(r); for(const [k,a] of [[2.35,.22],[2.1,.3],[1.85,.45],[1.6,.7],[1.2,1]]){ x.lineWidth=r.r*S*k*grow; x.strokeStyle=`rgba(0,0,0,${a})`; x.stroke(); } }
    const g=this.g; if(!g||g.isContextLost()) return this.flat(); g.activeTexture(g.TEXTURE1); g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,this.film); g.uniform1f(this.uSlip,this.slip); g.drawArrays(g.TRIANGLES,0,3);
  }
  // a phone with no second drawing surface to spare still gets the picture, with plain paint
  flat(){ if(this.g) return; const x=this.el.getContext('2d'); if(!x) return; const W=this.el.width,H=this.el.height; x.drawImage(this.pic,0,0); const c=document.createElement('canvas'); c.width=W; c.height=H; const y=c.getContext('2d'); y.fillStyle=`rgb(${this.color.map(v=>Math.round(v*255))})`; y.fillRect(0,0,W,H); y.globalCompositeOperation='destination-out'; y.lineCap='round'; for(const r of this.runs) if(r.t>0){ y.lineWidth=r.r*Math.min(W,H)*2; y.beginPath(); y.moveTo(r.x*W,r.y0*H); y.lineTo(r.x*W,(r.y0+(r.y1-r.y0)*r.t)*H); y.stroke(); } x.drawImage(c,0,this.slip*1.5*H); }
  // the next go. Resolves once the paint has settled
  more(){ const go=this.goes[this.stage++]; if(!go) return Promise.resolve(); this.runs.push(...go); return this.move(t=>{ let busy=false; for(const r of go){ const k=Math.max(0,Math.min(1,(t-r.late)/r.took)); r.t=k<=0?0:.06+.94*(1-Math.pow(1-k,2.4))*(.35+.65*k); if(k<1) busy=true; } return busy; }); }
  away(){ return this.move(t=>{ const k=Math.min(1,t/1.7); this.slip=k*k*(1.6-.6*k); return k<1; }); }
  move(f){ const me=this.me=(this.me||0)+1; if(this.still){ f(99); this.draw(); return Promise.resolve(); } const t0=performance.now(); return new Promise(ok=>{ const tick=()=>{ if(me!==this.me) return ok(); const busy=f((performance.now()-t0)/1000); this.draw(); busy?requestAnimationFrame(tick):ok(); }; tick(); }); }
  // as big as the space allows, never stretched
  fit(){ const p=this.el.parentNode; if(!p) return; const w=p.clientWidth, h=p.clientHeight, k=Math.min(w/this.asp,h); this.el.style.width=Math.floor(k*this.asp)+'px'; this.el.style.height=Math.floor(k)+'px'; }
  drop(){ this.me=(this.me||0)+1; removeEventListener('resize',this.onsize); this.g?.getExtension('WEBGL_lose_context')?.loseContext(); this.el.remove(); }
  into(box){ box.append(this.el); this.fit(); if(!this.onsize){ this.onsize=()=>this.fit(); addEventListener('resize',this.onsize); } }
}
