// Teams: everyone round one big pot. Right answers pour more in; when it's full, everybody jumps in together and comes out the same colour.
export const TONES=[
  {id:'red',    name:'Red Hots',      the:'the Red Hots',      hue:'Cherry red', c:'#E8202C',deep:'#80060F',on:'#FFFFFF',ink:'#260203',key:0},
  {id:'orange', name:'Orange Squash', the:'Orange Squash',     hue:'Orange',     c:'#FF8010',p:'#FF6400',deep:'#A04200',on:'#2B1000',ink:'#2B1000',key:2},
  {id:'gold',   name:'Golden Oldies', the:'the Golden Oldies', hue:'Gold',       c:'#E3A72B',deep:'#80520A',on:'#271700',ink:'#271700',metal:1,key:3},
  {id:'yellow', name:'Mellow Yellows',the:'the Mellow Yellows',hue:'Yellow',     c:'#FFCB05',p:'#FFE21A',deep:'#A06A00',on:'#2B2000',ink:'#2B2000',key:4},
  {id:'green',  name:'Green Fingers', the:'the Green Fingers', hue:'Leaf green', c:'#1FA653',p:'#17A046',deep:'#064A22',on:'#FFFFFF',ink:'#00220C',key:5},
  {id:'blue',   name:'Blue Moons',    the:'the Blue Moons',    hue:'Midnight blue',c:'#2456F5',p:'#1A48E8',deep:'#0A1A78',on:'#FFFFFF',ink:'#EEF2FF',key:7},
  {id:'purple', name:'Purple Patch',  the:'the Purple Patch',  hue:'Purple',     c:'#7B3BE2',deep:'#360D80',on:'#FFFFFF',ink:'#F4EEFF',key:8},
  {id:'pink',   name:'In the Pink',   the:'In the Pink',       hue:'Rose pink',  c:'#FF8DB4',p:'#FF78A8',deep:'#B0375F',on:'#3A0A1B',ink:'#3A0A1B',key:9},
  {id:'silver', name:'Silver Foxes',  the:'the Silver Foxes',  hue:'Silver',     c:'#C9D0DA',deep:'#626B78',on:'#141A24',ink:'#141A24',metal:1,key:10},
  {id:'black',  name:'Black Sheep',   the:'the Black Sheep',   hue:'Jet black',  c:'#1D1D25',deep:'#050508',on:'#FFFFFF',ink:'#FFFFFF',key:11},
];
import { verdict } from './verdict.js';
const toneBy=id=>TONES.find(t=>t.id===id), Cap=s=>s[0].toUpperCase()+s.slice(1), W=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen'], many=(n,s)=>`${W[n]??n} ${s}${n===1?'':'s'}`;
const drop='<svg viewBox="0 0 20 26" fill="currentColor" aria-hidden="true"><path d="M10 1C13.4 6.6 18 11.4 18 16.6A8 8 0 0 1 2 16.6C2 11.4 6.6 6.6 10 1Z"/></svg>';
const BRAVE=['','Easy, pours 1','Trickier, pours 2','Fiendish, pours 3'];

