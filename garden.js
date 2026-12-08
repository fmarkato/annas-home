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
  inGarden=on;$('#gardenG').style.display=on?'':'none';$('#gback').hidden=!on;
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
  c.fun=100;c.happy=Math.min(happyCap(c),c.happy+10);c.bond=Math.min(100,c.bond+(T.includes('playful')?3:2));
  if(a){if(a.state==='sleep'||busy(a)){a.state='sit';a.timer=.1}a.queue=[floorPt(),floorPt(),floorPt()];const[x,y]=a.queue.shift();mark(a,'zoomies',2.8);goTo(a,x,y,'zoom',78);heart(a.x,a.y-38)}
  contentUp(c,a,15);closeSheet();toggleGarden(false);toast(`Catnip for ${c.name}! ${c.sex==='f'?'She':'He'} rolls around, then gets the zoomies. Bond up!`);save();
}

/* ---------- taps ---------- */
function gardenTap(k,h){
  const G=gInit(),now=Date.now();
  if(k==='gplot'){const i=+h.dataset.i,pl=G.plots[i];if(!pl){gsel=i;openSheet('garden')}else if(now>=pl.ready)harvest(i);else toast(`${PLANTS[pl.k].name}: ready in ${fmtDur((pl.ready-now)/1000)}.`)}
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
  day:{s1:'#a7d3f0',s2:'#eef6fb',h2:'#d3e1ee',h1:'#e6eef6',pine:'#7aa596',snow:'#f8fbff',snow2:'#e2ecf6',wall:'#efd6c2',wall2:'#e2c3ab',wood:'#c99a6b',wood2:'#a87650',glass:'#d6e8f2',glow:0},
  dusk:{s1:'#7d6fb0',s2:'#f4b38f',h2:'#cdbdd6',h1:'#e2d3e2',pine:'#62708c',snow:'#f4eaf0',snow2:'#dccfe0',wall:'#dcbcb0',wall2:'#c9a69c',wood:'#a98370',wood2:'#86634f',glass:'#ffd99a',glow:.6},
  night:{s1:'#141a3d',s2:'#353a72',h2:'#47507f',h1:'#5a6493',pine:'#26355a',snow:'#aeb9dc',snow2:'#94a2cb',wall:'#7a6a7a',wall2:'#685a6b',wood:'#6f5a66',wood2:'#55444f',glass:'#ffcf7a',glow:1}};
