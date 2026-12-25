import { CHA, ACT, HUM, SAY, WHO } from './cards.js';
import { ICON, stepsHtml } from './steps.js';
// On Your Head: the phone goes on somebody's forehead, everybody else can see the word, and nobody keeps score. One tap for "got it", two to skip, three to take the last one back, or tip it down and up.
const MINUTE=60;
const PACKS={ // [piece, name, what the others do, the words, good for yes or no as well]
  who:['cherry','Famous people','Say who they are, without the name.',WHO,c=>[c[0]],true],
  cha:['clem','Films and telly','Act it, sing it or describe it.',CHA,c=>[c[0]],true],
  say:['navy','Everyday things','Describe it, but don’t say the word.',SAY,c=>[c[0]],true],
  act:['lime','Silly things to act','Not a word. Just act it out.',ACT,c=>[c.replace(/\*/g,'')],false],
  hum:['vi','Songs to hum','Hum it. No words allowed.',HUM,c=>[c[0],c[1]],false],
};
/* ---- which way the phone is being held. up is where the ceiling is, seen from the phone: right, top and front of the screen ---- */
class Hold{
  constructor(){ this.up=null; this.seen=0; this.on=e=>{ if(e.beta==null||e.gamma==null) return; const r=Math.PI/180, b=e.beta*r, g=e.gamma*r, n=[-Math.cos(b)*Math.sin(g),Math.sin(b),Math.cos(b)*Math.cos(g)]; this.up=this.up?this.up.map((v,i)=>v+(n[i]-v)*.45):n; this.seen=performance.now(); }; addEventListener('deviceorientation',this.on); }
  // an iPhone asks first, and only from a tap
  static async ask(){ try{ const D=window.DeviceOrientationEvent; return !D?false:D.requestPermission?await D.requestPermission()==='granted':true; }catch{ return false; } }
  get live(){ return performance.now()-this.seen<900; }
  get upright(){ return this.live&&Math.abs(this.up[2])<.42; }
  get tip(){ return !this.live?0:this.up[2]<-.56?1:this.up[2]>.62?-1:0; }
  // how far round the words have to go to be the right way up for everybody else
  get turn(){ if(innerWidth>innerHeight) return 0; if(!this.live) return 90; const [x,y]=this.up; return Math.abs(y)>Math.abs(x)*1.5?(y<0?180:0):x>0?90:-90; }
  end(){ removeEventListener('deviceorientation',this.on); }
}
export function makeHead(K){
  const {BACK,$,$$,esc,wait,store,stage,Sound,screen,onTap,wash,img,castById,pauseBtn,haptic,reduced,Voice,deal,num}=K, held=()=>document.hidden||!$('#sheet').hidden;
  async function choose(){
    stage.clear(); stage.dressSet(null); wash('cherry'); let ask=store.get('brow.ask',false);
    return screen('wide browpick',`<div class="top"><span class="tag">No score</span>${pauseBtn}</div><h1 class="big">On Your Head</h1>${stepsHtml([['head','Phone on your forehead'],['shout','Everybody else helps'],['tap','Tap when you get it']])}<div class="seg glass" style="--n:2"><span class="thumb"></span><button class="press" data-a="0"><span>They give clues</span></button><button class="press" data-a="1"><span>I ask yes or no</span></button></div><div class="cascade packs">${Object.entries(PACKS).map(([k,[f,t]])=>`<button class="subj mode card press" style="--k:${castById[f].c}" data-k="${k}"><span class="col"><span class="face" style="--fc:${castById[f].c}">${img(f)}</span></span><span>${t}</span></button>`).join('')}</div>`,(el,done)=>{
      const mark=()=>{ $('.seg',el).style.setProperty('--at',+ask); $$('[data-a]',el).forEach(b=>b.setAttribute('aria-pressed',!!+b.dataset.a===ask)); $$('[data-k]',el).forEach(b=>{ b.hidden=ask&&!PACKS[b.dataset.k][5]; }); }; mark();
      $$('[data-a]',el).forEach(b=>onTap(b,()=>{ ask=!!+b.dataset.a; store.set('brow.ask',ask); mark(); }));
      $$('[data-k]',el).forEach(b=>onTap(b,async()=>{ const ok=await Hold.ask(); done({k:b.dataset.k,ask,tilt:ok}); })); },{spot:{arrange(){}},back:true});
  }
  async function go({k,ask,tilt}){
    const [f,,help,L,read]=PACKS[k], hold=new Hold(), got=[]; stage.clear(); stage.dressSet(null); wash(f); let stop=false;
    const v=await screen('brow',`<div class="field"><div class="sheet-of"><div class="word" data-w></div><p class="by" data-by></p><p class="taps"><span>One tap: got it</span><span>Two taps: skip</span><span>Three taps: undo</span></p></div></div><div class="top"><b class="secs" data-s></b>${pauseBtn}</div><button class="go press" data-now hidden><span>Start</span></button>`,async(el,done)=>{
      const page=$('.sheet-of',el), w=$('[data-w]',el), by=$('[data-by]',el), secs=$('[data-s]',el), now=$('[data-now]',el); let turn=null, tap=0, begun=false;
      const here=()=>!stop&&el.isConnected&&!el.classList.contains('leave');
      const fit=()=>{ let s=Math.min(page.clientHeight*.62,page.clientWidth*.3); do{ w.style.fontSize=s+'px'; s-=3; }while(s>24&&(w.scrollWidth>w.clientWidth+1||w.offsetHeight>page.clientHeight*(el.dataset.st==='wait'?.36:.74))); };
      const face=()=>{ const t=hold.turn; if(t===turn) return; turn=t; const side=Math.abs(t)===90; page.style.width=side?innerHeight+stage.fill+'px':'100%'; page.style.height=side?innerWidth+'px':'100%'; page.style.transform=`translate(-50%,-50%) rotate(${t}deg)`; if(w.textContent) fit(); };
      const put=(t,note='')=>{ w.textContent=t; by.textContent=note; w.classList.remove('in'); w.offsetWidth; w.classList.add('in'); fit(); }; addEventListener('resize',()=>{ turn=null; if(here()) face(); });
      // anywhere on the screen: once for got it, twice to skip, three times to take the last one back. Fingers holding the edges don't count
      let hits=0, wait1=0; el.addEventListener('pointerdown',e=>{ if(el.dataset.st!=='word'||e.target.closest('button')) return; const edge=26, x=e.clientX, y=e.clientY; if(x<edge||y<edge||x>innerWidth-edge||y>innerHeight-edge) return; hits++; haptic(); clearTimeout(wait1); const done=()=>{ tap=[0,1,-1,2][Math.min(3,hits)]; hits=0; }; if(hits>2) done(); else wait1=setTimeout(done,330); });
      onTap(now,()=>begun=true);
      const flow=setInterval(()=>here()?face():clearInterval(flow),120); face(); el.dataset.st='wait'; put('Put me on your forehead',ask?'Everybody else: answer yes or no, and nothing more.':'Everybody else: '+help[0].toLowerCase()+help.slice(1)); when(600,()=>Voice.chip('brow'));
      // it starts by itself once the phone is up and still. Without that, somebody presses Start
      let still=0; const t0=performance.now(); while(here()&&!begun&&still<9){ await wait(100); if(held()){ still=0; continue; } still=hold.upright&&performance.now()-t0>1500?still+1:0; if(!tilt||!hold.live&&performance.now()-t0>1300) now.hidden=false; } if(!here()) return; now.hidden=true;
      for(const [i,t] of ['Three!','Two!','One!'].entries()){ el.dataset.st='count'; put(String(3-i)); Voice.chip(t); Sound.note(-12+i*2,.6); haptic(); await wait(720); while(held()) await wait(200); if(!here()) return; }
      let left=MINUTE, last=performance.now(), said=6, armed=true;
      const queue=[]; for(;;){ const card=queue.pop()||read(deal(k,L)), [t,note]=card; el.dataset.st='word'; put(t,note); Sound.play('swap'); tap=0; armed=hold.tip===0; let a=0;
        while(here()&&!a){ await wait(40); const n=performance.now(), d=Math.min(.35,(n-last)/1000); last=n; if(held()) continue; if(!ask){ left-=d; const s=Math.ceil(left); secs.textContent=Math.max(0,s); if(s<said&&s>0){ said=s; Sound.note(s%2?-12:-5,.5); } if(left<=0) break; } const tip=hold.tip; if(!tip) armed=true; a=tap||(armed&&tip)||0; }
        if(!here()) return; if(!a){ el.dataset.st='over'; put('Time’s up'); got.push([t,0,card]); Sound.play('tin'); Voice.chip('timeup'); haptic(); await wait(1500); return done(1); }
        if(a===2){ const was=got.pop(); queue.push(card); if(was){ queue.push(was[2]); el.dataset.st='back'; put('Back one'); Sound.play('swap'); await wait(650); last=performance.now(); } continue; }
        got.push([t,a>0,card]); el.dataset.st=a>0?'yes':'no'; put(a>0?'Got it!':'Skip'); Sound.play(a>0?'right':'wrong'); Voice.chip(a>0?'got':'skip'); haptic(); await wait(850); if(ask) return done(1);
        const t1=performance.now(); while(here()&&hold.tip&&performance.now()-t1<6000) await wait(40); last=performance.now(); } },{spot:{arrange(){}}});
    stop=true; hold.end(); return [v,got];
  }
  const when=(ms,f)=>setTimeout(f,ms);
  // what came up, and then the phone goes to somebody else
  async function after(pack,got){
    const n=got.filter(g=>g[1]).length, id=PACKS[pack.k][0]; stage.clear(); const a=stage.add(id,{x:0,fill:1});
    return screen('table browdone',`<div class="top"><span class="tag">${PACKS[pack.k][1]}</span>${pauseBtn}</div><div class="spot"></div><h1 class="big">${pack.ask?(n?'Got it!':'It was'):n?`${n===1?'One':num(n)[0].toUpperCase()+num(n).slice(1)} of them!`:'Not one. Never mind'}</h1><ul class="words">${got.map(([t,ok])=>`<li class="${ok?'yes':'no'}">${ok?ICON.lock:''}<span>${esc(t)}</span></li>`).join('')}</ul><p class="lede">Now pass the phone on.</p><div class="row"><button class="alt glass press" data-v="pack"><span>New pack</span></button><button class="go press" data-v="on"><span>Next person</span></button></div>`,(el,done)=>{ n?a.happy():a.shrug(); Sound.play(n?'crown':'chosen'); $$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v))); },{spot:{tall:2.7,wide:2}});
  }
  // round and round until somebody goes home
  async function play(){ let pack=null, back=false; for(;;){ if(!pack){ pack=await choose(); if(pack===BACK) return BACK; } const [,got]=await go(pack); if(await after(pack,got)==='pack') pack=null; } }
  return {play};
}