export function makeTeams(K){
  const {BACK,endRow,wireEnd,festive,$,$$,esc,shuffle,pick,wait,store,stage,Sound,screen,onTap,sheet,points,tally,ask,reveal,chance,guess,story,wash,img,castById,pauseBtn,closeBtn,Bag,SUBJECTS,subs,hue,fit,when,joseDash,reduced}=K;

  // how a team stands behind its pot: one bench, or two like a team photograph
  const S=1.16, Z=.55;
  function seats(n,rows){ const gap=n<=3?1.10:n===4?1.0:.94, f=rows===1?n:Math.ceil(n/2), b=n-f, L=[]; for(let i=0;i<f;i++) L.push([(i-(f-1)/2)*gap,.44,-.95]); for(let i=0;i<b;i++) L.push([(i-(b-1)/2)*gap,1.36,-1.85]);
    const w=Math.max(2.62,gap*(Math.max(f,b)-1)+1.42); return {L,w,h:rows===1?3.02:3.98,benches:[[w-.1,.44,-.95],...(b?[[Math.min(w-.1,gap*(b-1)+1.3),1.36,-1.85]]:[])]}; }
  function room(teams,{under=10,set,head=.16}={}){
    const key=teams.map(t=>t.tone.id+':'+t.players.map(p=>p.id)).join('|');
    if(stage.roomKey!==key){ stage.clear(); stage.roomKey=key; teams.forEach(t=>{ t.cx=0; t.pot=stage.addPot(t.tone,t.goal,t.level); t.players.forEach(p=>{ p.actor=stage.add(p.id,{tone:t.tone,fill:0}); p.actor.root.visible=false; }); }); }
    return {set,arrange(r,now){ if(r.height<60) return; const wide=r.width+(innerWidth>=760?-20:16), best=(n)=>{ const a=seats(n,1), b=seats(n,2), u=q=>Math.min((r.height-under)/q.h,wide/(teams.length===1?q.w:q.w*2+.1)); return n>2&&u(b)>u(a)*1.06?b:a; };
      const P=teams.map(t=>best(t.players.length)), W=P.reduce((s,p)=>s+p.w,0)+(P.length-1)*.16, h=Math.max(...P.map(p=>p.h)), u=Math.min((r.height-under)/(h+head),wide/W,210); let x=-W/2; const B=[]; const tags=$$('.screen:not(.leave)>.names>div'), cx=r.left+r.width/2, foot=r.bottom-under-.2*u;
      teams.forEach((t,i)=>{ const p=P[i], c=x+p.w/2; x+=p.w+.16; t.cx=c; t.pot.x=c; t.pot.z=Z; t.pot.g.scale.setScalar(S); t.players.forEach((q,k)=>{ const a=q.actor, s=p.L[k]; if(!a) return; a.home=[c+s[0],s[1],s[2]]; if(!a.path){ a.x=c+s[0]; a.z=s[2]; if(!a.air||a.floor!==s[1]){ a.floor=a.y=s[1]; } } a.root.visible=true; }); p.benches.forEach(b=>B.push([b[0],c,b[1],b[2]])); const g=tags[i]; if(g){ g.style.left=cx+c*u+'px'; g.style.top=foot+.2*u+6+'px'; g.style.width=Math.max(p.w*u-8,teams.length===1?170:0)+'px'; } });
      stage.benches(B); stage.frame({u,foot,cx,x:0,now}); }};
  }
  const everyone=t=>t.players.map(p=>p.actor), score=(ts,was)=>`<div class="names">${ts.map(t=>`<div><b>${t.tone.name}</b>${points(Math.min(was&&t===was.t?was.n:t.level,t.goal),t.goal)}</div>`).join('')}</div>`;

  /* ---- setting up ---- */
  async function pickPaint(players,goal,taken,title,back=false){
    let cur=pick(TONES.filter(t=>!taken.includes(t.id))); const team={tone:cur,players,goal,level:goal*.62}; wash(cur); const spot=room([team],{set:'shop'});
    const id=await screen('pick',`<h1 class="big name">${title}</h1><div class="spot"></div><p class="lede tag" data-nm>&nbsp;</p><div class="grid paints">${TONES.map(t=>`<button class="face paint press ${taken.includes(t.id)?'gone':''}" ${taken.includes(t.id)?'disabled':''} style="--fc:${t.c};--fd:${t.deep}" data-t="${t.id}" aria-label="${t.name}">${t.metal?'<i></i>':''}</button>`).join('')}</div><button class="go press" data-ok><span></span></button>`,(el,done)=>{
      const mark=()=>{ $$('.paint',el).forEach(f=>f.classList.toggle('sel',f.dataset.t===cur.id)); $('[data-nm]',el).textContent=cur.name; $('[data-ok] span:last-child',el).textContent=`We’re ${cur.the}`; };
      $$('.paint',el).forEach(f=>onTap(f,()=>{ const t=toneBy(f.dataset.t); if(t===cur){ everyone(team).forEach(a=>a.cheer()); return; } cur=t; mark(); wash(t,{time:.7}); team.pot.dye(t); team.pot.plop(1.6); Sound.play('splash'); everyone(team).forEach((a,i)=>{ a.dye(t); when(i*60,()=>a.happy()); }); }));
      onTap($('[data-ok]',el),()=>{ Sound.play('chosen'); everyone(team).forEach(a=>a.cheer()); setTimeout(()=>done(cur.id),800); }); mark(); everyone(team).forEach((a,i)=>when(250+i*140,()=>a.wave()));
    },{spot,back});
    stage.clear(); return id;
  }
  // two sides: tap anyone to send them across
  function sides(players,was){
    let side=was?Object.fromEntries(was.flatMap((t,k)=>t.map(p=>[p.id,k]))):Object.fromEntries(shuffle(players).map((p,i)=>[p.id,i%2]));
    return screen('wide sides',`<div class="top"><span class="tag">Two teams</span>${closeBtn}</div><h1 class="big">Who’s on which team?</h1><p class="lede">Tap someone to send them across.</p><div class="both"><div class="side glass" data-k="0"><p>First team</p></div><div class="side glass" data-k="1"><p>Second team</p></div></div><button class="alt glass press" data-mix><span>Shuffle everyone</span></button><button class="go press" data-ok><span>That’s the teams</span></button>`,(el,done)=>{
      const box=$$('.side',el), faces=players.map(p=>{ const b=document.createElement('button'); b.className='press mate'; b.dataset.side=p.id; b.innerHTML=`<span class="lit"></span><span class="face" style="--fc:${castById[p.id].c}">${img(p.id)}</span><span class="mn">${esc(p.name)}</span>`; onTap(b,()=>{ const from=side[p.id]; if(Object.values(side).filter(s=>s===from).length<2){ b.classList.add('shudder'); setTimeout(()=>b.classList.remove('shudder'),450); return; } side[p.id]=1-from; Sound.play('leap'); put(); }); return b; });
      const put=()=>{ const was=faces.map(b=>b.isConnected&&b.getBoundingClientRect()); players.forEach((p,i)=>{ const to=box[side[p.id]]; if(faces[i].parentNode!==to) to.append(faces[i]); }); faces.forEach((b,i)=>{ const t=$('.mn',b); if(!t.style.fontSize&&t.offsetWidth>b.clientWidth) t.style.fontSize=Math.max(10,parseFloat(getComputedStyle(b).fontSize)*b.clientWidth/t.offsetWidth)+'px'; if(!was[i]||reduced) return; const n=b.getBoundingClientRect(), dx=was[i].left-n.left, dy=was[i].top-n.top; if(Math.hypot(dx,dy)>2) b.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:560,easing:'cubic-bezier(.3,1.4,.5,1)'}); }); };
      put(); onTap($('[data-mix]',el),()=>{ Sound.play('swap'); side=Object.fromEntries(shuffle(players).map((p,i)=>[p.id,i%2])); put(); }); onTap($('[data-ok]',el),()=>done([0,1].map(k=>players.filter(p=>side[p.id]===k)))); onTap($('[data-v=home]',el),()=>done('home'));
    },{back:true});
  }

  /* ---- playing ---- */
  class Crew{
    constructor(s){ Object.assign(this,{turn:0,asked:0,lastCats:[]},s); this.teams=this.teams.map(t=>({...t,tone:typeof t.tone==='string'?toneBy(t.tone):t.tone,goal:this.goal})); }
    static fresh(mode,goal,teams){ return new Crew({mode,goal,limit:goal===8?10:17,teams:teams.map(t=>({tone:t.tone,players:t.players.map(p=>({id:p.id,name:p.name})),level:0,cap:0,treats:goal===8?2:3,swaps:1}))}); }
    again(){ const T=this.teams.map(t=>({...t,players:[...t.players.slice(1),t.players[0]]})); return Crew.fresh(this.mode,this.goal,this.mode==='duel'?T.reverse():T); }
    save(){ store.set('game',{mode:this.mode,goal:this.goal,limit:this.limit,turn:this.turn,asked:this.asked,lastCats:this.lastCats,teams:this.teams.map(t=>({tone:t.tone.id,players:t.players.map(p=>({id:p.id,name:p.name})),level:t.level,cap:t.cap,treats:t.treats,swaps:t.swaps}))}); }
    get left(){ return this.limit-this.asked; }
    async play(){
      const duel=this.mode==='duel';
      while(true){ this.save(); const t=this.teams[this.turn]; await this.go(t); this.asked++; t.cap=(t.cap+1)%t.players.length; if(duel){ this.turn=1-this.turn; if(this.turn===0){ const [a,b]=this.teams; if((a.level>=this.goal||b.level>=this.goal)&&a.level!==b.level) break; } } else if(t.level>=this.goal||this.left<=0) break; }
      store.del('game'); return this.end();
    }
    async go(t){
      const duel=this.mode==='duel', other=duel&&this.teams[1-this.turn], cap=t.players[t.cap]; wash(t.tone); const {c,l}=await this.choose(t,cap); this.lastCats=[c,...this.lastCats].slice(0,3);
      stage.clear(); const p={id:cap.id,name:cap.name,treats:t.treats,swaps:t.swaps,tone:t.tone,coats:0,goal:1}, G={players:[p],stealer:null,crew:true,next:'',tally:()=>tally(this.teams.map(x=>({name:x.tone.name,n:Math.min(x.level,this.goal),c:x.tone.c,on:x.tone.on,me:duel&&x===t})),this.goal)}; p.actor=stage.add(cap.id,{x:2.8,tone:t.tone,fill:0}); p.actor.leap(0,0,{t:.55,up:.8,then:()=>{ Sound.play('land'); p.actor.think(); }});
      let q,r; do{ q=Bag.draw(c,l); r=await ask(p,q,G); }while(r.swap); t.treats=p.treats; t.swaps=p.swaps;
      let won=r.ok?t:null, who=p; if(!r.ok){ r.b.classList.remove('sel'); r.b.classList.add('wrong','shudder'); $('.answers',r.el).classList.remove('chosen'); Sound.play('wrong'); p.actor.oops(); await wait(1250);
        const go=duel&&await chance(r,{line:`Not that one. ${Cap(other.tone.the)} can steal ${many(l,'measure')}. ${esc(other.players[other.cap].name)} has the last word.`,yes:'Have a go',id:1});
        if(go){ const s=other.players[other.cap]; who={id:s.id,name:s.name,tone:other.tone,coats:0,goal:1}; if(await guess(who,p,r,G)) won=other; else who=p; } else { await reveal(r,false); await wait(900); } }
      if(won) await reveal(r,true);
      const spilt=!won&&!duel&&t.level>0; G.next=won?(l===1?'Pour it in':`Pour ${W[l]} in`):duel?`Over to ${other.tone.the}`:this.left<=1?'See how you did':'Next question';
      await story(p,q,won?who:null,G);
      if(won) await this.fill(won,l); else if(spilt) await this.spill(t); else stage.clear();
    }
    // the choice every turn: how brave, and what about. Three subjects in three colours, if there are that many
    async choose(t,cap){
      const duel=this.mode==='duel', T=duel?this.teams:[t], spot=room(T,{under:60,set:'shop'}), fresh=l=>shuffle(subs.on).sort((a,b)=>this.lastCats.includes(a)-this.lastCats.includes(b)||Bag.has(b,l)-Bag.has(a,l)), used=[], opts=[3,2,1].map(l=>{ const F=fresh(l), c=F.find(c=>!used.some(u=>u%6===c%6)&&Bag.has(c,l))??F.find(c=>!used.includes(c)&&Bag.has(c,l))??F.find(c=>!used.includes(c))??F[0]; used.push(c); return {c,l}; }).reverse();
      when(300,()=>cap.actor&&cap.actor.cheer()); if(duel) this.teams[1-this.turn].players.forEach(p=>p.actor&&p.actor.idle());
      return screen(duel?'subject crew duel':'subject crew',`<div class="top"><span class="tag">${duel?Cap(t.tone.the):`${Cap(many(this.left,'question'))} left`}</span>${pauseBtn}</div><div class="spot"></div>${score(T)}<h1 class="big">${esc(cap.name)}’s call</h1>${this.asked<(duel?2:1)?`<p class="lede soft">Talk it over. ${esc(cap.name)} has the last word.</p>`:''}<div class="cascade" style="display:grid;gap:10px">${opts.map(o=>`<button class="subj brave card press" style="--k:${hue(o.c)}" data-c="${o.c}" data-l="${o.l}"><span class="col"><img src="img/s-${o.c}.webp" alt="" draggable="false"></span><span>${SUBJECTS[o.c]}<small>${BRAVE[o.l]}</small></span><em aria-hidden="true">${drop.repeat(o.l)}</em></button>`).join('')}</div>`,(el,done)=>{ $$('[data-c]',el).forEach(b=>onTap(b,()=>{ cap.actor.happy(); done({c:+b.dataset.c,l:+b.dataset.l}); })); onTap($('.spot',el),()=>{ Sound.play('wood'); t.pot.plop(.8); pick(everyone(t)).happy(); }); },{spot});
    }
    async fill(t,n){
      const duel=this.mode==='duel'; wash(t.tone,{quiet:true}); const T=duel?this.teams:[t], spot=room(T,{under:68,head:.75,set:'shop'}); T.forEach(x=>x.pot.set(x.level)); const was=t.level; t.level+=n; const now=Math.min(t.level,this.goal), to=this.goal-now, full=now>=this.goal; const names=t.players.length;
      await screen('wide pouring',`<div class="spot"></div>${score(T,{t,n:was})}<h1 class="big">${full?'That’s the pot full':`${Cap(many(n,'measure'))} in`}</h1><p class="lede">${full?(duel?`${Cap(t.tone.the)} are up to the brim.`:'Everybody ready?'):`${Cap(W[to])} to go${!duel?`, ${many(this.left-1,'question')} left`:''}.`}</p>`,(el,done)=>{
        when(420,()=>{ everyone(t).forEach((a,i)=>when(i*70,()=>a.clap(5))); t.pot.pour(n,now,{sound:s=>Sound.play(s),done:()=>{ Sound.play(full?'win':'right'); everyone(t).forEach((a,i)=>when(i*90,()=>full?a.dance():a.happy())); const s=$$('.names strong',el)[T.indexOf(t)]; s.textContent=now; s.classList.add('pop'); when(full?2600:1500,()=>done()); }}); });
      },{spot});
    }
    async spill(t){
      const spot=room([t],{under:68,head:.75,set:'shop'}); t.pot.set(t.level); t.level--; const jose=Math.random()<.45, last=this.left<=1;
      await screen('wide pouring',`<div class="spot"></div>${score([t],{t,n:t.level+1})}<h1 class="big">${jose?'Jose! Not the pot!':'One measure on the floor'}</h1><p class="lede">${last?'And that was the last question.':`${Cap(W[this.goal-t.level])} to go, ${many(this.left-1,'question')} left.`}</p>`,(el,done)=>{ const knock=()=>{ stage.spillPot(t.pot,t.level,s=>Sound.play(s)); const s=$('.names strong',el); s.textContent=t.level; s.classList.add('pop'); everyone(t).forEach((a,i)=>{ a.feel('wow'); when(350+i*80,()=>jose?a.shrug():a.oops()); }); };
        if(jose){ when(150,()=>joseDash(t.tone.c,2.05,1)); when(1150,knock); when(3700,()=>done()); } else { when(500,knock); when(2700,()=>done()); } },{spot});
    }
    async end(){
      const duel=this.mode==='duel', t=duel?[...this.teams].sort((a,b)=>b.level-a.level)[0]:this.teams[0], f=Math.min(1,t.level/this.goal), full=f>=1, T=duel?this.teams:[t], n=t.players.length; wash(t.tone);
      const used=this.asked, bests=store.get('best',{}), best=bests[this.goal], record=!duel&&full&&(!best||used<best); if(record) store.set('best',{...bests,[this.goal]:used});
      const spot=room(T,{under:duel?64:26,head:.75,set:'shop'}), A=everyone(t), two=n>4&&innerWidth<760, m=two?Math.ceil(n/2):n, gap=two||n<4?1.12:1.02, seat=i=>{ const up=two&&i>=m, k=up?i-m:i, c=up?n-m:m; return [t.cx+(k-(c-1)/2)*gap+(two&&n%2===0?(up?gap/4:-gap/4):0),up?2.25:3.0]; };
      if(t.level>0) await screen('wide pouring',`<div class="spot"></div><h1 class="big">${full?'In you all go':'In you go, as far as it’ll take you'}</h1>`,(el,done)=>{ T.forEach(x=>x!==t&&everyone(x).forEach((a,i)=>when(600+i*120,()=>a.clap(8)))); when(500,()=>stage.jumpIn(A,t.pot,f,t.players.map((_,i)=>seat(i)),{sound:s=>Sound.play(s),done:()=>when(200,()=>done())})); },{spot});
      // the pot goes, the team stays: a photograph
      const e=stage.pots.slice(); e.forEach(p=>{ p.slide.t=9; }); T.forEach(x=>x!==t&&everyone(x).forEach(a=>a.leap(a.x+(a.x<t.cx?-6:6),-1,{t:.7,up:.6}))); stage.benches([]); Sound.play('leap'); stage.roomKey=null; when(1000,()=>{ stage.noPots(); T.forEach(x=>x!==t&&everyone(x).forEach(a=>stage.remove(a))); });
      const part=['ankles','knees','waists','necks','ears'][f<.16?0:f<.32?1:f<.44?2:f<.62?3:4], title=full||duel?Cap(t.tone.the):t.level>0?`Up to your ${part}`:'Not a drop', spare=this.limit-used;
      const say=duel?(this.teams[0].level===this.teams[1].level?'':`${Math.min(this.goal,t.level)} of ${this.goal}, against ${Math.min(this.goal,Math.min(...this.teams.map(x=>x.level)))}. The crowns are yours.`):full?`A full pot with ${spare?`${many(spare,'question')} to spare`:'the very last question'}.${record&&best?' Your best yet.':best&&!record?` Your best is ${spare===this.limit-best?'the same':`${many(this.limit-best,'question')} to spare`}.`:''}`:t.level>0?`${Cap(many(t.level,'measure'))} out of ${W[this.goal]}. ${this.goal-t.level<3?'So close.':'The pot will wait for you.'}`:'It happens to the best of us. Go for the easy ones first.';
      return screen('win',`<h1 class="huge" data-fit>${esc(title)}</h1><p class="lede">${say}</p><div class="spot"></div><button class="go press" data-v="again"><span>${full||duel?'Play again':'Have another go'}</span></button>${endRow()}`,(el,done)=>{ wireEnd(el,[t.tone.c,t.tone.p||t.tone.c,'#ffffff'],{tone:t.tone,names:Cap(t.tone.the),...(duel?{said:verdict({win:[t.tone.the],scores:this.teams.map(x=>x.level)}).map(Cap)}:{said:[full?'A whole pot. I’m impressed, and I’m a dog.':this.goal-t.level<4?'So near. Next time, ask the dog.':'That pot won’t fill itself, you know.','I had it at question two.'],line:`${Cap(t.tone.the)} got ${Math.min(this.goal,t.level)} out of ${this.goal} on Colour Me Clever.`}),scores:duel?[...this.teams].sort((a,b)=>b.level-a.level).map(x=>`${x.tone.name} ${Math.min(this.goal,x.level)}`).join(', '):`${Math.min(this.goal,t.level)} out of ${this.goal}`}); fit($('[data-fit]',el),34); $$('[data-v]',el).forEach(b=>onTap(b,()=>done(b.dataset.v)));
        A.forEach((a,i)=>{ if(t.level<=0){ const s=seat(i); a.root.visible=true; a.x=s[0]; a.z=s[1]; a.y=a.floor=0; a.leap(s[0],s[1],{t:.6,up:.7,to:0,then:()=>{ a.floor=0; a.shrug(); }}); } else when(500+i*110,()=>{ if(duel) stage.crownOn(a); else if(festive()) stage.hatOn(a,i); full?a.dance():a.happy(); }); }); if(duel) when(700,()=>Sound.play('crown')); if(full||duel) when(600,()=>{ Sound.play('win'); stage.burst(t.cx,1.4,[t.tone.c,t.tone.p||t.tone.c,'#ffffff'],80); });
        onTap($('.spot',el),()=>{ stage.burst(t.cx+(Math.random()-.5)*1.5,1.2,[t.tone.c,'#ffffff'],30); Sound.play('splash'); }); },
        {spot:{set:full||duel?'win':'shop',arrange(r,now){ if(r.height<60) return; const w=gap*(m-1)+1.72+(two&&n%2===0?gap/2:0), u=Math.min(r.height/(two?3.2:2.95),(r.width+20)/w,240); stage.frame({u:u*.94,foot:r.bottom-(two?.30:.26)*u,cx:r.left+r.width/2,x:t.cx,now}); }}});
    }
  }
  return {Crew,pickPaint,sides,room};
}
