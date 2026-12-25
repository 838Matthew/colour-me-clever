// What each piece is carved as. y is measured from the neck joint.
// { head, face:[x,y], fs: face scale, extra:[[geometry, material]], top:{geo,y,tilt,mat}, h: height }
import { T,V3,TAU,turned,ball,ring,rod,pipe,sheet,sawn,outline,rrect,block,merge,place,bend,seeded,shaving } from './turning.js';
const PI=Math.PI;
const EGG=[[0,-.045],[.16,-.035],[.31,.055],[.392,.215],[.402,.36],[.360,.53],[.255,.655],[.12,.712],[0,.722]];
const egg=()=>turned(EGG);
const pear=()=>turned([[0,-.05],[.20,-.04],[.375,.06],[.420,.20],[.385,.38],[.325,.54],[.245,.665],[.12,.73],[0,.74]]);
const square=()=>turned([[0,-.04],[.20,-.035],[.335,.02],[.375,.13],[.385,.33],[.375,.52],[.33,.62],[.20,.665],[0,.67]]);
const round=(k=1)=>turned([[0,-.045],[.17,-.03],[.335,.075],[.432,.27],[.430,.43],[.345,.61],[.20,.715],[.06,.735],[.03,.715],[0,.705]].map(p=>[p[0]*k,p[1]]));
const leaf=(l,w,curl=1.2)=>bend(ball(1,26,12),(x,y,z)=>[x*l,(y*.13-x*x*.22*curl)*l,z*w*Math.pow(1.0001-Math.abs(x),.34)]);

