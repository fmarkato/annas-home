/* ===== Anna's Home — game data ===== */
const COAT={
  ginger:{label:'ginger',b:'#ef9f55',l:'#f9c78e',d:'#cf7a35',ch:'#fbe3c4',mz:'#fbe8cf',st:'#c8682a',i:['#b6dd7c','#5f9b3b'],p:'tabby'},
  grey:{label:'grey',b:'#a3abb5',l:'#c8ced5',d:'#7b838e',ch:'#dfe3e8',mz:'#e6e9ed',i:['#f6d36a','#cf8f27'],p:'solid'},
  mamos:{label:'grey tabby',b:'#94918b',l:'#bdbab3',d:'#67645e',ch:'#e7e3dc',mz:'#efece6',st:'#46433e',br:'#a87b58',i:['#b5df86','#4f8f3a'],p:'tabby'},
  black:{label:'black',b:'#3b3641',l:'#5d5666',d:'#25212b',ch:'#3b3641',mz:'#4c4653',i:['#f3d46d','#c8982d'],p:'solid',dark:1},
  nami:{label:'black and white',b:'#3b3641',l:'#5d5666',d:'#25212b',ch:'#fbf8f3',mz:'#fbf8f3',i:['#f5d45a','#c98f22'],p:'tux',dark:1,face:'mask',paws:{near:'#fbf8f3',far:'#fbf8f3',back:'#fbf8f3'},legW:'far',tip:'#fbf8f3'},
  tux:{label:'black and white',b:'#3b3641',l:'#5d5666',d:'#25212b',ch:'#fbf8f3',mz:'#fbf8f3',i:['#c2e37e','#6e9e3a'],p:'tux',dark:1},
  calico:{label:'calico',b:'#fbf6ef',l:'#ffffff',d:'#e0d6c9',ch:'#fffdf9',mz:'#fffdf9',i:['#b6dd7c','#5f9b3b'],p:'calico'},
  tabby:{label:'brown tabby',b:'#b48a63',l:'#d8b48e',d:'#8a6446',ch:'#e9d6bf',mz:'#efe1cf',st:'#6d4b32',i:['#c8e07e','#7f9a3a'],p:'tabby'},
  cream:{label:'cream',b:'#f0dcbc',l:'#fbefd9',d:'#d6bd96',ch:'#fbf2e2',mz:'#fdf6ea',i:['#f3c26a','#c78a2e'],p:'solid'},
  white:{label:'snow-white',b:'#faf7f2',l:'#ffffff',d:'#dcd4ca',ch:'#ffffff',mz:'#ffffff',i:['#a8dcf5','#4c95c8'],p:'solid'},
  gingerwhite:{label:'ginger and white',b:'#ef9f55',l:'#f9c78e',d:'#cf7a35',ch:'#fbf8f3',mz:'#fbf8f3',i:['#f2d36a','#c98f27'],p:'tux'},
  darkginger:{label:'dark ginger tabby',b:'#c9652b',l:'#e08a4a',d:'#9c4a1c',ch:'#f2c9a0',mz:'#f5d6b5',st:'#7d3612',i:['#9fd7e8','#3f8fb0'],p:'tabby'},
  silver:{label:'silver tabby',b:'#c9ccd1',l:'#e2e4e8',d:'#9aa0a8',ch:'#f1f2f4',mz:'#f4f5f7',st:'#5e646c',i:['#b5df86','#4f8f3a'],p:'tabby'},
  blue:{label:'blue-grey',b:'#6f7b8c',l:'#8f9aaa',d:'#545e6d',ch:'#9ca6b4',mz:'#a8b1bd',i:['#f5c25a','#c9862a'],p:'solid'},
  greywhite:{label:'grey and white',b:'#a3abb5',l:'#c8ced5',d:'#7b838e',ch:'#fbf8f3',mz:'#fbf8f3',i:['#a8dcf5','#4c95c8'],p:'tux'},
  brownwhite:{label:'brown tabby and white',b:'#b48a63',l:'#d8b48e',d:'#8a6446',ch:'#fbf8f3',mz:'#fbf8f3',i:['#f3d46d','#c8982d'],p:'tux'},
  cinnamon:{label:'cinnamon',b:'#9a6a4c',l:'#b98a6a',d:'#74492f',ch:'#c9a184',mz:'#d6b399',i:['#c8e07e','#7f9a3a'],p:'solid'},
  siam:{label:'Siamese',b:'#f3e7d3',l:'#fbf3e6',d:'#d9c5a8',ch:'#fbf3e6',mz:'#f3e7d3',pt:'#5c483d',i:['#a8dcf5','#4c95c8'],p:'points'}};
