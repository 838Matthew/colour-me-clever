// The three things our cast act out: films, sayings, and stories from myth to history. Each is a long list; one line becomes one scene when it's dealt.
import { SCENES } from './drama.js';
import { direct, warm } from './troupe.js';

const curly=s=>s.replace(/(^|[\s(])"/g,'$1“').replace(/"/g,'”').replace(/(^|[\s(])'/g,'$1‘').replace(/'/g,'’');
const words=a=>a.replace(/[^\p{L}\p{N}\s’'-]/gu,'').split(/\s+/).filter(Boolean), num=['no','one','two','three','four','five','six','seven','eight','nine','ten'];
// the clue for a saying: how many words, and the first letter of each
export const hint=a=>{ const w=words(a), n=num[w.length]||String(w.length); return `${n[0].toUpperCase()+n.slice(1)} word${w.length>1?'s':''}: ${w.map(x=>x[0].toUpperCase()).join('  ')}`; };

// every card: what it is, how well known (1 everybody, 2 most people, 3 only for Fiendish), which part of the list it's from, and the scene itself
const made=S=>S.map(x=>({a:x.a,l:x.l,part:'',x})), written=L=>{ let part=''; return L.flatMap(t=>{ if(t[0]==='#'){ part=t; return []; } const x=t.slice(2); return [{a:curly(x.split('|')[0].trim()),l:+t[0],part,x}]; }); };
const LISTS={
  scene:async()=>[...made(SCENES),...written((await import('./c-tales.js')).LINES)],
  film:async()=>[...made((await import('./films.js')).FILMS),...written((await import('./c-films.js')).LINES)],
  acts:async()=>written((await import('./c-acts.js')).ACTS),
};
export const ACTED={ scene:{ask:'What’s the story?',one:'Scene'}, film:{ask:'Which film is it?',one:'Film'}, acts:{ask:'What’s the saying?',one:'Saying'} };
// the clues come out of the story that goes with the answer, a sentence at a time. A film's is what happens in it, unless that has the whole title in it: then it's who's in it, and the first letter. A story's is everything that doesn't name it
const lines=t=>t.match(/.*?[.!?”](?=\s+[A-Z0-9“‘]|$)/g)?.map(x=>x.trim())||[t], names=(a,t)=>words(a).filter(w=>w.length>3&&!/^(with|from|into|that|this|down|gets|asks|goes|over|back)$/i.test(w)).map(w=>t.toLowerCase().includes(w.toLowerCase().slice(0,5)));
const plot=(a,story,who)=>{ const S=lines(story); let t=S[0]; for(let i=1;t.length<34&&S[i];i++) t+=' '+S[i]; const n=names(a,t); return n.length&&n.every(Boolean)?`${who} It starts with ${words(a.replace(/^The /,''))[0][0].toUpperCase()}.`:t; };
const hush=(a,story)=>{ const t=lines(story).filter(x=>!names(a,x).some(Boolean)).join(' '); return t.length>27?t:`${t} It starts with ${words(a.replace(/^The /,''))[0][0].toUpperCase()}.`.trim(); };
const got={};
export const listOf=k=>{ warm(); return got[k]||(got[k]=LISTS[k]()); };
// a dealt card as a scene the stage can play
export function sceneOf(k,{a,x}){
  if(typeof x!=='string') return {...x,story:x.s,from:x.src};
  const p=x.split('|').map(s=>s.trim()), story=curly(p[4]||''), tag=k==='acts'?hint(a):k==='film'?plot(a,story,curly(p[5]||'')):hush(a,story);
  return {...direct(x),a,story:story&&!/[.!?”]$/.test(story)?story+'.':story,tag,from:'',facts:k==='film'?curly(p[5]||''):''};
}