export const HEADS={
  cherry(){ // two on a stalk
    const fruit=(x,y,z,r)=>{ const g=turned([[0,-.94],[.34,-.90],[.80,-.52],[1.0,.05],[.88,.62],[.48,.88],[.16,.80],[0,.70]],40); return place(g,x,y,z,0,0,0,r); };
    const st=merge([pipe([V3(-.215,.905,.02),V3(-.13,1.10,.0),V3(.05,1.27,-.02)],.016,.020,26,10),pipe([V3(.235,.865,.02),V3(.21,1.07,.0),V3(.05,1.27,-.02)],.016,.020,26,10),place(ball(.034,14,10),.052,1.275,-.02,0,0,0,[1.3,.8,1]),place(leaf(.19,.10),.225,1.265,-.02,.2,-.15,-.10)]);
    return { head:egg(), face:[0,.225], extra:[[merge([fruit(-.215,.79,.02,.172),fruit(.235,.75,.02,.172),turned([[0,.60],[.20,.60,1],[.22,.625],[.19,.655,1],[0,.66]],30)]),'wood']], top:{geo:place(st,0,-.80,0),y:.80}, h:1.30, crown:1.10 }; },
  terry(){ const pot=turned([[0,.50],[.415,.50,1],[.428,.508],[.436,.60],[.424,.612,1],[.385,.614,1],[.335,.90],[.322,.915],[.30,.915,1],[.29,.875,1],[0,.87]]);
    const sprout=merge([pipe([V3(0,.86,0),V3(.02,.98,.0),V3(-.005,1.10,.01)],.024,.017),place(leaf(.135,.085),.12,1.125,.01,0,-.2,.45),place(leaf(.12,.075),-.115,1.13,.01,0,.2,-.5)]);
    return { head:pear(), face:[0,.225], extra:[[merge([pot]),'wood']], top:{geo:place(sprout,0,-.86,0),y:.86}, h:1.20, crown:.90 }; },
  clem(){ return { head:round(), face:[0,.285], extra:[[merge([turned([[0,.69],[.05,.695],[.034,.74],[.030,.80],[.044,.850,1],[0,.855]],18),place(leaf(.21,.115),.20,.825,.02,.15,-.25,.12)]),'wood']], h:.88 }; },
  amber(){ // a toy ambulance on her head, siren going
    const s=new T.Shape(); s.moveTo(-.40,0); s.lineTo(.36,0); s.quadraticCurveTo(.40,0,.40,.05); s.lineTo(.395,.15); s.quadraticCurveTo(.385,.19,.33,.20); s.lineTo(.27,.345); s.quadraticCurveTo(.255,.375,.21,.375); s.lineTo(-.36,.375); s.quadraticCurveTo(-.40,.375,-.40,.335); s.closePath();
    const van=place(sawn(s,.36,.028),0,.735,0), wheels=[],hubs=[]; [[-.22,1],[.22,1],[-.22,-1],[.22,-1]].forEach(([x,z])=>{ wheels.push(place(turned([[0,-.035],[.078,-.035,1],[.092,-.022],[.092,.022],[.078,.035,1],[0,.035]],26),x,.735,z*.175,PI/2,0,0)); hubs.push(place(ball(.034,14,8),x,.735,z*.212,0,0,0,[1,1,.5])); });
    const win=[place(sawn((()=>{const w=new T.Shape(); w.moveTo(.115,.215); w.lineTo(.285,.215); w.lineTo(.235,.325); w.lineTo(.115,.325); w.closePath(); return w;})(),.375,.010),0,.735,0)];
    const cap=turned([[0,1.105],[.075,1.105,1],[.075,1.125,1],[0,1.126]],24), lamp=turned([[.060,1.12],[.062,1.175],[.048,1.205],[0,1.215]],24);
    return { head:square(), face:[0,.285], extra:[[merge([van,...hubs]),'wood'],[merge([...wheels,...win,cap]),'ink'],[lamp,'glow']], h:1.225 }; },
  goldie(){ // a porridge bowl, a spoon, and the famous locks
    const bowl=turned([[0,.56],[.17,.56,1],[.18,.58],[.32,.64],[.43,.775],[.452,.865],[.440,.880,1],[.415,.862],[.395,.79],[0,.79]]), porridge=turned([[0,.838],[.25,.832],[.405,.812],[.41,.80],[0,.80]]);
    const spoon=merge([pipe([V3(.10,.80,.06),V3(.26,1.02,.02),V3(.40,1.24,-.02)],t=>.020+.010*t),place(ball(.055,16,10),.41,1.255,-.02,0,0,-.6,[.62,1.1,.45])]);
    // ringlets, hanging from under the rim
    const lock=(ang,r0,len,R,turns,y0)=>{ const n=Math.round(turns*18), P=[...Array(n)].map((_,i)=>{ const t=i/(n-1), q=t*turns*TAU+ang*3, w=R*(1-.42*t*t), out=r0+.035*Math.sin(t*PI*.9); return V3(Math.sin(ang)*out+Math.cos(q)*w,y0-t*len,Math.cos(ang)*out+Math.sin(q)*w); }); return pipe(P,t=>.040*(1-.50*t*t)*Math.min(1,.5+t*8),0,n*2,10); };
    const curls=[]; [1,-1].forEach(k=>{ [[1.38,.385,.66,.052,3.4,.66],[1.92,.400,.60,.054,3.1,.66],[2.50,.385,.54,.052,2.8,.64]].forEach(([g,...o])=>curls.push(lock(k*g,...o))); }); curls.push(lock(PI,.36,.56,.054,2.9,.64));
    return { head:egg(), face:[0,.225], fs:.94, extra:[[merge([bowl,spoon]),'wood'],[porridge,'card'],[merge(curls),'wood']], h:1.20, crown:.97 }; },
  lemmy(){ // just a lemon, lying the way lemons lie
    const g=turned([[0,-.640],[.050,-.628],[.082,-.590],[.098,-.540],[.150,-.480],[.250,-.390],[.325,-.265],[.365,-.110],[.368,.05],[.340,.21],[.272,.345],[.180,.440],[.118,.490],[.100,.515,1],[.060,.520],[0,.512]],90,8);
    bend(g,(x,y,z)=>{ const a=Math.atan2(x,z), pit=Math.max(0,Math.sin(a*19+y*37+Math.sin(y*23)*1.7)*Math.sin(y*47-a*7+Math.sin(a*5)*1.3)), k=1-.020*pit*pit*(Math.abs(y)<.46?1:0); return [x*k,y,z*k]; });
    place(g,0,.325,0,0,0,PI/2+.10);
    return { head:g, face:[-.01,.300], extra:[[merge([place(leaf(.215,.120),-.335,.625,.06,1.05,.10,.50)]),'wood']], h:.74 }; },
  lime(){ // the lamp is lit when she knows it
    const sh=(r0,r1,y0,y1)=>[[r0-.014,y0],[r0,y0-.004,1],[r1,y1+.004,1],[r1-.014,y1,1],[r0-.014,y0+.002]];
    const shade=turned(sh(.560,.315,.475,.975),72,2), hoops=merge([place(ring(.558,.015,10,72),0,.478,0,PI/2),place(ring(.313,.013,10,60),0,.972,0,PI/2)]);
    const chain=[]; for(let i=0;i<7;i++) chain.push(place(ball(.0125,10,8),.42,.455-i*.036,.20)); chain.push(place(turned([[0,-.05],[.026,-.035],[.022,0],[.008,.02],[0,.022]],16),.42,.215,.20));
    return { head:turned([[0,-.045],[.15,-.035],[.29,.045],[.365,.19],[.350,.36],[.25,.52],[.16,.58],[.11,.66,1],[.11,.70,1],[0,.70]]), face:[0,.190], fs:.86, extra:[[shade,'glow'],[hoops,'wood'],[merge(chain),'gold']], h:1.0 }; },
  olive(){ // pepper mill, and the top really turns
    return { head:turned([[0,-.045],[.18,-.035],[.315,.03],[.345,.12],[.325,.30],[.335,.46],[.352,.525],[.33,.562,1],[.0,.565]]), face:[0,.275], fs:.92,
      top:{ geo:turned([[0,0],[.315,0,1],[.350,.018],[.355,.05],[.33,.080,1],[.300,.086],[.322,.135],[.300,.225],[.205,.300],[.105,.325],[.082,.345],[.078,.360],[.115,.392],[.122,.440],[.085,.492],[0,.508]]), y:.575 }, h:1.10 }; },
  aqua(){ // two tiers of Roman arches
    const s=new T.Shape(); s.moveTo(-.56,0); s.lineTo(.56,0); s.lineTo(.56,.50); s.lineTo(-.56,.50); s.closePath();
    const arch=(x,y,w,h)=>{ const p=new T.Path(); p.moveTo(x-w/2,y); p.lineTo(x-w/2,y+h-w/2); p.absarc(x,y+h-w/2,w/2,PI,0,true); p.lineTo(x+w/2,y); p.closePath(); s.holes.push(p); };
    [-.355,0,.355].forEach(x=>arch(x,.022,.245,.235)); [-.447,-.268,-.089,.089,.268,.447].forEach(x=>arch(x,.315,.110,.125));
    const wall=place(sawn(s,.20,.010,16),0,.615,0), led=(y,h,d,w)=>place(block(w,h,d,.014),0,y,0);
    return { head:square(), face:[0,.285], extra:[[merge([wall,led(.905,.030,.245,1.15),led(1.125,.034,.245,1.15),turned([[0,.58],[.30,.58,1],[.32,.60],[.31,.63,1],[0,.632]])]),'wood'],[merge([place(block(1.12,.03,.13,.012),0,1.137,0)]),'water']], h:1.155 }; },
  sky(){ // stepped tower with a mast
    const tiers=[[.62,.27,.60],[.46,.27,.44],[.30,.20,.29],[.16,.10,.155]]; let y=.575; const p=[],w=[];
    tiers.forEach(([W,H,D],i)=>{ p.push(place(block(W,H,D,.022),0,y+H/2,0)); const n=[6,4,3,0][i], rows=[3,3,2,0][i]; for(let a=0;a<n;a++) for(let b=0;b<rows;b++){ const x=(a-(n-1)/2)*(W-.10)/(n-.35), yy=y+.055+b*(H-.075)/Math.max(1,rows-.35); [[x,D/2,0],[x,-D/2,0],[W/2,x*D/W,1],[-W/2,x*D/W,1]].forEach(([q,z,sd])=>w.push(place(new T.BoxGeometry(.034,.046,.006),q,yy,z,0,sd?PI/2:0,0))); } y+=H; });
    p.push(rod(V3(0,y-.01,0),V3(0,y+.21,0),.022,.006,12),place(ball(.022,12,8),0,y+.215,0)); w.forEach(g=>g.deleteAttribute('uv'));
    return { head:square(), face:[0,.270], extra:[[merge(p),'wood'],[merge(w),'ink']], h:y+.23, crown:y-.24 }; },
  navy(){ // an alligator who has read the charts
    const jaw=(top)=>bend(ball(1,44,26),(x,y,z)=>{ const f=(z+1)/2; const w=.355-.125*f+.040*Math.max(0,Math.sin((f-.72)*PI/.28)); const hgt=top?(.225-.110*f+.030*Math.max(0,Math.sin((f-.74)*PI/.26))):(.125-.045*f); const Y=top?Math.max(y,-.12):Math.min(y,.12); return [Math.sign(x)*Math.pow(Math.abs(x),.80)*w,Math.sign(Y)*Math.pow(Math.abs(Y),.85)*hgt,.15+z*.52]; });
    const up=place(jaw(true),0,.235,0), lo=place(jaw(false),0,.150,0);
    const teeth=[]; for(let i=0;i<8;i++) [-1,1].forEach(s=>{ const f=.40+i*.075, z=.15+(f*2-1)*.52, w=(.355-.125*f+.040*Math.max(0,Math.sin((f-.72)*PI/.28)))*Math.pow(1-Math.pow(Math.abs(f*2-1),2),.36)*.97; teeth.push(place(new T.ConeGeometry(.022,.058,8),s*w,.196,z,PI,0,0)); });
    [-1,1].forEach(s=>teeth.push(place(new T.ConeGeometry(.022,.058,8),s*.055,.192,.655,PI,0,0))); teeth.forEach(g=>g.deleteAttribute('uv'));
    const eye=s=>place(ball(.152,28,20),s*.178,.470,.055), nost=s=>place(ball(.050,16,12),s*.078,.330,.565,0,0,0,[1,.72,1]);
    const sc=[]; for(let i=0;i<5;i++) [-1,1].forEach(s=>sc.push(place(new T.ConeGeometry(.045,.075,5),s*.12,.44-.10*i,-.31+i*-.012,-1.2,0,0))); sc.forEach(g=>g.deleteAttribute('uv'));
    const skull=place(ball(.33,30,20),0,.27,-.08,0,0,0,[1,.82,.95]);
    const cap=place(turned([[0,0],[.245,0,1],[.255,.008],[.255,.085,1],[.265,.092],[.330,.165],[.325,.195],[.235,.232],[.10,.245],[0,.247]],44),0,.560,-.06,-.13,0,-.10);
    const peak=place(bend(ball(1,30,12),(x,y,z)=>[x*.215,(y*.02-Math.max(0,z)*Math.max(0,z)*.045),(z<0?z*.2:z)*.18]),0,.560,.12,-.05,0,-.10), badge=place(turned([[0,-.02],[.040,-.02],[.046,0],[.03,.014],[0,.018]],20),.005,.615,.190,PI/2-.13,0,0), cord=place(ring(.258,.0095,8,50),0,.568,-.06,PI/2-.13,.10,0);
    return { head:merge([eye(-1),eye(1)]), face:[0,.470], fs:.94, jaw:{geo:lo,mat:'wood',y:.17,z:-.18,more:[[place(bend(ball(1,26,14),(x,y,z)=>[x*(.150-.020*z),y*.030+.012*Math.cos(x*2.2),z*.30]),0,.158,.20),'tongue']]}, extra:[[place(ball(1,28,18),0,.150,.06,0,0,0,[.262,.112,.30]),'mouth'],[merge([up,skull,cap,nost(-1),nost(1),...sc]),'wood'],[merge(teeth),'card'],[peak,'ink'],[merge([badge,cord]),'gold']], h:.82 }; },
  vi(){ // the body is the face, the scroll is the hairdo
    const half=[[0,-.04],[.20,-.035],[.345,.045],[.378,.165],[.330,.262],[.248,.318],[.238,.385],[.292,.440],[.318,.535],[.262,.650],[.13,.690],[0,.692]];
    const pts=[...half,...half.slice(1,-1).reverse().map(p=>[-p[0],p[1]])], body=place(sawn(outline(pts),.34,.055,18),0,0,0);
    const neck=place(sawn(rrect(.125,.33,.03),.15,.03),0,.80,-.01);
    const sp=[]; const N=64; const spiral=pipe([...Array(N)].map((_,i)=>{ const t=i/(N-1), a=-PI*.5+t*TAU*1.75, r=.108*(1-t*.80); return V3(0,1.040+Math.sin(a)*r+.03,.03+Math.cos(a)*r); }),t=>.052*(1-.40*t),0,90,14);
    const eyeb=place(turned([[0,-.105],[.034,-.10],[.044,-.08],[.044,.08],[.034,.10],[0,.105]],20),0,1.068,.03,0,0,PI/2);
    const pegs=[]; [[-1,.86],[1,.90],[-1,.95],[1,.985]].forEach(([s,y])=>{ pegs.push(rod(V3(s*.05,y,-.01),V3(s*.155,y,-.01),.018,.020,10),place(ball(.046,16,12),s*.190,y,-.01,0,0,0,[1,1.05,.42])); });
    const strings=[-.036,-.012,.012,.036].map(x=>rod(V3(x*.9,.655,.176),V3(x*.8,.945,.070),.0035,.0035,5));
    return { head:body, face:[0,.265], fs:.88, extra:[[merge([neck,spiral,eyeb]),'wood'],[merge(pegs),'ink'],[merge(strings),'gold']], h:1.20 }; },
  rosie(){ // teapot: lid lifts when she's pleased with herself
    const spout=pipe([V3(.34,.18,0),V3(.50,.22,0),V3(.555,.40,0),V3(.655,.505,0)],t=>.088-.046*t+.012*Math.max(0,t-.85)*6,0,30,18), handle=pipe([V3(-.33,.50,0),V3(-.55,.56,0),V3(-.64,.36,0),V3(-.53,.16,0),V3(-.36,.12,0)],.036,.034,34,14);
    return { head:turned([[0,-.045],[.21,-.045,1],[.225,-.03],[.33,.04],[.430,.20],[.430,.35],[.350,.51],[.262,.575],[.255,.590,1],[0,.592]]), face:[0,.275], extra:[[merge([spout,handle]),'wood']],
      top:{ geo:turned([[0,0],[.262,0,1],[.278,.012],[.262,.034],[.20,.075],[.085,.100],[.040,.112],[.034,.128],[.070,.158],[.072,.198],[.045,.228],[0,.236]]), y:.592 }, h:.84 }; },
  tickled(){ // a feather duster
    // a great soft head of curled shavings, with a few longer ones escaping
    const f=[],r=seeded(9),n=230, C=[0,.900,0], D=[.330,.265,.330]; for(let i=0;i<n;i++){ const y=1-2*(i+.5)/n, q=Math.sqrt(1-y*y), a=i*2.39996, d=V3(q*Math.cos(a),y,q*Math.sin(a)); if(d.y<-.86) continue; const far=r()<.14?1.16:1, sz=.092*(.8+.45*r()), g=shaving(1.5+r()*1.1,sz*.80,sz*.66,.38+.25*r(),22);
      const Q=new T.Quaternion().setFromUnitVectors(V3(1,0,0),d), W=new T.Quaternion().setFromAxisAngle(d,r()*TAU), E=new T.Quaternion().setFromEuler(new T.Euler((r()-.5)*.9,(r()-.5)*.9,(r()-.5)*.9)); g.applyMatrix4(new T.Matrix4().compose(V3(C[0]+d.x*D[0]*far,C[1]+d.y*D[1]*far,C[2]+d.z*D[2]*far),W.multiply(Q).multiply(E),V3(1,1,1))); f.push(g); }
    const core=place(ball(1,26,18),C[0],C[1],C[2],0,0,0,[.315,.250,.315]);
    return { head:pear(), face:[0,.205], fs:.95, extra:[[core,'wood'],[merge(f),'shaving'],[turned([[0,.56],[.205,.60,1],[.215,.615],[.195,.66],[0,.67]]),'gold']], h:1.16 }; },
  maroon(){ // castaway: one island, one palm
    const sand=turned([[0,.58],[.33,.585,1],[.345,.60],[.33,.65],[.24,.715],[.12,.745],[0,.75]]);
    const C=[V3(-.03,.72,0),V3(.0,.86,0),V3(.055,1.0,0),V3(.14,1.13,0)], trunk=pipe(C,t=>.050-.018*t+.0085*Math.abs(Math.sin(t*PI*7)),0,70,16);
    const fr=[]; for(let i=0;i<8;i++){ const a=i/8*TAU+.2, L=.36+.04*(i%2), g=bend(ball(1,30,8),(x,y,z)=>{ const t=(x+1)/2, notch=1-.28*Math.pow(Math.abs(Math.sin(t*PI*6.5)),3); return [t*L,y*.016+.17*Math.sin(t*2.35)-.20*t*t-Math.abs(z)*.045,z*.078*Math.pow(Math.sin(PI*Math.min(1,.06+t*.94)),.55)*notch]; }); fr.push(place(g,.14,1.125,0,0,a,0)); }
    const nuts=[place(ball(.048,16,12),.185,1.085,.045),place(ball(.044,16,12),.10,1.075,.055)];
    return { head:egg(), face:[0,.235], extra:[[merge([sand,trunk,...nuts]),'wood']], top:{geo:place(merge(fr),-.14,-1.125,0),y:1.125,x:.14}, h:1.30, crown:1.19 }; },
  chess(){ // a knight, proud of it
    const p=[[-.235,0],[.215,0],[.235,.10],[.205,.24],[.120,.345],[.020,.375],[.075,.330],[.050,.270],[-.030,.262],[-.130,.205],[-.215,.150],[-.275,.175],[-.290,.245],[-.225,.355],[-.150,.470],[-.110,.560],[-.075,.655],[-.030,.590],[.075,.575],[.195,.500],[.275,.370],[.305,.200],[.295,.060],[.285,0]];
    const s=new T.Shape(); // drawn as a horse's head in profile, facing left
    s.moveTo(.25,0); s.bezierCurveTo(.31,.14,.31,.36,.17,.50); s.bezierCurveTo(.10,.565,.02,.585,-.02,.585); s.lineTo(-.055,.675); s.lineTo(-.115,.570); s.bezierCurveTo(-.19,.52,-.235,.42,-.275,.335); s.bezierCurveTo(-.335,.245,-.350,.20,-.325,.155); s.bezierCurveTo(-.29,.115,-.235,.125,-.205,.165); s.bezierCurveTo(-.15,.215,-.075,.215,-.02,.235); s.bezierCurveTo(-.03,.14,-.14,.10,-.17,0); s.closePath();
    const horse=place(sawn(s,.25,.055,16),-.02,.66,0,0,-.42,0), mane=[]; for(let i=0;i<7;i++){ const t=i/6, a=.15+t*1.45; mane.push(place(ball(.060,16,10),.075+Math.cos(a)*.205,.76+Math.sin(a)*.40-.02,0,0,0,a*.4,[1,.62,1.25])); }
    const eyes=[-1,1].map(z=>place(ball(.024,12,8),-.135,.435,z*.122)); const E=place(merge(eyes),-.02,.66,0,0,-.42,0), M=place(merge(mane.map(m=>place(m,0,-.66,0))),-.02,.66,0,0,-.42,0);
    return { head:square(), face:[0,.275], extra:[[merge([turned([[0,.58],[.355,.58,1],[.372,.60],[.355,.625,1],[.325,.632],[.30,.665],[.285,.675,1],[0,.68]]),horse,M]),'wood'],[E,'ink']], h:1.34 }; },
  umber(){ // brolly up
    const N=8, H=.40, R=.66, k=1.30, can=sheet((u,v)=>{ const a=u*TAU, t=v, sc=Math.pow(Math.abs(Math.sin(a*N/2)),1), r=R*Math.sin(t*k)/Math.sin(k)*(1-.115*t*t*sc), y=H*(1-(1-Math.cos(t*k))/(1-Math.cos(k)))+.030*t*t*sc-.014*Math.sin(t*PI)*sc; return [Math.sin(a)*r,y,Math.cos(a)*r]; },N*12,22,-.012,true);
    const tips=[]; for(let i=0;i<N;i++){ const a=i/N*TAU; tips.push(place(ball(.018,10,8),Math.sin(a)*R,0,Math.cos(a)*R)); }
    return { head:egg(), face:[0,.215], fs:.96, extra:[], top:{ geo:merge([can,rod(V3(0,H-.02,0),V3(0,H+.14,0),.022,.010,14),rod(V3(0,-.10,0),V3(0,H,0),.022,.022,12),...tips]), y:.70, tilt:[-.10,-.12] }, h:1.26 }; },
  coco(){ // sitting in the cup at the fair
    const r=seeded(3), hair=[]; for(let i=0;i<46;i++){ const a=r()*TAU,q=.09*Math.sqrt(r()); hair.push(rod(V3(Math.cos(a)*q,.69,Math.sin(a)*q),V3(Math.cos(a)*q*2.3,.80+.10*r(),Math.sin(a)*q*2.3),.009,.003,5)); }
    const cup=turned([[0,-.075],[.17,-.075,1],[.27,-.05],[.345,.012],[.362,.030],[.350,.045,1],[.32,.03],[0,0]]);
    return { head:turned([[0,-.03],[.19,-.01],[.36,.10],[.435,.29],[.425,.44],[.33,.62],[.17,.715],[0,.735]]), face:[0,.330], extra:[[cup,'wood'],[merge(hair),'shaving']], h:.88 }; },
  jett(){ // wheels up
    const f=place(turned([[0,-.47],[.022,-.46],[.052,-.36],[.092,-.12],[.118,.10],[.120,.26],[.098,.36],[.055,.40,1],[0,.405]],30),0,0,0,PI/2,0,0); // nose toward +z
    const wing=(w,d,x,y,z)=>place(sawn(rrect(w,d,d*.46),.036,.014,10),x,y,z,PI/2,0,0), fin=place(sawn((()=>{const s=new T.Shape(); s.moveTo(-.09,0); s.lineTo(.10,0); s.quadraticCurveTo(.03,.17,-.06,.18); s.quadraticCurveTo(-.10,.12,-.09,0); return s;})(),.030,.011),0,.035,-.36,0,-PI/2,0);
    const plane=merge([f,wing(1.12,.205,0,.012,.13),wing(.42,.120,0,.035,-.375),fin]); const Q=g=>place(g,0,.93,0,.30,.62,-.16);
    const prop=merge([sawn(rrect(.40,.052,.025),.020,.008),place(ball(.042,18,12),0,0,.016)]);
    const cock=place(ball(.078,22,14),0,.095,.09,0,0,0,[.9,.75,1.35]);
    return { head:egg(), face:[0,.250], extra:[[merge([Q(plane),rod(V3(0,.66,0),V3(0,.86,0),.034,.030,14)]),'wood'],[Q(cock),'ink']], spin:{geo:prop,mat:'gold',m:[0,.93,0,.30,.62,-.16],at:[0,0,.425]}, h:1.13 }; },
  earl(){ const hat=bend(turned([[0,.49],[.36,.49,1],[.54,.505],[.560,.530],[.535,.548],[.40,.545],[.372,.560,1],[.372,.610,1],[.378,.615],[.372,.74],[.30,.875],[.15,.935],[0,.942]],52),(x,y,z)=>{ const r=Math.hypot(x,z); return [x,r>.38&&y<.58?y+Math.pow((r-.38)/.18,1.5)*.085*Math.pow(Math.abs(x)/r,2):y,z]; }), Q=g=>place(g,0,-.03,0,-.05,0,.06);
    return { head:egg(), face:[0,.215], fs:.98, extra:[[Q(hat),'wood'],[Q(turned([[.374,.552],[.386,.558],[.386,.606],[.374,.612]],48)),'ink']], h:.93 }; },
  silver(){ // a cloud, with the good bit showing
    const c=[[0,.80,0,.255],[-.29,.735,.03,.195],[.30,.735,.02,.200],[-.15,.94,-.02,.185],[.17,.945,.0,.195],[-.47,.685,0,.125],[.49,.69,0,.125],[.02,.72,.17,.17],[0,.72,-.17,.18]];
    return { head:egg(), face:[0,.225], extra:[[merge(c.map(([x,y,z,r])=>place(ball(r,30,22),x,y,z,0,0,0,[1,.92,.92]))),'wood']], h:1.13 }; },
  ivory(){ // chess rook
    const parts=[turned([[0,.56],[.375,.56,1],[.392,.572],[.392,.60,1],[.372,.608],[.405,.675],[.438,.735,1],[.438,.80,1],[.325,.80,1],[.325,.755,1],[0,.755]],60)];
    for(let i=0;i<6;i++){ const w=TAU/6*.60, s=new T.Shape(); s.absarc(0,0,.438,-w/2,w/2,false); s.absarc(0,0,.325,w/2,-w/2,true); const g=new T.ExtrudeGeometry(s,{depth:.115,bevelEnabled:true,bevelSize:.010,bevelThickness:.012,bevelSegments:3,curveSegments:10}); g.deleteAttribute('uv'); place(g,0,.79,0,-PI/2,0,0); parts.push(place(g,0,0,0,0,i/6*TAU+TAU/12,0)); }
    return { head:turned([[0,-.045],[.20,-.04],[.352,.0],[.380,.07],[.362,.24],[.350,.42],[.362,.57],[0,.58]]), face:[0,.285], extra:[[merge(parts),'wood']], h:.93 }; },
};
