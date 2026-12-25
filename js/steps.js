// Every round in plain words: what you're doing, and the three things that happen, in order. The first list is for one phone in the room, the second for a TV with a phone each
const I=d=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON={
  eye:I('<path d="M3 16C6.500 9.500 11 7 16 7s9.500 2.500 13 9c-3.500 6.500-8 9-13 9S6.500 22.500 3 16Z"/><circle cx="16" cy="16" r="4.200" fill="currentColor"/>'),
  ear:I('<path d="M9 12.500C9 7.800 12 4.500 16.200 4.500S23.500 7.800 23.500 12c0 5.200-5 6.300-5.500 10.200-.4 3.200-2.200 5.300-4.800 5.300-2.400 0-4.200-1.700-4.200-4"/><path d="M13.300 13c0-2 1.200-3.400 3-3.400s3 1.400 3 3.100c0 2.500-2.900 2.800-2.900 5"/>'),
  shout:I('<path d="M4 12.500v7h4.500L18 26V6L8.500 12.500Z" fill="currentColor"/><path d="M22.500 11.500c1.300 1.200 2 2.700 2 4.500s-.7 3.300-2 4.500M26 7.500c2.300 2.200 3.500 5 3.500 8.500s-1.200 6.300-3.500 8.500"/>'),
  hand:I('<path d="M9 17V7.200a2 2 0 0 1 4 0V14V5.200a2 2 0 0 1 4 0V14V6.200a2 2 0 0 1 4 0V15v-5a2 2 0 0 1 4 0v9.500c0 5-3.200 8.500-8 8.500-4 0-6-1.700-7.800-5L6 17.400c-1-2 1.500-3.200 3-1.400"/>'),
  tap:I('<rect x="8.500" y="3" width="15" height="26" rx="3.800"/><circle cx="16" cy="14.500" r="3.200" fill="currentColor"/><path d="M14 25h4"/>'),
  buzz:I('<path d="M4 24h24"/><path d="M7 24v-2.500h18V24"/><path d="M9 18a7 7 0 0 1 14 0Z" fill="currentColor"/><path d="M16 7V4M8 9.500 6 7.500M24 9.500l2-2"/>'),
  wheel:I('<circle cx="16" cy="17.500" r="10.500"/><path d="M16 7v21M5.500 17.500h21"/><path d="M12.800 2.500h6.400L16 7.500Z" fill="currentColor"/>'),
  four:I('<rect x="4" y="4" width="10.500" height="10.500" rx="3"/><rect x="17.500" y="4" width="10.500" height="10.500" rx="3" fill="currentColor"/><rect x="4" y="17.500" width="10.500" height="10.500" rx="3"/><rect x="17.500" y="17.500" width="10.500" height="10.500" rx="3"/>'),
  number:I('<path d="M12 5 9 27M23 5l-3 22M5.500 11.500h21M4.500 20.500h21"/>'),
  sort:I('<path d="M4.500 8h13M4.500 16h13M4.500 24h13"/><path d="M25 6v20M21.500 9.500 25 6l3.500 3.500M21.500 22.500 25 26l3.500-3.500"/>'),
  paint:I('<path d="M16 3.500c4.500 6 8 9.700 8 14.500a8 8 0 0 1-16 0c0-4.800 3.500-8.500 8-14.500Z" fill="currentColor"/>'),
  head:I('<rect x="6" y="3.500" width="20" height="9.500" rx="3" fill="currentColor"/><path d="M8.500 17c.4 6.500 3 11.500 7.500 11.500S23.100 23.500 23.500 17"/><path d="M12.800 19h.1M19.200 19h.1M13.500 23.500c1.600 1.300 3.400 1.300 5 0"/>'),
  lock:I('<path d="m6 17 7 7L26.500 9"/>'),
};
const FOUR=[['ear','Listen to the question'],['four','Pick one of the four'],['hand','Hold up that many fingers']], FOUR_TV=[['ear','Listen to the question'],['tap','Tap one on your phone'],['lock','Then lock it in']];
const loud=(icon,first,say='Shout out what it is')=>[[[icon,first],['shout',say],['paint','Then tap who got it']],[[icon,first],['buzz','Know it? Hit your buzzer'],['shout','Then say it out loud']]];
export const WHAT={
  scene:['Guess the story',...loud('eye','Watch the cast act')], film:['Guess the film',...loud('eye','Watch the cast act')], acts:['Guess the saying',...loud('eye','Watch the cast act')],
  saying:['Guess the saying',...loud('eye','Look at the pictures')], line:['Finish the line',...loud('ear','Hear how it starts','Shout out the rest')],
  tune:['Name the tune',...loud('ear','Listen to the tune','Shout early for more paint')], under:['Name the picture',...loud('eye','Watch the paint run off','Shout early for more paint')],
  pun:['Pick the punchline',[['ear','Listen to the joke'],...FOUR.slice(1)],[['ear','Listen to the joke'],...FOUR_TV.slice(1)]],
  odd:['Spot the odd one out',[['eye','Look at all four'],['four','Find the one that doesn’t fit'],FOUR[2]],[['eye','Look at all four'],['tap','Tap the one that doesn’t fit'],FOUR_TV[2]]],
  close:['Guess the number',[['ear','Listen to the question'],['number','Everybody guesses a number'],['paint','The nearest gets the paint']],[['ear','Listen to the question'],['number','Type a guess on your phone'],['paint','The nearest gets the paint']]],
  order:['Put four things in order',[['tap','Take turns with the phone'],['sort','Drag them into order'],['paint','Get it right for paint']],[['tap','Take turns on your phones'],['sort','Tap them in the right order'],['paint','Get it right for paint']]],
  pot:['Spin for your subject',[['wheel','One of you spins the wheel'],['four','Then everybody answers'],['paint','Your own question pays double']]],
  '':['Pick the right answer',FOUR,FOUR_TV],
};
export const whatOf=k=>(WHAT[k]||WHAT[''])[0], stepsOf=(k,tv)=>{ const w=WHAT[k]||WHAT['']; return tv&&w[2]||w[1]; };
export const stepsHtml=L=>`<ol class="steps">${L.map(([i,t],n)=>`<li style="--d:${n}">${ICON[i]}<span>${t}</span></li>`).join('')}</ol>`;
export { ICON };
