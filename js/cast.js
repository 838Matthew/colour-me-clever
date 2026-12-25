// The cast. c = their colour on screen; p = the paint itself where the lights would shift it; deep = the same paint in shadow; on = lettering that reads on that paint;
// ink = colour of the painted face once the paint has covered it. metal = metallic paint.
export const CAST = [
  { id:'cherry',  name:'Cherry Picker',   hue:'Cherry red',c:'#E8202C', deep:'#80060F', on:'#FFFFFF', ink:'#260203' },
  { id:'terry',   name:'Terry Cotta',     hue:'Terracotta',c:'#D3552E', p:'#C4451F', deep:'#6E2411', on:'#FFFFFF', ink:'#2B0C04' },
  { id:'clem',    name:'Clem N. Tyne',    hue:'Clementine',c:'#FF8010', p:'#FF6400', deep:'#A04200', on:'#2B1000', ink:'#2B1000' },
  { id:'amber',   name:'Amber Lance',     hue:'Amber',     c:'#FFAE0A', p:'#FF9600', deep:'#A45F00', on:'#2B1800', ink:'#2B1800' },
  { id:'goldie',  name:'Goldie Lox',      hue:'Gold',      c:'#E3A72B', deep:'#80520A', on:'#271700', ink:'#271700', metal:1 },
  { id:'lemmy',   name:'Lemmy Nade',      hue:'Lemon',     c:'#FFCB05', p:'#FFE21A', deep:'#A06A00', on:'#2B2000', ink:'#2B2000' },
  { id:'lime',    name:'Lime Light',      hue:'Lime',      c:'#A5DC16', deep:'#4F7400', on:'#152000', ink:'#152000' },
  { id:'olive',   name:'Olive R. Twist',  hue:'Olive',     c:'#8E9C12', deep:'#434C02', on:'#FFFFFF', ink:'#1A1D00' },
  { id:'aqua',    name:'Aqua Duct',       hue:'Turquoise', c:'#10B9AE', deep:'#045C58', on:'#00231F', ink:'#00231F' },
  { id:'sky',     name:'Sky Scraper',     hue:'Sky blue',  c:'#38B2F8', deep:'#0A5E99', on:'#00223A', ink:'#00223A' },
  { id:'navy',    name:'Navy Gator',      hue:'Navy',      c:'#1B3A9E', deep:'#081644', on:'#FFFFFF', ink:'#EEF2FF' },
  { id:'vi',      name:"Vi O'Lynn",       hue:'Violet',    c:'#7B3BE2', deep:'#360D80', on:'#FFFFFF', ink:'#F4EEFF' },
  { id:'rosie',   name:'Rosie Lee',       hue:'Rose pink', c:'#FF8DB4', p:'#FF78A8', deep:'#B0375F', on:'#3A0A1B', ink:'#3A0A1B' },
  { id:'tickled', name:'Tickled Pink',    hue:'Candy pink',c:'#FFB0D0', deep:'#BC4C7E', on:'#3D0A24', ink:'#3D0A24' },
  { id:'maroon',  name:'Maroon Ed',       hue:'Maroon',    c:'#96133A', deep:'#430216', on:'#FFFFFF', ink:'#FFEFF3' },
  { id:'chess',   name:'Chess Nutt',      hue:'Chestnut',  c:'#97371A', deep:'#481303', on:'#FFFFFF', ink:'#250900' },
  { id:'umber',   name:'Umber Ella',      hue:'Umber',     c:'#80502C', deep:'#3A200B', on:'#FFFFFF', ink:'#1E0D02' },
  { id:'coco',    name:'Coco Nutt',       hue:'Cocoa',     c:'#4E2F1D', deep:'#201007', on:'#FFFFFF', ink:'#FFF1E2' },
  { id:'jett',    name:'Jett Lagg',       hue:'Jet black', c:'#1D1D25', deep:'#050508', on:'#FFFFFF', ink:'#FFFFFF' },
  { id:'earl',    name:'Earl Grey',       hue:'Grey',      c:'#8494AD', deep:'#3A475E', on:'#0E1420', ink:'#0E1420' },
  { id:'silver',  name:'Silver Lining',   hue:'Silver',    c:'#C9D0DA', deep:'#626B78', on:'#141A24', ink:'#141A24', metal:1 },
  { id:'ivory',   name:'Ivory Tower',     hue:'Ivory',     c:'#F8F1E1', deep:'#A89A7E', on:'#2A2418', ink:'#2A2418' },
];
export const castById = Object.fromEntries(CAST.map(c => [c.id, c]));