const RANDOM_COATS=['ginger','grey','black','tux','calico','tabby','cream','white','siam','gingerwhite','darkginger','silver','blue','greywhite','brownwhite','cinnamon'];
/* coats that look alike count as one family, so new cats avoid looking like ones she already has */
const COAT_FAMILY={ginger:'ginger',darkginger:'ginger',grey:'grey',blue:'grey',black:'black',tux:'bw',nami:'bw',tabby:'brown',cinnamon:'brown',cream:'cream',white:'white',silver:'silver',mamos:'silver'};
/* when two cats share a coat, the newer one switches to a clearly different sibling */
const COAT_ALT={ginger:['gingerwhite','darkginger'],grey:['greywhite','blue','silver'],black:['tux','blue'],tux:['greywhite','black'],tabby:['brownwhite','cinnamon'],cream:['gingerwhite','white'],white:['cream','greywhite'],calico:['brownwhite','gingerwhite'],siam:['white','cream'],gingerwhite:['darkginger','ginger'],darkginger:['gingerwhite','ginger'],silver:['grey','greywhite'],blue:['grey','greywhite'],greywhite:['grey','blue'],brownwhite:['tabby','cinnamon'],cinnamon:['tabby','brownwhite']};
const NAMES=['Mochi','Biscuit','Pumpkin','Luna','Olive','Pudding','Socks','Peaches','Pepper','Noodle','Mango','Clover','Toffee','Bean','Hazel','Miso','Waffles','Juniper','Marshmallow','Ziggy','Sesame','Fig','Pistachio','Kiwi'];

/* ---- traits ---- */
const TRAITS={
  shy:{label:'Shy',home:'Likes hiding spots and quiet corners.',hints:['It watches you from behind the flowerpot, ready to bolt.','Every time you move, it shrinks back a little.','Its ears swivel at every sound.'],learn:'Slow and gentle is the way with this one. It\'s shy.'},
  foodie:{label:'Foodie',home:'Always hungry. Always.',hints:['Its nose keeps twitching toward your kitchen.','It\'s staring very hard at your pocket. Is that where the treats live?','It licks its lips when it sees you.'],learn:'The way to this cat\'s heart is through its stomach. It\'s a foodie.'},
  playful:{label:'Playful',home:'Zoomies, toys, and pouncing on shadows.',hints:['Its tail twitches at a leaf blowing past.','It pounces on a shadow, then pretends nothing happened.','It bats at a dangling thread on your sleeve.'],learn:'This one wants to play! It\'s playful.'},
  cuddly:{label:'Cuddly',home:'Loves laps, pets and being near Anna.',hints:['It rubs its cheek against the doorframe, purring.','It flops over and shows you its belly.','It leans against your leg for a second.'],learn:'This cat just wants affection. It\'s cuddly.'},
  proud:{label:'Proud',home:'Likes high perches and doing things on its own terms.',hints:['It sits very upright, like it owns the street.','It gives you a slow, unimpressed blink.','It turns its back on you, but keeps one ear pointed your way.'],learn:'This one wants respect, not fuss. It\'s proud.'},
  outgoing:{label:'Outgoing',home:'Loves adventures outside and often asks to go out.',hints:['It keeps glancing at the street, like it has places to be.','Its paws are a little muddy. It has clearly been exploring.','It sniffs the breeze with great interest.'],learn:'This cat loves the outdoors. It\'s outgoing.'}};