function gardenBg(ph){
  const P=GPAL[ph],night=ph==='night';let s=`<defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.s1}"/><stop offset="1" stop-color="${P.s2}"/></linearGradient>
  <radialGradient id="gwarm"><stop offset="0" stop-color="#ffc977" stop-opacity=".55"/><stop offset="1" stop-color="#ffc977" stop-opacity="0"/></radialGradient></defs>
  <rect x="-700" y="-600" width="1940" height="820" fill="url(#gsky)"/>`;
  if(night){const st=[[160,20],[230,48],[300,14],[350,60],[420,30],[500,52],[560,18],[620,40],[200,90],[460,95],[700,70],[-60,40],[90,-20],[380,-30]];s+=st.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?.9:1.4}" fill="#fff" opacity="${i%2?.6:.9}"/>`).join('')+`<path d="M336 29 A13 13 0 1 0 343 52 A10.5 10.5 0 1 1 336 29Z" fill="#fff6d8"/>`}
  else if(ph==='day')s+=`<circle cx="420" cy="46" r="16" fill="#fff8dc" opacity=".9"/>`;
  s+=`<path d="M-700 168 Q-400 132 -100 160 Q120 120 300 150 Q470 126 640 152 Q900 130 1240 160 V260 H-700Z" fill="${P.h2}"/>
  <path d="M-700 186 Q-300 160 60 182 Q260 160 470 178 Q760 158 1240 182 V260 H-700Z" fill="${P.h1}"/>`;
  const pine=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -40 L13 -14 H7 L17 4 H-17 L-7 -14 H-13Z" fill="${P.pine}"/><path d="M0 -40 L6 -28 L2 -27 L0 -31 L-2 -27 L-6 -28Z M-9 -14 h5 l-2 -3z M5 -14 h5 l-3 -3z" fill="${P.snow}"/><rect x="-2" y="4" width="4" height="5" fill="${P.wood2}"/></g>`;
  s+=[[180,176,.8],[214,172,1],[392,168,.9],[610,172,1],[660,176,.8],[-120,170,1],[-60,174,.8],[820,172,.9]].map(a=>pine(...a)).join('');
  /* fence */
  let pk='';for(let x=128;x<1240;x+=16)pk+=`<path d="M${x} 210 V172 l5 -5 l5 5 V210Z" fill="${P.wood}"/><ellipse cx="${x+5}" cy="168.6" rx="5.6" ry="2" fill="${P.snow}"/>`;
  s+=`<rect x="128" y="178" width="1112" height="4" fill="${P.wood2}"/><rect x="128" y="196" width="1112" height="4" fill="${P.wood2}"/>${pk}`;
  /* ground */
  s+=`<path d="M-700 210 Q-200 202 140 208 Q330 214 520 204 Q800 198 1240 208 V900 H-700Z" fill="${P.snow}"/>
  <ellipse cx="270" cy="292" rx="210" ry="14" fill="${P.snow2}" opacity=".6"/><ellipse cx="520" cy="240" rx="90" ry="8" fill="${P.snow2}" opacity=".5"/>`;
  /* big tree */
  s+=`<g><path d="M480 262 C484 220 478 170 486 110 L494 110 C490 170 496 220 494 262Z" fill="${P.wood2}"/>
  <path d="M486 170 C470 150 452 146 436 132 M489 140 C506 120 520 114 540 100 M487 200 C470 192 456 188 444 176 M491 120 C484 96 474 84 466 66 M492 186 C508 176 520 172 534 166" stroke="${P.wood2}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M440 131 q8 -4 16 2 M520 112 q8 -5 18 -10 M448 177 q8 -4 14 0 M468 68 q5 -2 8 4 M512 174 q10 -5 20 -6" stroke="${P.snow}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="487" cy="263" rx="20" ry="4" fill="${P.snow2}"/></g>`;
  /* house wall with the window the cats use, and a drainpipe */
  s+=`<rect x="-700" y="-600" width="835" height="900" fill="${P.wall}"/><rect x="128" y="-600" width="7" height="900" fill="${P.wall2}"/>
  <rect x="-700" y="262" width="835" height="40" fill="${P.wall2}"/><path d="M-700 262 H135" stroke="${P.wood2}" stroke-width="1" opacity=".4"/>
  <rect x="118" y="-600" width="6" height="866" fill="#9aa3ad"/><rect x="116" y="40" width="10" height="4" rx="1" fill="#848d97"/><rect x="116" y="150" width="10" height="4" rx="1" fill="#848d97"/>`;
  s+=`<path d="M-700 266 Q-300 260 60 266 Q110 268 150 262 L150 300 V900 H-700Z" fill="${P.snow}"/>`;
  if(P.glow)s+=`<ellipse cx="86" cy="280" rx="74" ry="14" fill="url(#gwarm)" opacity="${P.glow}"/><path d="M52 142 L40 268 H130 L112 142Z" fill="#ffd98a" opacity="${.08*P.glow}"/>`;
  s+=`<rect x="46" y="74" width="68" height="66" rx="4" fill="#f8f1e8"/><rect x="51" y="79" width="58" height="56" rx="2" fill="${P.glass}"/>
  ${P.glow?`<rect x="51" y="79" width="58" height="56" rx="2" fill="#ffe7b0" opacity="${.4*P.glow}"/>`:'<path d="M56 130 L80 82 H90 L66 130Z" fill="#fff" opacity=".35"/>'}
  <rect x="78" y="79" width="4" height="56" fill="#f8f1e8"/><rect x="51" y="105" width="58" height="4" fill="#f8f1e8"/>
  <rect x="40" y="136" width="80" height="7" rx="2" fill="#e8dccd"/><path d="M42 136 q8 -4 16 -1 q10 -3 20 0 q12 -4 22 -1 q8 -3 18 1Z" fill="${P.snow}"/>`;
  /* planter box */
  s+=`<rect x="198" y="249" width="144" height="24" rx="3" fill="${P.wood}"/><rect x="198" y="249" width="144" height="5" rx="2" fill="${P.wood2}"/>
  <path d="M206 262 h128" stroke="${P.wood2}" stroke-width="1" opacity=".5"/><rect x="202" y="246" width="136" height="6" rx="2" fill="#6b4a35"/>
  <path d="M198 251 q4 -5 10 -2 M332 249 q6 -4 10 1" stroke="${P.snow}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  /* cat house */
  s+=`<g data-hit="ghouse"><ellipse cx="433" cy="279" rx="30" ry="4" fill="${P.snow2}"/><rect x="410" y="244" width="46" height="34" rx="3" fill="${P.wood}"/>
  <path d="M404 247 L433 222 L462 247Z" fill="#a5603d"/><path d="M404 247 L433 222 L462 247 L458 247 L433 227 L408 247Z" fill="${P.snow}"/><path d="M411 241 q22 -26 44 0" stroke="${P.snow}" stroke-width="0" fill="none"/>
  <path d="M424 278 V266 a9 9 0 0 1 18 0 V278Z" fill="#3c2a22"/><path d="M424 278 q4 -4 8 -1 q5 -3 10 1Z" fill="#e5c26a"/>
  <rect x="417" y="250" width="32" height="7" rx="2" fill="#fbf3e6" opacity=".9"/><text x="433" y="255.6" text-anchor="middle" font-size="5.4" font-weight="700" fill="#a5603d">CATS</text></g>`;
  return s;
}
function gardenDeco(ph){
  const D=S.garden.deco||{},night=ph==='night';let s='';
  if(D.wreath==='on')s+=`<g transform="translate(80 107)"><circle r="9" fill="none" stroke="#3f7a52" stroke-width="5"/><circle r="9" fill="none" stroke="#5c9b6c" stroke-width="2" stroke-dasharray="2 3"/>${[0,60,120,180,240,300].map(a=>`<circle cx="${(9*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(9*Math.sin(a*Math.PI/180)).toFixed(1)}" r="1.3" fill="#d9434f"/>`).join('')}<path d="M-4 8 l4 -3 4 3 -2 5 -2 -3 -2 3z" fill="#d9434f"/></g>`;
  if(D.lights==='on'){const pts=[[440,131],[448,135],[456,138],[464,134],[520,112],[528,108],[536,103],[448,177],[456,180],[462,184],[468,68],[472,74],[512,174],[520,170],[528,167],[486,150],[490,128],[484,196],[492,214],[488,232]],cols=['#ff6b6b','#ffd166','#6bd3ff','#9be27a','#ff9ad5'];
    s+=pts.map(([x,y],i)=>`<g class="tw" style="animation-delay:${(i*.37%2).toFixed(2)}s">${night?`<circle cx="${x}" cy="${y}" r="4.6" fill="${cols[i%5]}" opacity=".35"/>`:''}<circle cx="${x}" cy="${y}" r="1.7" fill="${cols[i%5]}"/></g>`).join('')}
  if(D.snowman==='on')s+=`<g transform="translate(164 262)"><ellipse cy="2" rx="16" ry="3.4" fill="rgba(90,100,140,.2)"/><circle cy="-10" r="13" fill="#fbfdff"/><circle cy="-29" r="9.4" fill="#fbfdff"/><circle cy="-44" r="7.2" fill="#fbfdff"/><path d="M-12 -12 a13 13 0 0 0 24 0" fill="none" stroke="#dfe8f2" stroke-width="2"/>
    <circle cx="-2.6" cy="-46" r="1" fill="#2b2b33"/><circle cx="2.6" cy="-46" r="1" fill="#2b2b33"/><path d="M0 -43.6 l7 1.4 -7 1.4z" fill="#f29a3e"/><path d="M-6 -36.4 q6 3.4 12 0 v3 q-6 3.4 -12 0z" fill="#d9434f"/><path d="M3 -34 l2 9 3 -1 -2 -8z" fill="#d9434f"/>
    <circle cy="-31" r="1" fill="#2b2b33"/><circle cy="-26" r="1" fill="#2b2b33"/><path d="M-9 -30 l-10 -7 M-16 -35 l-2 -4 M9 -30 l10 -6 M16 -34 l3 -3" stroke="#7a5236" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M-7 -51 h14 v-3 h-11 z" fill="#2b2b33"/><rect x="-5" y="-60" width="10" height="7" rx="1" fill="#2b2b33"/><rect x="-5" y="-55" width="10" height="1.8" fill="#d9434f"/></g>`;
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
