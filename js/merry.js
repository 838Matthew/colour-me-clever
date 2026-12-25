// From Christmas Eve to Twelfth Night: paper hats, and a cracker to pull at the end of a game.
export const festive=(d=new Date())=>{ const m=d.getMonth(), n=d.getDate(); return m===11&&n>=24||m===0&&n<=6; };

// The Christmas switch: Christmas questions in the quizzes, Christmas cards in the party games. It starts switched on for the three big days,
// it's there to be flicked until Twelfth Night, and then it's put away with the decorations
export const makeYule=store=>({
  get here(){ return festive(); },
  get on(){ if(!festive()) return false; const d=new Date(), s=store.get('yule',null); return s&&s[0]===season(d)?s[1]:d.getMonth()===11&&d.getDate()<=26; },
  set(v){ store.set('yule',[season(new Date()),!!v]); }
});
export const yuleSwitch=(yule,words)=>yule.here?`<button class="yule press" role="switch" aria-checked="${yule.on}" data-yule data-snd="none"><i aria-hidden="true"></i><span>${words}</span></button>`:'';
const season=d=>d.getFullYear()-(d.getMonth()<6?1:0);

const JOKES=[
  ['What do snowmen have for breakfast?','Snowflakes.'],
  ['What do you get if you cross a snowman with a vampire?','Frostbite.'],
  ['Why did the elf go to the doctor?','He had low elf-esteem.'],
  ['What did Adam say the day before Christmas?','It’s Christmas, Eve.'],
  ['What do you call a snowman with a six-pack?','The abdominal snowman.'],
  ['Why was the turkey asked to join the band?','It was the only one with drumsticks.'],
  ['How does Good King Wenceslas like his pizza?','Deep pan, crisp and even.'],
  ['What goes “Oh, oh, oh”?','Father Christmas walking backwards.'],
  ['Why is a broken drum the best present you can get?','You can’t beat it.'],
  ['Why couldn’t anyone afford Dasher and Dancer?','They were two deer.'],
  ['What do you get if you cross Father Christmas with a duck?','A Christmas quacker.'],
  ['What do elves learn at school?','The elf-abet.'],
  ['What do monkeys sing at Christmas?','Jungle bells.'],
  ['Where do snowmen go to dance?','A snowball.'],
  ['Who beat Scrooge at football?','The ghost of Christmas passed.'],
  ['What did the stamp say to the Christmas card?','Stick with me and we’ll go places.'],
  ['Why are Christmas trees so bad at knitting?','They keep dropping their needles.'],
  ['What did the thief get for stealing an Advent calendar?','Twenty-four days.'],
  ['Who is Father Christmas’s favourite singer?','Elf-is Presley.'],
  ['What do you call an old snowman?','Water.'],
  ['What does Father Christmas ride when the sleigh’s being mended?','A Holly Davidson.'],
  ['Which carol do they sing in the desert?','O camel ye faithful.'],
  ['Who hides in the baker’s at Christmas?','A mince spy.'],
  ['What’s missing from the Christmas alphabet?','The L. Noel, noel.'],
  ['What’s red and smells of blue paint?','Red paint.'],
  ['What happened when the red ship hit the blue ship?','Everybody was marooned.'],
  ['Why did the painting go to prison?','It was framed.'],
  ['What happened to the burglar who stole the red paint?','Caught red-handed.'],
  ['What colour is the wind?','Blew.'],
  ['What’s brown and sticky?','A stick.'],
  ['What did one wall say to the other?','I’ll meet you at the corner.'],
  ['Why did the scarecrow get a prize?','He was outstanding in his field.'],
  ['What do you call a reindeer with cotton wool in his ears?','Anything you like. He can’t hear you.'],
  ['What did the beaver say to the Christmas tree?','Nice gnawing you.'],
  ['Why does Father Christmas have three gardens?','So he can hoe, hoe, hoe.'],
  ['What do you get if you eat Christmas decorations?','Tinselitis.'],
  ['Where does Father Christmas stay on holiday?','In a ho-ho-hotel.'],
  ['What kind of motorbike goes “Moo”?','A cow-asaki.'],
  ['What’s a penguin’s favourite relative?','Aunt Arctica.'],
  ['What do you call a penguin in the desert?','Lost.'],
  ['Why did the gingerbread man go to the doctor?','He was feeling crumby.'],
  ['What’s orange and sounds like a parrot?','A carrot.'],
  ['What’s the best thing to put into a Christmas cake?','Your teeth.'],
  ['What did the big candle say to the little candle?','I’m going out tonight.'],
  ['What do you call a train loaded with toffee?','A chew chew train.'],
  ['Why did the teddy bear say no to Christmas pudding?','He was stuffed.'],
  ['Why don’t polar bears eat penguins?','They can’t get the wrappers off.'],
  ['What do you call a fish with no eyes?','Fsh.'],
  ['What do you call a bee that can’t make up its mind?','A maybe.'],
  ['How do you make a sausage roll?','Push it.'],
  ['Why was the maths book sad?','It had too many problems.'],
  ['What did the sea say to the sand?','Nothing. It just waved.'],
  ['What do you call a dinosaur that’s asleep?','A dino-snore.'],
  ['Why did the bicycle fall over?','It was two-tyred.'],
  ['What do you give a sick lemon?','Lemon aid.'],
  ['Which side of a turkey has the most feathers?','The outside.'],
  ['What do you call cheese that isn’t yours?','Nacho cheese.'],
  ['What did the paint say to the wall?','I’ve got you covered.'],
  ['Why was the paintbrush late?','It got caught up at the last stroke.'],
  ['What’s green and goes up and down?','A sprout in a lift.'],
];

// two tugs, a snap, and the joke falls out. A bag of jokes: none comes round again until they've all been told
export function cracker({sheet,onTap,$,Sound,store,bang}){
  const next=()=>{ let told=store.get('jokes',[]); if(told.length>=JOKES.length) told=[]; const left=JOKES.map((_,i)=>i).filter(i=>!told.includes(i)), i=left[Math.floor(Math.random()*left.length)]; store.set('jokes',[...told,i]); return JOKES[i]; };
  return sheet(`<div class="crk"><img src="img/cracker.webp" alt="" draggable="false"><img src="img/cracker.webp" alt="" draggable="false"></div><div class="slip"><h2></h2><p></p></div><button class="go press" data-tell><span>Go on, then</span></button><button class="alt glass press" data-stop><span>That’s enough</span></button>`,(el,close)=>{
    const box=$('.crk',el), slip=$('.slip',el), q=$('h2',slip), a=$('p',slip), tell=$('[data-tell]',el), say=$('span:last-child',tell); let told=false, busy=false;
    const pull=()=>{ const [Q,A]=next(); busy=true; told=false; tell.disabled=true; box.classList.remove('gone'); slip.classList.remove('out','told'); void box.offsetWidth; box.classList.add('tug'); Sound.play('tug');
      setTimeout(()=>{ if(!box.isConnected) return; box.classList.replace('tug','gone'); Sound.play('snap'); bang(); q.textContent=Q; a.textContent=A; say.textContent='Go on, then'; slip.classList.add('out'); },950); setTimeout(()=>{ busy=false; tell.disabled=false; },1500); };
    onTap(tell,()=>{ if(busy) return; if(!told){ told=true; slip.classList.add('told'); Sound.play('groan'); say.textContent='Pull another'; } else pull(); }); onTap($('[data-stop]',el),()=>close(1)); pull(); });
}