/* ---- adoption choices ---- */
const CHOICES=[
  {k:'catnip',t:'Offer a sprig of catnip from the garden',need:'catnip',base:16,m:{playful:26,outgoing:14,proud:-6},ok:'It rolls around in the catnip, purring like a little engine.',no:'It sniffs the catnip, sneezes, and walks off.'},
  {k:'wait',t:'Sit down quietly and wait',base:18,m:{shy:22,proud:10,playful:-6},ok:'It inches a little closer.',no:'It loses interest and looks away.'},
  {k:'treat',t:'Offer a treat from your hand',need:'treats',base:14,m:{foodie:30,shy:-8},ok:'Crunch! It eats it right out of your hand.',no:'It sniffs your hand, then backs off.'},
  {k:'bowl',t:'Put down a little bowl of food',need:'food',base:16,m:{foodie:20,shy:10},ok:'It creeps up and eats every crumb.',no:'It ignores the bowl completely.'},
  {k:'wand',t:'Wiggle the wand toy',need:'wand',base:10,m:{playful:34,proud:-8},ok:'Pounce! It can\'t resist the feather.',no:'It watches the toy with deep disdain.'},
  {k:'talk',t:'Talk to it softly',base:15,m:{cuddly:16,shy:10},ok:'Its ears soften as you talk.',no:'It doesn\'t seem impressed by your voice.'},
  {k:'pet',t:'Reach out to pet it',base:8,m:{cuddly:34,shy:-26,proud:-16},ok:'It pushes its head into your hand, purring.',no:'Too much, too soon. It flinches away.'},
  {k:'ignore',t:'Politely pretend not to notice it',base:10,m:{proud:30,shy:12,cuddly:-10},ok:'Curious now, it comes over to inspect you.',no:'It wanders off, a little offended.'},
  {k:'blink',t:'Give it a slow, friendly blink',base:16,m:{proud:16,shy:14},ok:'It slow-blinks back. A cat compliment!',no:'It just stares.'},
  {k:'string',t:'Drag a bit of string along the floor',base:12,m:{playful:26,shy:-4},ok:'It stalks the string, wiggles, and leaps!',no:'It yawns at the string.'}];

const EVENTS={
  wander:{title:'Someone wandered in',text:c=>`A curious ${lab(c)} cat slipped in through the open window and is sniffing your plants.`},
  rescue:{title:'Tiny meows outside',text:c=>`A ${lab(c)} kitten is stuck in the drainpipe by the garden, and it sounds scared.`},
  shelter:{title:'A call from the shelter',named:1,text:c=>`The shelter has a ${lab(c)} cat called ${esc(c.name)} who needs a quiet home. You go to visit.`},
  stray:{title:'A watcher at the door',text:c=>`A scruffy ${lab(c)} cat has been sitting outside your door every evening this week.`},
  snow:{title:'Caught in the snow',text:c=>`It's snowing hard, and a shivering ${lab(c)} cat is sheltering under your window ledge.`}};

/* ---- shop ---- */
const FOOD_TIERS=[{k:'basic',name:'Kibble',price:12,desc:'5 meals. Fills them up, nothing fancy.'},{k:'premium',name:'Premium food',price:30,desc:'5 meals. Keeps cats full longer and happier.'},{k:'gourmet',name:'Gourmet wet food',price:55,desc:'5 meals. Pure joy in a bowl. Big happiness boost.'}];
const LITTER_TIERS=[{k:'basic',name:'Basic clay litter',price:10,desc:'3 refills. Each fill lasts 6 trips.'},{k:'clumping',name:'Clumping litter',price:25,desc:'3 refills. Each fill lasts 9 trips.'},{k:'premium',name:'Premium litter',price:45,desc:'3 refills. Each fill lasts 14 trips, and cats love it.'}];
const ITEMS=[
  {id:'litter2',tab:'cats',name:'Second litter box',desc:'Each box serves about 2 cats.',price:50,box:'92 274 36 24'},
  {id:'wand',tab:'cats',name:'Feather wand toy',desc:'Playful cats love it. Helps win over playful strays.',price:35,box:'0 0 30 30',use:'d-wand'},
  {id:'basket',tab:'cats',name:'Blanket basket',desc:'+1 room for a cat. Great for naps.',price:30,room:1,box:'124 262 52 26'},
  {id:'bed',tab:'cats',name:'Pink cat bed',desc:'+1 room for a cat.',price:60,room:1,box:'398 256 64 26'},
  {id:'post',tab:'cats',name:'Scratching post',desc:'A toy cats love. Raises happiness.',price:45,box:'16 214 48 62',toy:1},
  {id:'cushion',tab:'cats',name:'Window cushion',desc:'+1 room. Prime snow-watching seat.',price:50,room:1,box:'398 106 52 26'},
  {id:'tree',tab:'cats',name:'Cat tree',desc:'+2 room. Perches for proud cats. A toy too.',price:140,room:2,box:'478 88 64 132',toy:1},
  {id:'pouf',tab:'cats',name:'Knitted pouf',desc:'+1 room. A squishy nap spot by the couch.',price:40,room:1,box:'172 220 38 28'},
  {id:'tunnel',tab:'cats',name:'Crinkle tunnel',desc:'A toy. Cats zoom straight through it.',price:55,toy:1,box:'268 246 64 32'},
  {id:'feeder',tab:'cats',name:'Bird feeder',desc:'Hangs outside the window. Birds visit and cats stare.',price:60,toy:1,box:'436 50 30 44'},
  {id:'rug',tab:'home',name:'Braided rug',desc:'Soft and warm under paws.',price:50,box:'200 236 200 52',decor:1},
  {id:'plant',tab:'home',name:'Monstera',desc:'A little green in the corner.',price:35,box:'482 228 66 72',decor:1},
  {id:'lights',tab:'home',name:'Fairy lights',desc:'They glow in the evening.',price:55,box:'0 8 180 28',decor:1},
  {id:'lamp',tab:'home',name:'Reading lamp',desc:'Warm light once it gets dark.',price:65,box:'50 80 48 130',decor:1},
  {id:'art',tab:'home',name:'Cat painting',desc:'A portrait of a very good cat.',price:70,box:'118 32 80 64',decor:1},
  {id:'clock',tab:'home',name:'Kitty wall clock',desc:'Tells the real time.',price:45,box:'220 46 32 40',decor:1},
  {id:'hplant',tab:'home',name:'Hanging plant',desc:'Trailing leaves from the ceiling.',price:40,box:'88 0 34 96',decor:1},
  {id:'shelf',tab:'home',name:'Bookshelf',desc:'Books, a plant, a little cat statue.',price:90,box:'2 66 70 142',decor:1}];

