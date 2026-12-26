// What José has to say about it all at the end: one line for the winner and one for whoever got the spoon. The same game always gets the same words.
const WHISKER=['Won by a whisker, #. And I know whiskers.','One coat in it! # can breathe out now.','Any closer, #, and I’d have had to measure it.'];
const FAR=['That wasn’t a quiz, #. That was a lecture.','I ran out of paws to count on, #.','Leave some paint for the rest of us, #.'];
const FAIR=['Well played, #. I’ll get you a bigger hat.','Congratulations, #. Expect to hear about it all week.','A crown for #. Do try to be nice about it.'];
const SPOON=['The spoon goes to #. Stirring stuff.','The spoon goes to #. Mind the splinters.','The spoon goes to #. Soup’s on them.','The spoon goes to #. It is a very nice spoon.'];
const REST=['I’d have won, but nobody asked me.','I’m off for a biscuit.','Same again tomorrow?'];
export function verdict({win,spoon=[],scores,settled}){
  const S=[...scores].sort((a,b)=>b-a), seed=[...win.join('')+S.join('')].reduce((h,c)=>(h*31+c.charCodeAt(0))%9973,7), of=(L,k=1)=>L[Math.floor(seed/k)%L.length], say=n=>n.join(', ').replace(/, ([^,]*)$/,' and $1'), gap=S[0]-(S[1]??0);
  const one=!S[0]?'Not a drop of paint on anybody. I’ve seen drier walls.':win.length>1?'Dead level at the top. I’ve run out of crowns.':settled?`Dead level on paint, and # had the nearest guess.`:gap===1?of(WHISKER):S[0]>4&&S[0]>=2*S[1]?of(FAR):of(FAIR);
  return [one.replace('#',say(win)),spoon.length&&S[0]?of(SPOON,3).replace('#',say(spoon)):of(REST,3)];
}
