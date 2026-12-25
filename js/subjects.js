// The twelve subjects, their colours, and which of them this family wants to be asked about.
export const SUBJECTS=['Time and Numbers','Art and Craft','Land and Sea','Power and History','Science and Nature','Books and Words','Stage and Screen','Music and Dance','Food and Drink','Sport and Games','Fur and Feathers','Toys and Inventions'];
export const WELLS=['#FFC400','#FF4C96','#1C93FF','#EA2733','#14AE58','#7F3BEE'];
export const ALL=SUBJECTS.map((_,c)=>c);
export const hue=c=>WELLS[c%6]; // six colours, two subjects to each, so a wheel of six is never short of a colour
const shuffle=a=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
export class Subjects{
  constructor(store){ this.store=store; }
  get on(){ const l=this.store.get('subs',null), k=Array.isArray(l)?ALL.filter(c=>l.includes(c)):[]; return k.length?k:ALL; }
  set(l){ l.length&&l.length<ALL.length?this.store.set('subs',l):this.store.del('subs'); }
  get label(){ const n=this.on.length; return n===ALL.length?'All subjects':n===1?SUBJECTS[this.on[0]]:`${n} subjects`; }
  // six for the wheel. Each colour shows whichever of its two has come up least; a colour with neither borrows from the others
  six(count=()=>0){ const on=this.on, least=l=>shuffle(l).sort((a,b)=>count(a)-count(b))[0], out=WELLS.map((_,i)=>least([i,i+6].filter(c=>on.includes(c))));
    for(let i=0;i<6;i++) if(out[i]==null){ const used=c=>out.filter(x=>x===c).length, next=c=>(out[(i+1)%6]===c||out[(i+5)%6]===c)?1:0; out[i]=shuffle(on).sort((a,b)=>used(a)-used(b)||next(a)-next(b)||count(a)-count(b))[0]; }
    return out; }
}