/* ---- Zoomies ---- */
const CLAYS=[
  {k:'blue',name:'Powder blue',c:'#a9c6e8',price:6},{k:'sage',name:'Sage',c:'#9cc9a4',price:6},{k:'peach',name:'Peach',c:'#f6c39b',price:6},{k:'pink',name:'Pastel pink',c:'#f5c2cb',price:6},
  {k:'mustard',name:'Mustard',c:'#f2cf5b',price:6},{k:'cream',name:'Cream',c:'#f4ede0',price:6},{k:'terra',name:'Terracotta',c:'#c8644a',price:6},{k:'olive',name:'Olive',c:'#7d8f52',price:6},
  {k:'lav',name:'Lavender',c:'#c9b6e6',price:6},{k:'mint',name:'Mint',c:'#bfe6d6',price:6},{k:'coral',name:'Coral',c:'#f08c7a',price:6},{k:'sky',name:'Sky blue',c:'#8ec9ee',price:6},{k:'black',name:'Licorice black',c:'#3a3640',price:6},{k:'white',name:'Snow white',c:'#fbf9f5',price:6},
  {k:'brick',name:'Brick red',c:'#9e3b36',price:12,prem:1},{k:'turq',name:'Turquoise',c:'#3aa3d8',price:12,prem:1},{k:'gcream',name:'Speckled cream',c:'#efe9de',price:12,prem:1,speck:1},{k:'gsage',name:'Speckled sage',c:'#8fa978',price:12,prem:1,speck:1},{k:'navy',name:'Midnight navy',c:'#34497a',price:12,prem:1},{k:'gold',name:'Gold shimmer',c:'#e7c46a',price:14,prem:1,gold:1}];
const TECHS=[
  {k:'plain',name:'Plain and simple',price:0,bonus:0,val:0,time:0,desc:'Smooth matte clay.'},
  {k:'emboss',name:'Embossing tools',price:50,bonus:5,val:4,time:15,desc:'Press veins and lines into the clay.'},
  {k:'stamp',name:'Radial stamp set',price:80,bonus:8,val:6,time:20,desc:'Pretty stamped sunbursts.'},
  {k:'folk',name:'Blue paint and brushes',price:110,bonus:12,val:9,time:30,desc:'Hand-painted blue summer patterns on white clay.'},
  {k:'floral',name:'Floral transfer sheets',price:150,bonus:12,val:11,time:30,desc:'Retro flower prints.'},
  {k:'terrazzo',name:'Terrazzo chips',price:100,bonus:8,val:7,time:20,desc:'Colourful chips pressed into the clay.'},
  {k:'marble',name:'Marbling',price:130,bonus:10,val:9,time:25,desc:'Swirl your clays together.'},
  {k:'goldleaf',name:'Gold leaf flakes',price:180,bonus:14,val:13,time:35,desc:'Little flakes of gold. Very fancy.'},
  {k:'pressed',name:'Pressed pansies',price:0,garden:1,bonus:12,val:10,time:20,desc:'Real pressed flowers from your garden. Uses one per batch.'},
  {k:'glow',name:'Glow-in-the-dark powder',price:220,bonus:15,val:14,time:40,desc:'They glow in the dark! Spooky-cute.'}];
