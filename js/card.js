// A picture of how you did, to send to people: your piece, dipped as far as you got.
import { HOME } from './live-config.js';
const W=1080, H=1350, FONT='Funnel, sans-serif';
// a right answer: a solid drop of paint with a tick in it, so it never looks like an empty ring on a page of its own colour
const done=(g,x,y,r,c,on)=>{ g.beginPath(); g.arc(x,y,r+3.5,0,7); g.fillStyle=on; g.fill(); g.beginPath(); g.moveTo(x-r*.42,y+r*.04); g.lineTo(x-r*.10,y+r*.36); g.lineTo(x+r*.46,y-r*.34); g.lineWidth=11; g.lineCap=g.lineJoin='round'; g.strokeStyle=c; g.stroke(); };
const wood=(g,x,y,r,edge)=>{ g.save(); g.beginPath(); g.arc(x,y,r,0,7); g.clip(); g.fillStyle='#E9C493'; g.fillRect(x-r,y-r,2*r,2*r); g.strokeStyle='rgba(150,100,50,.38)'; g.lineWidth=3; for(let i=-4;i<5;i++){ g.beginPath(); g.moveTo(x-r,y+i*r*.27); g.bezierCurveTo(x-r*.3,y+i*r*.27+r*.16,x+r*.3,y+i*r*.27-r*.16,x+r,y+i*r*.27+r*.05); g.stroke(); } g.restore(); g.beginPath(); g.arc(x,y,r,0,7); g.lineWidth=7; g.strokeStyle=edge; g.stroke(); };
// e = one result, info = the piece, n = points, when = "Christmas Eve", took = "54 seconds"
export async function card(stage,e,info,{n,when,took,crown}){
  const bg=await stage.plate('paint',true); await document.fonts.load(`800 90px ${FONT}`).catch(()=>{});
  const pic=stage.photo(W,H,{id:e.id,fill:n/5,info,bg,mood:n>2?'happy':'sad',crown,room:700,foot:1118});
  const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); g.drawImage(pic,0,0); g.textBaseline='alphabetic';
  const text=(t,x,y,size,w,al='left',a=1,max=W-144)=>{ g.globalAlpha=a; g.fillStyle=info.on; g.textAlign=al; do{ g.font=`${w} ${size}px ${FONT}`; g.letterSpacing=`${-size*.012}px`; size-=4; }while(g.measureText(t).width>max); g.fillText(t,x,y); g.globalAlpha=1; return g.measureText(t).width; };
  text(when,72,118,42,650); text('Colour Me Clever',W-72,118,42,750,'right'); text(e.name,72,250,142,800); text(`${n} out of 5`,72,382,142,800);
  [...e.marks].forEach((m,i)=>{ const x=W/2+(i-2)*118, y=1212; m==='1'?done(g,x,y,44,info.c,info.on):wood(g,x,y,44,info.on); });
  const by=text(`in ${took}`,W-72,1312,34,650,'right'); text(HOME.replace(/^https:\/\/|\/$/g,''),72,1312,34,700,'left',1,W-144-by-36);
  return new Promise(r=>c.toBlob(r,'image/jpeg',.92));
}

// the end of a game: the winner and everybody else, to keep. It lies the same way round as the screen it was played on
export async function winner(stage,tone,{names,when,scores,span,x=0,near}){
  await document.fonts.load(`800 90px ${FONT}`).catch(()=>{}); const wide=innerWidth>innerHeight, w=wide?1500:1080, h=wide?1125:1350, u=Math.min((w-60)/span,(h-(wide?430:530))/3)/(near?1.16:1), pic=stage.group(w,h,{u,x,foot:h-(wide?120:180)-(near?.30*u:0)});
  const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); g.drawImage(pic,0,0); g.textBaseline='alphabetic';
  const veil=(y0,y1,a)=>{ const s=g.createLinearGradient(0,y0,0,y1); s.addColorStop(0,tone.c); s.addColorStop(a,tone.c); s.addColorStop(1,tone.c+'00'); g.fillStyle=s; g.fillRect(0,Math.min(y0,y1),w,Math.abs(y1-y0)); }; stage.merry?veil(0,h*.33,.60):veil(0,h*.42,.45); veil(h,h-190,.35);
  const text=(t,x,y,size,weight,al='left',max=w-144)=>{ g.fillStyle=tone.on; g.textAlign=al; do{ g.font=`${weight} ${size}px ${FONT}`; g.letterSpacing=`${-size*.012}px`; size-=4; }while(g.measureText(t).width>max&&size>20); g.fillText(t,x,y??118+(size+4)*.90); return g.measureText(t).width; };
  text(when,72,118,42,650); text(names,72,null,168,800); const own=text('Colour Me Clever',72,h-62,40,750); if(scores) text(scores,w-72,h-62,40,650,'right',w-144-own-50);
  return new Promise(r=>c.toBlob(r,'image/jpeg',.92));
}
