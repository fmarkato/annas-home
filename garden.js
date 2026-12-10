/* ===== Garden: strays visit here first, planters grow catnip and pansies, outdoor cats wander about ===== */
/* Loaded before game.js: only use game.js globals inside functions. */
const PLANTS={
  catnip:{name:'Catnip',price:6,secs:3*3600,yield:2,desc:'Ready in 3 hours. 2 sprigs. Give it to your cats for a burst of zoomies, or offer it to a stray.'},
  pansy:{name:'Pansies',price:10,secs:5*3600,yield:2,desc:'Ready in 5 hours. 2 pressed flowers for a special Zoomies technique.'}};
const GPLOTS=[{x:226,y:251},{x:270,y:251},{x:314,y:251}];
const GDISH={x:388,y:273},GDOOR={x:408,y:277},GWINCAT={x:80,y:137};
const GSPOTS=[[172,214,'sit',1],[252,171,'sit',1],[300,286,'content',-1],[362,224,'crouch',1],[468,218,'groom',-1],[520,284,'sleep',1],[150,276,'sit',1]];
const GARDEN_TYPES=['wander','stray','snow'],VISIT_NEED=2;
let inGarden=false,gsel=0;

const GDECO={snowman:{name:'Snowman',price:40,desc:'With a carrot nose and a red scarf.'},lights:{name:'Fairy lights on the tree',price:35,desc:'Twinkly lights, prettiest at night.'},wreath:{name:'Wreath on the window',price:25,desc:'A little green wreath with a red bow.'}};
function gInit(){S.garden??={};const G=S.garden;G.deco??={};G.plots??=[null,null,null];G.dish??=0;G.catnip??=0;G.flowers??=0;G.visitor??=null;return G}
const gardenOpen=()=>S.story.stage==='done';

/* ---------- entering and leaving ---------- */
function toggleGarden(on){
  on=on==null?!inGarden:on;if(on===inGarden)return;
  if(on&&!gardenOpen())return toast('Settle in with the cats first. The garden can wait a little.');
  if(arranging)stopArrange();closeSheet();
  inGarden=on;$('#gardenG').style.display=on?'':'none';$('#gback').hidden=!on;$('#gmenu').hidden=!on;
  document.querySelector('.act[data-act="garden"]')?.classList.toggle('on',on);document.body.classList.toggle('ingarden',on);
  sfx('whoosh');if(canPan){if(on){toggleGarden.px=panX;panX=330-fitVB[2]/2}else if(toggleGarden.px!=null)panX=toggleGarden.px;fit()}
  if(on){renderGarden(true);tip('garden','Your garden! Plant catnip and pansies in the planter, and leave food in the dish for visiting strays.')}
}

/* ---------- strays: they visit the garden a few times before they trust you ---------- */
function startVisitor(ev){
  const G=gInit(),now=Date.now();
  G.visitor={cat:ev.cat,type:ev.type,tries:ev.tries||0,ret:ev.ret?1:0,fed:ev.ret?1:0,here:false,ate:0,ready:0,seen:0,nextAt:now+rand(2,8)*MIN,leaveAt:0};
}
function visitorTick(now){
  const G=gInit(),v=G.visitor;if(!v)return;let guard=0;
  while(guard++<200){
    if(!v.here){if(now<v.nextAt)break;v.here=true;v.ate=0;v.nap=v.fed>0&&Math.random()<.3?1:0;v.leaveAt=v.nextAt+rand(25,45)*MIN;
      if(!v.seen){v.seen=1;toast(`A ${lab(v.cat)} cat is poking around in the garden. Maybe leave some food in the dish?`)}}
    if(!v.ready&&!v.ate&&!v.nap&&G.dish>0){G.dish--;v.ate=1;v.fed++;
      if(v.fed>=VISIT_NEED){v.ready=1;v.leaveAt=Infinity;toast(`The ${lab(v.cat)} cat ate the food you left out, and it's still sitting in the garden. I think it's ready to meet you!`);sfx('pop')}
      else{v.leaveAt=Math.min(v.leaveAt,Math.max(now,v.nextAt)+rand(1,3)*MIN);toast(`The ${lab(v.cat)} cat in the garden ate the food you left out. It's getting braver.`)}}
    if(now<v.leaveAt)break;
    v.here=false;v.nextAt=v.leaveAt+rand(40,90)*MIN;
  }
}
function meetVisitor(){
  const G=gInit(),v=G.visitor;if(!v||!v.ready)return;if(S.pending)return toast('Someone else needs you first. Check the door.');
  G.visitor=null;toggleGarden(false);
  S.pending={type:v.type,cat:v.cat,tries:v.tries,ret:v.ret,garden:1,gfed:v.fed};setupEvent(S.pending);save();openEvent();
}