const SHAPES=[
  {k:'stud',name:'Round',lvl:1,cx:0,builds:['stud']},{k:'flower',name:'Flower',lvl:1,cx:3,builds:['stud']},{k:'blob',name:'Pebble',lvl:1,cx:1,builds:['stud','drop']},{k:'daisy',name:'Daisy',lvl:1,cx:3,builds:['stud']},
  {k:'heart',name:'Heart leaf',lvl:2,cx:4,builds:['stud']},{k:'tear',name:'Teardrop',lvl:2,cx:4,builds:['stud','drop']},{k:'paw',name:'Paw print',lvl:2,cx:4,builds:['stud']},
  {k:'cat',name:'Kitty face',lvl:3,cx:5,builds:['stud','drop']},{k:'cloud',name:'Cloud',lvl:3,cx:3,builds:['stud','drop']},
  {k:'moon',name:'Crescent moon',lvl:4,cx:4,builds:['stud','drop']},{k:'donut',name:'Wobbly donut',lvl:4,cx:4,builds:['stud','drop','link']},
  {k:'leaf',name:'Monstera leaf',lvl:5,cx:5,builds:['drop']},{k:'fish',name:'Little fish',lvl:5,cx:5,builds:['drop']},
  {k:'mushroom',name:'Mushroom',lvl:6,cx:6,builds:['stud','drop']},{k:'arch',name:'Arch',lvl:7,cx:5,builds:['drop']},
  {k:'rainbow',name:'Rainbow',lvl:8,cx:7,builds:['stud','drop','link']},
  {k:'star',name:'Christmas star',lvl:1,cx:4,builds:['stud','drop'],season:12},{k:'ghost',name:'Ghost',lvl:1,cx:5,builds:['stud'],season:10}];
/* design choice: how much she plans the shapes. Playing around gives the best chance of a lovely result */
const ZDESIGN=[
  {k:'insp',name:'Inspiration',q:6,desc:'Play around with any shape you know. Best chance of a lovely surprise.'},
  {k:'theme',name:'A theme',q:0,desc:'Shapes from one collection.'},
  {k:'one',name:'One shape',q:-8,desc:'Exactly the shape you pick, with a little less magic.'}];
const ZTHEMES=[
  {k:'classic',name:'Classics',shapes:['stud','blob','tear','arch','donut']},
  {k:'bloom',name:'Flowers & leaves',shapes:['flower','daisy','heart','leaf','mushroom']},
  {k:'critters',name:'Little critters',shapes:['cat','paw','fish','ghost']},
  {k:'sky',name:'Sky & weather',shapes:['moon','cloud','rainbow','star']}];
/* bake lengths: she picks how long; longer bakes make more pairs and pay a little more per clay block */
const BAKES=[
  {k:'quick',name:'Quick',min:180,max:240,n:2,mult:1,qb:0,desc:'3 to 4 minutes. 2 pairs.'},
  {k:'medium',name:'Medium',min:3600,max:7200,n:3,mult:1.15,qb:4,desc:'1 to 2 hours. 3 pairs, a little nicer.'},
  {k:'long',name:'Overnight',min:21600,max:28800,n:4,mult:1.3,qb:8,desc:'6 to 8 hours. 4 pairs, the best value.'}];
const QUALITY=[{name:'Rough',mult:.6,stars:1},{name:'Good',mult:1,stars:2},{name:'Lovely',mult:1.6,stars:3},{name:'Masterpiece',mult:2.6,stars:4}];
const LEVELS=[0,80,220,420,700,1050,1500,2100,2900,3900];

