// The three things our cast act out: films, sayings, and stories from myth to history. Each is a long list; one line becomes one scene when it's dealt.
import { SCENES } from './drama.js';
import { direct, warm } from './troupe.js';

const curly=s=>s.replace(/(^|[\s(])"/g,'$1“').replace(/"/g,'”').replace(/(^|[\s(])'/g,'$1‘').replace(/'/g,'’');
const words=a=>a.replace(/[^\p{L}\p{N}\s’'-]/gu,'').split(/\s+/).filter(Boolean), num=['no','one','two','three','four','five','six','seven','eight','nine','ten'];
// the clue for a saying: how many words, and the first letter of each
export const hint=a=>{ const w=words(a), n=num[w.length]||String(w.length); return `${n[0].toUpperCase()+n.slice(1)} word${w.length>1?'s':''}: ${w.map(x=>x[0].toUpperCase()).join('  ')}`; };
const WHERE=[[/greek/i,'It’s from ancient Greece or Rome.'],[/norse/i,'An old story from a long way off.'],[/arthur/i,'From British history, or British legend.'],[/fairy/i,'A fairy tale.'],[/aesop/i,'An old tale, with a lesson in it.'],[/nursery/i,'A nursery rhyme.'],[/bible/i,'A Bible story.'],[/shakespeare/i,'It’s Shakespeare.'],[/classic/i,'It’s in a famous book.'],[/history/i,'It’s from history.']];

const LISTS={
  scene:async()=>{ let from=''; const {LINES}=await import('./c-tales.js'), out=[]; for(const l of LINES){ if(l[0]==='#'){ from=(WHERE.find(([r])=>r.test(l))||[,''])[1]; continue; } out.push([l,/nursery rhyme/i.test(l.split('|')[4])?'A nursery rhyme.':from]); } return [...SCENES,...out]; },
  film:async()=>{ const {FILMS}=await import('./films.js'), {LINES}=await import('./c-films.js'); return [...FILMS,...LINES.filter(l=>l[0]!=='#').map(l=>[l])]; },
  acts:async()=>{ const {ACTS}=await import('./c-acts.js'); return ACTS.filter(l=>l[0]!=='#').map(l=>[l]); },
};
export const ACTED={ scene:{ask:'What’s the story?',one:'Scene'}, film:{ask:'Which film is it?',one:'Film'}, acts:{ask:'What’s the saying?',one:'Saying'} };
const got={};
export const listOf=k=>{ warm(); return got[k]||(got[k]=LISTS[k]()); };
// a dealt card as a scene the stage can play
export function sceneOf(k,x){
  if(!Array.isArray(x)) return {...x,story:x.s,from:x.src};
  const p=x[0].split('|').map(s=>s.trim()), a=curly(p[0]), story=curly(p[4]||''), tag=k==='acts'?hint(a):k==='film'?curly(p[5]||''):`${x[1]} It starts with ${/^the /i.test(a)?'The '+words(a)[1][0].toUpperCase():words(a)[0][0].toUpperCase()}.`;
  return {...direct(x[0]),a,story:story&&!/[.!?”]$/.test(story)?story+'.':story,tag,from:''};
}