/* ---------- planters ---------- */
function plantSeed(i,k){
  const G=gInit(),p=PLANTS[k];if(G.plots[i])return;
  if(S.coins<p.price)return toast('Not enough coins.');S.coins-=p.price;sfx('buy');hud();
  G.plots[i]={k,at:Date.now(),ready:Date.now()+p.secs*1000};toast(`${p.name} planted. Ready in ${fmtDur(p.secs)}.`);renderGarden(true);save();
}
function harvest(i){
  const G=gInit(),pl=G.plots[i];if(!pl||Date.now()<pl.ready)return;const p=PLANTS[pl.k];G.plots[i]=null;
  if(pl.k==='catnip'){G.catnip+=p.yield;toast(`You picked ${p.yield} sprigs of catnip. Give them to your cats from the Cats menu.`)}
  else{G.flowers+=p.yield;if(!S.zoom.techs.pressed){S.zoom.techs.pressed=1;toast(`You pressed ${p.yield} pansies. New Zoomies technique: pressed pansies!`)}else toast(`You pressed ${p.yield} more pansies for your Zoomies.`)}
  sfx('pop');task('garden');renderGarden(true);save();
}
function fillDish(){
  const G=gInit();if(G.dish>0)return toast('The dish already has food in it.');
  const t=TIERS.find(t=>S.food[t]>0);if(!t)return toast('Out of cat food. Grab some in the Shop.');
  S.food[t]--;G.dish=1;sfx('feed');hud();renderGarden(true);save();
  toast(G.visitor?`Food's out. The ${lab(G.visitor.cat)} cat will find it.`:'Food\'s out. Maybe someone will come by.');
}
function giveCatnip(id){
  const G=gInit(),c=catById(id);if(G.catnip<1||!c)return;if(c.outside)return toast(`${c.name} is outside right now.`);
  G.catnip--;sfx('pop');const a=A.get(c.id),T=c.traits||[];
  for(const o of S.cats)if(o!==c&&!o.outside&&A.get(o.id)&&Math.hypot(A.get(o.id).x-(a?a.x:0),A.get(o.id).y-(a?a.y:0))<160)addRel(c.id,o.id,4);
  c.fun=100;c.happy=Math.min(happyCap(c),c.happy+10);c.bond=Math.min(100,c.bond+(T.includes('playful')?3:2));
  if(a){if(a.state==='sleep'||busy(a)){a.state='sit';a.timer=.1}a.queue=[floorPt(),floorPt(),floorPt()];const[x,y]=a.queue.shift();mark(a,'zoomies',2.8);goTo(a,x,y,'zoom',78);heart(a.x,a.y-38)}
  contentUp(c,a,15);closeSheet();toggleGarden(false);toast(`Catnip for ${c.name}! ${c.sex==='f'?'She':'He'} rolls around, then gets the zoomies. Bond up!`);save();
}

/* ---------- taps ---------- */
function gardenTap(k,h){
  const G=gInit(),now=Date.now();
  if(k==='gplot'){const i=+h.dataset.i,pl=G.plots[i];if(!pl){gsel=i;openSheet('garden')}else if(now>=pl.ready)harvest(i);else{gsel=null;openSheet('garden')}}
  else if(k==='gdish')fillDish();
  else if(k==='gstray'){const v=G.visitor;if(!v)return;if(v.ready)return meetVisitor();
    if(v.nap)return toast(`The ${lab(v.cat)} cat is curled up asleep in the cat house. It isn't hungry right now, it just wanted somewhere cosy.`);
    if(v.ate){v.leaveAt=now;visitorTick(now);renderGarden(true);return toast(`The ${lab(v.cat)} cat remembers the food you left. It gives you a long look, then slips away over the fence. It'll be back.`)}
    toast(v.fed?`The ${lab(v.cat)} cat remembers the food you left last time. It's still a little wary.`:`The ${lab(v.cat)} cat watches you from the cat house. Leave some food in the dish and it might get braver.`)}
  else if(k==='gout'){const c=catById(h.dataset.id);if(c)toast(`${c.name} is exploring the garden. You can call ${c.sex==='f'?'her':'him'} back from the Cats menu.`)}
  else if(k==='gwin'){const c=S.cats.find(x=>x.outside&&x.outside.phase==='back');if(c){letIn(c,true,false);renderGarden(true)}}
  else if(k==='ghouse')toast(G.visitor?'A visitor has been sleeping in here. There are little paw prints everywhere.':'An empty cat house full of straw. Strays sometimes shelter here.');
}

/* ---------- drawing ---------- */
const GPAL={
  day:{s1:'#9fcdee',s2:'#f3f8fc',h3:'#dbe6f1',h2:'#cddcea',h1:'#e4edf6',pine:'#6f9d8c',pine2:'#55806f',snow:'#fbfdff',snow2:'#e1eaf5',shade:'#c9d6e8',wall:'#f0d8c5',wall2:'#ddbfa7',line:'#d4b39a',wood:'#cf9f6f',wood2:'#a7754d',woodL:'#e3b98b',glass:'#d6e8f2',stone:'#b9c0cb',glow:0},
  dusk:{s1:'#7a6cb0',s2:'#f6b892',h3:'#d9c3d6',h2:'#c9b6d3',h1:'#e3d3e3',pine:'#5d6b8a',pine2:'#4a5673',snow:'#f6ecf2',snow2:'#ddd0e2',shade:'#cdbfd8',wall:'#ddbfb3',wall2:'#c8a69c',line:'#bf9c92',wood:'#ad8673',wood2:'#86634f',woodL:'#c49f8a',glass:'#ffd99a',stone:'#a9a3b6',glow:.6},
  night:{s1:'#151b40',s2:'#3a3f78',h3:'#4b5385',h2:'#434b7c',h1:'#59639a',pine:'#283a60',pine2:'#1e2c4b',snow:'#b6c1e2',snow2:'#9aa8d0',shade:'#8796c2',wall:'#7d6d7e',wall2:'#695b6c',line:'#625466',wood:'#73606b',wood2:'#574651',woodL:'#86717c',glass:'#ffcf7a',stone:'#7f86a4',glow:1}};