/* ---- Pen Pals ---- */
const RARITY={common:{name:'Common',col:'#9fb3a6',w:60,pts:1,cost:6},rare:{name:'Rare',col:'#7d9ad1',w:28,pts:2,cost:10},ultra:{name:'Ultra rare',col:'#b47fd6',w:10,pts:4,cost:16},legend:{name:'Legendary',col:'#e8a23a',w:2,pts:8,cost:30}};
const PENS=[
  {id:'bunny',name:'Bunny',r:'common',s:'Some bunny loves you',bc:'#f7e9ee',pat:'dots',pc:'#f2b8c6',tc:'#c9748a'},
  {id:'bear',name:'Honey Bear',r:'common',s:'Beary nice day',bc:'#a8775a',pat:'none',tc:'#fbe8cf'},
  {id:'chick',name:'Chick',r:'common',s:'Little peep',bc:'#fff1b0',pat:'dots',pc:'#ffd65a',tc:'#c99a2a'},
  {id:'frog',name:'Frog',r:'common',s:'Hoppy thoughts',bc:'#8fcf8a',pat:'dots',pc:'#6fb46c',tc:'#2f6a35'},
  {id:'penguin',name:'Penguin',r:'common',s:'Chill out',bc:'#2c3550',pat:'snow',pc:'#ffffff',tc:'#cfe3ff'},
  {id:'hamster',name:'Hamster',r:'common',s:'Snack o\'clock',bc:'#f3d2a8',pat:'stripes',pc:'#e9b98a',tc:'#9a6a3a'},
  {id:'duck',name:'Duckling',r:'common',s:'Just ducky',bc:'#9fd3ef',pat:'waves',pc:'#ffffff',tc:'#2f6c9a'},
  {id:'fox',name:'Fox',r:'common',s:'Clever cookie',bc:'#f08a4b',pat:'none',tc:'#fff3e6'},
  {id:'panda',name:'Panda',r:'rare',s:'Bamboo-tiful',bc:'#ffffff',pat:'bamboo',pc:'#8fcf8a',tc:'#2c2c2c'},
  {id:'llama',name:'Llama',r:'rare',s:'Llama hug',bc:'#f9f3e8',pat:'stripes',pc:'#f4a3b4',tc:'#8a5a8a'},
  {id:'koala',name:'Koala',r:'rare',s:'Hold on tight',bc:'#b9c1c9',pat:'leaves',pc:'#8fbf9a',tc:'#3c4650'},
  {id:'owl',name:'Owl',r:'rare',s:'Night owl',bc:'#4a4277',pat:'stars',pc:'#ffd58a',tc:'#ffe9b8'},
  {id:'sloth',name:'Sloth',r:'rare',s:'Slow and steady',bc:'#c3e2c0',pat:'leaves',pc:'#8fbf9a',tc:'#4b6a48'},
  {id:'dino',name:'Dino',r:'rare',s:'Rawr means love',bc:'#9bd17b',pat:'spots',pc:'#7bb85c',tc:'#2f5a25'},
  {id:'bcat',name:'Lucky Cat',r:'ultra',s:'Lucky cat',bc:'#2a2630',pat:'stars',pc:'#f3d46d',tc:'#f3d46d',coat:'black'},
  {id:'gcat',name:'Ginger Cat',r:'ultra',s:'Purrfect',bc:'#ffe2c4',pat:'paws',pc:'#ef9f55',tc:'#b5602a',coat:'ginger'},
  {id:'axo',name:'Axolotl',r:'ultra',s:'Smile anyway',bc:'#bde6f2',pat:'bubbles',pc:'#ffffff',tc:'#c9748a'},
  {id:'uni',name:'Unicorn',r:'ultra',s:'Totally magic',bc:'#f6eefc',pat:'rainbow',pc:'',tc:'#a46ac8'},
  {id:'mamos',name:'Mamos',r:'legend',s:'Snack, please?',bc:'#cfd3d8',pat:'fish',pc:'#a87b58',tc:'#5a5f66',coat:'mamos'},
  {id:'nami',name:'Nami',r:'legend',s:'Zoomies!',bc:'#fbf8f3',pat:'paws',pc:'#3b3641',tc:'#3b3641',coat:'tux'}];
const PEN_COST=25;

/* ---- Christmas box ---- */
const DECOS=[
  {k:'xtree',name:'Christmas tree',desc:'Lights, ornaments and presents in the corner.'},
  {k:'stockings',name:'Stockings',desc:'One for each cat, hung on the mantel.'},
  {k:'garland',name:'Garland and wreath',desc:'Greenery and berries over the fireplace.'},
  {k:'flakes',name:'Window snowflakes',desc:'Paper snowflakes on the glass.'},
  {k:'hats',name:'Santa hats',desc:'Tiny hats for every cat. They tolerate it.'}];

/* ---- home styles ---- */
const STYLES={
  wall:{name:'Wallpaper',opts:[
    {k:'peach',name:'Peach blossom',price:0,g:['#f3cfbd','#f9e0d1'],pat:'flowers',pc:'#efc6b2',wain:'#f8efe6'},
    {k:'mint',name:'Mint stripes',price:80,g:['#d4e9dd','#e4f2ea'],pat:'stripes',pc:'#c2ddcd',wain:'#f6f3ec'},
    {k:'lav',name:'Lavender dots',price:80,g:['#e0d6ef','#ece6f6'],pat:'dots',pc:'#cfc0e6',wain:'#f7f2f8'},
    {k:'cream',name:'Cream and gold',price:100,g:['#f5e9d3','#fbf3e3'],pat:'diamonds',pc:'#e6d2a8',wain:'#fbf6ec'},
    {k:'sky',name:'Cloudy sky',price:110,g:['#cfe3f1','#e2eef7'],pat:'clouds',pc:'#f4f9fc',wain:'#f6f8fa'},
    {k:'forest',name:'Forest botanical',price:140,g:['#5e7e6b','#6e8e79'],pat:'leaves',pc:'#80a08a',wain:'#efe8dc'}]},
  floor:{name:'Floor',opts:[{k:'oak',name:'Honey oak',price:0,c:['#e4bb91','#dcb086','#d9ad83','#e6c098','#ddb289'],line:'#c4966c'},{k:'walnut',name:'Dark walnut',price:90,c:['#9a6a48','#8f6140','#93643f','#a07050','#8a5e40'],line:'#6e4a32'},{k:'white',name:'Whitewashed',price:90,c:['#efe6dc','#e7ddd2','#eae1d6','#f3ebe2','#e5dbcf'],line:'#cfc2b4'}]},
  couch:{name:'Couch',opts:[{k:'sage',name:'Sage',price:0,c:['#acd0c0','#83ab99','#bddccd','#a3c8b7','#7fa594','#8db4a3','#a8cdbd','#7ea595']},{k:'rose',name:'Dusty rose',price:100,c:['#f0b9c2','#d68f9c','#f6cad1','#ebb0ba','#cf8593','#df9faa','#f0bcc5','#cc8592']},{k:'mustard',name:'Mustard',price:100,c:['#f2cf7a','#d6ab4c','#f7dc94','#ecc86e','#cfa244','#dfb65a','#f2d281','#cca346']},{k:'navy',name:'Navy velvet',price:140,c:['#5b6f9c','#3d4f7a','#6c80ad','#56699a','#3a4b74','#4a5c88','#6377a6','#3b4c76']}]},
  curtains:{name:'Curtains',opts:[{k:'pink',name:'Pink',price:0,c:['#e8909f','#f6b3bf']},{k:'cream',name:'Cream linen',price:50,c:['#e6dccb','#f7f1e6']},{k:'sage',name:'Sage',price:50,c:['#9cbfaa','#c3dccd']},{k:'berry',name:'Berry',price:70,c:['#a8435a','#c9667c']}]},
  rug:{name:'Rug',need:'rug',opts:[{k:'braid',name:'Braided',price:0,c:['#e3ad98','#f6dccb','#c3d9cb','#f6dccb','#e9b4a2']},{k:'blue',name:'Blue and cream',price:60,c:['#7d9ad1','#f4efe6','#a9c6e8','#f4efe6','#7d9ad1']},{k:'rainbow',name:'Pastel rainbow',price:80,c:['#f6b3cf','#ffe08a','#9fe0bf','#9fd3ef','#c7b6e8']}]}};

/* outgoing cats in encounters */
for(const [k,v] of [['wait',-4],['string',14],['talk',12],['ignore',8],['pet',-6]]){const c=CHOICES.find(x=>x.k===k);if(c)c.m.outgoing=v}