function gardenBg(ph){
  const P=GPAL[ph],night=ph==='night',day=ph==='day';
  let s=`<defs>
  <linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.s1}"/><stop offset="1" stop-color="${P.s2}"/></linearGradient>
  <radialGradient id="gwarm"><stop offset="0" stop-color="#ffc977" stop-opacity=".6"/><stop offset="1" stop-color="#ffc977" stop-opacity="0"/></radialGradient>
  <radialGradient id="gglow"><stop offset="0" stop-color="#fff6d8" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
  <linearGradient id="ghaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.s2}" stop-opacity="0"/><stop offset="1" stop-color="${P.s2}" stop-opacity=".7"/></linearGradient>
  <linearGradient id="gground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.snow2}"/><stop offset=".25" stop-color="${P.snow}"/><stop offset="1" stop-color="${P.snow2}"/></linearGradient>
  <linearGradient id="gpick" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${P.wood2}"/><stop offset=".35" stop-color="${P.woodL}"/><stop offset="1" stop-color="${P.wood}"/></linearGradient>
  <linearGradient id="gtrunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${P.wood2}"/><stop offset=".45" stop-color="${P.wood}"/><stop offset="1" stop-color="${P.wood2}"/></linearGradient>
  <linearGradient id="gwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.wall2}"/><stop offset=".3" stop-color="${P.wall}"/><stop offset="1" stop-color="${P.wall2}"/></linearGradient>
  <linearGradient id="gpipe" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7f8892"/><stop offset=".4" stop-color="#c3cad2"/><stop offset="1" stop-color="#8d96a0"/></linearGradient>
  <linearGradient id="gglass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${P.glass}"/><stop offset="1" stop-color="${P.glow?'#ffb866':'#b9d3e6'}"/></linearGradient>
  <linearGradient id="gplank" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.woodL}"/><stop offset="1" stop-color="${P.wood2}"/></linearGradient>
  <linearGradient id="groof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9694a"/><stop offset="1" stop-color="#8e4a31"/></linearGradient>
  <radialGradient id="gshadow"><stop offset="0" stop-color="${P.shade}" stop-opacity=".9"/><stop offset="1" stop-color="${P.shade}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect x="-700" y="-600" width="1940" height="820" fill="url(#gsky)"/>`;
  /* sky details */
  if(night){
    const st=[[160,20],[230,48],[300,14],[350,60],[420,30],[500,52],[560,18],[620,40],[200,90],[460,95],[700,70],[-60,40],[90,-20],[380,-30],[260,-10],[540,80],[640,-6],[30,60],[-20,-40],[720,20],[190,-34],[470,-18]];
    s+=st.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${[.7,1,1.5][i%3]}" fill="#fff" opacity="${[.5,.75,.95][i%3]}"/>`).join('');
    s+=[[250,30],[600,60],[-30,10]].map(([x,y])=>`<path d="M${x} ${y-4} L${x+.8} ${y-.8} L${x+4} ${y} L${x+.8} ${y+.8} L${x} ${y+4} L${x-.8} ${y+.8} L${x-4} ${y} L${x-.8} ${y-.8}Z" fill="#fff" opacity=".9"/>`).join('');
    s+=`<circle cx="340" cy="40" r="34" fill="url(#gglow)"/><path d="M336 25 A15 15 0 1 0 345 53 A12 12 0 1 1 336 25Z" fill="#fff4d0"/><circle cx="333" cy="44" r="1.6" fill="#efe2b8" opacity=".7"/><circle cx="338" cy="35" r="1" fill="#efe2b8" opacity=".7"/>`;
  }else{
    if(day)s+=`<circle cx="420" cy="46" r="40" fill="url(#gglow)"/><circle cx="420" cy="46" r="15" fill="#fffbe8"/>`;
    else s+=`<circle cx="430" cy="150" r="70" fill="url(#gwarm)" opacity=".7"/><circle cx="430" cy="150" r="14" fill="#ffe3b0" opacity=".9"/>`;
    const cloud=(x,y,k,o)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="#fff" opacity="${o}"><ellipse cx="0" cy="0" rx="22" ry="8"/><ellipse cx="-10" cy="-5" rx="11" ry="8"/><ellipse cx="8" cy="-8" rx="13" ry="10"/><ellipse cx="20" cy="-2" rx="10" ry="6"/></g>`;
    s+=cloud(230,52,1,day?.85:.45)+cloud(560,28,.8,day?.75:.4)+cloud(40,70,.7,day?.7:.35)+cloud(760,60,1.1,day?.7:.35);
  }
  /* layered hills with haze */
  s+=`<path d="M-700 150 Q-450 118 -180 146 Q60 112 280 140 Q470 112 680 142 Q930 118 1240 146 V260 H-700Z" fill="${P.h3}"/>
  <path d="M-700 168 Q-400 136 -100 162 Q120 126 300 152 Q470 130 640 156 Q900 134 1240 162 V260 H-700Z" fill="${P.h2}"/>
  <rect x="-700" y="120" width="1940" height="60" fill="url(#ghaze)"/>
  <path d="M-700 188 Q-300 162 60 184 Q260 164 470 180 Q760 160 1240 184 V260 H-700Z" fill="${P.h1}"/>`;
  /* layered pines with snow on every tier */
  const pine=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-2" y="2" width="4" height="7" fill="${P.wood2}"/>
    <path d="M0 -44 L9 -30 L5 -30 L13 -16 L8 -16 L18 2 H-18 L-8 -16 L-13 -16 L-5 -30 L-9 -30Z" fill="${P.pine}"/>
    <path d="M0 -44 L9 -30 L5 -30 L13 -16 L8 -16 L18 2 H0Z" fill="${P.pine2}" opacity=".55"/>
    <path d="M0 -44 L5 -36 L2 -35 L0 -38 L-2 -35 L-5 -36Z M-9 -30 q4 3 9 0 q5 3 9 0 l-1.5 -2.5 q-3.5 2 -7.5 0 q-4 2 -7.5 0z M-13 -16 q6 3.5 13 0 q7 3.5 13 0 l-2 -3 q-5 2.6 -11 0 q-6 2.6 -11 0z M-18 2 q9 3 18 0 q9 3 18 0 l-2 -3 q-7 2.4 -16 0 q-9 2.4 -16 0z" fill="${P.snow}"/></g>`;
  s+=[[150,182,.62],[180,178,.8],[214,174,1],[246,180,.7],[392,170,.9],[420,178,.66],[590,178,.74],[610,174,1],[660,178,.8],[-150,174,.7],[-120,172,1],[-60,176,.8],[820,174,.9],[860,180,.7]].map(a=>pine(...a)).join('');
  /* fence: shaded pickets, rails, snow caps and a soft shadow on the snow */
  let pk='';for(let x=128;x<1240;x+=16){const h=(x*7)%5;pk+=`<path d="M${x} 210 V173 Q${x} 167.5 ${x+5} 166 Q${x+10} 167.5 ${x+10} 173 V210Z" fill="url(#gpick)"/><path d="M${x+.8} 172 Q${x+5} ${164.6-h*.2} ${x+9.2} 172 Q${x+9.6} 169 ${x+5} 168.4 Q${x+.4} 169 ${x+.8} 172Z" fill="${P.snow}"/><path d="M${x+9.2} 175 V209" stroke="${P.wood2}" stroke-width=".8" opacity=".5"/>`}
  s+=`<rect x="128" y="178" width="1112" height="4.5" fill="${P.wood2}"/><rect x="128" y="178" width="1112" height="1.2" fill="${P.woodL}" opacity=".7"/>
  <rect x="128" y="196" width="1112" height="4.5" fill="${P.wood2}"/><rect x="128" y="196" width="1112" height="1.2" fill="${P.woodL}" opacity=".7"/>${pk}
  <path d="M128 177.6 h1112" stroke="${P.snow}" stroke-width="1.6" stroke-dasharray="11 5" opacity=".9"/>`;
  /* ground: soft drifts, blue shadows, a stepping-stone path and paw prints */
  s+=`<path d="M-700 210 Q-200 202 140 208 Q330 214 520 204 Q800 198 1240 208 V900 H-700Z" fill="url(#gground)"/>
  <path d="M128 209 Q600 214 1240 209 V216 Q600 220 128 215Z" fill="${P.shade}" opacity=".45"/>
  <ellipse cx="270" cy="296" rx="230" ry="16" fill="${P.snow2}" opacity=".55"/><ellipse cx="600" cy="236" rx="110" ry="9" fill="${P.snow2}" opacity=".45"/>
  <path d="M170 232 q40 -10 90 -2 q50 -8 100 2" stroke="#fff" stroke-width="2" fill="none" opacity="${night?.25:.7}" stroke-linecap="round"/>
  <path d="M380 290 q60 -12 130 -2" stroke="#fff" stroke-width="2" fill="none" opacity="${night?.25:.7}" stroke-linecap="round"/>`;
  s+=[[176,292],[214,286],[356,283],[372,292]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><ellipse rx="${9-i%2}" ry="3.2" fill="${P.stone}"/><ellipse cy="-.9" rx="${8-i%2}" ry="2.2" fill="${P.snow}" opacity=".85"/></g>`).join('');
  s+=`<g fill="${P.shade}" opacity=".55">${[[560,232],[572,240],[586,246],[598,255],[612,262],[626,270]].map(([x,y],i)=>`<g transform="translate(${x+(i%2?5:0)} ${y})"><ellipse rx="2.2" ry="1.5"/><circle cx="-2" cy="-2.4" r=".8"/><circle cx="0" cy="-3" r=".8"/><circle cx="2" cy="-2.4" r=".8"/></g>`).join('')}</g>`;
  if(day)s+=`<g fill="#fff">${[[240,224],[300,240],[520,226],[660,250],[150,250],[700,232]].map(([x,y])=>`<path d="M${x} ${y-2.4} l.6 1.8 1.8 .6 -1.8 .6 -.6 1.8 -.6 -1.8 -1.8 -.6 1.8 -.6z"/>`).join('')}</g>`;
  /* big tree: tapered trunk, bark, branches with snow */
  s+=`<g><ellipse cx="487" cy="265" rx="34" ry="6" fill="url(#gshadow)"/>
  <path d="M476 266 C482 262 482 230 480 200 C478 170 484 140 486 110 L493 110 C492 140 497 172 496 202 C495 232 494 262 500 266 Z" fill="url(#gtrunk)"/>
  <path d="M484 250 q2 -10 0 -20 M490 220 q-2 -12 0 -24 M486 180 q2 -8 0 -16 M491 150 q-1.5 -8 0 -14" stroke="${P.wood2}" stroke-width="1" fill="none" opacity=".7" stroke-linecap="round"/>
  <path d="M486 170 C470 150 452 146 436 132 M489 140 C506 120 520 114 540 100 M487 200 C470 192 456 188 444 176 M491 120 C484 96 474 84 466 66 M492 186 C508 176 520 172 534 166" stroke="${P.wood2}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
  <path d="M486 170 C470 150 452 146 436 132 M489 140 C506 120 520 114 540 100 M487 200 C470 192 456 188 444 176 M491 120 C484 96 474 84 466 66 M492 186 C508 176 520 172 534 166" stroke="${P.wood}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8" transform="translate(0 -.8)"/>
  <path d="M452 145 l-6 -10 M520 113 l2 -10 M458 186 l-4 -8 M476 84 l6 -6 M516 173 l2 -8 M440 133 l-6 2 M538 101 l6 -4" stroke="${P.wood2}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M440 131 q8 -4 16 2 M520 112 q8 -5 18 -10 M448 177 q8 -4 14 0 M468 68 q5 -2 8 4 M512 174 q10 -5 20 -6 M486 110 q3 -3 7 0" stroke="${P.snow}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M470 266 q8 -6 17 -4 q9 -2 19 4" fill="${P.snow}"/></g>`;
  /* house wall: clapboard siding, corner trim, stone base, drainpipe */
  let boards='';for(let y=-590;y<262;y+=13)boards+=`<path d="M-700 ${y} H128" stroke="${P.line}" stroke-width="1.1" opacity=".55"/><path d="M-700 ${y+1.3} H128" stroke="#fff" stroke-width=".6" opacity=".18"/>`;
  s+=`<rect x="-700" y="-600" width="835" height="900" fill="url(#gwall)"/>${boards}
  <rect x="124" y="-600" width="11" height="866" fill="${P.wall}"/><rect x="124" y="-600" width="2" height="866" fill="${P.line}" opacity=".7"/><rect x="133" y="-600" width="2" height="866" fill="${P.line}" opacity=".9"/>
  <rect x="-700" y="256" width="835" height="44" fill="${P.stone}"/>`;
  let stones='';for(let r=0;r<2;r++)for(let x=-700+(r?14:0);x<135;x+=28)stones+=`<rect x="${x+1}" y="${257+r*12}" width="26" height="10.5" rx="3" fill="${r?P.stone:P.snow2}" opacity="${r?.9:.55}"/>`;
  s+=stones+`<rect x="-700" y="255" width="835" height="2" fill="${P.wall2}"/>
  `;
  s+=`<path d="M-700 268 Q-300 262 60 268 Q110 270 150 264 L150 300 V900 H-700Z" fill="url(#gground)"/><path d="M-700 268 Q-300 262 60 268 Q110 270 150 264" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6"/>`;
  if(P.glow)s+=`<ellipse cx="86" cy="282" rx="80" ry="15" fill="url(#gwarm)" opacity="${P.glow}"/><path d="M52 142 L36 272 H134 L112 142Z" fill="#ffd98a" opacity="${.09*P.glow}"/>`;
  /* window with depth, a peek of the pink curtains inside, and a snowy sill */
  s+=`<rect x="42" y="70" width="76" height="74" rx="5" fill="${P.wall2}" opacity=".7"/>
  <rect x="45" y="73" width="70" height="68" rx="4" fill="#fbf5ec"/><rect x="51" y="79" width="58" height="56" rx="2" fill="url(#gglass)"/>
  ${P.glow?`<rect x="51" y="79" width="58" height="56" rx="2" fill="#ffe2a0" opacity="${.45*P.glow}"/>`:'<path d="M56 132 L80 82 H90 L66 132Z" fill="#fff" opacity=".4"/><path d="M86 132 L100 104 H105 L91 132Z" fill="#fff" opacity=".3"/>'}
  <path d="M51 79 h11 q-3 26 1 56 h-12z" fill="#e8a3ae" opacity=".95"/><path d="M109 79 h-11 q3 26 -1 56 h12z" fill="#e8a3ae" opacity=".95"/><path d="M53 79 q2 28 0 56 M107 79 q-2 28 0 56" stroke="#cf8492" stroke-width="1" fill="none"/>
  <rect x="78" y="79" width="4" height="56" fill="#fbf5ec"/><rect x="51" y="105" width="58" height="4" fill="#fbf5ec"/>
  <rect x="45" y="73" width="70" height="68" rx="4" fill="none" stroke="${P.line}" stroke-width="1" opacity=".6"/>
  <rect x="38" y="138" width="84" height="8" rx="2" fill="#efe4d6"/><rect x="38" y="144" width="84" height="2.5" fill="${P.wall2}" opacity=".8"/><path d="M40 138.5 q8 -5 16 -1.5 q10 -4 20 0 q12 -5 22 -1.5 q9 -4 22 1.5Z" fill="${P.snow}"/>
  <path d="M60 146.5 v4 M76 146.5 v6 M96 146.5 v3.5 M108 146.5 v5" stroke="${P.snow}" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>`;
  /* planter box: planks, brackets, soil, snow puffs */
  s+=`<ellipse cx="270" cy="275" rx="82" ry="5" fill="url(#gshadow)"/>
  <rect x="198" y="249" width="144" height="25" rx="3" fill="url(#gplank)"/>
  <path d="M198 257.5 h144 M198 265.5 h144" stroke="${P.wood2}" stroke-width=".9" opacity=".6"/>
  <path d="M214 251 q3 4 0 8 M262 259 q3 4 0 7 M300 251 q3 4 0 8 M330 267 q2 3 0 6" stroke="${P.wood2}" stroke-width=".7" fill="none" opacity=".5"/>
  <rect x="198" y="249" width="5" height="25" fill="#8c9096"/><rect x="337" y="249" width="5" height="25" fill="#8c9096"/><circle cx="200.5" cy="253" r=".9" fill="#c9ced4"/><circle cx="200.5" cy="270" r=".9" fill="#c9ced4"/><circle cx="339.5" cy="253" r=".9" fill="#c9ced4"/><circle cx="339.5" cy="270" r=".9" fill="#c9ced4"/>
  <rect x="202" y="245.5" width="136" height="6" rx="2.5" fill="#6b4a35"/><g fill="#5a3c2a">${[210,224,240,258,276,292,308,326].map((x,i)=>`<circle cx="${x}" cy="${247.6+(i%2)}" r=".9"/>`).join('')}</g>
  <path d="M196 250 q4 -6 11 -2.5 q3 -2 5 1 Z M330 249 q6 -5 12 1 Z" fill="${P.snow}"/>`;
  /* cat house: planks, shingled snowy roof, cushion inside */
  s+=`<g data-hit="ghouse"><ellipse cx="433" cy="281" rx="38" ry="6" fill="url(#gshadow)"/>
  <rect x="410" y="244" width="46" height="35" rx="3" fill="url(#gplank)"/><path d="M410 253 h46 M410 262 h46 M410 271 h46" stroke="${P.wood2}" stroke-width=".8" opacity=".55"/>
  <path d="M424 279 V266 a9 9 0 0 1 18 0 V279Z" fill="#3a2820"/><path d="M425.5 279 V266.5 a7.5 7.5 0 0 1 15 0 V279Z" fill="#2c1e18"/><path d="M425 279 q4 -5 8 -1.6 q5 -3.6 9 1.6Z" fill="#e8a3ae"/>
  <path d="M403 248 L433 221 L463 248Z" fill="url(#groof)"/>${[0,1,2].map(r=>`<path d="M${408+r*5} ${244-r*5.6} H${458-r*5}" stroke="#7a3d27" stroke-width=".8" stroke-dasharray="5 1.5" opacity=".7"/>`).join('')}
  <path d="M401.5 249 Q404.5 245.6 408 247.4 L433 221.6 L458 247.4 Q461.5 245.6 464.5 249 L461.5 250.4 Q458.5 248.6 456 250.6 L433 227.6 L410 250.6 Q407.5 248.6 404.5 250.4Z" fill="${P.snow}"/>
  <path d="M410 251.5 v2.6 M456 251.5 v2.2" stroke="${P.snow}" stroke-width="1.1" stroke-linecap="round"/>
  <rect x="417" y="250.5" width="32" height="7" rx="2" fill="#fbf3e6" opacity=".95"/><text x="433" y="256" text-anchor="middle" font-size="5.4" font-weight="700" fill="#a5603d" font-family="Nunito,Poppins,sans-serif">CATS</text></g>`;
  return s;
}
function gardenDeco(ph){
  const D=S.garden.deco||{},night=ph==='night';let s='';
  if(D.wreath==='on'){let lv='';for(let a=0;a<360;a+=20){const r=a*Math.PI/180,x=(9*Math.cos(r)).toFixed(1),y=(9*Math.sin(r)).toFixed(1);lv+=`<ellipse cx="${x}" cy="${y}" rx="4.2" ry="2.2" transform="rotate(${a+60} ${x} ${y})" fill="${a%40?'#3f7a52':'#5c9b6c'}"/>`}
    s+=`<g transform="translate(80 107)"><circle r="9" fill="none" stroke="#2f5f3f" stroke-width="5.5"/>${lv}${[15,80,140,200,260,320].map(a=>{const r=a*Math.PI/180;return`<circle cx="${(9.4*Math.cos(r)).toFixed(1)}" cy="${(9.4*Math.sin(r)).toFixed(1)}" r="1.5" fill="#d9434f"/><circle cx="${(9.4*Math.cos(r)-.4).toFixed(1)}" cy="${(9.4*Math.sin(r)-.5).toFixed(1)}" r=".5" fill="#fff" opacity=".7"/>`}).join('')}
    <path d="M0 9 l-6 -3 v6z M0 9 l6 -3 v6z" fill="#d9434f"/><circle cy="9" r="1.8" fill="#b8323e"/><path d="M-1 10 l-3 7 M1 10 l3 7" stroke="#d9434f" stroke-width="1.8" stroke-linecap="round"/></g>`}
  if(D.lights==='on'){const pts=[[440,131],[448,135],[456,138],[464,134],[520,112],[528,108],[536,103],[448,177],[456,180],[462,184],[468,68],[472,74],[512,174],[520,170],[528,167],[486,150],[490,128],[484,196],[492,214],[488,232]],cols=['#ff6b6b','#ffd166','#6bd3ff','#9be27a','#ff9ad5'];
    const wire=[[[440,131],[448,135],[456,138],[464,134]],[[520,112],[528,108],[536,103]],[[448,177],[456,180],[462,184]],[[468,68],[472,74]],[[512,174],[520,170],[528,167]],[[490,128],[486,150],[484,196],[492,214],[488,232]]];
    s+=wire.map(w=>`<path d="M${w.map(p=>p.join(' ')).join(' L')}" stroke="#3d4a3a" stroke-width=".6" fill="none" opacity=".7"/>`).join('');
    s+=pts.map(([x,y],i)=>`<g class="tw" style="animation-delay:${(i*.37%2).toFixed(2)}s">${night||ph==='dusk'?`<circle cx="${x}" cy="${y}" r="5.2" fill="${cols[i%5]}" opacity="${night?.38:.22}"/>`:''}<ellipse cx="${x}" cy="${y+.6}" rx="1.6" ry="2.1" fill="${cols[i%5]}"/><circle cx="${x-.5}" cy="${y}" r=".55" fill="#fff" opacity=".8"/></g>`).join('')}
  if(D.snowman==='on')s+=`<defs><radialGradient id="gsnowball" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="${night?'#dfe6f7':'#ffffff'}"/><stop offset=".7" stop-color="${night?'#c3cde8':'#eef3fa'}"/><stop offset="1" stop-color="${night?'#98a6cf':'#cfd9ea'}"/></radialGradient></defs>
    <g transform="translate(164 262)"><ellipse cy="3" rx="22" ry="4.5" fill="url(#gshadow)"/><circle cy="-10" r="13.5" fill="url(#gsnowball)"/><circle cy="-29" r="9.8" fill="url(#gsnowball)"/><circle cy="-44" r="7.4" fill="url(#gsnowball)"/>
    <circle cx="-2.6" cy="-46" r="1.1" fill="#2b2b33"/><circle cx="2.6" cy="-46" r="1.1" fill="#2b2b33"/><circle cx="-2.9" cy="-46.4" r=".35" fill="#fff"/><circle cx="2.3" cy="-46.4" r=".35" fill="#fff"/>
    <path d="M0 -43.6 l7.5 1.6 -7.5 1.2z" fill="#f29a3e"/><path d="M0 -43 l7.5 1 -7.5 .6z" fill="#d97b28"/><path d="M-3 -40.4 q3 1.4 6 0" stroke="#2b2b33" stroke-width=".8" fill="none" stroke-linecap="round"/>
    <circle cx="-4.6" cy="-42.4" r="1.4" fill="#f4a3ae" opacity=".55"/><circle cx="4.6" cy="-42.4" r="1.4" fill="#f4a3ae" opacity=".55"/>
    <path d="M-7 -36.6 q7 3.6 14 0 v3.2 q-7 3.6 -14 0z" fill="#d9434f"/><path d="M-4 -35 v3 M0 -34.4 v3.4 M4 -35 v3" stroke="#fff" stroke-width="1" opacity=".6"/><path d="M3 -34 l2.4 10 3.4 -1 -2.4 -9z" fill="#c23a46"/><path d="M5.4 -24 l3.4 -1 M5.2 -25.4 l3.2 -1" stroke="#fff" stroke-width=".8" opacity=".6"/>
    <circle cy="-31" r="1.1" fill="#2b2b33"/><circle cy="-26" r="1.1" fill="#2b2b33"/><circle cy="-13" r="1.1" fill="#2b2b33"/>
    <path d="M-9 -30 l-11 -7 M-16 -34.5 l-2 -4.4 M-18 -36 l-4 -1 M9 -30 l11 -6 M16 -33.5 l3 -3.4 M18 -35 l4 .6" stroke="#7a5236" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M-8 -51 h16 v-2.6 h-16z" fill="#2b2b33"/><rect x="-5.4" y="-61" width="10.8" height="8.4" rx="1.2" fill="#2b2b33"/><rect x="-5.4" y="-55.6" width="10.8" height="2" fill="#d9434f"/><path d="M-4 -60 v6" stroke="#fff" stroke-width=".8" opacity=".25"/>
    <path d="M-8 -53.6 q8 -2 16 0" stroke="${night?'#9aa8d0':'#fff'}" stroke-width="1.2" fill="none" opacity=".6"/></g>`;
  return s;
}
function plantSVG(pl,now){
  const p=pl&&PLANTS[pl.k];
  if(!pl)return`<path d="M-10 -1 q10 -6 20 0Z" fill="#7a5640"/><circle cy="-11" r="5.6" fill="#fff" opacity=".55"/><path d="M-2.6 -11 h5.2 M0 -13.6 v5.2" stroke="#8a6a52" stroke-width="1.4" stroke-linecap="round"/>`;
  const f=clamp((now-pl.at)/(pl.ready-pl.at),0,1),ready=f>=1,k=ready?1:f<.34?.35:f<.67?.62:.85;
  let g='';
  if(pl.k==='catnip'){g=`<path d="M0 0 C-2 -8 -1 -14 0 -20" stroke="#5f9a6a" stroke-width="1.6" fill="none"/>`;
    for(const[x,y,r]of[[-6,-6,-30],[6,-7,30],[-5,-13,-25],[5,-14,25],[0,-19,0]])g+=`<ellipse cx="${x}" cy="${y}" rx="5" ry="3.2" transform="rotate(${r} ${x} ${y})" fill="${y<-12?'#8cc79a':'#6fae7b'}"/>`;
    if(ready)g+=`<path d="M-3 -21 v-6 M3 -20 v-5 M0 -24 v-6" stroke="#b9a6dd" stroke-width="2.2" stroke-linecap="round"/>`}
  else{for(const[x,y,r]of[[-6,-4,-30],[6,-4,30],[0,-7,0]])g+=`<ellipse cx="${x}" cy="${y}" rx="5.4" ry="3" transform="rotate(${r} ${x} ${y})" fill="#6a9c6a"/>`;
    if(f>=.5){const fl=(x,y,c)=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-3" rx="2.6" ry="3.2" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="1.4" fill="#f2cf5b"/></g>`;
      g+=fl(-5,-13,'#7b5ea7')+(ready?fl(5,-15,'#b49bd8')+fl(0,-20,'#7b5ea7'):'')}}
  g=`<g transform="scale(${k})">${g}</g>`;
  if(ready)g+=`<g class="gspark"><path d="M11 -22 l1 -3 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1z" fill="#fff6b0"/><path d="M-13 -14 l.8 -2 l.8 2 l2 .8 l-2 .8 l-.8 2 l-.8 -2 l-2 -.8z" fill="#fff6b0"/></g>`;
  return g;
}
function renderGarden(force){
  if(!inGarden)return;const G=gInit(),now=Date.now(),bg=$('#gBg');
  const bk=phase+JSON.stringify(G.deco);if(bg._ph!==bk){bg._ph=bk;bg.innerHTML=gardenBg(phase)+gardenDeco(phase)}
  let h='';
  h+=GPLOTS.map((p,i)=>`<g transform="translate(${p.x} ${p.y})" data-hit="gplot" data-i="${i}">${plantSVG(G.plots[i],now)}<rect class="hit" x="-18" y="-34" width="36" height="40" fill="transparent"/></g>`).join('');
  const v=G.visitor;
  if(v&&!v.here&&v.fed)h+=`<g fill="rgba(90,100,140,.28)">${[[300,214],[314,226],[330,236],[346,248],[362,258],[376,268]].map(([x,y],i)=>`<ellipse cx="${x+(i%2?4:0)}" cy="${y}" rx="2.2" ry="1.4"/>`).join('')}</g>`;
  if(v&&v.here){const k=CS*.9*(v.cat.size||1);
    if(v.nap)h+=`<g transform="translate(433 279)" data-hit="gstray"><g transform="scale(${-k*.8} ${k*.8})">${catSVG(v.cat.coat,'sleep')}</g><text class="zz" x="10" y="-22" font-size="9" font-weight="700" fill="#8a9cc8">z</text><rect class="hit" x="-20" y="-22" width="40" height="24" fill="transparent"/></g>`;
    else h+=`<g transform="translate(${GDOOR.x} ${GDOOR.y})" data-hit="gstray"><g transform="scale(${-k} ${k})">${catSVG(v.cat.coat,v.ready?'sit':(v.ate?'content':'crouch'))}</g>${v.ready?`<g transform="translate(-4 -46)"><circle r="8" fill="#fff" opacity=".9"/><path d="M0 4 C-6 -1 -6 -6 -2.6 -6 C-1 -6 0 -4.6 0 -3.6 C0 -4.6 1 -6 2.6 -6 C6 -6 6 -1 0 4Z" fill="#e8798f"/></g>`:''}<rect class="hit" x="-10" y="-40" width="28" height="42" fill="transparent"/></g>`}
  h+=`<g transform="translate(${GDISH.x} ${GDISH.y})" data-hit="gdish"><ellipse cy="3" rx="11" ry="2.2" fill="rgba(60,60,90,.2)"/><path d="M-9 -3 h18 l-2.2 5 h-13.6z" fill="#e8798f"/><ellipse cy="-3" rx="9" ry="2.3" fill="#f3a9b6"/>${G.dish?'<g fill="#c98b55"><circle cx="-3" cy="-4.2" r="1.6"/><circle cx="1" cy="-4.8" r="1.6"/><circle cx="4" cy="-3.8" r="1.5"/><circle cx="-0.6" cy="-3.4" r="1.4"/></g>':''}<rect class="hit" x="-16" y="-14" width="32" height="22" fill="transparent"/></g>`;
  for(const c of S.cats){const o=c.outside;if(!o)continue;
    if(o.phase==='back'){const k=CS*.72*(c.size||1);h+=`<g transform="translate(${GWINCAT.x} ${GWINCAT.y})" data-hit="gwin"><g transform="scale(${k})">${catSVG(c.coat,'paw',hatType())}</g><rect class="hit" x="-26" y="-40" width="52" height="42" fill="transparent"/></g>`;continue}
    const hs=[...c.id].reduce((n,ch)=>n+ch.charCodeAt(0),0),sp=GSPOTS[(hs+Math.floor(now/45000))%GSPOTS.length],k=CS*(sp[1]<180?.8:1)*(c.size||1);
    h+=`<g class="gcat" transform="translate(${sp[0]} ${sp[1]})" data-hit="gout" data-id="${c.id}"><g transform="scale(${k*sp[3]} ${k})">${catSVG(c.coat,sp[2],hatType())}</g><rect class="hit" x="-22" y="-36" width="44" height="38" fill="transparent"/></g>`}
  setHTML($('#gDyn'),h);
  const b=document.querySelector('.act[data-act="garden"]');if(b)b.classList.toggle('alert',gardenAlert());
}
const gardenAlert=()=>{const G=S.garden;if(!G||!gardenOpen()||tv)return false;const now=Date.now();return !!(G.visitor&&G.visitor.ready)||G.plots.some(p=>p&&now>=p.ready)};
function gardenTick(now){
  if(!gardenOpen())return;gInit();visitorTick(now);
  if(inGarden)renderGarden();
  else{const b=document.querySelector('.act[data-act="garden"]');if(b)b.classList.toggle('alert',gardenAlert())}
}

/* ---------- the garden sheet (planting and inventory) ---------- */
function gardenSheetHTML(){
  const G=gInit(),now=Date.now(),v=G.visitor;
  let h=`<h3>Planter</h3>`;
  G.plots.forEach((pl,i)=>{
    if(pl){const r=now>=pl.ready;h+=`<div class="item"><div class="it"><b>Spot ${i+1}: ${PLANTS[pl.k].name}</b><span>${r?'Ready to pick! Tap it in the garden.':`Ready in ${fmtDur((pl.ready-now)/1000)}.`}</span></div>${r?`<button class="sm" data-harvest="${i}">Pick</button>`:''}</div>`}
    else h+=`<div class="item ${gsel===i?'gsel':''}"><div class="it"><b>Spot ${i+1}: empty</b><span>What should we plant?</span></div></div><div class="row2 wrap">${Object.entries(PLANTS).map(([k,p])=>coinBtn(`data-plant="${i}:${k}"`,p.price,S.coins<p.price,`${p.name} · ${p.price} coins`)).join('')}</div>`});
  h+=`<p class="note">${Object.values(PLANTS).map(p=>`<b>${p.name}:</b> ${p.desc}`).join('<br>')}</p>`;
  h+=`<h3>Your basket</h3><div class="item"><div class="it"><b>Catnip ×${G.catnip}</b><span>Use it from the Cats menu, or offer it to a shy stray.</span></div></div><div class="item"><div class="it"><b>Pressed pansies ×${G.flowers}</b><span>Pick the pressed pansies technique on the Zoomies workbench. Each batch uses one.</span></div></div>`;
  h+=`<h3>Christmas in the garden</h3>`+Object.entries(GDECO).map(([k,d])=>{const st=G.deco[k];return`<div class="item"><div class="it"><b>${d.name}</b><span>${d.desc}</span></div>${st?`<button class="sm ${st==='on'?'':'ghost'}" data-gdeco="${k}">${st==='on'?'Shown':'Hidden'}</button>`:coinBtn(`data-gdeco="${k}"`,d.price,S.coins<d.price)}</div>`}).join('');
  h+=`<h3>Visitors</h3><p class="note">${v?(v.ready?`The ${lab(v.cat)} cat is waiting in the garden. Tap it to say hello!`:`A ${lab(v.cat)} cat has been visiting. It ate your food ${v.fed} of ${VISIT_NEED} times.`):'No visitors right now. Strays sometimes turn up and shelter in the cat house.'} The food dish ${G.dish?'has food in it.':'is empty.'}</p>${G.dish?'':'<button class="sm" data-act="gdish">Fill the food dish (1 meal)</button>'}`;
  return h;
}

