/* ===== Anna's Home — game logic ===== */
const $=s=>document.querySelector(s), NS='http://www.w3.org/2000/svg';
/* only touch the page when the markup really changed: rebuilding unchanged parts restarts their animations and can flicker on phones */
const setHTML=(el,h)=>{if(el&&el._h!==h){el._h=h;el.innerHTML=h}};
const setA=(el,k,v)=>{v=String(v);if(el&&el.getAttribute(k)!==v)el.setAttribute(k,v)};
const rand=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const lab=c=>COAT[c.coat].label, dn=c=>c.known?esc(c.name):`the ${lab(c)} cat`;
const KEY='annasHome.v3', CS=.38, TIERS=['basic','premium','gourmet'], LTIERS=['basic','clumping','premium'];
const HOUR=3600*1000, MIN=60*1000;
const BOWL={x:214,y:286},BOWL2={x:252,y:292},bowls=()=>S.furn&&S.furn.bowl2?[BOWL,BOWL2]:[BOWL],pickBowl=a=>{const bs=bowls();if(bs.length<2)return BOWL;const use=b=>[...A.values()].filter(o=>o!==a&&o.bowl===b&&(o.state==='eat'||o.then==='eat')).length;return use(BOWL)<=use(BOWL2)?BOWL:BOWL2}, LITTER_POS=[{x:470,y:291},{x:112,y:292},{x:300,y:296}], PARCEL_POS={x:395,y:294};

/* ---------- state ---------- */
const DEF=()=>({v:6,coins:60,food:{basic:5,premium:0,gourmet:0},litterStock:{basic:3,clumping:0,premium:0},treats:2,owned:{},
  litter:[{dirt:0,tier:'basic'}],poops:[],bowl:{n:0,tier:'basic'},cats:[],returning:[],pending:null,nextEventAt:0,lastSeen:Date.now(),music:true,station:'claude',ctrack:'room',
  furn:{litter1:{v:'tray',x:470,y:291},bowl:{v:'bowl',x:214,y:286},jar:{v:'small'}},fown:{jar:{small:1}},orn:{},sfx:true,fire:true,jar:0,tasks:{},orders:[],gifts:[],story:{stage:'intro',namiAt:0},
  zoom:{xp:0,clay:{blue:4,sage:4,peach:4,pink:4,mustard:2},techs:{plain:1},batches:[],reveal:[],box:[],made:0},
  pens:{owned:{},points:0,orders:[],parcels:0},tips:{},rel:{'mamos|nami':92},
  style:{wall:'peach',floor:'oak',couch:'sage',curtains:'pink',rug:'braid'},styleOwned:{wall:{peach:1},floor:{oak:1},couch:{sage:1},curtains:{pink:1},rug:{braid:1}},
  outfit:Object.assign({},OUTFIT_DEF),wardrobe:{hair:{long:1,wavy:1},hcolor:{blonde:1,ombre:1},top:{rose:1},glasses:{none:1},head:{bow:1,none:1},socks:{pink:1},mug:{mint:1},blanket:{cream:1}}});
let S;
try{const raw=localStorage.getItem(KEY);S=raw?Object.assign(DEF(),JSON.parse(raw)):DEF()}catch(e){S=DEF()}
let resetting=false;
const save=()=>{if(resetting)return;S.lastSeen=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let bkCode='',bkArm=false;
const b64e=u=>{let b='';for(let i=0;i<u.length;i+=0x8000)b+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(b)},b64d=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function makeBackup(){save();const json=JSON.stringify(S),u=new TextEncoder().encode(json);
  try{if(window.CompressionStream){const z=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());return 'ANNA1:'+b64e(z)}}catch(e){}
  return 'ANNA0:'+b64e(u)}
async function readBackup(t){t=(t||'').replace(/\s+/g,'');const m=/^ANNA([01]):(.+)$/.exec(t);if(!m)throw new Error('code');let u=b64d(m[2]);
  if(m[1]==='1'){if(!window.DecompressionStream)throw new Error('old');u=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
  const o=JSON.parse(new TextDecoder().decode(u));if(!o||typeof o!=='object'||!Array.isArray(o.cats))throw new Error('shape');return o}
const roomCap=()=>2+furnRoom();
const toyCount=()=>FURN.filter(c=>placed(c.k)?.toy).length+(S.owned.wand?1:0)+1;
const decorCount=()=>FURN.filter(c=>(c.decor||c.tab==='hol')&&c.k!=='hats'&&has(c.k)).length+Object.values(S.style).filter((v,i)=>v!==Object.values(DEF().style)[i]).length;
const catById=id=>S.cats.find(c=>c.id===id);
const level=()=>{let l=0;LEVELS.forEach((x,i)=>{if(S.zoom.xp>=x)l=i+1});return Math.min(l,LEVELS.length)};
const relKey=(a,b)=>[a,b].sort().join('|'), rel=(a,b)=>S.rel[relKey(a,b)]??30;
/* friendship stages between two cats */
const REL_STAGES=[{min:80,k:'best',name:'Best friends',icon:'💞'},{min:50,k:'friends',name:'Friends',icon:'💗'},{min:25,k:'along',name:'Getting along',icon:'🤍'},{min:0,k:'strangers',name:'Strangers',icon:'·'}];
const relStage=v=>REL_STAGES.find(x=>v>=x.min);
/* personality chemistry: how fast two cats warm to each other */
function chem(c1,c2){if(!c1||!c2)return 1;const A1=c1.traits||[],B1=c2.traits||[],both=t=>A1.includes(t)&&B1.includes(t),any=t=>A1.includes(t)||B1.includes(t);
  let m=1;if(both('playful'))m+=.6;else if(any('playful'))m+=.2;if(any('cuddly'))m+=.4;if(both('foodie'))m+=.2;if(both('proud'))m-=.4;if(any('shy'))m-=.25;if(any('skittish'))m-=.25;return clamp(m,.4,2)}
function addRel(a,b,d){const k=relKey(a,b),before=rel(a,b),after=clamp(before+d,0,100);S.rel[k]=after;
  if(d>0){const s0=relStage(before),s1=relStage(after);if(s1.min>s0.min){S.relMs??={};if((S.relMs[k]||0)<s1.min){S.relMs[k]=s1.min;relMilestone(a,b,s1)}}}}
function relMilestone(a,b,st){const c1=catById(a),c2=catById(b);if(!c1||!c2)return;
  const msg=st.k==='best'?`${c1.name} and ${c2.name} are best friends now! 💞`:st.k==='friends'?`${c1.name} and ${c2.name} have become friends! 💗`:`${c1.name} and ${c2.name} are starting to get along.`;
  const x=A.get(a),y=A.get(b);if(x&&y&&!x.el.classList.contains('hidden')){for(let i=0;i<(st.k==='along'?1:3);i++)setTimeout(()=>heart((x.x+y.x)/2+rand(-10,10),Math.min(x.y,y.y)-40),i*300)}
  if(st.k!=='along'&&!tv)sfx('levelup');toast(msg)}
let relTickAt=0;
/* cats that spend calm time near each other slowly become friends */
function relTick(now){if(now-relTickAt<15000)return;relTickAt=now;const calm=['sit','sleep','eat','groom','knead','loaf','content','window','held','social'];
  const L=[...A.values()].filter(a=>!a.el.classList.contains('hidden')&&calm.includes(a.state));
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(Math.hypot(a.x-b.x,a.y-b.y)>95)continue;const r=rel(a.id,b.id);if(r<5)continue;
    addRel(a.id,b.id,.12*chem(catById(a.id),catById(b.id))*(a.state==='sleep'&&b.state==='sleep'?1.5:1))}}
let tv=false, snowing=true, snowNext=Date.now()+rand(240,480)*1000, phase='day', previewPhase=null;
function syncLitter(){const n=1+(has('litter2')?1:0)+(has('litter2')&&has('litter3')?1:0);while(S.litter.length<n)S.litter.push({dirt:0,tier:'basic'});S.litter.length=n}

/* ---------- happiness and petting ---------- */
/* what lifts or limits a cat's happiness; the cap is 48 plus all of these */
function happyParts(c){const P=[];const add=(v,lab)=>{if(Math.round(v))P.push([Math.round(v),lab])};
  if(c.full>30)add({basic:0,premium:12,gourmet:22}[c.meal||'basic'],c.meal==='gourmet'?'gourmet food':'premium food');
  const bonus={basic:0,clumping:6,premium:12};let dirty=0;
  const lit=S.litter.reduce((s,b)=>{if(b.dirt>=85)dirty++;return s+(b.dirt<50?bonus[b.tier]:b.dirt<85?0:-14)},0)/S.litter.length;
  if(lit>0)add(lit,'nice clean litter');else if(lit<0)add(lit,dirty>1?'very dirty litter boxes':'a very dirty litter box');
  if(S.cats.length>2*S.litter.length)add(-6,`not enough litter boxes for ${S.cats.length} cats`);
  add(3*toyCount(),'toys');add(Math.min(12,decorCount()*1.5),'a nicely decorated room');add(c.bond*.12,'bond with Anna');
  if(S.poops.length)add(-8*S.poops.length,S.poops.length>1?`${S.poops.length} accidents on the floor`:'an accident on the floor');
  return P}
function happyCap(c){return Math.round(clamp(48+happyParts(c).reduce((s,[v])=>s+v,0),25,100))}
function petProfile(c){const T=c.traits||[];let cap=T.includes('cuddly')?6:3,refill=T.includes('cuddly')?40:90,gain=T.includes('cuddly')?1.2:1;
  if(T.includes('proud')){cap=Math.min(cap,2);refill=150;gain=2}
  if(T.includes('shy')){cap=c.bond<25?0:(T.includes('cuddly')?3:1);refill=200;gain=2.5}
  return{cap,refill,gain,label:cap>=6?'Loves lots of pets':cap>=3?'Likes a few pets':cap>=1?'Only now and then':'Not ready for pets yet'}}
/* ---------- needs (fish, poop, heart) and trust ---------- */
const WIN=120000,PET_WIN=180000;
const lapNeed=c=>{const T=c.traits||[];return T.includes('cuddly')?50:(T.includes('shy')||T.includes('proud'))?75:60};
const STAGES=['Wary','Friendly','Trusting','Lap cat'];
const stageOf=c=>{const n=lapNeed(c);return c.bond>=n?3:c.bond>=n-15?2:c.bond>=20?1:0};
function updateNeeds(c,a,now){
  if(c.outside)return;c.need??={};const N=c.need,T=c.traits||[],awake=!a||!['sleep','lap','drag'].includes(a.state);
  if(!N.food&&awake&&c.full<(T.includes('foodie')?50:40)){N.food={at:now};if(!tv)tip('needfood',`${c.name} is getting hungry (the fish). Drag ${c.sex==='f'?'her':'him'} to a full bowl for extra love, or ${c.sex==='f'?'she':'he'}'ll go by ${c.sex==='f'?'herself':'himself'} in a bit.`)}
  if(N.food&&c.full>=90)delete N.food;
  if(!N.lit&&awake&&c.lit>=70){N.lit={at:now};if(!tv)tip('needlit',`${c.name} needs the litter box. Drag ${c.sex==='f'?'her':'him'} to a clean one for bonus love.`)}
  if(N.lit&&c.lit<20)delete N.lit;
  const pp=petProfile(c);
  if(!N.pet&&awake&&pp.cap>0&&c.pets>=pp.cap&&!(c.annoyedUntil>now)&&now>(c.petCool||0)){N.pet={at:now};if(!tv)tip('needpet',`A heart means ${c.name} wants cuddles. Tap ${c.sex==='f'?'her':'him'} just the right number of times for a bonus.`)}
  if(N.pet&&now-N.pet.at>PET_WIN){delete N.pet;c.petCool=now+rand(4,9)*MIN}
}
function contentUp(c,a,v){c.content=(c.content||0)+v;if(c.content>=100){c.content=0;c.napUntil=Date.now()+rand(12,20)*MIN;if(c.need){delete c.need.pet}if(a&&!busy(a))a.timer=Math.min(a.timer,rand(4,9));if(!tv)tip('nap',`${c.name} is happy and full of love, so ${c.sex==='f'?'she':'he'}'s off for a nap. Cats need less while they sleep.`)}}
function careReward(c,a,kind){
  c.need??={};contentUp(c,a,kind==='food'?35:25);const n=c.need[kind],lvl=a.help===kind?2:n&&n.helped?1:0;a.help=null;delete c.need[kind];
  if(lvl===2){task('help');c.bond=Math.min(100,c.bond+2);c.happy=Math.min(happyCap(c),c.happy+8);heart(a.x,a.y-38);setTimeout(()=>heart(a.x+7,a.y-44),260);mark(a,'prr',1.6);sfx('purr');tip('help2',`${c.name} loved that you took care of ${c.sex==='f'?'her':'him'}. Bond up!`)}
  else if(lvl===1){c.bond=Math.min(100,c.bond+1);c.happy=Math.min(happyCap(c),c.happy+4);heart(a.x,a.y-38)}
  else c.bond=Math.min(100,c.bond+.3);
}
const INCOME=[['Normal',1],['Off',0],['Half',.5],['Double',2],['x10 (testing)',10]];
/* coin jar: about 15-25 coins an hour (happier cats fill it faster), so the small jar fills in 6-10 hours */
const rate=()=>(INCOME[S.incomeMode||0][1])*Math.min(25/3600,15/3600+S.cats.reduce((s,c)=>s+(5/3600)*(c.happy/100),0));

/* ---------- scene setup ---------- */
document.querySelector('#scene defs').insertAdjacentHTML('beforeend',catDefs());
{
  let s='';for(let j=0;j<46;j++)s+=`<circle cx="${rand(380,468).toFixed(1)}" cy="${rand(-66,122).toFixed(1)}" r="${rand(.6,1.4).toFixed(1)}"/>`;
  $('#snowfall').innerHTML=`<g class="snow">${s}</g><g class="snow" style="animation-delay:-4.5s">${s}</g>`;
}
/* falling snow over the garden: flakes repeat every 320px so the loop is seamless */
{const mk=(n,r0,r1)=>{let a='';for(let j=0;j<n;j++){const x=rand(-260,940).toFixed(1),y=rand(-320,0),r=rand(r0,r1).toFixed(1);a+=`<circle cx="${x}" cy="${y.toFixed(1)}" r="${r}"/><circle cx="${x}" cy="${(y+320).toFixed(1)}" r="${r}"/>`}return a};
 const el=document.getElementById('gSnow');if(el)el.innerHTML=`<g class="gsnow" opacity=".8">${mk(190,.7,1.5)}</g><g class="gsnow b">${mk(90,1.3,2.3)}</g>`}


/* ---------- home styles ---------- */
const WALLPAT={flowers:c=>`<g fill="${c}"><circle cx="7" cy="5.3" r="1.7"/><circle cx="7" cy="8.7" r="1.7"/><circle cx="5.3" cy="7" r="1.7"/><circle cx="8.7" cy="7" r="1.7"/><circle cx="21" cy="19.3" r="1.7"/><circle cx="21" cy="22.7" r="1.7"/><circle cx="19.3" cy="21" r="1.7"/><circle cx="22.7" cy="21" r="1.7"/></g><path d="M12 13 q2 -2 4 0 M2 25 q2 -2 4 0" stroke="${c}" stroke-width=".8" fill="none"/>`,
  stripes:c=>`<rect x="0" width="9" height="28" fill="${c}"/><rect x="14" width="2" height="28" fill="${c}"/>`,
  dots:c=>`<circle cx="7" cy="7" r="2.2" fill="${c}"/><circle cx="21" cy="21" r="2.2" fill="${c}"/>`,
  diamonds:c=>`<path d="M14 2 L20 14 L14 26 L8 14Z" fill="none" stroke="${c}" stroke-width="1"/><circle cx="0" cy="0" r="1.2" fill="${c}"/><circle cx="28" cy="28" r="1.2" fill="${c}"/>`,
  clouds:c=>`<g fill="${c}"><ellipse cx="8" cy="8" rx="5" ry="2.6"/><ellipse cx="11" cy="6.4" rx="3.4" ry="2.6"/><ellipse cx="21" cy="21" rx="4" ry="2"/></g>`,
  leaves:c=>`<g fill="${c}"><ellipse cx="7" cy="7" rx="2" ry="5" transform="rotate(30 7 7)"/><ellipse cx="11" cy="9" rx="1.6" ry="4" transform="rotate(-20 11 9)"/><ellipse cx="21" cy="21" rx="2" ry="5" transform="rotate(-30 21 21)"/></g><path d="M7 12 q1 4 4 6 M21 26 q-1 -3 2 -6" stroke="${c}" stroke-width=".6" fill="none"/>`};
const styleOpt=(cat,k)=>STYLES[cat].opts.find(o=>o.k===k)||STYLES[cat].opts[0];
let stylesKey='';
function applyStyles(){
  const key=JSON.stringify(S.style);if(key===stylesKey)return;stylesKey=key;
  const w=styleOpt('wall',S.style.wall);$('#ws1').setAttribute('stop-color',w.g[0]);$('#ws2').setAttribute('stop-color',w.g[1]);setHTML($('#wp'),WALLPAT[w.pat](w.pc));$('#wn1').setAttribute('stop-color',w.wain);$('#wn2').setAttribute('stop-color',shade(w.wain,-.04));
  const f=styleOpt('floor',S.style.floor);f.c.forEach((c,i)=>$('#fl'+i).setAttribute('fill',c));$('#flL').setAttribute('stroke',f.line);
  const cc=styleOpt('couch',S.style.couch);cc.c.forEach((c,i)=>$('#cb'+i).setAttribute('stop-color',c));
  const cu=styleOpt('curtains',S.style.curtains);document.querySelectorAll('#curtG stop').forEach((st,i)=>st.setAttribute('stop-color',cu.c[i%2]));
  const r=styleOpt('rug',S.style.rug);r.c.forEach((c,i)=>document.documentElement.style.setProperty('--rg'+i,c));
}

/* ---------- Anna ---------- */
let annaPet=false;
function renderAnna(){setAnnaColors(S.outfit);const ep=S.outfit.ear&&S.outfit.ear!=='none'?S.zoom.box.find(p=>p.id===S.outfit.ear):null;if(S.outfit.ear!=='none'&&S.outfit.ear!=='hoops'&&!ep)S.outfit.ear='none';const B=bfHere()?bfSVG(S.bf.outfit):null;$('#anna').innerHTML=(B?B.back:'')+annaSVG(S.outfit,ep,annaPet)+(B?B.front:'');$('#petarm').innerHTML=annaPet?annaPetArm(S.outfit):''}
/* ---------- him: call him over, or he sometimes drops by ---------- */
const BF_NAME='Phoebs';const bfN=()=>BF_NAME||'He';const bfn=()=>BF_NAME||'he';
const bfHere=()=>!!(S.bf&&S.bf.here);
function bfInitSpot(){if(bfHere()&&!SP.shoulder)shoulderSpot(true)}
function bfInit(){S.bf??={here:false,until:0,nextCall:0,outfit:'hoodie',gift:'',dropAt:0,comingAt:0,drops:true};S.bf.drops??=true;if(S.bf.here)S.bf.until=0;if(!S.bf.dropAt)S.bf.dropAt=bfNextDrop(Date.now())}
function bfNextDrop(now){const d=new Date(now);d.setDate(d.getDate()+(Math.random()<.5?1:2));d.setHours(Math.floor(rand(16,22)),Math.floor(rand(0,59)),0,0);return d.getTime()}
function bfCall(){bfInit();const B=S.bf,now=Date.now();if(!letterRead())return;if(B.here)return toast(`${bfN()} is already here.`);if(B.comingAt)return toast(`${bfN()} is on the way.`);
  B.comingAt=now+rand(20,40)*1000;sfx('pop');closeSheet();toast(`You call ${bfN()}. "On my way!"`);save()}
function bfArrive(drop){
  const B=S.bf,now=Date.now();B.here=true;shoulderSpot(true);B.comingAt=0;B.until=0;B.outfit=pick(Object.keys(BF_OUTFITS));renderAnna();sfx('welcome');
  const today=new Date().toDateString();let gift='';
  if(B.gift!==today){B.gift=today;const g=pick(['treats','catnip']);
    if(g==='treats'){S.treats=(S.treats||0)+3;gift=' and brought a bag of cat treats (+3)'}
    else if(g==='catnip'){gInit().catnip+=1;gift=' and brought a sprig of catnip'}
    else{const c=pick(CLAYS.filter(x=>!x.prem));S.zoom.clay[c.k]=(S.zoom.clay[c.k]||0)+2;gift=` and brought 2 blocks of ${c.name.toLowerCase()} clay`}}
  toast(drop?`Surprise! ${bfN()} came to sit with you${gift}.`:`${bfN()} is here${gift}. He'll stay as long as you like.`);hud();save()}
function bfLeave(quiet){const B=S.bf;if(!B||!B.here)return;B.here=false;shoulderSpot(false);B.nextCall=0;renderAnna();if(!quiet)toast(`${bfN()} gives you a kiss and goes off to do his own thing.`);save()}
function bfTick(now){bfInit();const B=S.bf;
  if(B.comingAt&&now>=B.comingAt)bfArrive(false);
  else if(!B.here&&!B.comingAt&&now>=B.dropAt){if(B.drops&&letterRead()&&now-B.dropAt<2*HOUR&&S.story.stage==='done')bfArrive(true);B.dropAt=bfNextDrop(now)}
  if(B.here&&B.until&&now>=B.until)bfLeave()}
const letterRead=()=>!!(S.letter&&S.letter.read);
const LETTER=`Hello, my love.

This game is a little gift made for you. I know it took a bit longer than I thought, but I put all my love into it and I might have gotten a bit carried away. I hope you like it enough to forgive my delay. I love you so much! Happy birthday, happy nameday and merry christmas! <3 <3 <3

With lots of love, Phoebs

PS: You can now call me when you want me to join you on the couch.`;
/* ===== Title screen: shown every time the game opens ===== */
const GAME_VERSION='v1.12 · Dec 13';
let titleUp=false,titleMode='start';const titleQ=[];
const afterTitle=fn=>{if(titleUp)titleQ.push(fn);else fn()};
function titleInstallStep(){return S.story.stage==='intro'&&!isApp()&&!inFrame&&!(S.install&&S.install.done)&&(phoneKind()!=='desktop'||installEvt)}
function renderTitle(){const el=$('#title');if(!el)return;const fresh=S.story.stage==='intro';
  let mid;
  if(titleMode==='install')mid=`<div class="tcard"><b>Before you begin</b><p>Put the game on your home screen, so your cats are always waiting in the same place. It opens full screen, like a real app.</p><ol class="isteps">${installSteps(phoneKind()).map(x=>`<li>${x}</li>`).join('')}</ol>${installEvt?'<button class="tbtn" data-t="install">Install now</button>':''}<button class="tlink" data-t="browser">Play in the browser anyway</button></div>`;
  else mid=`<button class="tbtn" data-t="go">${fresh?'Start':'Tap to continue'}</button>`;
  el.innerHTML=`<div class="tinner"><div class="tlogo">${LOGO_SVG}</div>${mid}</div><div class="tlinks"><button class="tlink" data-t="load">Load a save</button><span>·</span><button class="tlink" data-t="app">Play it like an app</button></div><div class="tver">${GAME_VERSION}</div>`}
function showTitle(){const el=document.createElement('div');el.id='title';el.className='title';document.body.appendChild(el);document.body.classList.add('titling');titleUp=true;titleMode=titleInstallStep()?'install':'start';renderTitle();
  el.addEventListener('click',e=>{const b=e.target.closest('button'),t=b&&b.dataset.t;
    if(t==='load'){openSheet('backup');return}
    if(t==='app'){openInstall(false);return}
    if(t==='browser'){titleMode='start';renderTitle();return}
    if(t==='install'){if(installEvt){const ev2=installEvt;installEvt=null;ev2.prompt();ev2.userChoice.then(r=>{if(r&&r.outcome==='accepted'){S.install={done:1};save()}renderTitle()}).catch(()=>{})}return}
    if(titleMode==='start'&&(t==='go'||!b))hideTitle()})}
function hideTitle(){const el=$('#title');if(!el||!titleUp)return;titleUp=false;try{audioInit();primePlayer();if(S.music&&!mTimer)startMusic()}catch(e){}sfx&&sfx('pop');el.classList.add('out');document.body.classList.remove('titling');setTimeout(()=>el.remove(),600);
  const q=titleQ.splice(0);q.forEach((f,i)=>setTimeout(f,350+i*50))}
/* ===== Play it like an app: install help ===== */
let installEvt=null,installShown=false;const sessionStart=Date.now();
const inFrame=(()=>{try{return window.top!==window}catch(e){return true}})();
const isApp=()=>{try{return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: minimal-ui)').matches||navigator.standalone===true}catch(e){return false}};
function phoneKind(){const u=navigator.userAgent||'';
  if(/FBAN|FBAV|Instagram|Messenger|Line\/|MicroMessenger|Snapchat|TikTok|; wv\)/.test(u))return 'inapp';
  if(/iPad|iPhone|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return /CriOS|FxiOS|EdgiOS/.test(u)?'iosother':'ios';
  if(/Android/.test(u))return /SamsungBrowser/.test(u)?'samsung':'android';
  return 'desktop'}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;if(view==='more')render();if(titleUp){if(titleMode==='start'&&titleInstallStep()&&S.story.stage==='intro')titleMode='install';renderTitle()}});
addEventListener('appinstalled',()=>{installEvt=null;S.install={done:1};save();toast('Installed! Open it from the new icon on your home screen.')});
function installSteps(k){
  const share='<svg viewBox="0 0 20 20" width="16" height="16" style="vertical-align:-3px"><path d="M10 2v11M6 6l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 9H4v9h12V9h-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  if(k==='ios')return ['Tap the <b>Share</b> button '+share+' at the bottom (or top) of Safari.','Scroll down and tap <b>Add to Home Screen</b>.','Tap <b>Add</b>. The game\'s icon appears on your home screen.'];
  if(k==='iosother')return ['Tap the <b>Share</b> button '+share+' in your browser.','Tap <b>Add to Home Screen</b>. If you can\'t find it, open this page in <b>Safari</b> and do it there.','Tap <b>Add</b>.'];
  if(k==='samsung')return ['Tap the <b>☰</b> menu at the bottom.','Choose <b>Add page to</b>, then <b>Home screen</b>.','Confirm. The game\'s icon appears on your home screen.'];
  if(k==='android')return ['Tap the <b>⋮</b> menu at the top right of Chrome.','Tap <b>Install app</b> or <b>Add to Home screen</b>.','Confirm. The game\'s icon appears on your home screen.'];
  if(k==='inapp')return ['This page is open inside another app, which can\'t install games and may not keep your progress.','Tap that app\'s <b>⋯</b> menu and choose <b>Open in browser</b> (Chrome or Safari).','Then come back here and follow the steps for your phone.'];
  return ['In Chrome or Edge, look for the <b>install</b> icon at the right end of the address bar, or open the <b>⋮</b> menu.','Choose <b>Install</b> (in Chrome it may be under <b>Cast, save and share</b>).','The game opens in its own window and gets an icon.']}
function openInstall(auto){
  installShown=true;const k=phoneKind(),app=isApp();
  const icon='<img src="apple-touch-icon.png" alt="" width="72" height="72" style="border-radius:18px;box-shadow:0 4px 12px rgba(0,0,0,.15)">';
  let body;
  if(app)body=`<p class="note">You're already playing the app version. Lovely!</p>`;
  else if(inFrame)body=`<p class="note">This preview can't be installed. Open the game's own link in Chrome or Safari, then use <b>Play it like an app</b> there.</p>`;
  else body=`<p class="note">Add the game to your home screen. It opens full screen, like a real app, and your cats are always waiting in the same place.</p><ol class="isteps">${installSteps(k).map(x=>`<li>${x}</li>`).join('')}</ol>`;
  const btns=(!app&&installEvt?`<button class="choice" data-install="go">Install now</button>`:'')+(auto&&!app?`<button class="choice ghost" data-install="later">Maybe later</button><button class="choice ghost" data-install="never">Don't show again</button>`:`<button class="choice" data-install="never">${app?'Close':'Got it'}</button>`);
  card.innerHTML=`<div class="letter-top">${icon}<h2 style="margin:10px 0 0">Play it like an app</h2></div>${body}<div class="choices">${btns}</div>`;
  modal.classList.add('open')}
const installDue=now=>!titleUp&&!installShown&&!inFrame&&!isApp()&&!(S.install&&S.install.done)&&(S.story.stage==='mamosHome'||S.story.stage==='done')&&now-sessionStart>40000&&(phoneKind()!=='desktop'||installEvt);
/* one-time nameday parcel from Phoebs (Anna's nameday, Dec 9 2026) */
const namedayDue=()=>!S.nameday26&&S.story.stage==='done'&&letterRead()&&Date.now()<new Date(2026,11,20).getTime();
function openNameday(){
  S.nameday26={at:Date.now()};
  for(const c of CLAYS.filter(c=>!c.prem))S.zoom.clay[c.k]=(S.zoom.clay[c.k]||0)+4;
  for(const c of CLAYS.filter(c=>c.prem&&!c.gold))S.zoom.clay[c.k]=(S.zoom.clay[c.k]||0)+2;
  S.coins+=250;hud();save();sfx('parcel');
  card.innerHTML=`<div class="letter-top"><svg viewBox="0 0 80 60" width="96" height="72" aria-hidden="true"><rect x="10" y="20" width="60" height="34" rx="4" fill="#f6c9cf" stroke="#d98c99" stroke-width="2"/><rect x="6" y="14" width="68" height="10" rx="3" fill="#f9d8dd" stroke="#d98c99" stroke-width="2"/><rect x="36" y="14" width="8" height="40" fill="#fff4e8"/><path d="M40 14c-6-10-16-6-12 0M40 14c6-10 16-6 12 0" fill="none" stroke="#fff4e8" stroke-width="3" stroke-linecap="round"/><path transform="translate(60 40) scale(.7)" d="M0 -4c-2.2-4.4-9-4.4-9 1.4 0 4.4 5.2 6.6 9 9.6 3.8-3 9-5.2 9-9.6 0-5.8-6.8-5.8-9-1.4z" fill="#e8798f"/></svg><h2 style="margin:8px 0 0">A parcel for you!</h2></div>
  <div class="letter">Happy nameday, my love!<br><br>I couldn't let today go by without a little something. Here's some clay for your next batch of earrings and a few coins for the shop. Spoil the cats, make something beautiful, and have the loveliest day.<br><br>I love you! &lt;3<br><br>Phoebs</div>
  <p class="note"><b>Inside the box:</b> 4 blocks of every clay colour, 2 of each premium clay, and 250 coins.</p>
  <div class="choices"><button class="choice" data-close="1">Thank you! ♥</button></div>`;
  modal.classList.add('open')}
function openCare(){
  S.care1={done:1,at:Date.now()};
  const reg=CLAYS.filter(c=>!c.prem);for(const c of reg)S.zoom.clay[c.k]=(S.zoom.clay[c.k]||0)+2;
  let n=0;for(let i=0;i<4;i++)n+=addStock();S.zoom.restockAt=Date.now()+restockGap();
  S.coins+=60;hud();save();sfx('parcel');
  card.innerHTML=`<div class="letter-top"><svg viewBox="0 0 80 60" width="96" height="72" aria-hidden="true"><rect x="10" y="20" width="60" height="34" rx="4" fill="#d9b48a" stroke="#a9825c" stroke-width="2"/><rect x="6" y="14" width="68" height="10" rx="3" fill="#e3c39a" stroke="#a9825c" stroke-width="2"/><rect x="36" y="14" width="8" height="40" fill="#e8798f"/><path d="M40 14c-6-10-16-6-12 0M40 14c6-10 16-6 12 0" fill="none" stroke="#e8798f" stroke-width="3" stroke-linecap="round"/></svg><h2 style="margin:8px 0 0">A little care package</h2></div>
  <p class="note">The clay shop heard that some customers were asking for earrings that were far too fancy for a brand new workshop. Sorry about that! Orders now ask only for colours, shapes and techniques, and better pairs simply pay more.</p>
  <p class="note">The paper snowflakes had also gone missing from the window. They're back now.</p>
  <p class="note"><b>Inside the box:</b> 2 blocks of every clay colour, a full restock at the clay shop, and 60 coins.</p>
  <div class="choices"><button class="choice" data-close="1">Thank you!</button></div>`;
  modal.classList.add('open')}
function openLetter(again){
  if(!again){S.letter.read=true;sfx('parcel');save()}
  const env='<svg viewBox="0 0 120 70" width="120" height="70"><rect x="8" y="8" width="104" height="58" rx="5" fill="#f3e3c7"/><path d="M8 13 L60 42 L112 13" fill="none" stroke="#d9c39f" stroke-width="2"/><path d="M60 46 c-7 -5 -9 -10 -5 -12 c2 -1 4 0 5 2 c1 -2 3 -3 5 -2 c4 2 2 7 -5 12z" fill="#e8798f"/></svg>';
  card.innerHTML=`<div class="letter-top">${env}<p class="note">${again?'Phoebs\'s letter':'A parcel came for you, and inside is a letter.'}</p></div><div class="letter">${esc(LETTER).replace(/\n/g,'<br>')}</div><div class="choices"><button class="choice" data-close="1">${again?'Close':'♥'}</button></div>`;
  modal.classList.add('open');
}
/* Nami's favourite place when Phoebs is over: his shoulder */
function shoulderSpot(on){if(on)SP.shoulder={x:233,y:122,elev:1,via:'arm'};else{delete SP.shoulder;for(const a of A.values())if(a.spot==='shoulder'||a.on==='shoulder'){a.spot=null;a.on=null;a.path=[];dropFloor(a)}}}
const BF_LINES=['gives your feet a little squeeze under the blanket.','steals a sip of your coffee.','says the cats are definitely plotting something.','pulls the blanket up over your toes.','hums along to the radio.','scratches his beard thoughtfully.','gives you a kiss on the head.'];
function bfTap(){sfx('pet');heart(214,82);setTimeout(()=>heart(182,84),200);toast(`${bfN()} ${pick(BF_LINES)}`)}
function petting(on){if(annaPet!==on){annaPet=on;renderAnna()}}

/* ---------- room rendering ---------- */
function renderRoom(){
  syncLitter();renderFurniture();
  setHTML($('#poops'),S.poops.map((p,i)=>`<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})" data-hit="poop" data-i="${i}">${POOP}</g>`).join(''));
  setHTML($('#parcelG'),S.pens.parcels>0?`<g transform="translate(${PARCEL_POS.x} ${PARCEL_POS.y})" data-hit="parcel"><ellipse class="pglow" cy="-2" rx="20" ry="8" fill="#fff3b0"/>${PARCEL}<g class="pmark"><circle cy="-24" r="5.4" fill="#e8798f" stroke="#fff" stroke-width="1"/><text y="-21.4" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="7.6" font-weight="700" fill="#fff">!</text></g><g fill="#f7d264"><path class="spark" d="M-16 -14 l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1z"/><path class="spark s2" d="M15 -18 l.8 2 2 .8 -2 .8 -.8 2 -.8 -2 -2 -.8 2 -.8z"/></g></g>`:'');
  $('#kib').style.display=S.bowl.n>0?'':'none';document.querySelectorAll('.kib2').forEach(k=>k.style.display=S.bowl.n>0?'':'none');if(![...A.values()].some(x=>x.state==='eat'))$('#kib').classList.remove('nomnom');{const hp=$('#hop');if(hp){const h=(17*Math.min(1,Math.max(0,S.bowl.n-1)/Math.max(1,bowlCap()-1))).toFixed(1);setA(hp,'height',h);setA(hp,'y',(-12-h).toFixed(1))}}setA($('#kib'),'fill',S.bowl.tier==='gourmet'?'#d98a78':S.bowl.tier==='premium'?'#b8743e':'#c98b55');
  setHTML($('#pencup'),penCupSVG(Object.keys(S.pens.owned)));
  const nowR=Date.now(),baking=S.zoom.batches.some(b=>(b.start||0)<=nowR&&nowR<b.ready),ready=S.zoom.batches.some(b=>nowR>=b.ready);
  $('#ovenglow').classList.toggle('on',baking);const rd=ready||S.zoom.reveal.length;$('#ovenready').style.display=rd?'':'none';$('#ovenrays').style.display=rd?'':'none';
  {const sc=$('#scene'),fo=S.fire===false;if(sc.classList.contains('fireoff')!==fo)sc.classList.toggle('fireoff',fo)}renderJar();renderGifts();updTaskChip();
  applyStyles();updateTime();
}

/* ---------- spots and movement ---------- */
const SP={
  couch:{x:229,y:181,elev:1,base:[229,230],sleep:1},arm:{x:247,y:154,elev:1,base:[258,232]},
  desktop:{x:432,y:157,elev:1,base:[436,224]},sill:{x:424,y:118,elev:1,via:'desktop',sleep:1,need:'cushion'},
  hearth:{x:311,y:213,sleep:1},desk:{x:424,y:214},
  lap:{x:180,y:177,elev:1,base:[204,234],need:'__never'}};
const SOFT=['couch','arm','pouf','bed','basket','sill','p2'];
const baseY=k=>{while(SP[k]&&SP[k].via)k=SP[k].via;return SP[k]&&SP[k].base?SP[k].base[1]+5:(SP[k]?SP[k].y:0)};
const sortKey=a=>a.state==='jump'&&a.j?a.j.k:a.on?baseY(a.on):(a.top!=null&&a.state!=='walk')?a.top:a.y;
const spotOk=k=>{const s=SP[k];return s&&(!s.need||has(s.need))};
const A=new Map(), catsG=$('#cats');
const occupied=(k,me)=>[...A.values()].some(b=>b!==me&&(b.spot===k||b.on===k));
function freeSpot(keys,me){const ok=keys.filter(k=>spotOk(k)&&!occupied(k,me));return ok.length?pick(ok):null}
function floorPt(){let x=rand(40,480),y=rand(232,290);if(x>450&&y>278)x=rand(140,420);return[x,y]}
function planTo(a,x,y,key,then,speed){
  a.top=null;
  const path=[],chain=[];let k=key;while(k&&SP[k]&&SP[k].elev){chain.unshift(k);k=SP[k].via}
  const idx=chain.indexOf(a.on);
  if(a.on&&a.on===key){}
  else if(idx>=0){for(let i=idx+1;i<chain.length;i++)path.push({t:'jump',x:SP[chain[i]].x,y:SP[chain[i]].y,on:chain[i]})}
  else{
    let cur=a.on;while(cur){const s=SP[cur];if(s.via&&!chain.includes(s.via)){path.push({t:'jump',x:SP[s.via].x,y:SP[s.via].y,on:s.via});cur=s.via}else if(s.via&&chain.includes(s.via)){break}else{path.push({t:'jump',x:s.base[0],y:s.base[1],on:null});cur=null}}
    if(chain.length){const b=SP[chain[0]].base;path.push({t:'walk',x:b[0],y:b[1]});chain.forEach(c=>path.push({t:'jump',x:SP[c].x,y:SP[c].y,on:c}))}
    else path.push({t:'walk',x,y:Math.max(206,y)});
  }
  a.path=path;a.then=then;a.speed=speed||30;a.spot=key||null;a.el.classList.toggle('run',(speed||30)>40);nextSeg(a);
}
function goTo(a,x,y,then,speed){planTo(a,x,y,null,then,speed)}
function goSpot(a,k,then){const s=SP[k];planTo(a,s.x,s.y,k,then)}
function nextSeg(a){
  const seg=a.path.shift();
  if(!seg){a.el.classList.remove('run');return arrive(a)}
  if(seg.t==='walk'){if(Math.hypot(seg.x-a.x,seg.y-a.y)<1.5)return nextSeg(a);a.state='walk';a.tx=seg.x;a.ty=seg.y;setPose(a,'walk')}
  else{a.state='jump';const k0=sortKey(a),k1=seg.on?baseY(seg.on):seg.y;a.j={k:Math.max(k0,k1),x0:a.x,y0:a.y,x1:seg.x,y1:seg.y,t:0,on:seg.on,dur:.42+Math.hypot(seg.x-a.x,seg.y-a.y)/420,h:Math.max(10,(a.y-seg.y)*.35+10)};if(Math.abs(seg.x-a.x)>1)a.dir=seg.x>a.x?1:-1;setPose(a,'leap')}
}
function spawn(c,from){
  const el=document.createElementNS(NS,'g');el.setAttribute('class','cat');el.innerHTML='<g></g><g></g>';
  el.addEventListener('pointerdown',e=>catDown(e,c.id));el.addEventListener('click',e=>e.stopPropagation());catsG.appendChild(el);
  const[x,y]=floorPt();
  const a={id:c.id,el,flip:el.firstChild,ov:el.lastChild,x,y,dir:-1,state:'sit',timer:rand(1,5),spot:null,on:null,pose:'',ovk:'',path:[],ph:0,speed:30,queue:[]};
  el._a=a;A.set(c.id,a);setPose(a,'sit');
  if(from==='door'){a.x=575;a.y=270;goTo(a,rand(320,380),rand(250,282),'arrive')}
  return a;
}
function syncActors(){const ids=new Set(S.cats.map(c=>c.id));for(const[id,a]of A)if(!ids.has(id)){a.el.remove();A.delete(id)}for(const c of S.cats)if(!A.has(c.id))spawn(c)}
function setPose(a,p,force){
  const c=catById(a.id);if(!c)return;const key=p+(hatType()||'');
  if(a.pose===key&&!force)return;a.pose=key;
  a.flip.innerHTML=`<g transform="scale(${(CS*(c.size||1)).toFixed(3)})">${catSVG(c.coat,p,hatType())}</g>`;updateOverlay(a);
}
function mark(a,type,secs){a.mark={type,until:Date.now()+secs*1000};updateOverlay(a)}
function updateOverlay(a){
  const c=catById(a.id);if(!c)return;const now=Date.now();let k='',h='';
  if(a.mark&&a.mark.until>now){k=a.mark.type;h={angry:ANGRY,startle:STARTLE,prr:PRR,zoomies:'<text class="zoomtxt" x="2" y="-38" text-anchor="middle">Zoomies!</text>',meow:'<text class="zoomtxt meow" x="-14" y="-34" text-anchor="middle">Meow!</text>'}[k]||''}
  else if(a.state==='sleep'){k='z';h='<text class="zz" x="10" y="-22">z</text>'}
  else if(tv){}
  else if(a.state==='askout'||c.need?.out){k='o';h=NEED_OUT}
  else if(c.need?.lit&&!['litter','lap'].includes(a.state)){k='l';h=NEED_LIT}
  else if(c.need?.food&&!['eat','lap'].includes(a.state)){k='f';h=NEED_FOOD}
  else if(c.need?.pet&&!['lap','drag','eat','litter'].includes(a.state)){k='w';h=WANT}
  if(k!==a.ovk){a.ovk=k;a.ov.innerHTML=h}
}

/* ---------- behaviour ---------- */
const busy=a=>['social','held','jump','tunnel','drag','lap','fall','askout','outside','bury','litter','qhide'].includes(a.state);
const awake=a=>a&&!['sleep'].includes(a.state);
function decide(a){
  const c=catById(a.id);if(!c)return;a.reps=0;
  const T=c.traits||[],night=tv||phase==='night',sc=[];const add=(k,v,extra)=>sc.push([k,v+rand(0,22),extra]);
  const N=c.need||{},nowD=Date.now();
  if(N.out)add('askout',300);
  if(c.napUntil>nowD)add('sleep',260);
  if(S.bowl.n>0&&N.food&&(N.food.ready||nowD-N.food.at>=WIN))add('eat',220);
  if((N.lit&&(N.lit.ready||nowD-N.lit.at>=WIN))||c.lit>=100)add('litter',200);
  if(T.includes('foodie')&&S.bowl.n===0&&N.food)add('beg',70);
  if(c.lapFirst&&c.bond>=lapNeed(c)&&!lapCat()&&!drag&&c.pets>=2&&nowD>(c.lapAt||0)&&!(c.annoyedUntil>nowD))add('lapsit',14+(T.includes('cuddly')?18:0));
  add('sleep',(100-c.energy)*1.1+(night?35:0)-(phase==='day'?10:0));
  add('play',(100-c.fun)*.9+(T.includes('playful')?30:0)-(night?15:0)-(c.energy<25?40:0));
  add('selfgroom',30+(T.includes('proud')?12:0));
  if(S.furn.bed?.v==='box'&&spotOk('bed')&&!occupied('bed',a))add('boxsit',20+(T.includes('playful')?12:0)+(T.includes('curious')?8:0));
  add('cuddle',(T.includes('cuddly')?40:10)+c.bond*.2+(bfHere()?25:0));
  if(c.id==='nami'&&bfHere()&&SP.shoulder&&!occupied('shoulder',a))add('shoulder',34);
  if(T.includes('proud'))add('perch',38);
  if(T.includes('shy'))add('hide',35);
  if(has('cushion'))add('window',phase==='day'?(has('feeder')?30:20):10);
  add('hearth',S.fire===false?4:phase==='day'?10:30);add('wander',20);
  const now=Date.now();
  for(const b of A.values()){
    if(b===a||busy(b)||b.on||now-(a.socAt||0)<60000||now-(b.socAt||0)<60000)continue;const bc=catById(b.id);if(!bc)continue;const r=rel(c.id,bc.id),d=Math.hypot(b.x-a.x,b.y-a.y);
    if(r>=50&&(b.state==='sit'||b.state==='sleep'))add('groom',20+r*.2+(T.includes('cuddly')?10:0),b);
    if(awake(b)&&c.energy>35&&bc.energy>35&&((r>=35&&(T.includes('playful')||(bc.traits||[]).includes('playful')))||r>=55)){add('playfight',10+(100-c.fun)*.3,b);add('chase',8+(100-c.fun)*.25,b)}
    if(r>=25&&awake(b)&&a.state!=='sleep'&&d<170&&!b.on)add('boop',10+r*.12,b);
    if(r>=72&&b.state==='sleep'&&!b.on&&c.energy<70)add('napwith',30+r*.3+(night()?20:0),b);
    if((T.includes('shy')||T.includes('proud'))&&r<35&&d<140&&awake(b))add('standoff',14,b);
  }
  sc.sort((p,q)=>q[1]-p[1]);doAction(a,c,sc[0][0],sc[0][2]);
}
const night=()=>tv||phase==='night';
function doAction(a,c,k,other){
  a.act=k;a.partner=null;
  if(k==='askout'){const sp=freeSpot(['sill','desktop'],a);if(sp)return goSpot(a,sp,'askout');return goTo(a,424,216,'askout')}
  if(k==='lapsit'){c.lapAt=Date.now()+rand(20,40)*MIN;return goSpot(a,'lap','lapsit')}
  if(k==='eat'){const b=pickBowl(a);a.bowl=b;return goTo(a,b.x+rand(21,24),b.y+rand(1,3),'eat')}
  if(k==='beg')return goTo(a,BOWL.x+20,BOWL.y+3,'beg');
  if(k==='litter'){if(S.litter.every(boxFull)){const[x,y]=floorPt();return goTo(a,x,y,'accident')}
    const taken=i=>[...A.values()].some(o=>o!==a&&o.act==='litter'&&o.box===i)?60:0;let bi=0;S.litter.forEach((b,i)=>{if(b.dirt+taken(i)<S.litter[bi].dirt+taken(bi))bi=i});a.box=bi;return goTo(a,LITTER_POS[bi].x-2,LITTER_POS[bi].y-4,'litter')}
  if(k==='shoulder'&&SP.shoulder)return goSpot(a,'shoulder','shoulder');
  if(k==='boxsit'){if(!occupied('bed',a))return goSpot(a,'bed','boxsit')}
  if(k==='sleep'){const s=freeSpot(['bed','bed','bed','basket','couch','sill','p2','pouf','hearth','hearth'],a);if(s)return goSpot(a,s,'sleep');const[x,y]=floorPt();return goTo(a,x,y,'sleep')}
  if(k==='selfgroom'){a.state='groom';a.timer=rand(10,18);a.gNext=performance.now()+rand(2.5,4)*1000;return setPose(a,pick(GROOMS))}
  if(k==='play'){
    const opts=['ball','ball','zoom'];if(spotOk('post'))opts.push('post');if(spotOk('p1')&&!occupied('p1',a))opts.push('pom');if(TUN)opts.push('tunnel','tunnel');
    const o=pick(opts);
    if(o==='ball'){a.reps=1+Math.floor(Math.random()*2);return ballApproach(a)}
    if(o==='post')return goSpot(a,'post','scratch');
    if(o==='pom')return goSpot(a,'p1','pom');
    if(o==='tunnel')return goTo(a,TUN.in[0],TUN.in[1],'tunnelIn');
    a.queue=[floorPt(),floorPt(),floorPt()];const[x,y]=a.queue.shift();if(!tv)mark(a,'zoomies',2.8);return goTo(a,x,y,'zoom',78);
  }
  if(other){const b=other;a.socAt=b.socAt=Date.now();
    if(k==='groom'){if(b.state!=='sleep')setPose(b,'sit');b.state='held';b.timer=14;b.path=[];a.partner=b.id;const side=a.x<b.x?-1:1;const tx=clamp(b.x+side*24,36,500);return goTo(a,tx,b.y,'groom')}
    if(k==='playfight'||k==='chase'){if(b.on||b.state==='jump')return doAction(a,c,'wander');b.state='held';b.timer=10;b.path=[];a.partner=b.id;
      if(k==='chase'){b.state='walk';const[x,y]=floorPt();b.then='chased';b.path=[];planTo(b,x,y,null,'chased',80);a.queue=[];return goTo(a,clamp(x+(a.x<x?-26:26),36,500),y,'chaseEnd',72)}
      setPose(b,'sit');const side=a.x<b.x?-1:1;return goTo(a,clamp(b.x+side*36,36,500),b.y,'fightCrouch')}
    if(k==='boop'){b.state='held';b.timer=9;b.path=[];a.partner=b.id;const side=a.x<b.x?-1:1;return goTo(a,clamp(b.x+side*19,36,500),b.y,'boop')}
    if(k==='napwith'){a.partner=b.id;const side=a.x<b.x?-1:1;return goTo(a,clamp(b.x+side*17,36,500),b.y+.5,'napTogether')}
    if(k==='standoff'){a.dir=b.x>a.x?1:-1;a.state='social';a.timer=2.2;a.after='standoff';a.partner=b.id;setPose(a,'arch',true);mark(a,'angry',2.2);if(!tv)sfx('hiss');
      b.state='held';b.timer=1;b.dir=a.x>b.x?1:-1;setPose(b,'crouch');mark(b,'startle',1.5);addRel(c.id,b.id,-3);return}
  }
  if(k==='cuddle'){const s=freeSpot(['couch','arm','pouf'],a);if(s)return goSpot(a,s,'sit')}
  if(k==='perch'){const s=freeSpot(['p2','p1','sill','desktop'],a);if(s)return goSpot(a,s,'sit')}
  if(k==='hide'){const s=freeSpot(['desk','treehide','basket'],a);if(s)return goSpot(a,s,s==='basket'&&placed('nook')?.k==='igloo'?'sleep':'sit')}
  if(k==='window'){const s=freeSpot(['sill'],a);if(s)return goSpot(a,s,Math.random()<.4?'sleep':'sit')}
  if(k==='hearth'){const s=freeSpot(['hearth'],a);if(s)return goSpot(a,s,night()?'sleep':'sit')}
  if(has('rug')&&Math.random()<.4){const r=S.furn.rug;return goTo(a,clamp(r.x+rand(-70,70),40,490),clamp(r.y+rand(-6,7),236,292),'sit')}
  const[x,y]=floorPt();goTo(a,x,y,'sit');
}
/* yarn ball */
const BALLP={x:262,y:280};let ballAnim=null;
function drawBall(rot=0){$('#ball').setAttribute('transform',`translate(${BALLP.x.toFixed(1)} ${BALLP.y.toFixed(1)})`);const s=$('#ball .ballspin');if(s)s.setAttribute('transform',`rotate(${rot.toFixed(0)} 0 -3.6)`)}
function rollBall(dir){const x0=BALLP.x,y0=BALLP.y,x1=clamp(x0+dir*rand(40,90),60,470),y1=clamp(y0+rand(-14,14),246,290);ballAnim={x0,y0,x1,y1,t:0,dur:.9,dir}}
function ballApproach(a){const side=a.x<BALLP.x?-1:1;goTo(a,clamp(BALLP.x+side*26,40,490),BALLP.y,'ballCrouch')}
function faceRoom(a){a.dir=a.x<270?1:-1}
function arrive(a){
  const c=catById(a.id);if(!c)return;const t=a.then;a.then=null;
  if(a.spot&&SP[a.spot]&&SP[a.spot].topKey&&a.y===SP[a.spot].y)a.top=SP[a.spot].topKey;
  if(t==='zoom'&&a.queue.length){const[x,y]=a.queue.shift();return goTo(a,x,y,'zoom',78)}
  if(t==='zoom'){c.fun=Math.min(100,c.fun+35);c.energy=Math.max(0,c.energy-6);a.state='sit';a.timer=rand(3,6);faceRoom(a);return setPose(a,'sit')}
  if(t==='askout'){a.state='askout';a.timer=240;a.dir=1;setPose(a,'sit');if(!sheet.classList.contains('open'))panTo(430);return updateOverlay(a)}
  if(t==='goneout')return goneOut(a);
  if(t==='lapsit'){if(lapCat()){a.on=null;a.spot=null;a.state='fall';return planTo(a,rand(220,320),rand(240,270),null,'sit')}return toLap(a,c,true)}
  if(t==='eat'){a.dir=-1;a.state='eat';a.timer=5;eatFx(a);return setPose(a,'eat')}
  if(t==='shoulder'){a.state='sit';a.timer=rand(45,100);a.dir=-1;heart(a.x-6,a.y-16);return setPose(a,'sleep')}
  if(t==='boxsit'){a.state='sit';a.timer=rand(25,45);return setPose(a,Math.random()<.4?'content':'sit')}
  if(t==='beg'){a.dir=-1;a.state='beg';a.timer=8;setPose(a,'sit');return updateOverlay(a)}
  if(t==='litter'){a.state='litter';a.timer=3;faceRoom(a);return setPose(a,'strain')}
  if(t==='accident'){a.state='accident';a.timer=2;return setPose(a,'sit')}
  if(t==='scratch'){a.dir=-1;a.state='paw';a.timer=4.5;return setPose(a,'paw')}
  if(t==='pom'){a.dir=1;a.state='paw';a.timer=4.5;return setPose(a,'paw')}
  if(t==='ballCrouch'){a.dir=BALLP.x>a.x?1:-1;a.state='crouch';a.timer=rand(.9,1.6);a.after='pounce';return setPose(a,'crouch')}
  if(t==='ballHit'){rollBall(a.dir);a.state='paw';a.timer=1.3;a.after=a.reps-->0?'ballAgain':'playDone';return setPose(a,'paw')}
  if(t==='tunnelIn'){if(!TUN)return arrive(a);a.dir=1;a.state='tunnel';a.timer=1.4;a.el.classList.add('hidden');return}
  if(t==='boop'){const b=A.get(a.partner);if(b&&b.state==='held'){a.dir=b.x>a.x?1:-1;b.dir=-a.dir;setPose(a,'sit');setPose(b,'sit');a.state='social';a.timer=1.8;a.after='boopDone';b.timer=2.2;return}a.state='sit';a.timer=rand(2,4);setPose(a,'sit');return}
  if(t==='napTogether'){const b=A.get(a.partner);if(b&&b.state==='sleep'&&Math.hypot(a.x-b.x,a.y-b.y)<30){a.state='sleep';a.timer=Math.max(b.timer||0,rand(30,70));a.dir=b.x>a.x?1:-1;a.napWith=b.id;setPose(a,'sleep');b.timer=Math.max(b.timer||0,a.timer);heart((a.x+b.x)/2,Math.min(a.y,b.y)-30);addRel(a.id,b.id,2*chem(catById(a.id),catById(b.id)));return}a.state='sit';a.timer=rand(3,6);setPose(a,'sit');return}
  if(t==='groom'){const b=A.get(a.partner);if(b&&b.state==='held'){a.dir=b.x>a.x?1:-1;if(b.state!=='sleep'&&b.pose.indexOf('sleep')<0){b.dir=-a.dir}a.state='social';a.timer=7;a.after='groomDone';b.timer=7.5;setPose(a,'groomOther');if(b.pose.indexOf('sleep')<0)setPose(b,'content');return}}
  if(t==='fightCrouch'){const b=A.get(a.partner);if(b&&b.state==='held'){a.dir=b.x>a.x?1:-1;b.dir=-a.dir;a.state='social';a.timer=1.1;a.after='pounceFight';b.timer=6;setPose(a,'crouch');setPose(b,'crouch');return}}
  if(t==='chaseEnd'){const b=A.get(a.partner);c.fun=Math.min(100,c.fun+25);if(b){const bc=catById(b.id);if(bc)bc.fun=Math.min(100,bc.fun+25);addRel(c.id,b.id,1)}a.state='sit';a.timer=rand(3,6);return setPose(a,'sit')}
  if(t==='chased'){a.state='sit';a.timer=rand(2,4);faceRoom(a);return setPose(a,'sit')}
  if((t==='sleep'||t==='sit'||t==null)&&a.on&&SOFT.includes(a.on)&&Math.random()<kneadChance(c)){a.state='knead';a.timer=rand(5,9);a.after=t==='sleep'?'sleepK':null;faceRoom(a);setPose(a,'knead');mark(a,'prr',1.6);return}
  if(t==='sleep'){a.state='sleep';a.timer=rand(night()?40:18,night()?80:40);faceRoom(a);return setPose(a,'sleep')}
  if(t==='arrive'){a.state='sit';a.timer=3;faceRoom(a);return setPose(a,'sit')}
  a.state='sit';a.timer=rand(5,14);faceRoom(a);setPose(a,'sit');
}
function finish(a){
  const c=catById(a.id);if(!c)return;const after=a.after;a.after=null;
  if(a.state==='askout'){if(c.need)delete c.need.out;c.outNext=Date.now()+outInterval(c)*.5;a.state='sit';a.timer=rand(3,6);return setPose(a,'sit')}
  if(after==='lapNo'){a.state='fall';setPose(a,'sit');return planTo(a,rand(220,320),rand(240,270),null,'sit',50)}
  if(a.state==='knead'){c.happy=Math.min(happyCap(c),c.happy+3);if(after==='sleepK'){a.state='sleep';a.timer=rand(night()?40:18,night()?80:40);return setPose(a,'sleep')}a.state='sit';a.timer=rand(4,9);return setPose(a,'sit')}
  if(a.state==='eat'&&S.bowl.n>0){S.bowl.n--;c.full=100;c.meal=S.bowl.tier;careReward(c,a,'food');$('#kib')?.classList.remove('nomnom');renderRoom();tip('fed2','Tip: tap the craft table to make Zoomies earrings and earn coins.');if(!c.napUntil||c.napUntil<Date.now()){a.state='sit';a.timer=rand(2,3.5);return setPose(a,'content')}}
  if(a.state==='litter'){const b=S.litter[a.box||0]||S.litter[0];b.dirt=Math.min(100,b.dirt+100/USES[b.tier]);c.lit=0;careReward(c,a,'lit');renderRoom();if(b.dirt>70)tip('litter','Tip: the litter box needs cleaning. Tap it to scoop.');
    /* cover it up, then hop out of the box */
    a.state='bury';a.timer=rand(2.4,3.4);a.dir=-a.dir;setPose(a,'bury');buryFx(a);return}
  if(a.state==='bury'){const L=LITTER_POS[a.box||0]||LITTER_POS[0],side=a.x<270?1:-1,x=clamp(L.x+side*rand(30,40),40,490),y=clamp(L.y+rand(-2,6),236,292);a.dir=side;a.state='fall';setPose(a,'sit');return planJump(a,x,y,'sit')}
  if(a.state==='accident'){c.lit=0;if(c.need)delete c.need.lit;S.poops.push({x:a.x-8,y:a.y+1});renderRoom();toast(`Oh no, ${c.name} had an accident. The litter boxes are full!`)}
  if(a.state==='sleep')c.energy=Math.min(100,c.energy+30);
  if(a.state==='paw'&&!after)c.fun=Math.min(100,c.fun+30);
  if(a.state==='tunnel'){a.el.classList.remove('hidden');if(TUN){a.x=TUN.out[0];a.y=TUN.out[1]}a.dir=1;c.fun=Math.min(100,c.fun+20);a.queue=[floorPt()];if(!tv)mark(a,'zoomies',2.4);const[x,y]=floorPt();return goTo(a,x,y,'zoom',80)}
  if(after==='pounce'){return planJump(a,BALLP.x-a.dir*4,BALLP.y,'ballHit')}
  if(after==='ballAgain')return ballApproach(a);
  if(after==='playDone'){c.fun=Math.min(100,c.fun+30)}
  if(after==='boopDone'){const b=A.get(a.partner);if(b){heart((a.x+b.x)/2,Math.min(a.y,b.y)-34);addRel(c.id,b.id,1.5*chem(c,catById(b.id)));b.state='sit';b.timer=rand(2,5)}a.state='sit';a.timer=rand(2,4);return}
  if(after==='groomDone'){const b=A.get(a.partner);if(b){addRel(c.id,b.id,2);const bc=catById(b.id);if(bc){bc.happy=Math.min(happyCap(bc),bc.happy+4)}if(b.pose.indexOf('sleep')>=0){b.state='sleep';b.timer=rand(10,30)}else{b.state='sit';b.timer=rand(2,5);setPose(b,'sit')}}a.state='sit';a.timer=rand(2,4);return setPose(a,'sit')}
  if(after==='pounceFight'){const b=A.get(a.partner);if(!b)return decide(a);const mx=(a.x+b.x)/2,my=Math.max(a.y,b.y);a.el.classList.add('hidden');b.el.classList.add('hidden');b.state='held';b.timer=4;
    const g=document.createElementNS(NS,'g');g.setAttribute('transform',`translate(${mx} ${my})`);g.innerHTML=cloudSVG(catById(a.id).coat,catById(b.id).coat);$('#fx').appendChild(g);
    a.state='social';a.timer=2.4;a.after='fightEnd';a.cloud=g;return}
  if(after==='fightEnd'){const b=A.get(a.partner);a.cloud&&a.cloud.remove();a.el.classList.remove('hidden');c.fun=Math.min(100,c.fun+40);c.energy=Math.max(0,c.energy-10);
    if(b){b.el.classList.remove('hidden');const bc=catById(b.id);if(bc){bc.fun=Math.min(100,bc.fun+40);bc.energy=Math.max(0,bc.energy-10)}addRel(c.id,b.id,2);const[x,y]=floorPt();b.queue=[];planTo(b,x,y,null,'zoom',82)}
    a.state='sit';a.timer=rand(2,4);return setPose(a,'content')}
  if(after==='standoff'){const b=A.get(a.partner);if(b){const[x,y]=floorPt();planTo(b,x,y,null,'sit',60)}a.state='sit';a.timer=3;return setPose(a,'sit')}
  decide(a);
}
function planJump(a,x,y,then){a.path=[{t:'jump',x,y,on:null}];a.then=then;nextSeg(a)}
let lastT=performance.now();
function frame(t){
  const dt=Math.min(.1,(t-lastT)/1000);lastT=t;
  if(ballAnim){ballAnim.t+=dt;const s=Math.min(1,ballAnim.t/ballAnim.dur),e=1-(1-s)*(1-s);BALLP.x=ballAnim.x0+(ballAnim.x1-ballAnim.x0)*e;BALLP.y=ballAnim.y0+(ballAnim.y1-ballAnim.y0)*e;drawBall(e*ballAnim.dir*540);if(s>=1)ballAnim=null}
  for(const a of A.values()){
    let bob=0;
    if(a.state==='walk'){
      const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy),st=a.speed*dt;
      if(Math.abs(dx)>.5)a.dir=dx>0?1:-1;
      if(d<=st){a.x=a.tx;a.y=a.ty;nextSeg(a)}else{a.x+=dx/d*st;a.y+=dy/d*st;a.ph+=dt*(a.speed>40?13:6.8);bob=-Math.abs(Math.sin(a.ph))*(a.speed>40?1.3:.6)}
    }else if(a.state==='jump'){
      const j=a.j;j.t+=dt;const s=Math.min(1,j.t/j.dur);a.x=j.x0+(j.x1-j.x0)*s;a.y=j.y0+(j.y1-j.y0)*s;bob=-j.h*4*s*(1-s);
      if(s>=1){a.x=j.x1;a.y=j.y1;bob=0;a.on=j.on;nextSeg(a)}
    }else{
      if(a.state==='paw'&&a.then==null){}
      if(a.state==='drag'||a.state==='outside'){}
      else if(a.state==='lap')lapTick(a,dt);
      else if(a.state==='groom'&&t>a.gNext){a.gNext=t+rand(2.6,4.6)*1000;const cur=(a.pose||'').replace(hatType()||'#','');setPose(a,pick(GROOMS.filter(g=>g!==cur)));a.timer-=dt;if(a.timer<=0)finish(a)}
      else{a.timer-=dt;if(a.timer<=0)finish(a)}
    }
    a.el.setAttribute('transform',`translate(${a.x.toFixed(1)} ${(a.y+bob).toFixed(1)})`);
    if(a.fd!==a.dir){a.fd=a.dir;a.flip.setAttribute('transform',`scale(${a.dir} 1)`)}
  }
  /* depth order: move furniture around the cats, never the cats themselves, so their animations don't restart */
  const ch=[...catsG.children],D=ch.map(el=>[el,el._a?sortKey(el._a)+(el._a.state==='drag'?500:0):+el.dataset.y]).sort((p,q)=>p[1]-q[1]).map(x=>x[0]);
  if(D.some((el,i)=>el!==ch[i])){
    const cc=ch.filter(e=>e._a),cd=D.filter(e=>e._a);
    if(cc.some((e,i)=>e!==cd[i]))D.forEach((el,i)=>{const at=catsG.children[i];if(at!==el)catsG.insertBefore(el,at||null)});
    else{let ref=null;for(let i=D.length-1;i>=0;i--){const el=D[i];if(!el._a&&el.nextElementSibling!==ref)catsG.insertBefore(el,ref);ref=el}}
  }
  requestAnimationFrame(frame);
}
/* secret codes: words are stored only as hashes, so reading the page doesn't give them away */
const CODES={"0445a8a7": ["t-bf", "He is on his way over."], "6c28e821": ["t-coins", "A little envelope of 500 coins slides under the door."], "78fcebd9": ["t-ring", "Knock knock! Someone is at the door."], "7d3ed5f6": ["t-bake", "Ding! Everything in the oven is done."], "0df1aff8": ["t-parcel", "Parcels are on their way."], "5d2f3d3d": ["t-nami", "Nami is on her way."], "056692be": ["t-dirty", "Phew. The litter boxes are suddenly very used."], "4d8600ca": ["t-potty", "Everyone suddenly needs the litter box."], "80c8640d": ["t-play", "Everyone has the zoomies!"], "4ac5b6e8": ["t-groom", "Mamos goes to groom Nami."], "6b988093": ["t-fight", "Ding ding! Play fight!"], "cd577e0b": ["t-bonus", "Ho ho ho!"], "d6ca0810": ["t-daily", "A daily surprise appears."], "6f73e87d": ["t-order", "A new Zoomies order just came in."], "4f2127b3": ["t-gift", "One of the cats has a present for you."], "f8525509": ["t-jar", "The coin jar is full to the brim."], "347bd054": ["t-out", "Someone is meowing at the window."], "d4047421": ["t-gvisit", "A visitor is heading for the garden."], "57902d5c": ["t-grow", "Everything in the garden is ready to pick."], "0124909c": ["t-back", "Pspspsps… everyone comes running home."], "b80e4472": ["c-clay", "A clay delivery just arrived at the shop."], "c9baf695": ["c-dev", "Testing tools toggled in the More menu."]};
const DEV_BUILD=false,showDev=()=>DEV_BUILD||S.dev;
function codeNorm(x){return x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'')}
function codeHash(x){let h=0x811c9dc5;for(const b of new TextEncoder().encode(x)){h^=b;h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')}
function enterCode(){const el=$('#codein');if(!el)return;const raw=el.value;el.value='';const k=codeNorm(raw);if(!k)return;const hit=CODES[codeHash(k)];
  if(!hit){sfx('error');return toast(['Nothing happens. Maybe a different word?','The cats stare at you blankly.','Hmm, that doesn\'t seem to do anything.'][Math.floor(Math.random()*3)])}
  const[a,msg]=hit;S.codesUsed=(S.codesUsed||0)+1;
  if(a==='c-clay'){sfx('parcel');act('t-clay');return}
  if(a==='c-dev'){S.dev=!S.dev;toast(msg);render();save();return}
  sfx('bonus');act(a);setTimeout(()=>toast(msg),150);save();
}
const GROOMS=['groom','groomFace','groomSide','groomLeg','groomLeg'];
function buryFx(a){for(let i=0;i<6;i++)setTimeout(()=>{if(a.state!=='bury')return;if(i%2===0&&!tv)sfx('scratch');const g=document.createElementNS(NS,'g');g.setAttribute('transform',`translate(${a.x+a.dir*10+rand(-3,3)} ${a.y-6})`);g.innerHTML=`<circle class="sand" r="${rand(.8,1.3).toFixed(1)}" fill="#dcc79a" style="--dx:${(-a.dir*rand(4,10)).toFixed(1)}px"/>`;$('#fx').appendChild(g);setTimeout(()=>g.remove(),800)},150+i*380)}
function eatFx(a){
  const kb=$('#kib');if(kb&&S.bowl.n===1){kb.classList.remove('nomnom');void kb.getBBox;kb.classList.add('nomnom')}
  for(let i=0;i<5;i++)setTimeout(()=>{if(a.state!=='eat'||tv&&false)return;const g=document.createElementNS(NS,'g');{const bb=a.bowl||BOWL;g.setAttribute('transform',`translate(${bb.x+rand(-6,6)} ${bb.y-4})`)}
    g.innerHTML=i===2&&Math.random()<.7?`<text class="nomtxt" x="${rand(-4,4)}" y="-14">nom</text>`:`<circle class="crumb" r="1.2" fill="#c98b55" style="--dx:${rand(-6,6).toFixed(1)}px"/>`;$('#fx').appendChild(g);setTimeout(()=>g.remove(),1200)},300+i*700)}
function heart(x,y){const g=document.createElementNS(NS,'g');g.setAttribute('transform',`translate(${x} ${y})`);g.innerHTML='<path class="heart" d="M0 3C-6 -2 -3 -7 0 -4C3 -7 6 -2 0 3Z" fill="#e8798f"/>';$('#fx').appendChild(g);setTimeout(()=>g.remove(),1000)}
setInterval(()=>{for(const a of A.values())if(a.state==='social'&&a.after==='groomDone'&&Math.random()<.5){const b=A.get(a.partner);if(b)heart((a.x+b.x)/2,Math.min(a.y,b.y)-36)}},1600);


/* ---------- kneading, dragging and Anna's lap ---------- */
function kneadChance(c){const T=c.traits||[];return clamp((T.includes('cuddly')?.5:.06)+c.bond*.0025-(T.includes('proud')?.04:0),0,.75)}
const LAPZONE={x0:122,x1:222,y0:150,y1:216};
const svgPt=e=>{const sc=$('#scene'),pt=sc.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(sc.getScreenCTM().inverse())};
const inLap=p=>p.x>LAPZONE.x0&&p.x<LAPZONE.x1&&p.y>LAPZONE.y0&&p.y<LAPZONE.y1;
let drag=null;
function catDown(e,id){
  e.stopPropagation();
  if(tv){showTvBtns();return}
  if(arranging)return;
  const a=A.get(id);if(!a)return;e.preventDefault();
  drag={id,sx:e.clientX,sy:e.clientY,moved:false,pid:e.pointerId};
}
addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.pid)return;const a=A.get(drag.id),c=catById(drag.id);if(!a||!c)return;
  const p=svgPt(e);
  if(!drag.moved){if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<10)return;
    if(['social','held','tunnel','fall'].includes(a.state)){drag=null;return}
    drag.moved=true;if(a.state==='lap'){a.lap=null;petting(false)}
    releasePartner(a);a.path=[];a.then=null;a.after=null;a.on=null;a.spot=null;a.el.classList.remove('hidden','run');a.state='drag';setPose(a,'sit',true);a.ovk='';a.ov.innerHTML='';
    $('#lapglow').classList.toggle('show',!lapCat());needGlow(c);tip('drag','Drop a cat on Anna\'s lap for a cuddle!')}
  a.x=clamp(p.x,fitVB[0]+10,fitVB[0]+fitVB[2]-10);a.y=clamp(p.y+22,40,296);$('#lapglow').classList.toggle('hot',inLap(p)&&!lapCat());
});
function endDrag(e){
  if(!drag||(e&&e.pointerId!==drag.pid))return;const d=drag;drag=null;const a=A.get(d.id),c=catById(d.id);$('#lapglow').classList.remove('show','hot');$('#needglow').innerHTML='';if(!a||!c)return;
  if(!d.moved){if(a.state==='lap'){heart(a.x,a.y-34);return}return pet(d.id)}
  const p=e&&e.type!=='pointercancel'?svgPt(e):{x:a.x,y:a.y-22};
  if(c.need?.food&&S.bowl.n>0){const nb=bowls().find(b=>Math.hypot(a.x-b.x,a.y-b.y)<38);if(nb){a.bowl=nb;return helpTo(a,c,'food')}}
  if(c.need?.lit)for(let i=0;i<S.litter.length;i++)if(!boxFull(S.litter[i])&&Math.hypot(a.x-LITTER_POS[i].x,a.y-LITTER_POS[i].y)<40)return helpTo(a,c,'lit',i);
  if(inLap(p)&&!lapCat())return toLap(a,c);
  dropFloor(a);
}
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
function needGlow(c){
  let h='';const ring=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="20" ry="7" fill="#fff6c8" opacity=".35"/><ellipse class="ngring" cx="${x}" cy="${y}" rx="20" ry="7" fill="none" stroke="#f2c46d" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  if(c.need?.food&&S.bowl.n>0)for(const b of bowls())h+=ring(b.x,b.y+1);
  if(c.need?.lit)S.litter.forEach((b,i)=>{if(!boxFull(b))h+=ring(LITTER_POS[i].x,LITTER_POS[i].y)});
  $('#needglow').innerHTML=h;
}
function helpTo(a,c,kind,i){
  a.on=null;a.spot=null;a.top=null;a.path=[];a.help=kind;
  if(kind==='food'){const bb=a.bowl||BOWL;a.x=bb.x+22;a.y=bb.y+2;a.dir=-1;a.state='eat';a.timer=5;eatFx(a)}
  else{a.box=i;a.x=LITTER_POS[i].x-2;a.y=LITTER_POS[i].y-4;a.dir=1;a.state='litter';a.timer=3}
  setPose(a,kind==='lit'?'strain':'eat',true);updateOverlay(a);sfx('pop');
}
function releasePartner(a){const b=a.partner&&A.get(a.partner);if(b&&b.state==='held'){b.state='sit';b.timer=rand(1,3);b.el.classList.remove('hidden');setPose(b,'sit')}a.cloud&&a.cloud.remove();a.cloud=null;a.partner=null}
const lapCat=()=>[...A.values()].find(x=>x.state==='lap');
function dropFloor(a){const x=clamp(a.x,40,490),y=clamp(Math.max(a.y,236),236,290);a.state='fall';planJump(a,x,y,'sit')}
function toLap(a,c,self){
  const pp=petProfile(c),now=Date.now(),need=lapNeed(c);
  a.x=SP.lap.x;a.y=SP.lap.y;a.on='lap';a.spot='lap';a.dir=1;
  if(c.bond<need&&pp.cap>0&&!(c.annoyedUntil>now)){a.state='social';a.timer=.9;a.after='lapNo';setPose(a,'sit',true);mark(a,'startle',1.2);toast(`${c.name} isn't ready for laps yet. Trust: ${STAGES[stageOf(c)].toLowerCase()} (${Math.floor(c.bond)}/${need}). Keep caring for ${c.sex==='f'?'her':'him'}!`);return}
  if(pp.cap===0||(c.annoyedUntil&&now<c.annoyedUntil)||c.pets<1){
    a.state='social';a.timer=.9;a.after='lapNo';setPose(a,'arch',true);mark(a,pp.cap===0?'startle':'angry',1.2);
    toast(pp.cap===0?`${c.name} is too shy for cuddles yet.`:c.annoyedUntil&&now<c.annoyedUntil?`${c.name} is still grumpy. Give them some space.`:`${c.name} has had enough cuddles for now. Try again a bit later.`);return}
  const T=c.traits||[],knead=T.includes('cuddly')||Math.random()<kneadChance(c)*1.6;
  const max=10+c.pets*11;
  a.state='lap';a.lap={t:0,max,next:1.6,hearts:0,knead,per:c.pets/(max/2.2)};petting(true);setPose(a,knead?'knead':lapRest(c));
  if(!c.lapFirst){c.lapFirst=1;sfx('levelup');setTimeout(()=>{heart(a.x-8,a.y-40);heart(a.x+8,a.y-44);heart(a.x,a.y-50)},300);toast(`${c.name} trusts you enough to curl up on your lap! ${c.sex==='f'?'She':'He'}'s a lap cat now.`);save()}
  else if(self&&!tv)toast(`${c.name} hopped onto Anna's lap all by ${c.sex==='f'?'herself':'himself'}.`);
  else tip('lap',`${c.name} settles in. Anna puts her mug down for some cuddles.`);
}
const lapRest=c=>(c.traits||[]).includes('cuddly')||c.bond>60?'sleep':'content';
function lapTick(a,dt){
  const c=catById(a.id),L=a.lap;if(!c||!L)return leaveLap(a,c,false);
  L.t+=dt;L.next-=dt;
  const want=L.t>L.max-2.4?'sit':L.knead&&L.t<7?'knead':lapRest(c);if(a.pose!==want)setPose(a,want);
  if(L.next<=0&&L.t<L.max-2.4){L.next=2.2;L.hearts++;const pp=petProfile(c);
    c.pets=Math.max(0,c.pets-L.per);c.bond=Math.min(100,c.bond+pp.gain*.15);c.happy=Math.min(happyCap(c),c.happy+2);heart(a.x+rand(-6,6),a.y-30);if(L.hearts%3===1){mark(a,'prr',1.6);if(!tv)sfx('purr')}hud()}
  if(L.t>=L.max)leaveLap(a,c,true);
}
function leaveLap(a,c,happy){
  const L=a.lap;a.lap=null;petting(false);
  /* a lap session counts as a full cuddle: it uses up the cuddles the cat had saved, and clears a waiting heart */
  if(c){if(happy||(L&&L.t>=6)){c.pets=0;if(c.need?.pet){delete c.need.pet;contentUp(c,a,30)}c.petCool=Math.max(c.petCool||0,Date.now()+rand(6,12)*MIN)}else c.pets=Math.floor(c.pets||0)}if(c)c.lapAt=Math.max(c.lapAt||0,Date.now()+rand(15,30)*MIN);
  if(c&&happy){c.bond=Math.min(100,c.bond+1);heart(a.x,a.y-38);setTimeout(()=>heart(a.x+6,a.y-42),250);toast(`${c.name} hops down, happy and fluffy.`)}
  a.state='fall';setPose(a,'sit');planTo(a,rand(220,320),rand(240,270),null,'sit');save();
}

/* ---------- actions ---------- */
function pet(id){
  if(tv){showTvBtns();return}
  const c=catById(id),a=A.get(id);if(!c||!a||busy(a)||a.state==='knead'&&false)return;const now=Date.now(),pp=petProfile(c);
  if(a.petAt&&now-a.petAt<700)return;a.petAt=now;
  if(pp.cap===0){mark(a,'startle',1.5);if(a.state!=='walk'){const[x,y]=floorPt();goTo(a,x,y,'sit',45)}return tip('shy',`${c.name} is shy and not ready for pets yet. Feed them and give them time. Trust grows.`)}
  if(c.annoyedUntil&&now<c.annoyedUntil){c.bond=Math.max(0,c.bond-.5);mark(a,'angry',2);return}
  if(c.pets>=1){c.pets-=1;c.bond=Math.min(100,c.bond+pp.gain);c.happy=Math.min(happyCap(c),c.happy+5);heart(a.x+rand(-4,4),a.y-40);mark(a,'prr',1.6);sfx('pet');if(Math.random()<.5)sfx('purr');hud();
    if(c.pets<1){if(c.need?.pet){delete c.need.pet;contentUp(c,a,30);c.petCool=now+rand(6,12)*MIN;c.bond=Math.min(100,c.bond+1.5);c.happy=Math.min(happyCap(c),c.happy+6);setTimeout(()=>{heart(a.x-6,a.y-44);heart(a.x+6,a.y-46)},200);sfx('purr');task('cuddle');tip('petbonus',`Just the right amount of cuddles! ${c.name} trusts you a little more.`)}else tip('petfull',`${c.name} looks happy. Careful though: every cat has its own limit for cuddles.`)}return}
  c.bond=Math.max(0,c.bond-1);c.happy=Math.max(0,c.happy-6);c.annoyedUntil=now+40000;if(c.need)delete c.need.pet;mark(a,'angry',2.5);sfx('hiss');
  tip('overpet',`Too many cuddles! ${c.name} needs a break. (${pp.label}.)`);
  if(a.state!=='sleep'&&a.state!=='walk'){setTimeout(()=>{if(!busy(a)){const[x,y]=floorPt();goTo(a,x,y,'sit')}},900)}
}
function feed(){
  if(!S.cats.length)return toast('No cats yet!');
  const cap=bowlCap(),auto=S.furn.bowl?.v==='auto';
  if(S.bowl.n>=cap)return toast(auto?'The feeder is already full.':'There\'s still food in the bowl.');
  const tier=[...TIERS].reverse().find(t=>S.food[t]>0);if(!tier)return toast('Out of cat food. Grab some in the Shop.');
  const n=Math.min(S.food[tier],cap-S.bowl.n);S.food[tier]-=n;S.bowl={n:S.bowl.n+n,tier};
  renderRoom();hud();save();task('feed');sfx('feed');toast(auto?`Feeder filled: ${S.bowl.n} of ${cap} meals (${S.food[tier]} ${FOOD_TIERS.find(f=>f.k===tier).name.toLowerCase()} left).`:`Served ${FOOD_TIERS.find(f=>f.k===tier).name.toLowerCase()} (${S.food[tier]} left).`);
  for(const a of A.values()){const c=catById(a.id);if(c&&c.need?.food){c.need.food.helped=1;c.need.food.ready=1;if(['sit','beg','groom','knead'].includes(a.state))a.timer=rand(.2,2)}}
}
function cleanLitter(i){
  const b=S.litter[i];if(!b)return;if(b.dirt<8)return toast('This box is already clean.');
  const t=[...LTIERS].reverse().find(t=>S.litterStock[t]>0);if(!t)return toast('Out of litter. Get some in the Shop.');
  S.litterStock[t]--;S.litter[i]={dirt:0,tier:t};sfx('litter');task('litter');for(const c of S.cats)if(c.need?.lit){c.need.lit.helped=1;c.need.lit.ready=1;const a=A.get(c.id);if(a&&['sit','groom','knead'].includes(a.state))a.timer=rand(.3,2)}renderRoom();hud();save();toast(`Fresh ${LITTER_TIERS.find(l=>l.k===t).name.toLowerCase()}. Ahh.`);
}
function hud(){$('#coins').textContent=Math.floor(S.coins);$('#rate').textContent=`jar ${Math.floor(S.jar||0)}/${jarCap()}`;$('#food').textContent=TIERS.reduce((n,t)=>n+S.food[t],0);$('#catc').textContent=`${S.cats.length}/${roomCap()}`}
let toastQ=[];function flushToasts(){if(tv||!toastQ.length)return;toast(toastQ.shift());if(toastQ.length)setTimeout(flushToasts,3700)}
let toastT;function toast(m){if(tv){if(!toastQ.includes(m))toastQ.push(m);return}if(/^Not enough|not ready|too shy|wouldn't be room|overlaps|still grumpy|need the Christmas/.test(m))sfx('error');const t=$('#toast');t.innerHTML='<span></span><button class="tx" aria-label="Dismiss">×</button>';t.firstChild.textContent=m;t.style.transform='';t.style.opacity='';t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),Math.max(3400,m.length*55))}
function dismissToast(){const t=$('#toast');clearTimeout(toastT);t.classList.remove('show');t.style.transform='';t.style.opacity=''}
{let sw=null;const t=document.getElementById('toast');
  t.addEventListener('click',e=>{if(e.target.closest('.tx'))dismissToast()});
  t.addEventListener('pointerdown',e=>{if(e.target.closest('.tx'))return;sw={x:e.clientX,id:e.pointerId};clearTimeout(toastT)});
  addEventListener('pointermove',e=>{if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x;t.style.transform=`translateX(${dx}px)`;t.style.opacity=String(1-Math.min(1,Math.abs(dx)/160))});
  const end=e=>{if(!sw||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x;sw=null;if(Math.abs(dx)>50)dismissToast();else{t.style.transform='';t.style.opacity='';toastT=setTimeout(()=>t.classList.remove('show'),2000)}};
  addEventListener('pointerup',end);addEventListener('pointercancel',end)}
function tip(k,m){if(S.tips[k])return;S.tips[k]=1;setTimeout(()=>toast(m),900)}

/* ---------- Zoomies ---------- */
const zsel={clays:[],tech:'plain',bake:'quick',design:'insp',theme:'bloom',shape:'flower'};
function designPool(){const un=shapesUnlocked();if(zsel.design==='theme'){const th=ZTHEMES.find(t=>t.k===zsel.theme);const p=un.filter(s=>th&&th.shapes.includes(s.k));return p.length?p:un}if(zsel.design==='one'){const s=un.find(x=>x.k===zsel.shape);return s?[s]:un}return un}
const zbake=k=>BAKES.find(b=>b.k===k)||BAKES[0];
function shapesUnlocked(){const l=level(),m=new Date().getMonth()+1;return SHAPES.filter(s=>s.lvl<=l&&(!s.season||s.season===m))}
const ovenSlots=()=>{const l=level();return l>=9?4:l>=6?3:l>=3?2:1};
const boxCap=()=>S.zoom.boxCap||24;
function fmtDur(x){x=Math.max(0,Math.round(x));if(x<60)return x+' s';if(x<3600){const m=Math.floor(x/60),r=x%60;return m<10?`${m}:${String(r).padStart(2,'0')}`:`${Math.round(x/60)} min`}const h=Math.floor(x/3600),m=Math.round((x%3600)/60);return m?`${h} h ${m} min`:`${h} h`}
function ovenLeftText(b,now){return now>=b.ready?'Open the oven to see what you made.':`Ready in ${fmtDur((b.ready-now)/1000)}`}
/* the clay shop has a little stock of each colour that refills slowly and semi-randomly */
/* friendship with the clay shop grows as she buys clay: deliveries come a bit faster and the shelves hold more */
const SHOP_LV=[{n:0,name:'New customer'},{n:20,name:'Familiar face'},{n:50,name:'Regular'},{n:100,name:'Favourite customer'},{n:170,name:'Friend of the shop'},{n:260,name:'Practically family'}];
const shopLvl=()=>{const b=S.zoom.bought||0;let l=0;SHOP_LV.forEach((x,i)=>{if(b>=x.n)l=i});return l};
const STOCK_CAP=c=>{const l=shopLvl();return c.gold?1+(l>=5?1:0):c.prem?3+(l>=3?1:0)+(l>=5?1:0):6+(l>=2?2:0)+(l>=4?2:0)};
let STOCK_TOTAL=18;const stockTotalCap=()=>40+shopLvl()*8,restockGap=()=>rand(120,180)*MIN*Math.pow(.9,shopLvl()),deliverySize=()=>{const l=shopLvl();return Math.round(rand(4,6))+l+(l>=4?1:0)};
function delivery(){let n=0;const k=deliverySize();for(let i=0;i<k;i++)n+=addStock();return n}
const stockTotal=()=>CLAYS.reduce((n,c)=>n+(S.zoom.stock[c.k]||0),0);
function addStock(){const el=CLAYS.filter(c=>(S.zoom.stock[c.k]||0)<STOCK_CAP(c));if(!el.length||stockTotal()>=stockTotalCap())return 0;const c=pick(el.flatMap(c=>c.prem?[c]:[c,c,c]));S.zoom.stock[c.k]=(S.zoom.stock[c.k]||0)+1;return 1}
function restockTick(now){const Z=S.zoom;if(!Z.stock){Z.stock={};for(let i=0;i<16;i++)addStock()}if(!Z.restockAt)Z.restockAt=now+restockGap();let n=0,g=0;while(now>=Z.restockAt&&g++<300){n+=delivery();Z.restockAt+=restockGap()}if(now>=Z.restockAt)Z.restockAt=now+restockGap();if(n&&view==='shop'&&shopTab==='clay'&&sheet.classList.contains('open'))render();return n}
function startBatch(){
  const bk=zbake(zsel.bake);
  if(S.zoom.batches.length>=ovenSlots())return toast('All your ovens are busy.');
  if(!zsel.clays.length)return toast('Pick at least one clay.');
  {const miss=zsel.clays.filter(k=>!(S.zoom.clay[k]>0));if(miss.length)return toast(`You're out of ${CLAYS.find(c=>c.k===miss[0]).name.toLowerCase()} clay. Untick it or buy more at the clay shop.`)}
  if(zsel.tech==='pressed'&&!(gInit().flowers>0)){zsel.tech='plain';render();return toast('You need a pressed pansy for this technique. Grow some in the garden.')}
  const used=[];for(const k of zsel.clays){S.zoom.clay[k]--;used.push(k)}
  const t=TECHS.find(x=>x.k===zsel.tech)||TECHS[0],secs=Math.round(rand(bk.min,bk.max)*(1+(bk.k==='quick'?0:t.time/200))),now=Date.now();
  if(zsel.tech==='pressed')S.garden.flowers--;
  S.zoom.batches.push({design:zsel.design,pool:designPool().map(s=>s.k),id:'b'+now.toString(36)+Math.floor(Math.random()*99),bake:bk.k,clays:[...zsel.clays],used,tech:zsel.tech,n:bk.n,start:now,ready:now+secs*1000,secs});
  zsel.clays=zsel.clays.filter(k=>S.zoom.clay[k]>0);renderRoom();render();save();sfx('pop');task('bake');toast(`Into the oven they go! Ready in ${fmtDur(secs)}.`);
}
function cancelBake(id){const i=S.zoom.batches.findIndex(b=>b.id===id);if(i<0)return;const b=S.zoom.batches.splice(i,1)[0];(b.used||b.clays).forEach(k=>S.zoom.clay[k]=(S.zoom.clay[k]||0)+1);if(b.tech==='pressed')gInit().flowers++;sfx('away');toast('Baking cancelled. Your clay is back on the shelf.');renderRoom();render();save()}
function pairPrice(bk,sh,t,prem,q){return Math.max(1,Math.round((11+sh.cx*.4+t.val*.25+(prem?3:0))*QUALITY[q].mult*bk.mult))}
function openOven(id){
  const b=id?S.zoom.batches.find(x=>x.id===id):S.zoom.batches.find(x=>Date.now()>=x.ready);if(!b||Date.now()<b.ready)return;
  const bk=zbake(b.bake),t=TECHS.find(x=>x.k===b.tech)||TECHS[0],l=level(),un=shapesUnlocked(),pp=un.filter(s=>(b.pool||[]).includes(s.k)),pool=pp.length?pp:un,dq=(ZDESIGN.find(d=>d.k===(b.design||'insp'))||ZDESIGN[0]).q;
  const prem=b.clays.some(k=>CLAYS.find(c=>c.k===k)?.prem);const out=[];
  for(let i=0;i<b.n;i++){
    const sh=pick(pool),cl=[...b.clays].sort(()=>Math.random()-.5);
    const score=l*1.8+rand(0,40)+(prem?10:0)+t.bonus+bk.qb+dq,q=score<35?0:score<60?1:score<85?2:3;
    const build=l>=4&&Math.random()<.22?'link':pick(sh.builds.filter(x=>x!=='drop'||l>=2));
    const p={id:'z'+Date.now().toString(36)+i,seed:Math.floor(Math.random()*1e9),shape:sh.k,build,clays:cl,tech:b.tech,q,price:pairPrice(bk,sh,t,prem,q)};
    p.name=zname(p);out.push(p);S.zoom.xp+=10+q*5;S.zoom.made++;
  }
  const before=l;S.zoom.batches.splice(S.zoom.batches.indexOf(b),1);S.zoom.reveal=S.zoom.reveal.concat(out);renderRoom();render();save();
  sfx('unbox');if(level()>before){setTimeout(()=>{sfx('levelup')},700);const L=level(),nu=SHAPES.filter(x=>x.lvl===L&&!x.season).map(x=>x.name.toLowerCase());setTimeout(()=>toast(`Crafting skill up! Level ${L}.${nu.length?` New shapes: ${nu.join(', ')}.`:''}${[3,6,9].includes(L)?' You got another oven!':''}`),400)}
}
function zname(p){const c=CLAYS.find(x=>x.k===p.clays[0]),sh=SHAPES.find(s=>s.k===p.shape);
  const pre={pressed:'Pressed pansy',folk:'Blue folk',floral:'Floral',glow:'Glowing',emboss:'Embossed',stamp:'Stamped',marble:'Marbled',terrazzo:'Terrazzo',goldleaf:'Gold leaf'}[p.tech]||c.name;
  return `${pre} ${sh.name.toLowerCase().replace('christmas','Christmas')} ${p.build==='stud'?'studs':p.build==='drop'?'drops':'danglers'}`}
function resolvePair(id,keep){const i=S.zoom.reveal.findIndex(p=>p.id===id);if(i<0)return;const p=S.zoom.reveal.splice(i,1)[0];
  if(keep&&S.zoom.box.length>=boxCap()){S.zoom.reveal.splice(i,0,p);return toast('Your Zoomies box is full. Sell a pair from it, or get a bigger box in the Shop.')}
  if(keep){sfx('pop');S.zoom.box.push(p);toast('Saved in your Zoomies box. Anna can wear them!')}else{S.coins+=p.price;S.story.sold=1;sfx('coin');task('sell');toast(`Sold for ${p.price} coins!`)}hud();renderRoom();render();save()}

/* ---------- wardrobe previews ---------- */
const WARD_VB={ear:'128 98 44 22',hair:'116 62 68 104',glasses:'127 72 46 40',head:'110 56 80 56',top:'122 112 58 64',socks:'203 165 28 22',mug:'135 136 34 30'};
function wardPreview(tab,k){
  if(tab==='blanket'){const b=BLANKETS[k]||BLANKETS.cream;
    return`<svg class="wprevA" viewBox="0 0 32 28"><rect x="3" y="5" width="26" height="17" rx="4" fill="${b[0]}"/><rect x="3" y="17" width="26" height="5" rx="2" fill="${b[1]}"/>${k==='plaid'?`<path d="M3 10 H29 M3 15 H29" stroke="${b[3]}" stroke-width="1.6"/><path d="M10 5 V22 M21 5 V22" stroke="${b[2]}" stroke-width="1.2"/>`:`<path d="M5 11 l3 -2 3 2 3 -2 3 2 3 -2 3 2 3 -2 3 2" stroke="${b[2]}" stroke-width="1.2" fill="none"/><path d="M3 15 H29" stroke="${b[3]}" stroke-width="1.4"/>`}<path d="M5 22 v3 M9 22 v3 M13 22 v3 M17 22 v3 M21 22 v3 M25 22 v3" stroke="${b[1]}" stroke-width="1"/></svg>`}
  const vb=WARD_VB[tab];if(!vb)return'';
  return`<svg class="wprevA" viewBox="${vb}">${annaSVG(Object.assign({},S.outfit,{[tab]:k,ear:'none'}),null)}</svg>`;
}

/* ---------- Pen Pals ---------- */
function orderPen(){if(S.coins<PEN_COST)return toast('Not enough coins.');S.coins-=PEN_COST;S.pens.orders.push({at:Date.now()+rand(15,30)*MIN});hud();render();save();toast('Ordered! A parcel will arrive in a little while.')}
function rollPen(){let r=Math.random()*100,tier='common';for(const k of['legend','ultra','rare','common']){r-=RARITY[k].w;if(r<=0){tier=k;break}}return pick(PENS.filter(p=>p.r===tier))}
function unbox(){
  if(S.pens.parcels<=0)return;S.pens.parcels--;const p=rollPen(),isNew=!S.pens.owned[p.id];
  sfx('unbox');S.pens.owned[p.id]=(S.pens.owned[p.id]||0)+1;if(!isNew)S.pens.points+=RARITY[p.r].pts;renderRoom();save();
  card.innerHTML=`<div class="unbox" style="--rc:${RARITY[p.r].col}">${penSVG(p,'bigpen')}</div><span class="badge" style="background:${RARITY[p.r].col}">${RARITY[p.r].name}</span><h2>${esc(p.name)}</h2><p>${isNew?'New for your collection!':`A duplicate. +${RARITY[p.r].pts} pen points.`}</p><p class="note">${Object.keys(S.pens.owned).length} of ${PENS.length} collected</p><button class="primary" data-close="1">Lovely</button>`;
  modal.classList.add('open');
}

/* ---------- sheets ---------- */
const sheet=$('#sheet'),panel=$('#panel');let shopTab='home',renaming=null,resetArm=false,view='',wardTab='top';
function openSheet(v){if(!sheet.classList.contains('open'))sfx('open');view=v;render();sheet.classList.add('open')}
function closeSheet(){if(sheet.classList.contains('open'))sfx('close');sheet.classList.remove('open');view='';renaming=null;resetArm=false;bkArm=false}
const head=t=>`<div class="ph"><h2>${t}</h2><button class="x" data-act="close" aria-label="Close">×</button></div>`;
const coinBtn=(attr,price,dis,label)=>`<button class="buy" ${attr} ${dis?'disabled':''}>${label||price+' coins'}</button>`;
function styleSwatch(cat,o){
  if(cat==='wall')return`<svg class="sws" viewBox="0 0 28 28"><rect width="28" height="28" fill="${o.g[0]}"/>${WALLPAT[o.pat](o.pc)}<rect y="20" width="28" height="8" fill="${o.wain}"/></svg>`;
  if(cat==='floor')return`<svg class="sws" viewBox="0 0 28 28">${o.c.map((c,i)=>`<rect y="${i*5.6}" width="28" height="5.6" fill="${c}"/>`).join('')}</svg>`;
  if(cat==='couch')return`<svg class="sws" viewBox="0 0 28 28"><rect x="3" y="6" width="22" height="12" rx="4" fill="${o.c[0]}"/><rect x="2" y="14" width="24" height="8" rx="3" fill="${o.c[3]}"/><rect x="1" y="11" width="5" height="12" rx="2.5" fill="${o.c[5]}"/><rect x="22" y="11" width="5" height="12" rx="2.5" fill="${o.c[5]}"/></svg>`;
  if(cat==='curtains')return`<svg class="sws" viewBox="0 0 28 28"><rect width="28" height="28" fill="#e6f3fa"/><path d="M2 0 h9 q-3 14 1 28 h-10z M26 0 h-9 q3 14 -1 28 h10z" fill="${o.c[0]}"/><path d="M5 0 q-1 14 1 28 M23 0 q1 14 -1 28" stroke="${o.c[1]}" stroke-width="2" fill="none"/></svg>`;
  if(cat==='rug')return`<svg class="sws" viewBox="0 0 28 28">${o.c.map((c,i)=>`<ellipse cx="14" cy="14" rx="${13-i*2.4}" ry="${8-i*1.5}" fill="${c}"/>`).join('')}</svg>`;
}
function render(){
  if(!view)return;
  if(view==='shop'){
    const tabs=[['home','Home'],['cats','For cats'],['hol','Holiday'],['style','Style'],['supplies','Supplies'],['clay','Clay']];
    let body='';
    if(shopTab==='supplies'){
      body+=FOOD_TIERS.map(f=>`<div class="item"><svg class="pv" viewBox="0 0 30 34"><use href="#d-food-${f.k}"/></svg><div class="it"><b>${f.name}</b><span>${f.desc} You have ${S.food[f.k]}.</span></div>${coinBtn(`data-buyfood="${f.k}"`,f.price,S.coins<f.price)}</div>`).join('');
      body+=LITTER_TIERS.map(f=>`<div class="item"><svg class="pv" viewBox="0 0 30 34"><use href="#d-lit-${f.k}"/></svg><div class="it"><b>${f.name}</b><span>${f.desc} You have ${S.litterStock[f.k]}.</span></div>${coinBtn(`data-buylit="${f.k}"`,f.price,S.coins<f.price)}</div>`).join('');
      body+=`<div class="item"><svg class="pv" viewBox="-2 0 34 34"><use href="#d-treats"/></svg><div class="it"><b>Tuna treats</b><span>5 treats. Foodie strays find them irresistible. You have ${S.treats}.</span></div>${coinBtn('data-buytreats="1"',15,S.coins<15)}</div>`;
    }else if(shopTab==='clay'){
      body+=`<p class="note">Each bake uses one block of every clay you pick, however many pairs it makes. New deliveries arrive every two or three hours (next delivery in about ${fmtDur(Math.max(60,(S.zoom.restockAt-Date.now())/1000))}).</p><div class="item"><div class="it"><b>Clay shop: ${SHOP_LV[shopLvl()].name}</b><span>${shopLvl()<5?`The more clay you buy, the better they know you. Next: ${SHOP_LV[shopLvl()+1].name} (${(S.zoom.bought||0)} of ${SHOP_LV[shopLvl()+1].n} blocks bought).`:'They save the best clay for you.'}</span><div class="bar"><i style="width:${shopLvl()<5?Math.round(((S.zoom.bought||0)-SHOP_LV[shopLvl()].n)/(SHOP_LV[shopLvl()+1].n-SHOP_LV[shopLvl()].n)*100):100}%;background:#8fb9a8"></i></div></div></div>`+[...CLAYS].sort((x,y)=>((S.zoom.stock[y.k]||0)>0)-((S.zoom.stock[x.k]||0)>0)).map(c=>{const st=S.zoom.stock[c.k]||0;return`<div class="item${st?'':' soldout'}"><div class="clayblk${c.speck?' speck':''}" style="background:${c.c}"></div><div class="it"><b>${c.name}${c.prem?' <em class="tag">premium</em>':''}</b><span>You have ${S.zoom.clay[c.k]||0} · ${st?`${st} in the shop`:'sold out'}</span></div>${coinBtn(`data-buyclay="${c.k}"`,c.price,!st||S.coins<c.price,st?null:'Sold out')}</div>`}).join('');
      body+=`<div class="item"><div class="it"><b>Bigger Zoomies box</b><span>Keep up to 48 pairs instead of 24.</span></div>${coinBtn('data-buybox="1"',120,(S.zoom.boxCap||24)>=48||S.coins<120,(S.zoom.boxCap||24)>=48?'Owned':null)}</div><p class="note">Techniques: bought once, used forever. Fancier techniques add a little bake time.</p>`+TECHS.filter(t=>t.price).map(t=>{const own=S.zoom.techs[t.k];return`<div class="item"><div class="it"><b>${t.name}</b><span>${t.desc}</span></div>${coinBtn(`data-buytech="${t.k}"`,t.price,own||S.coins<t.price,own?'Owned':null)}</div>`}).join('');
    }else if(shopTab==='style'){
      body+=`<p class="note">Buy a style once, then switch between your styles any time for free.</p>`+Object.entries(STYLES).map(([cat,def])=>{
        const locked=def.need&&!has(def.need);
        return`<h3>${def.name}${locked?' <em class="tag">buy the rug first</em>':''}</h3><div class="styles">${def.opts.map(o=>{const own=S.styleOwned[cat]?.[o.k],on=S.style[cat]===o.k;
          return`<button class="stl ${on?'on':''}" ${locked?'disabled':''} data-style="${cat}:${o.k}">${styleSwatch(cat,o)}<b>${o.name}</b><small>${on?'Using':own?'Use':o.price+' coins'}</small></button>`}).join('')}</div>`}).join('');
    }else{
      body=furnShopHTML(shopTab);
    }
    panel.innerHTML=head('Shop')+`<div class="tabs scroll">${tabs.map(([k,l])=>`<button data-tab="${k}" class="${k===shopTab?'on':''}">${l}</button>`).join('')}</div>`+body;
  }else if(view==='cats'){
    const bar=(l,v,col,mk)=>`<div class="bl"><span>${l}</span><span>${Math.round(v)}%</span></div><div class="bar">${mk!=null?`<b style="left:${mk}%"></b>`:''}<i style="width:${v}%;background:${col}"></i></div>`;
    panel.innerHTML=head(`Cats (${S.cats.length}/${roomCap()})`)+(gInit().catnip>0?`<p class="note">You have ${S.garden.catnip} ${S.garden.catnip>1?'sprigs':'sprig'} of catnip. Give one to a cat for zoomies, a happier mood and a little more bond.</p>`:'')+(S.cats.length?S.cats.map(c=>{const pp=petProfile(c);const friends=[];
      return`<div class="crow"><svg class="pv" viewBox="-58 -108 86 114">${catSVG(c.coat,'sit')}</svg><div class="it">${renaming===c.id?
      `<input type="text" id="rn" maxlength="18" value="${esc(c.name)}" aria-label="New name">`:`<b>${esc(c.name)}</b><span>${c.outside?'<b class="outtag">Outside on an adventure</b> · ':''}${cap(lab(c))} · ${pp.label.toLowerCase()}${friends.length?` · friends with ${friends.join(', ')}`:''}</span>`}
      ${(()=>{const st=stageOf(c);return`<span class="trustline">Trust: <b>${STAGES[st]}</b>${st<3?` · ${Math.floor(c.bond)}/${lapNeed(c)} to lap cat`:c.lapFirst?" · loves Anna's lap":" · ready for Anna's lap"}</span>`})()}
      ${(()=>{const cap=happyCap(c),neg=happyParts(c).filter(([v])=>v<0);return cap<100?`<span class="trustline">Happiness can reach <b>${cap}%</b>${neg.length?` · held back by ${neg.map(([v,l])=>`${l} (${v})`).join(', ')}`:''}</span>`:''})()}
      <div class="traits">${(c.traits||[]).map(t=>`<em class="tag" title="${TRAITS[t].home}">${TRAITS[t].label}</em>`).join('')}</div>
      ${S.cats.length>1?`<div class="friends"><span>Friends:</span>${S.cats.filter(o=>o!==c).sort((x,y)=>rel(c.id,y.id)-rel(c.id,x.id)).map(o=>{const v=rel(c.id,o.id),st=relStage(v);return`<em class="fr fr-${st.k}" title="${st.name}">${esc(o.name)} <i>${st.k==='strangers'?'':st.icon}</i><small>${st.name}</small></em>`}).join('')}</div>`:''}
      <div class="bars">${bar('Full',c.full,'#f2c46d')}${bar('Happy',c.happy,'#e8798f',happyCap(c))}${bar('Bond with Anna',c.bond,'#8fb9a8')}</div></div>
      <div class="cbtns">${renaming===c.id?`<button class="sm" data-save="${c.id}">Save</button>`:`<button class="sm ghost" data-rename="${c.id}">Rename</button>`}${!c.outside&&S.garden?.catnip>0?`<button class="sm ghost" data-catnip="${c.id}">Give catnip</button>`:''}${c.outside?`<button class="sm" data-callback="${c.id}">${c.outside.phase==='back'?'Let in':'Call back'}</button>`:''}</div></div>`}).join('')+`<p class="note">The line on the happiness bar is the most happiness this cat can reach right now. Better food, cleaner litter, toys and decorations raise it. Petting builds the bond, but each cat has its own limit.</p>`:
      `<p class="note">No cats yet.</p>`)+(S.returning.length?`<p class="note">${S.returning.length} ${S.returning.length>1?'cats are':'cat is'} still thinking it over. They'll be back.</p>`:'');
  }else if(view==='zoomies'){
    const l=level(),nx=LEVELS[l]||null,pv=LEVELS[l-1]||0,pct=nx?Math.round((S.zoom.xp-pv)/(nx-pv)*100):100;
    let body=`<div class="lvl"><b>Crafting skill: level ${l}</b><div class="bar"><i style="width:${pct}%;background:#e8798f"></i></div><span class="note">${nx?`${S.zoom.xp-pv} / ${nx-pv} XP to the next level`:'Max level!'}</span></div>`;
    const B=S.zoom.batches,slots=ovenSlots(),nowV=Date.now(),full=S.zoom.box.length>=boxCap();
    if(S.zoom.reveal.length){
      body+=`<h3>Fresh out of the oven</h3><div class="cards">${S.zoom.reveal.map(p=>`<div class="zc">${cardSVG(p)}<b>${esc(p.name)}</b><span class="stars">${'★'.repeat(QUALITY[p.q].stars)}${'☆'.repeat(4-QUALITY[p.q].stars)} ${QUALITY[p.q].name}</span><div class="row2"><button class="sm" data-sell="${p.id}">Sell ${p.price}</button><button class="sm ghost" data-keep="${p.id}" ${full?'disabled title="Box full"':''}>${full?'Box full':'Keep'}</button></div>${deliverBtn(p)}</div>`).join('')}</div>
      <button class="primary" data-act="sellall">Sell all for ${S.zoom.reveal.reduce((n,p)=>n+p.price,0)} coins</button>`;
    }
    if(B.length)body+=`<h3>Ovens (${B.length} of ${slots} in use)</h3>`+B.map(b=>{const done=nowV>=b.ready,left=Math.max(0,(b.ready-nowV)/1000),pc=Math.round(100-left/(b.secs||300)*100);
      return`<div class="oven"><div class="ovenwin ${done?'done':'baking'}"></div><div class="it"><b>${done?'Ready!':'Baking…'}</b><span>${b.n} pairs · ${b.clays.map(k=>CLAYS.find(c=>c.k===k)?.name||'').join(', ')} · ${(TECHS.find(t=>t.k===b.tech)||TECHS[0]).name.toLowerCase()}</span><div class="bar"><i style="width:${clamp(pc,0,100)}%;background:#f2c46d"></i></div><span class="note" data-ovenleft="${b.id}">${ovenLeftText(b,nowV)}</span>
      <div class="row2"><button class="sm ${done?'':'off'}" data-openoven="${b.id}" ${done?'':'disabled'}>Open the oven</button>${done?'':`<button class="sm ghost" data-cancelbake="${b.id}">Cancel</button>`}</div></div></div>`}).join('');
    if(B.length<slots){
      const owned=CLAYS.filter(c=>S.zoom.clay[c.k]>0),bk=zbake(zsel.bake),have=zsel.clays.reduce((n,k)=>n+(S.zoom.clay[k]||0),0),cols=zsel.clays.length?zsel.clays:['pink','mustard'];
      body+=`<h3>${B.length?'Bake another batch':'Bake a batch'}: pick up to 3 clays (one block each)</h3>${owned.length?`<div class="chipsel">${owned.map(c=>`<button class="clay${zsel.clays.includes(c.k)?' on':''}${c.speck?' speck':''}" data-clay="${c.k}" style="--cc:${c.c}"><i></i>${c.name} <small>×${S.zoom.clay[c.k]}</small></button>`).join('')}</div>`:`<p class="note">You're out of clay! The clay shop gets new blocks every hour or two.</p>`}
      <h3>How long?</h3><div class="styles bakes">${BAKES.map(x=>`<button class="stl ${zsel.bake===x.k?'on':''}" data-bake="${x.k}"><b>${x.name}</b><small>${x.desc}</small><em class="tag">${x.n} pairs</em></button>`).join('')}</div>
      <h3>Design</h3><div class="styles bakes">${ZDESIGN.map(x=>`<button class="stl ${zsel.design===x.k?'on':''}" data-design="${x.k}"><b>${x.name}</b><small>${x.desc}</small><em class="tag">${x.q>0?'better quality':x.q<0?'lower quality':'normal quality'}</em></button>`).join('')}</div>
      ${zsel.design==='theme'?`<div class="chipsel">${ZTHEMES.map(th=>{const n=shapesUnlocked().filter(s=>th.shapes.includes(s.k)).length;return n?`<button class="clay${zsel.theme===th.k?' on':''}" data-ztheme="${th.k}">${th.name} <small>${n} ${n>1?'shapes':'shape'}</small></button>`:''}).join('')}</div>`:''}
      ${zsel.design==='one'?`<div class="chipsel">${shapesUnlocked().map(sh=>`<button class="clay fshape${zsel.shape===sh.k?' on':''}" data-zshape="${sh.k}">${earringPair({seed:sh.k.length*131+7,shape:sh.k,build:'stud',clays:cols,tech:'plain'},'fsamp')}${sh.name}</button>`).join('')}</div>`:''}
      <h3>Technique</h3><div class="chipsel">${TECHS.filter(x=>S.zoom.techs[x.k]).map(x=>`<button class="clay fshape${zsel.tech===x.k?' on':''}" data-tech="${x.k}">${earringPair({seed:x.k.length*97+13,shape:'blob',build:'stud',clays:cols,tech:x.k},'fsamp')}${x.name}${x.garden?` <small>×${gInit().flowers}</small>`:''}</button>`).join('')}</div>
      <p class="note">${zsel.design==='insp'?`Every pair is a surprise. Shapes you know at level ${l}: ${shapesUnlocked().map(s=>s.name.toLowerCase().replace('christmas','Christmas')).join(', ')}.`:zsel.design==='theme'?`Shapes in this batch: ${designPool().map(s=>s.name.toLowerCase()).join(', ')}.`:`Every pair will be ${designPool()[0].name.toLowerCase()}.`}</p>
      <button class="primary" data-act="bake" ${zsel.clays.length&&have>=bk.n?'':'disabled'}>Start baking</button>${zsel.clays.length&&have<bk.n?`<p class="note">Not enough of those clays for ${bk.n} pairs. Add another colour or pick a shorter bake.</p>`:''}`;
    }else body+=`<p class="note">All your ovens are busy. ${l<9?`You get another oven at crafting level ${l<3?3:l<6?6:9}.`:''}</p>`;
    body+=ordersHTML();
    body+=`<div class="row2 links"><button class="sm ghost" data-act="buyclay">Buy clay</button><button class="sm ghost" data-view="zbox">Zoomies box (${S.zoom.box.length})</button></div>`;
    panel.innerHTML=head('Zoomies workbench')+body;
  }else if(view==='radio'){const ic=b=>`<svg viewBox="0 0 24 24" width="26" height="26">${b}</svg>`,icon={room:ic('<path d="M4 11 12 4l8 7v9H4z" fill="#f2c46d"/><rect x="10" y="14" width="4" height="6" fill="#e8798f"/>'),rain:ic('<path d="M7 15a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.3 3.3 0 0 1 17 15z" fill="#a9c6e8"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3" stroke="#6f9fd0" stroke-width="1.8" stroke-linecap="round"/>'),jazz:ic('<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-7 1 2 2 3 3 3 0-3-1-5 0-7z" fill="#f29a5b"/><path d="M12 13c1 2 3 3 3 5a3 3 0 0 1-6 0c0-1 1-2 1.5-3 .5 1 1 1 1.5 1z" fill="#f2c46d"/>'),snow:ic('<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" stroke="#8fb6dc" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="2.2" fill="#8fb6dc"/>'),carol:ic('<path d="M6 17c1-2 1-4 1-7a5 5 0 0 1 10 0c0 3 0 5 1 7z" fill="#e9c46a"/><circle cx="12" cy="19" r="2" fill="#c99a3b"/><path d="M10 4.5h4" stroke="#c99a3b" stroke-width="2" stroke-linecap="round"/>'),shuffle:ic('<path d="M4 7h4l8 10h4M4 17h4l8-10h4M18 4l3 3-3 3M18 14l3 3-3 3" stroke="#8fb9a8" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')};
    const ri={claude:ic('<circle cx="12" cy="12" r="8" fill="#e8798f"/><path d="M12 6v12M6 12h12M8 8l8 8M16 8l-8 8" stroke="#fff6ee" stroke-width="1.6" stroke-linecap="round"/>'),lofi:ic('<rect x="3" y="7" width="18" height="12" rx="3" fill="#b49bd8"/><circle cx="8.5" cy="13" r="2.6" fill="#fff6ee"/><circle cx="15.5" cy="13" r="2.6" fill="#fff6ee"/><rect x="7" y="3.6" width="10" height="2.6" rx="1.3" fill="#8f7bb8"/>'),jazz:ic('<path d="M7 18c-2 0-3-1.3-3-2.8S5 12.5 7 12.5c1 0 1.6.3 2 .7V4h2v11.5C11 17 9.3 18 7 18z" fill="#f2a65a"/><path d="M11 4c3 1 5 2.6 6 5.5" stroke="#f2a65a" stroke-width="2" fill="none" stroke-linecap="round"/>')};
    const onS=k=>S.music&&radioKey()===k,cur=RADIO.find(r=>r.k===radioKey());
    panel.innerHTML=head('Radio')+`<div class="item"><div class="it"><b>${S.music?`Now playing: ${esc(stationName())}`:'The radio is off'}</b><span>Keeps playing in TV mode too.</span></div><div class="cbtns"><button class="sm ${S.music?'ghost':''}" data-act="music">${S.music?'Turn off':'Turn on'}</button>${S.music&&cur.list?'<button class="sm ghost" data-act="skiptrack">Next song</button>':''}</div></div>`
      +RADIO.map(r=>`<button class="station ${onS(r.k)?'on':''}" data-station="${r.k}"><i>${ri[r.k]}</i><div><b>${esc(r.name)}</b><span>${esc(r.desc)}${r.list?` ${LISTS[r.list].length} songs, shuffled.`:''}</span></div></button>`).join('')
      +(radioKey()==='claude'?`<h3>Claude Radio tracks</h3>`+CTRACKS.map(st=>`<button class="station small ${S.music&&(S.ctrack||'room')===st.k?'on':''}" data-ctrack="${st.k}"><i>${icon[st.k]||'♪'}</i><div><b>${esc(st.name)}</b><span>${esc(st.desc||'')}</span></div></button>`).join(''):'')
      +`<p class="note">Lofi and Jazz play royalty-free songs by ${[...new Set(Object.values(LISTS).flat().map(t=>t[2]))].join(', ')}.</p>`;
  }else if(view==='garden'){panel.innerHTML=head('Garden')+gardenSheetHTML();
  }else if(view==='tasks'){
    panel.innerHTML=head('Settling in')+tasksHTML();
  }else if(view==='zbox'){
    panel.innerHTML=head(`Zoomies box (${S.zoom.box.length})`)+(S.zoom.box.length?`<div class="cards">${S.zoom.box.map(p=>{const worn=S.outfit.ear===p.id;return`<div class="zc">${cardSVG(p)}<b>${esc(p.name)}</b><span class="stars">${'★'.repeat(QUALITY[p.q].stars)}${'☆'.repeat(4-QUALITY[p.q].stars)}</span><div class="row2"><button class="sm ghost" data-wearear="${p.id}">${worn?'Wearing':'Wear'}</button><button class="sm" data-sellbox="${p.id}" ${worn?'disabled':''}>Sell ${p.price}</button></div>${deliverBtn(p)}</div>`}).join('')}</div>`:`<p class="note">Earrings you keep end up here, and Anna can wear them.</p>`)+`<button class="sm ghost" data-view="zoomies">Back to the workbench</button>`;
  }else if(view==='wardrobe'){
    const W=WARDROBE[wardTab];const items=wardTab==='ear'?[{k:'none',name:'No earrings',price:0},{k:'hoops',name:'Gold hoops',price:0}].concat(S.zoom.box.map(p=>({k:p.id,name:p.name,price:0,pair:p}))):W.items;
    const owned=k=>wardTab==='ear'||wardTab==='head'&&k==='none'||S.wardrobe[wardTab]?.[k];
    const ep=S.outfit.ear!=='none'?S.zoom.box.find(p=>p.id===S.outfit.ear):null;
    bfInit();panel.innerHTML=head('Anna\'s wardrobe')+(letterRead()?`<div class="item"><div class="it"><b>Phoebs's letter</b><span>The card that came in the parcel.</span></div><button class="sm ghost" data-act="letter">Read</button></div><div class="item"><div class="it"><b>${bfHere()?`${bfN()} is here`:S.bf.comingAt?`${bfN()} is on the way`:`Call ${bfN()} over`}</b><span>${bfHere()?'He stays on the sofa with you for as long as you like.':'He comes and sits with you on the sofa, and stays until you say goodbye.'}</span></div>${bfHere()?'<button class="sm ghost" data-act="bfbye">Say goodbye</button>':S.bf.comingAt?'':'<button class="sm" data-act="bfcall">Call</button>'}</div><div class="item"><div class="it"><b>Surprise visits</b><span>${bfN()} sometimes comes to sit with you on his own in the evening.</span></div><button class="sm ${S.bf.drops?'':'ghost'}" data-act="bfdrops">${S.bf.drops?'On':'Off'}</button></div>`:'')+`<div class="dress"><svg class="annaprev" viewBox="118 66 108 156"><rect x="118" y="66" width="108" height="156" fill="none"/>${annaSVG(S.outfit,ep)}</svg></div>
    <div class="tabs wrapt">${Object.entries(WARDROBE).map(([k,v])=>`<button data-wtab="${k}" class="${k===wardTab?'on':''}">${v.name}</button>`).join('')}</div>
    <div class="wgrid">${items.length?items.map(it=>{const on=S.outfit[wardTab]===it.k,own=owned(it.k);
      const prev=wardTab==='ear'&&it.pair?earringPair(it.pair,'wprev'):wardTab==='hcolor'?`<span class="hsw" style="background:${HAIR_COLORS[it.k].c[1]}"></span>`:wardPreview(wardTab,it.k);
      return`<button class="wit ${on?'on':''}" data-wear="${it.k}">${prev}<b>${esc(it.name)}</b><small>${on?'Wearing':own?'Wear':it.price+' coins'}</small></button>`}).join(''):''}</div>
    ${wardTab==='ear'&&!S.zoom.box.length?'<p class="note">Keep a pair of Zoomies from the workbench and Anna can wear them here.</p>':''}`;
  }else if(view==='pens'){
    const n=Object.keys(S.pens.owned).length,orders=S.pens.orders.length;
    panel.innerHTML=head(`Pen Pals (${n}/${PENS.length})`)+`<div class="penbar"><div class="it"><b>${S.pens.points} pen points</b><span>Duplicates give points. Spend them to pick a pen you're missing.</span>${orders?`<span class="note">${orders} parcel${orders>1?'s':''} on the way…</span>`:''}${S.pens.parcels?`<span class="note"><b>A parcel is waiting by the door!</b></span>`:''}</div>${coinBtn('data-act="orderpen"',PEN_COST,S.coins<PEN_COST,`Order a mystery pen · ${PEN_COST}`)}</div>
    <div class="pens">${PENS.map(p=>{const own=S.pens.owned[p.id],cost=RARITY[p.r].cost;return own?`<button class="pc" data-viewpen="${p.id}" aria-label="Look at ${esc(p.name)}">${penSVG(p)}<b>${esc(p.name)}</b><span class="badge" style="background:${RARITY[p.r].col}">${RARITY[p.r].name}</span>${own>1?`<small>×${own}</small>`:''}</button>`:`<div class="pc locked">${penSVG(p)}<b>${esc(p.name)}</b><span class="badge" style="background:${RARITY[p.r].col}">${RARITY[p.r].name}</span>${S.pens.points>=cost?`<button class="sm" data-pick="${p.id}">Pick · ${cost} pts</button>`:`<small>${cost} pts to pick</small>`}</div>`}).join('')}</div>`;
  }else if(view==='more'){
    panel.innerHTML=head('More')+`
    <div class="item"><div class="it"><b>Anna's wardrobe</b><span>Hair, clothes, glasses, earrings. You can also tap Anna.</span></div><button class="sm" data-view="wardrobe">Open</button></div>
    <div class="item"><div class="it"><b>Pen Pals collection</b><span>${Object.keys(S.pens.owned).length} of ${PENS.length} collected.</span></div><button class="sm" data-view="pens">Open</button></div>
    <div class="item"><div class="it"><b>Arrange room</b><span>Drag your furniture and decorations to new spots.</span></div><button class="sm" data-act="arrange">Arrange</button></div>
    <div class="item"><div class="it"><b>Holiday decorations</b><span>Decorate for Christmas or Halloween.</span></div><button class="sm" data-act="holshop">Open</button></div>
    <div class="item"><div class="it"><b>Zoomies box</b><span>${S.zoom.box.length} pairs kept.</span></div><button class="sm" data-view="zbox">Open</button></div>
    <div class="item"><div class="it"><b>Sound effects</b><span>Taps, coins, kibble, purrs.</span></div><button class="sm" data-act="sfx">${S.sfx!==false?'On':'Off'}</button></div>
    <div class="item"><div class="it"><b>Radio</b><span>${S.music?`Playing: ${esc(stationName())}`:'Off'}</span></div><button class="sm" data-act="radio">Open radio</button></div>
    <div class="item"><div class="it"><b>Preview time of day</b><span>Now showing: ${previewPhase||'real time'}.</span></div><button class="sm" data-act="phase">Cycle</button></div>
    <div class="item"><div class="it"><b>Let it snow</b><span>Snow outside the window and in the garden. Stays as you set it.</span></div><button class="sm" data-act="snow">${snowing?'On':'Off'}</button></div>
    <div class="item"><div class="it"><b>Secret codes</b><span>Heard a secret word? Type it here.</span><form class="coderow" onsubmit="event.preventDefault();enterCode()"><input id="codein" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="Type a code…"><button class="sm" type="submit">Enter</button></form></div></div>
    ${showDev()?`<h3>Testing tools</h3><p class="note">For checking things quickly before the big day. We'll hide these in the gift version.</p>
    <div class="row2 wrap"><button class="sm ghost" data-act="t-coins">+500 coins</button><button class="sm ghost" data-act="t-ring">Ring the doorbell</button><button class="sm ghost" data-act="t-bake">Finish baking</button><button class="sm ghost" data-act="t-parcel">Deliver parcels now</button><button class="sm ghost" data-act="t-nami">Bring Nami's story now</button><button class="sm ghost" data-act="t-dirty">Dirty the litter</button><button class="sm ghost" data-act="t-potty">Cats need the litter box</button><button class="sm ghost" data-act="t-play">Make everyone playful</button><button class="sm ghost" data-act="t-groom">Mamos grooms Nami</button><button class="sm ghost" data-act="t-fight">Play fight</button><button class="sm ghost" data-act="t-bonus">Christmas bonus now</button><button class="sm ghost" data-act="t-daily">Daily surprise now</button><button class="sm ghost" data-act="t-order">New order now</button><button class="sm ghost" data-act="t-gift">Cat gift now</button><button class="sm ghost" data-act="t-jar">Fill the coin jar</button><button class="sm ghost" data-act="t-out">A cat wants to go out</button><button class="sm ghost" data-act="t-gvisit">Garden visitor now</button><button class="sm ghost" data-act="t-grow">Garden plants ready</button><button class="sm ghost" data-act="t-clay">Clay delivery now</button><button class="sm ghost" data-act="t-bf">He comes over now</button><button class="sm ghost" data-act="t-back">Outside cats come back</button><button class="sm ghost" data-act="t-income">Passive income: ${INCOME[S.incomeMode||0][0]}</button></div>`:''}
    <div class="item"><div class="it"><b>Play it like an app</b><span>${isApp()?'You\'re playing the app version.':'Put the game on your home screen, full screen like a real app.'}</span></div><button class="sm" data-act="install">${installEvt&&!isApp()?'Install':'How'}</button></div>
    <div class="item"><div class="it"><b>Save backup</b><span>Copy your progress, or load it back on a new link or device.</span></div><button class="sm" data-view="backup">Open</button></div>
    <div class="item"><div class="it"><b>Start over</b><span>Erases this save and replays the story from the start.</span></div><button class="sm" data-act="reset" style="background:${resetArm?'#c95d74':'var(--line)'};color:${resetArm?'#fff':'var(--ink)'}">${resetArm?'Tap again':'Reset'}</button></div><p class="tver inmore">${GAME_VERSION}</p>`;
  }else if(view==='backup'){
    panel.innerHTML=head('Save backup')+`
    <p class="note">Your cats, coins and everything else live in this browser. A backup code lets you bring them to a new link, browser or device.</p>
    <h3>Copy my save</h3>
    <div class="row2 wrap"><button class="sm" data-act="bk-copy">Make a backup code</button><button class="sm ghost" data-act="bk-file">Download as a file</button></div>
    <textarea id="bkout" class="bkbox" readonly placeholder="Your backup code will appear here." aria-label="Backup code">${esc(bkCode)}</textarea>
    <h3>Load a save</h3>
    <p class="note">Paste a backup code, or pick a backup file. This replaces the progress on this device.</p>
    <textarea id="bkin" class="bkbox" placeholder="Paste a backup code here" aria-label="Paste backup code" autocomplete="off" spellcheck="false"></textarea>
    <div class="row2 wrap"><button class="sm" data-act="bk-load" style="background:${bkArm?'#c95d74':''};color:${bkArm?'#fff':''}">${bkArm?'Tap again to replace':'Load this save'}</button><button class="sm ghost" data-act="bk-pick">Pick a file</button></div>
    <input id="bkfile" type="file" accept=".txt,text/plain" hidden>
    <button class="sm ghost" data-view="more" style="margin-top:10px">Back</button>`;
    const f=$('#bkfile');if(f)f.onchange=async()=>{const x=f.files&&f.files[0];if(!x)return;const t=await x.text();const i=$('#bkin');if(i)i.value=t.trim();bkArm=false;toast('Backup file loaded. Tap "Load this save" to use it.')};
  }
}
sheet.addEventListener('click',e=>{
  if(e.target===sheet)return closeSheet();
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  const buy=(price,fn)=>{if(S.coins<price)return toast('Not enough coins.');S.coins-=price;fn();sfx('buy');hud();renderRoom();render();save()};
  if(d.tab){shopTab=d.tab;render()}
  else if(d.wtab){wardTab=d.wtab;render()}
  else if(d.view){view=d.view;render()}
  else if(d.orn)ornToggle(d.orn);
  else if(d.deliver)deliver(d.deliver);
  else if(d.openoven)openOven(d.openoven);
  else if(d.cancelbake)cancelBake(d.cancelbake);
  else if(d.fset){const[k,v]=d.fset.split(':');furnChoose(k,v)}
  else if(d.buywand)buy(35,()=>{S.owned.wand=1;toast('Feather wand added.')})
  else if(d.holiday!==undefined){const r=decorateFor(d.holiday||null);applyHats();sfx(d.holiday&&r.put.length?'levelup':'away');renderRoom();render();save();const nm=HOLIDAYS.find(x=>x.k===d.holiday)?.name;toast(!d.holiday?'All holiday decorations packed away.':r.put.length?`Decorated for ${nm}!${r.missing.length?` Still to buy: ${r.missing.join(', ').toLowerCase()}.`:''}`:`You don't own any ${nm} decorations yet. They're right below.`)}
  else if(d.buyfood){const f=FOOD_TIERS.find(x=>x.k===d.buyfood);buy(f.price,()=>{S.food[f.k]+=5;toast(`5 meals of ${f.name.toLowerCase()} added.`)})}
  else if(d.buylit){const f=LITTER_TIERS.find(x=>x.k===d.buylit);buy(f.price,()=>{S.litterStock[f.k]+=3;toast(`3 refills of ${f.name.toLowerCase()} added.`)})}
  else if(d.buytreats)buy(15,()=>{S.treats+=5;toast('5 tuna treats added.')});
  else if(d.buyclay){const c=CLAYS.find(x=>x.k===d.buyclay);if(!(S.zoom.stock[c.k]>0))return toast('Sold out. A new delivery arrives every two or three hours.');buy(c.price,()=>{S.zoom.stock[c.k]--;S.zoom.clay[c.k]=(S.zoom.clay[c.k]||0)+1;const l0=shopLvl();S.zoom.bought=(S.zoom.bought||0)+1;const l1=shopLvl();if(l1>l0)setTimeout(()=>toast(`The clay shop knows you well now: "${SHOP_LV[l1].name}". Deliveries come a little faster and the shelves hold more.`),300)})}
  else if(d.buytech){const t=TECHS.find(x=>x.k===d.buytech);buy(t.price,()=>{S.zoom.techs[t.k]=1;toast(`${t.name} unlocked!`)})}
  else if(d.style){const[cat,k]=d.style.split(':'),o=styleOpt(cat,k);if(S.styleOwned[cat]?.[k]){S.style[cat]=k;sfx('pop');renderRoom();render();save()}else buy(o.price,()=>{(S.styleOwned[cat]??={})[k]=1;S.style[cat]=k;toast(`${o.name} it is!`)})}
  else if(d.wear!==undefined){const k=d.wear,W=WARDROBE[wardTab];
    if(wardTab==='ear'||(wardTab==='head'&&k==='none')||S.wardrobe[wardTab]?.[k]){S.outfit[wardTab]=k;sfx('pop');task('dress');renderAnna();render();save()}
    else{const it=W.items.find(x=>x.k===k);buy(it.price,()=>{(S.wardrobe[wardTab]??={})[k]=1;S.outfit[wardTab]=k;renderAnna();task('dress');toast(`${it.name}: lovely!`)})}}
  else if(d.wearear){sfx('pop');S.outfit.ear=S.outfit.ear===d.wearear?'none':d.wearear;renderAnna();render();save()}
  else if(d.clay){const k=d.clay,i=zsel.clays.indexOf(k);if(i>=0)zsel.clays.splice(i,1);else if(zsel.clays.length<3)zsel.clays.push(k);else toast('Up to 3 clays per batch.');render()}
  else if(d.tech){zsel.tech=d.tech;render()}
  else if(d.catnip){giveCatnip(d.catnip)}
  else if(d.station||d.ctrack){try{audioInit();primePlayer()}catch(e){}if(d.ctrack){S.station='claude';S.ctrack=d.ctrack}else S.station=d.station;if(!S.music){S.music=true;startMusic();setTimeout(showSong,600)}else switchStation();save();setTimeout(render,800);render()}
  else if(d.callback){const c=catById(d.callback);if(c&&c.outside){closeSheet();if(c.outside.phase==='back')letIn(c,true,false);else{sfx('pop');toast(`Pspspsps… ${c.name}!`);setTimeout(()=>{if(c.outside)letIn(c,false,false)},1600)}}}
  else if(d.bake){zsel.bake=d.bake;sfx('pop');render()}
  else if(d.design){zsel.design=d.design;sfx('pop');render()}
  else if(d.ztheme){zsel.theme=d.ztheme;render()}
  else if(d.zshape){zsel.shape=d.zshape;render()}
  else if(d.decline){declineOrder(d.decline)}
  else if(d.gdeco){const G=gInit(),k=d.gdeco,dd=GDECO[k];if(!G.deco[k]){if(S.coins<dd.price)return toast('Not enough coins.');S.coins-=dd.price;sfx('buy');G.deco[k]='on';hud();toast(`${dd.name} added to the garden.`)}else G.deco[k]=G.deco[k]==='on'?'off':'on';renderGarden(true);save();render()}
  else if(d.plant){const[i,k]=d.plant.split(':');plantSeed(+i,k);render()}
  else if(d.harvest!=null){harvest(+d.harvest);render()}
  else if(d.buybox){if(S.zoom.boxCap>=48)return;buy(120,()=>{S.zoom.boxCap=48;toast('Bigger Zoomies box! It holds 48 pairs now.')})}
  else if(d.sell)resolvePair(d.sell,false);else if(d.keep)resolvePair(d.keep,true);
  else if(d.sellbox){const i=S.zoom.box.findIndex(p=>p.id===d.sellbox);if(i>=0){const p=S.zoom.box.splice(i,1)[0];S.coins+=p.price;S.story.sold=1;task('sell');sfx('coin');toast(`Sold for ${p.price} coins!`);hud();render();save()}}
  else if(d.viewpen){const p=PENS.find(x=>x.id===d.viewpen),n=S.pens.owned[p.id]||0;card.innerHTML=`<div class="unbox" style="--rc:${RARITY[p.r].col}">${penSVG(p,'bigpen view')}</div><span class="badge" style="background:${RARITY[p.r].col}">${RARITY[p.r].name}</span><h2>${esc(p.name)}</h2>${p.s?`<p class="react">“${esc(p.s)}”</p>`:''}<p class="note">${n>1?`You have ${n} of these.`:'In your collection.'}</p><button class="primary" data-close="1">Close</button>`;modal.classList.add('open')}
  else if(d.pick){const p=PENS.find(x=>x.id===d.pick),c=RARITY[p.r].cost;if(S.pens.points>=c){S.pens.points-=c;S.pens.owned[p.id]=1;renderRoom();render();save();toast(`${p.name} joins your collection!`)}}
  else if(d.rename){renaming=d.rename;render();const r=$('#rn');r.focus();r.select()}
  else if(d.save){const c=catById(d.save),v=$('#rn').value.trim();if(v)c.name=v;renaming=null;render();renderRoom();save()}
  else act(d.act);
});
function applyHats(){for(const a of A.values()){a.pose='';const p=a.pose0||(a.state==='sleep'?'sleep':a.state==='walk'?'walk':'sit');setPose(a,p,true)}}

/* ---------- stories and visits ---------- */
const modal=$('#modal'),card=$('#card');
const STORIES={
  mamos:[{title:'A visitor in the yard',text:()=>'A grey cat with a little splash of brown is sitting in your yard. The moment he sees you he starts purring… and staring very hard at your kitchen door.',choices:[{t:'Bring him a little treat',next:1,say:'He gobbles it up and headbutts your hand. Clearly a cat of refined taste.'},{t:'Give him a scratch behind the ears',next:1,say:'He melts into your hand, purring like a tiny engine.'}]},
    {title:'Every single day',text:s=>`${s} From then on he's waiting in the yard every morning, and every evening there's another little treat. You start calling him Mamos.`,choices:[{t:'Leave the door open on a cold night',next:2}]},
    {title:'A permanent little guest',text:()=>'That night, Mamos wanders inside, sniffs every corner, curls up in front of the fireplace… and falls fast asleep. It seems he has decided this is his home now.',choices:[{t:'Welcome home, Mamos',done:'mamos'}]}],
  nami:[{title:'Squeaks from a car',text:()=>'Walking home, you hear the tiniest squeaks… coming from inside the engine of a parked car! A teeny black-and-white kitten is hiding in there, too scared to come out.',choices:[{t:'Reach in and grab her',stay:'She squeaks and scoots deeper into the engine. Too scary!'},{t:'Call "pss pss pss"',stay:'Two little eyes peek out… then vanish again.'},{t:'Play mama cat sounds on your phone',next:1}]},
    {title:'Mama?',text:()=>'A soft "mrrrp" plays from your phone… and a tiny, dusty face pops out. She wobbles toward the sound, right into your hands.',choices:[{t:'Carry her home',next:2}]},
    {title:'Meet the family',text:()=>'You walk in with a tiny, very dusty kitten. Mamos sniffs her carefully… then gives her head a big lick. She zooms around the room twice and attacks his tail. Her name is Nami.',choices:[{t:'Welcome home, Nami',done:'nami'}]}]};
const STORY_CATS={
  mamos:{id:'mamos',name:'Mamos',coat:'mamos',size:1.12,sex:'m',traits:['cuddly','foodie'],full:35,happy:60,bond:35,energy:25,fun:70,lit:0,pets:4,known:true},
  nami:{id:'nami',name:'Nami',coat:'nami',size:.86,sex:'f',traits:['playful'],full:70,happy:70,bond:25,energy:90,fun:20,lit:0,pets:2,known:true}};
let story=null;
function openStory(id,step=0,say='',stay=''){
  story={id,step,say};const s=STORIES[id][step],c=STORY_CATS[id];
  card.innerHTML=`${portrait(c.coat)}<h2>${s.title}</h2><p>${s.text(say)}</p>${stay?`<p class="react">${stay}</p>`:''}<div class="choices">${s.choices.map((ch,i)=>`<button class="choice" data-story="${i}">${ch.t}</button>`).join('')}</div>`;
  modal.classList.add('open');
}
function storyChoice(i){
  const ch=STORIES[story.id][story.step].choices[i];
  if(ch.stay)return openStory(story.id,story.step,story.say,ch.stay);
  if(ch.next!=null)return openStory(story.id,ch.next,ch.say||story.say);
  if(ch.done){
    const c=Object.assign({},STORY_CATS[ch.done]);sfx('welcome');S.cats.push(c);const a=spawn(c,'door');modal.classList.remove('open');S.pending=null;
    if(ch.done==='mamos'){goSpot(a,'hearth','sleep');S.story={stage:'mamosHome',namiAt:Date.now()+10*MIN};S.letter={at:Date.now()+1*MIN};tip('feed1','Mamos will wake up hungry. He always does. Tap the food bowl on the floor to fill it. (Tap Anna to dress her up!)')}
    else{a.queue=[floorPt(),floorPt()];goTo(a,rand(300,360),rand(250,280),'zoom',78);S.story.stage='done';S.story.bonusAt=Date.now()+5*MIN;S.daily=dayKey();updTaskChip();S.nextEventAt=Date.now()+rand(2,4)*HOUR;tip('nami','Mamos and Nami are best friends. Watch them groom each other and play!')}
    renderRoom();hud();updateNotice();save();
  }
}
function intro(){
  card.innerHTML=`<svg class="portrait" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#f6dccb"/><path d="M8 26 L20 12 L32 26 V32 H8Z" fill="#e8798f"/><rect x="17" y="24" width="6" height="8" fill="#a87650"/><rect x="11" y="22" width="5" height="5" fill="#ffd88a"/><rect x="24" y="22" width="5" height="5" fill="#ffd88a"/></svg><h2>Welcome home, Anna</h2><p>Your new little home is cozy and warm. The fire is crackling, snow is falling outside… and it's maybe a little too quiet.</p><p>Something small and grey keeps showing up in the yard.</p><button class="primary" data-intro="1">Go and see</button>`;
  modal.classList.add('open');
}
const MAXSTEP=3;
function freshCoat(){const have=[...S.cats.map(c=>c.coat),...(S.returning||[]).map(r=>r.cat&&r.cat.coat),S.garden&&S.garden.visitor&&S.garden.visitor.cat&&S.garden.visitor.cat.coat];
  const cnt=k=>have.filter(x=>x===k||COAT_FAMILY[x]===COAT_FAMILY[k]&&COAT_FAMILY[k]).length,min=Math.min(...RANDOM_COATS.map(cnt));return pick(RANDOM_COATS.filter(k=>cnt(k)===min))}
function newCat(named){
  const used=new Set([...S.cats,...S.returning.map(r=>r.cat)].map(c=>c.name));const free=NAMES.filter(n=>!used.has(n));
  const keys=Object.keys(TRAITS),t1=pick(keys),traits=Math.random()<.5?[t1]:[t1,pick(keys.filter(k=>k!==t1))];
  return{sex:pick(['m','f']),id:'c'+Date.now().toString(36)+Math.floor(Math.random()*1e4),name:free.length?pick(free):'Kitty',coat:freshCoat(),size:+rand(.88,1.1).toFixed(2),full:75,happy:60,bond:10,energy:70,fun:60,lit:0,pets:1,known:!!named,traits,kt:[]};
}
function makeEvent(){
  const now=Date.now(),i=S.returning.findIndex(r=>r.at<=now);let ev;
  if(i>=0){const r=S.returning.splice(i,1)[0];ev={type:r.type,cat:r.cat,tries:r.tries,ret:1}}
  else{const types=['wander','rescue','shelter','stray'].concat(snowing?['snow','snow']:[]),type=pick(types);ev={type,cat:newCat(EVENTS[type].named),tries:0}}
  if(GARDEN_TYPES.includes(ev.type)&&!gInit().visitor){startVisitor(ev);scheduleNext();save();return}
  S.pending=ev;setupEvent(ev);chime();save();updateNotice();
}
function setupEvent(ev){ev.step=0;ev.trust=10+(ev.ret?18*ev.tries:0)+(ev.type==='shelter'?12:0)+(ev.gfed||0)*15;ev.hints=[];ev.react='';ev.opts=null}
/* new cats come less often the fuller the home: about 6 h with 1 cat, a day with 3, about 3 days with 5 */
const ARRIVAL_HOURS=[5,7,12,24,40,72,110,160];
const arrivalGap=()=>ARRIVAL_HOURS[Math.min(S.cats.length,ARRIVAL_HOURS.length-1)]*rand(.85,1.3)*HOUR;
function scheduleNext(){S.nextEventAt=Date.now()+arrivalGap()}
function noticeText(){if(!S.pending)return'';if(S.pending.story==='nami')return'Tiny squeaks outside…';return'Knock knock! Someone\'s at the door'}
function updateNotice(){const n=$('#notice');n.hidden=!S.pending||tv||arranging;n.textContent=noticeText()}
function hasNeed(n){return n==='catnip'?gInit().catnip>0:n==='treats'?S.treats>0:n==='food'?TIERS.some(t=>S.food[t]>0):n==='wand'?!!S.owned.wand:true}
function pickOpts(ev){
  const av=CHOICES.filter(c=>!c.need||hasNeed(c.need)),c=ev.cat;
  const good=av.filter(o=>c.traits.some(t=>(o.m[t]||0)>=20));let out=[];
  if(good.length&&Math.random()<.85)out.push(pick(good));
  for(const o of av.sort(()=>Math.random()-.5)){if(out.length>=3)break;if(!out.includes(o))out.push(o)}
  return out.map(o=>o.k);
}
function openEvent(){
  const ev=S.pending;if(!ev)return;if(ev.story)return openStory(ev.story);
  const def=EVENTS[ev.type],c=ev.cat;
  if(S.cats.length>=roomCap()){
    card.innerHTML=`${portrait(c.coat)}<h2>${ev.garden?'Your garden visitor':ev.ret?'Look who\'s back':def.title}</h2><p>${ev.garden?`The ${lab(c)} cat from the garden would love to come inside.`:ev.ret?`${cap(dn(c))} is back at your door.`:def.text(c)}</p><p class="note">The house is full right now. Get a basket, bed, cushion, pouf or cat tree in the Shop and they'll come back.</p><button class="primary" data-ev="later">Ask them to come back later</button>`;
    return modal.classList.add('open');
  }
  if(!ev.opts){ev.opts=pickOpts(ev);const unrevealed=c.traits.filter(t=>!(c.kt||[]).includes(t)),t=pick(unrevealed.length?unrevealed:c.traits);ev.hints.push(pick(TRAITS[t].hints))}
  const intro=ev.step===0?(ev.garden?`The ${lab(c)} cat from the garden walks right up to the back door and looks up at you.`:ev.ret?`${cap(dn(c))} is back at your door, looking a little braver than last time.`:def.text(c)):'';
  const known=(c.kt||[]).length?`<p class="note">You remember: ${c.kt.map(t=>TRAITS[t].label.toLowerCase()).join(', ')}.</p>`:'';
  card.innerHTML=`${portrait(c.coat)}<h2>${ev.garden?'Your garden visitor':ev.ret?'Look who\'s back':def.title}</h2>${intro?`<p>${intro}</p>`:''}${ev.react?`<p class="react">${ev.react}</p>`:''}
  <div class="hints">${ev.hints.map(h=>`<p>${h}</p>`).join('')}</div>${known}
  <div class="trust"><span>Trust</span><div class="bar"><i style="width:${clamp(ev.trust,0,100)}%"></i></div><small>Step ${ev.step+1} of ${MAXSTEP}</small></div>
  <div class="choices">${ev.opts.map(k=>{const o=CHOICES.find(x=>x.k===k);const ok=!o.need||hasNeed(o.need);return`<button class="choice" data-pick2="${k}" ${ok?'':'disabled'}>${o.t}${o.need==='catnip'?` <small>(1 sprig, ${gInit().catnip} left)</small>`:o.need==='treats'?` <small>(1 treat, ${S.treats} left)</small>`:o.need==='food'?' <small>(1 meal)</small>':''}</button>`}).join('')}</div>`;
  modal.classList.add('open');
}
function encounterChoice(k){
  const ev=S.pending,c=ev.cat,o=CHOICES.find(x=>x.k===k);
  if(o.need==='treats')S.treats--;if(o.need==='catnip')S.garden.catnip--;if(o.need==='food'){const t=TIERS.find(t=>S.food[t]>0);if(t)S.food[t]--}
  let delta=o.base+rand(-8,8);let learned=null;
  for(const t of c.traits){const m=o.m[t]||0;delta+=m;if(Math.abs(m)>=20&&!(c.kt||[]).includes(t)){c.kt=(c.kt||[]).concat(t);learned=t}}
  ev.trust+=Math.round(delta);ev.step++;ev.opts=null;
  ev.react=(delta>=20?o.ok:o.no)+(learned?` <b>${TRAITS[learned].learn}</b>`:'');
  hud();
  if(ev.trust>=100){
    card.innerHTML=`${portrait(c.coat)}<h2>Welcome home!</h2><p class="react">${ev.react}</p><p>It trusts you completely now, and follows you inside.</p>${c.known?`<p><b>${esc(c.name)}</b> is part of the family now.</p>`:`<p class="note">What should we call this little one?</p><input type="text" id="nm" maxlength="18" value="${esc(c.name)}" aria-label="Cat's name">`}<button class="primary" data-ok="1">Welcome home</button>`;
    const nm=$('#nm');if(nm)nm.select();return save();
  }
  if(ev.step>=MAXSTEP||ev.trust<=0){
    card.innerHTML=`${portrait(c.coat)}<h2>Not this time</h2><p class="react">${ev.react}</p><p>${cap(dn(c))} isn't quite ready and slips away.</p><p class="note">Don't worry. It'll be back to give it another try${(c.kt||[]).length?', and you\'ll remember what you learned':''}.</p><button class="primary" data-no="1">Okay</button>`;
    return save();
  }
  save();openEvent();
}
card.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset,ev=S.pending;
  if(d.close){modal.classList.remove('open');return}
  if(d.install){if(d.install==='go'&&installEvt){const ev2=installEvt;installEvt=null;modal.classList.remove('open');ev2.prompt();ev2.userChoice.then(r=>{if(r&&r.outcome==='accepted'){S.install={done:1};save()}}).catch(()=>{});return}
    if(d.install==='never'){S.install={done:1};save()}modal.classList.remove('open');return}
  if(d.intro){S.story.stage='mamos';S.pending={story:'mamos'};save();return openStory('mamos')}
  if(d.story!=null)return storyChoice(+d.story);
  if(d.ev==='later'){S.returning.push({cat:ev.cat,type:ev.type,tries:ev.tries,at:Date.now()+rand(3,6)*HOUR});return done()}
  if(d.pick2)return encounterChoice(d.pick2);
  if(d.ok){const c=ev.cat,nm=$('#nm');for(const o of S.cats)if(S.rel[relKey(c.id,o.id)]==null)S.rel[relKey(c.id,o.id)]=Math.round(rand(10,20));if(nm&&nm.value.trim())c.name=nm.value.trim();c.known=true;c.kt=[...c.traits];c.full=Math.max(c.full,70);c.happy=70;S.cats.push(c);spawn(c,'door');sfx('welcome');toast(`${c.name} moved in!`);renderRoom();return done()}
  if(d.no){S.returning.push({cat:ev.cat,type:ev.type,tries:(ev.tries||0)+1,at:Date.now()+rand(3,6)*HOUR});return done()}
});
function showBonus(){
  S.story.bonus=1;S.coins+=250;hud();save();sfx('bonus');
  card.innerHTML=`<svg class="portrait" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#fbe4dc"/><rect x="8" y="12" width="24" height="17" rx="2" fill="#fffaf4" stroke="#e3b8a6"/><path d="M8.6 13 L20 22 L31.4 13" stroke="#e3b8a6" fill="none"/><circle cx="20" cy="22" r="3.4" fill="#d9434f"/><path d="M20 23.4 c-1.6 -1 -1.6 -2.4 -.6 -2.4 c.3 0 .5 .2 .6 .4 c.1 -.2 .3 -.4 .6 -.4 c1 0 1 1.4 -.6 2.4z" fill="#fff"/></svg><h2>A letter from work</h2><p>“Merry Christmas, Anna! Thank you for a wonderful year. Here's your holiday bonus. Treat yourself (and the cats).”</p><p class="react"><b>+250 coins</b></p><button class="primary" data-close="1">Yay!</button>`;
  modal.classList.add('open');
}
function done(){S.pending=null;scheduleNext();modal.classList.remove('open');updateNotice();hud();save()}
$('#notice').addEventListener('click',openEvent);

/* ---------- room taps ---------- */
$('#scene').addEventListener('click',e=>{
  if(tv||panMoved||arranging)return;const h=e.target.closest('[data-hit]');if(!h)return;const k=h.dataset.hit;
  if(inGarden){if(k[0]==='g')gardenTap(k,h);return}
  if(k==='bf')return bfTap();
  if(k==='zoomies')openSheet('zoomies');else if(k==='pens')openSheet('pens');else if(k==='deco'){shopTab='hol';openSheet('shop')}else if(k==='feed')feed();else if(k==='anna')openSheet('wardrobe');
  else if(k==='proj'){const m=((S.projMode??2)+1)%3;S.projMode=m;renderRoom();sfx(m?'pop':'away');toast(['Projector off.','Constellations on the ceiling.','Constellations and a shimmering nebula!'][m]);save()}
  else if(k==='fire'){S.fire=S.fire===false;renderRoom();updateFireSound();sfx(S.fire?'ignite':'douse');toast(S.fire?'Cosy. The fire is crackling again.':'The fire is out. Tap the fireplace to light it again.');save()}
  else if(k==='litter')cleanLitter(+h.dataset.i);
  else if(k==='poop'){S.poops.splice(+h.dataset.i,1);renderRoom();save();sfx('litter');toast('All cleaned up.')}
  else if(k==='parcel')unbox();
  else if(k==='jar')collectJar();
  else if(k==='window')windowTap();
  else if(k==='gift')pickGift(+h.dataset.i);
});

/* ---------- time of day ---------- */
function updateTime(){
  const d=new Date(),h=d.getHours()+d.getMinutes()/60;
  phase=previewPhase||(h>=7&&h<16.5?'day':(h>=16.5&&h<19)||(h>=6&&h<7)?'dusk':'night');
  const sky={day:['#9fcfee','#e6f3fa'],dusk:['#7d6fb0','#f4b38f'],night:['#141a3d','#353a72']}[phase];
  setA($('#sk1'),'stop-color',sky[0]);setA($('#sk2'),'stop-color',sky[1]);
  setA($('#tint'),'opacity',{day:0,dusk:.22,night:.3}[phase]);setA($('#tint'),'fill',phase==='night'?'#1a10c0':'#4a2f62');
  const sc=$('#scene');if(!sc.classList.contains(phase)){sc.classList.remove('day','dusk','night');sc.classList.add(phase)}
  $('#sun').style.display=phase==='day'?'':'none';$('#moon').style.display=$('#stars').style.display=phase==='night'?'':'none';
  $('#clouds').style.display=phase==='night'?'none':'';
  $('#lampglow').classList.toggle('on',has('lamp'));$('#lamphole').style.display=has('lamp')?'':'none';
  {const ho=String({day:0,dusk:.3,night:.5}[phase]);document.querySelectorAll('.halo').forEach(h=>{if(h.style.opacity!==ho)h.style.opacity=ho})}
  $('#snowfall').style.display=snowing?'':'none';{const gs=$('#gSnow');if(gs)gs.style.display=snowing?'':'none'}
  {const hA=(d.getHours()%12+d.getMinutes()/60)*30,mA=d.getMinutes()*6;document.querySelectorAll('.ch').forEach(e=>setA(e,'transform',`rotate(${hA} 236 64)`));document.querySelectorAll('.cm').forEach(e=>setA(e,'transform',`rotate(${mA} 236 64)`))}
  $('#clk').textContent=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
}

/* ---------- music: see music.js (radio stations) ---------- */
function chime(){if(!tv)sfx('knock')}

/* ---------- TV mode ---------- */
let tvT,wl=null;
function keepAwake(){try{navigator.wakeLock?.request('screen').then(l=>wl=l).catch(()=>{})}catch(e){}}
let panX=null,fitS=1,fitVB=[0,0,540,300],canPan=false;
function fit(){
  const sc=$('#scene'),W=innerWidth,H=Math.max(1,innerHeight);let x0,y0,w,h;canPan=false;
  if(tv){const ar=W/H;if(ar>=1.8){w=300*ar;h=300;x0=270-w/2;y0=0}else{h=540/ar;w=540;x0=0;y0=150-h/2}fitS=W/w}
  else if(W>H){const r=$('.actions').getBoundingClientRect(),fw=Math.max(200,r.left-6),s=Math.min(fw/540,H/300);w=W/s;h=H/s;x0=270-(fw/2)/s;y0=150-(H/2)/s;fitS=s}
  else{const hb=$('.chips').getBoundingClientRect(),ab=$('.actions').getBoundingClientRect(),T=hb.bottom+4,B=H-ab.top+4,fh=Math.max(150,H-T-B),s=Math.min(W/230,fh/300);
    w=W/s;h=H/s;if(w>=540){x0=270-w/2}else{canPan=true;if(panX==null)panX=212-w/2;panX=clamp(panX,-12,552-w);x0=panX}
    y0=-(T+(fh-300*s)*.3)/s;fitS=s}
  fitVB=[x0,y0,w,h];sc.setAttribute('viewBox',`${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
  const fs=!!(document.fullscreenElement||document.webkitFullscreenElement);$('#fsb').hidden=!fs&&!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);$('#fsb').classList.toggle('on',fs);$('#fsb').setAttribute('aria-label',fs?'Exit full screen':'Full screen');
}
function panTo(x){if(!canPan||pan)return;const vw=fitVB[2],from=panX,to=clamp(x-vw/2,-12,552-vw);if(Math.abs(to-from)<4)return;const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/700),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;panX=from+(to-from)*e;fit();if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
let fitQ=0;const refit=()=>{cancelAnimationFrame(fitQ);fitQ=requestAnimationFrame(fit)};
/* swipe to look around the room (portrait) */
let pan=null,panMoved=false;
$('#scene').addEventListener('pointerdown',e=>{if(tv||!canPan)return;pan={x:e.clientX,p0:panX,pid:e.pointerId,moved:false}});
addEventListener('pointermove',e=>{if(!pan||e.pointerId!==pan.pid)return;const dx=e.clientX-pan.x;if(!pan.moved&&Math.abs(dx)<8)return;pan.moved=true;panX=pan.p0-dx/fitS;fit()});
const panEnd=e=>{if(!pan||e.pointerId!==pan.pid)return;panMoved=pan.moved;pan=null;setTimeout(()=>panMoved=false,60)};
addEventListener('pointerup',panEnd);addEventListener('pointercancel',panEnd);
$('#fsb').addEventListener('click',()=>{try{if(document.fullscreenElement)document.exitFullscreen();else if(document.webkitFullscreenElement)document.webkitExitFullscreen();else goFull()}catch(e){}});document.addEventListener('webkitfullscreenchange',refit);
function goFull(){const d=document.documentElement;const fail=()=>toast('For true full screen, open the game link in Chrome or Safari.');
  try{if(d.requestFullscreen)d.requestFullscreen().catch(fail);else if(d.webkitRequestFullscreen)d.webkitRequestFullscreen();else fail()}catch(e){fail()}}
function enterTV(){toggleGarden(false);tv=true;$('#toast').classList.remove('show');document.body.classList.add('tv');closeSheet();fit();updateNotice();updateTime();goFull();keepAwake();if(S.music){startMusic();setTimeout(showSong,1500)}$('#tvmusic').textContent=S.music?'Music off':'Music on';showTvBtns()}
function exitTV(){try{if(typeof Q!=='undefined'){if(Q.on)qStop();qPanel(false)}}catch(e){}tv=false;try{wl&&wl.release();wl=null}catch(e){}document.body.classList.remove('tv');fit();if(S.music)startMusic();updateNotice();try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}setTimeout(flushToasts,500);if(S.pending)toastQ.unshift('Someone came by while you were watching.')}
function showTvBtns(){const b=$('#tvbtns');b.classList.add('show');clearTimeout(tvT);tvT=setTimeout(()=>b.classList.remove('show'),3500)}
$('#stage').addEventListener('click',()=>{if(tv)showTvBtns()});$('#stage').addEventListener('mousemove',()=>{if(tv)showTvBtns()});
$('#tvfull').addEventListener('click',e=>{e.stopPropagation();goFull();showTvBtns()});
$('#tvexit').addEventListener('click',e=>{e.stopPropagation();exitTV()});
$('#tvradio').addEventListener('click',e=>{e.stopPropagation();try{audioInit();primePlayer()}catch(er){}const i=RADIO.findIndex(x=>x.k===radioKey());S.station=RADIO[(i+1)%RADIO.length].k;if(!S.music){S.music=true;$('#tvmusic').textContent='Music off'}switchStation();save();showTvBtns()});
$('#radb').addEventListener('click',()=>openSheet('radio'));
$('#tvmusic').addEventListener('click',e=>{e.stopPropagation();S.music=!S.music;S.music?startMusic():stopMusic();$('#tvmusic').textContent=S.music?'Music off':'Music on';save();showTvBtns()});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&tv)exitTV()});
addEventListener('resize',refit);document.addEventListener('fullscreenchange',refit);

function act(a){
  if(a==='garden')return toggleGarden();if(a==='gdish'){fillDish();return render()}
  if(arranging&&a!=='arrange')stopArrange();
  if(a==='close')closeSheet();else if(a==='arrange')startArrange();else if(a==='holshop'){shopTab='hol';view='shop';render()}else if(a==='feed')feed();else if(['shop','cats','more','zoomies','pens','wardrobe','tasks'].includes(a))openSheet(a);else if(a==='tv')enterTV();
  else if(a==='bake')startBatch();else if(a==='openoven')openOven();
  else if(a==='sellall'){const t=S.zoom.reveal.reduce((n,p)=>n+p.price,0);S.coins+=t;S.zoom.reveal=[];S.story.sold=1;task('sell');sfx('coin');toast(`Sold everything for ${t} coins!`);hud();renderRoom();render();save()}
  else if(a==='buyclay'){shopTab='clay';view='shop';render()}
  else if(a==='orderpen')orderPen();
  else if(a==='sfx'){S.sfx=S.sfx===false;render();save();sfx('pop');updateFireSound()}
  else if(a==='t-daily'){closeSheet();dailySurprise()}
  else if(a==='t-order'){const o=newOrder(!S.orderEver);S.orderEver=1;toast(`New order from ${o.who}.`);save()}
  else if(a==='t-gift'){const c=S.cats[0];if(!c)return;const a2=A.get(c.id);S.gifts.push({x:a2?clamp(a2.x+10,40,490):300,y:a2?clamp(a2.y+3,238,294):270,k:pick(Object.keys(GIFTS)),from:c.name});renderGifts();closeSheet()}
  else if(a==='t-jar'){S.jar=jarCap();renderJar(true);closeSheet()}
  else if(a==='t-out'){const c=S.cats.find(x=>!x.outside);if(c){(c.need??={}).out={at:Date.now()};const x=A.get(c.id);if(x&&!busy(x)){x.state='sit';x.timer=.2}}closeSheet()}
  else if(a==='t-gvisit'){const G=gInit();if(!G.visitor)startVisitor({type:'stray',cat:newCat(),tries:0});const v=G.visitor;if(v.here&&!v.ready){v.ate=0}v.here=false;v.nextAt=Date.now()-1;closeSheet();toast('A visitor is on the way to the garden.')}
  else if(a==='t-grow'){gInit().plots.forEach(p=>{if(p)p.ready=p.at=Date.now()-1});closeSheet();toast('Everything in the garden is ready.')}
  else if(a==='t-back'){S.cats.forEach(c=>{if(c.outside)c.outside.until=Date.now()});closeSheet()}
  else if(a==='promote')promote();
  else if(a==='t-income'){S.incomeMode=((S.incomeMode||0)+1)%INCOME.length;hud();render();save()}
  else if(a==='t-bonus'){S.story.bonusAt=Date.now();S.story.bonus=0;closeSheet();if(S.story.stage!=='done')toast('Finish the story first (Mamos and Nami).')}
  else if(a==='music'){S.music=!S.music;S.music?(startMusic(),setTimeout(showSong,600)):stopMusic();render();save()}
  else if(a==='radio')openSheet('radio');
  else if(a==='bfcall')bfCall();
  else if(a==='letter'){closeSheet();openLetter(true)}
  else if(a==='bfbye'){bfLeave();render()}
  else if(a==='bfdrops'){bfInit();S.bf.drops=!S.bf.drops;save();render()}
  else if(a==='t-bf'){bfInit();if(S.bf.here)bfLeave(true);S.bf.nextCall=0;S.bf.comingAt=Date.now()+2000;closeSheet();toast('He is on his way.')}
  else if(a==='skiptrack'){skipTrack();setTimeout(render,600)}
  else if(a==='phase'){previewPhase=previewPhase===null?'day':previewPhase==='day'?'dusk':previewPhase==='dusk'?'night':null;updateTime();render()}
  else if(a==='gmenu'){gsel=null;openSheet('garden')}
  else if(a==='snow'){snowing=!snowing;S.snowSet=snowing;save();updateTime();render()}
  else if(a==='t-clay'){let n=0;for(let i=0;i<3;i++)n+=delivery();S.zoom.restockAt=Date.now()+restockGap();toast(n?'A clay delivery just arrived at the shop.':'The clay shop shelves are already full.');render();save()}
  else if(a==='t-coins'){S.coins+=500;hud();render();save()}
  else if(a==='t-ring'){if(S.story.stage!=='done')return toast('Finish the story first (Mamos and Nami).');closeSheet();if(!S.pending)makeEvent();openEvent()}
  else if(a==='t-bake'){if(S.zoom.batches.length){S.zoom.batches.forEach(b=>{b.ready=Date.now();b.start=Math.min(b.start||0,Date.now()-1)});renderRoom();toast('Baking finished.')}else toast('Nothing in the oven.')}
  else if(a==='t-parcel'){if(S.pens.orders.length){S.pens.parcels+=S.pens.orders.length;S.pens.orders=[];renderRoom();render();toast('Parcels delivered.')}else toast('No pens on order.')}
  else if(a==='t-nami'){if(S.story.stage==='mamosHome'){S.story.namiAt=Date.now();closeSheet()}else toast(S.story.stage==='done'?'Nami is already home.':'Bring Mamos home first.')}
  else if(a==='t-dirty'){S.litter.forEach(b=>b.dirt=95);renderRoom();toast('The litter is now very dirty.')}
  else if(a==='t-potty'){S.cats.forEach(c=>c.lit=100);for(const x of A.values())if(!busy(x))x.timer=Math.min(x.timer,.3);closeSheet();toast('Everyone needs the litter box now.')}
  else if(a==='t-play'){S.cats.forEach(c=>{c.fun=0;c.energy=100});for(const x of A.values())if(!busy(x)){x.timer=.2;if(x.state==='sleep')x.state='sit'}closeSheet();toast('Playtime!')}
  else if(a==='t-groom'||a==='t-fight'){const m=A.get('mamos'),n=A.get('nami');if(!m||!n)return toast('Mamos and Nami both need to be home.');closeSheet();
    for(const x of[m,n]){x.path=[];if(x.on){x.on=null;x.x=rand(200,340);x.y=rand(250,280)}x.el.classList.remove('hidden');x.state='sit';setPose(x,'sit')}
    if(a==='t-groom'){n.state='sit';doAction(m,catById('mamos'),'groom',n)}else{catById('nami').energy=100;catById('mamos').energy=100;doAction(n,catById('nami'),'playfight',m)}}
  else if(a==='bk-copy'||a==='bk-file'){makeBackup().then(c=>{bkCode=c;if(view==='backup')render();
      if(a==='bk-file'){try{const d=new Date(),n=`annas-home-save-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.txt`,url=URL.createObjectURL(new Blob([c],{type:'text/plain'})),l=document.createElement('a');l.href=url;l.download=n;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);toast('Backup file saved. If nothing downloaded, copy the code instead.')}catch(e){toast('Couldn\'t download here. Copy the code instead.')}return}
      const sel=()=>{const o=$('#bkout');if(o){o.focus();o.select()}};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(c).then(()=>{sel();toast('Backup code copied. Keep it somewhere safe, like a note or an email to yourself.')},()=>{sel();toast('Here\'s your code. Select it all and copy it.')});else{sel();toast('Here\'s your code. Select it all and copy it.')}})}
  else if(a==='install'){if(installEvt&&!isApp()){const ev2=installEvt;installEvt=null;ev2.prompt();ev2.userChoice.then(r=>{if(r&&r.outcome==='accepted'){S.install={done:1};save()}render()}).catch(()=>{})}else openInstall(false)}
  else if(a==='bk-pick'){const f=$('#bkfile');if(f)f.click()}
  else if(a==='bk-load'){const i=$('#bkin'),t=i?i.value:'';if(!t.trim())return toast('Paste a backup code first.');
    readBackup(t).then(o=>{if(!bkArm){bkArm=true;render();const j=$('#bkin');if(j)j.value=t;toast('This will replace the progress here. Tap again to load it.');return}
      resetting=true;try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){resetting=false;return toast('Couldn\'t save it in this browser.')}location.reload()})
    .catch(e=>{bkArm=false;toast(e.message==='old'?'This browser is too old to read that code.':'That doesn\'t look like a backup code. Check it was copied in full.')})}
  else if(a==='reset'){if(!resetArm){resetArm=true;render();return}resetting=true;try{localStorage.removeItem(KEY);sessionStorage.clear()}catch(e){}location.reload()}
}
document.querySelector('.actions').addEventListener('click',e=>{const b=e.target.closest('button');if(b)act(b.dataset.act)});
$('#gback').addEventListener('click',()=>toggleGarden(false));$('#gmenu').addEventListener('click',()=>{gsel=null;openSheet('garden')});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(tv)exitTV();else if(modal.classList.contains('open')&&!S.pending?.story)modal.classList.remove('open');else closeSheet()}});

/* ---------- main tick ---------- */
let lastTick=Date.now(),ticks=0;
const USES={basic:6,clumping:9,premium:14},HUNGER={basic:.083,premium:.07,gourmet:.06};
const boxFull=b=>b.dirt>=99.5, bowlCap=()=>S.cats.length*((S.furn.bowl?.v==='auto'?3:1)+(S.furn.bowl2?1:0));
function simulate(secs,offline){
  jarAdd(rate()*secs);
  if(offline){const h=Math.min(secs/3600,12);if(h>.5){const home=S.cats.filter(c=>!c.outside);for(let i=0;i<home.length;i++)for(let j=i+1;j<home.length;j++){const r=rel(home[i].id,home[j].id);if(r>=10)addRel(home[i].id,home[j].id,h*.8*chem(home[i],home[j]))}}return awaySim(secs)}
  for(const c of S.cats){
    if(c.outside)continue;
    const a=A.get(c.id),asleep=a&&a.state==='sleep',T=c.traits||[],pp=petProfile(c);
    const nap=c.napUntil>Date.now()?.3:1;c.content=Math.max(0,(c.content||0)-secs/60);
    c.full=Math.max(0,c.full-HUNGER[c.meal||'basic']*(T.includes('foodie')?1.1:1)*secs*nap);
    c.energy=clamp(c.energy+(asleep?.14:-.022)*secs,0,100);
    c.fun=Math.max(0,c.fun-(T.includes('playful')?.04:.03)*secs);
    c.lit=Math.min(100,(c.lit||0)+.065*secs*(nap<1?.5:1));
    c.pets=Math.min(pp.cap,(c.pets||0)+secs/pp.refill*nap);
    if(a&&(a.spot==='couch'||a.spot==='arm'))c.bond=Math.min(100,c.bond+.01*secs);
    const capv=happyCap(c),target=capv-(c.full<25?30:0)-(c.energy<15?10:0)-(c.fun<20?10:0);
    c.happy=c.happy<target?Math.min(target,c.happy+.08*secs):Math.max(target,c.happy-.12*secs);
  }
}
/* while she's away: slow clock. A trip to the box every ~4h, hungry every ~6h, eat from the bowl if there's food.
   At most one accident per cat if every box is full. Needs are staggered on return. */
function awaySim(secs){
  const cats=S.cats.filter(c=>!c.outside),LIT=70/(4*3600),FULL=60/(6*3600);let acc=0,ate=0;
  for(const c of cats)c.awayAcc=0;
  for(let t=secs;t>0;t-=600){const dt=Math.min(600,t);
    for(const c of cats){const T=c.traits||[];
      c.lit=(c.lit||0)+LIT*dt;
      if(c.lit>=70){const free=S.litter.filter(b=>!boxFull(b));
        if(free.length){const b=free.reduce((m,x)=>x.dirt<m.dirt?x:m);b.dirt=Math.min(100,b.dirt+100/USES[b.tier]);c.lit=0}
        else if(!c.awayAcc){c.awayAcc=1;acc++;const[x,y]=floorPt();S.poops.push({x,y});c.lit=0}
        else c.lit=70}
      c.full=Math.max(15,c.full-FULL*dt*(T.includes('foodie')?1.1:1));
      if(c.full<40&&S.bowl.n>0){S.bowl.n--;c.full=100;c.meal=S.bowl.tier;ate++}
    }
  }
  const days=secs/86400;let missed=0;
  for(const c of cats){const T=c.traits||[],pp=petProfile(c);
    if(days>1){const d=Math.min(c.bond-5,(days-1)*3*(c.full<=16?1.3:1));if(d>0){c.bond-=d;missed=Math.max(missed,d)}}
    c.content=0;c.napUntil=0;
    c.energy=clamp(c.energy+.05*secs,40,100);c.fun=Math.max(30,c.fun-(T.includes('playful')?.04:.03)*secs);
    c.pets=Math.min(pp.cap,(c.pets||0)+secs/pp.refill);
    const target=happyCap(c)-(c.full<25?30:0);c.happy=c.happy<target?Math.min(target,c.happy+.08*secs):Math.max(target,c.happy-.12*secs)}
  if(secs>300){let fi=0,li=0;
    for(const c of [...cats].sort(()=>Math.random()-.5)){c.need??={};delete c.need.food;delete c.need.lit;
      const thr=(c.traits||[]).includes('foodie')?50:40;
      if(c.full<thr+30){c.full=Math.max(c.full,thr+3+fi*16+rand(0,5));fi++}
      if(c.lit>=55){c.lit=Math.min(c.lit,58-li*12-rand(0,5));li++}}}
  return{acc,ate,missed};
}
/* coming back after the page was hidden, the phone slept, or the game was closed */
function awayNote(r){if(!r)return;if(r.missed>=2)setTimeout(()=>toast(r.missed>=10?'The cats really missed you. Their trust has slipped. Some cuddles and treats will win them back.':'The cats missed you. Their trust dipped a little.'),2600);const n=r.acc;if(n)setTimeout(()=>toast(n>1?`While you were away, ${n} cats had an accident. The litter boxes were full.`:'While you were away, someone had an accident. The litter boxes were full.'),1400)}
function catchUp(secs){
  awayNote(simulate(secs,true));const now=Date.now();
  for(const c of S.cats){
    if(c.outside)continue;
    if(c.need)delete c.need.out;
    const out=(c.traits||[]).includes('outgoing');
    if(c.outNext==null||c.outNext<now+5*MIN)c.outNext=now+(out?rand(10,40):rand(60,180))*MIN;
  }
  for(const c of S.cats)if(c.outside&&secs>60)letIn(c,true,true);
  renderRoom();hud();
  if(S.jar>=1&&secs>60)setTimeout(()=>toast(`The coin jar on the mantel has ${Math.floor(S.jar)} coins waiting. Tap it!`),600);
}
function tick(){
  const now=Date.now(),gap=(now-lastTick)/1000;lastTick=now;
  if(gap>20){catchUp(Math.min(14*86400,gap));return}
  const secs=gap;simulate(secs,false);
  {const nw=Date.now();for(const c of S.cats)updateNeeds(c,A.get(c.id),nw);relTick(nw);promoTick(nw);ordersTick(nw);gardenTick(nw);bfTick(nw);giftsTick(secs);outdoorTick(nw,secs);renderJar()}
  for(const a of A.values())updateOverlay(a);
  const due=S.pens.orders.filter(o=>o.at<=now);if(due.length){S.pens.orders=S.pens.orders.filter(o=>o.at>now);S.pens.parcels+=due.length;renderRoom();sfx('parcel');if(!tv&&!sheet.classList.contains('open'))panTo(PARCEL_POS.x);toast('A parcel arrived! Tap it to unbox your pen.')}
  for(const b of S.zoom.batches)if(now>=b.ready&&!b.told){b.told=1;renderRoom();sfx('ding');toast('Your Zoomies are ready! Tap the craft table.')}
  restockTick(now);if(view==='zoomies')for(const b of S.zoom.batches){const el=document.querySelector(`[data-ovenleft="${b.id}"]`);if(!el)continue;if(now<b.ready)el.textContent=ovenLeftText(b,now);else if(!b.shown){b.shown=1;render()}}
  if(!S.pending&&!tv&&!titleUp&&!modal.classList.contains('open')){
    if(S.story.stage==='done'&&!S.story.bonus&&S.story.bonusAt&&(now>=S.story.bonusAt||S.story.sold))showBonus();
    else if(S.story.stage==='done'&&S.daily!==dayKey())dailySurprise();
    else if(S.letter&&!S.letter.read&&now>=S.letter.at&&!tv&&!modal.classList.contains('open'))openLetter();
    else if(S.story.stage==='mamosHome'&&now>=S.story.namiAt&&(!S.letter||S.letter.read)){S.pending={story:'nami'};chime();updateNotice();save()}
    else if(S.care1&&S.care1.due)openCare();
    else if(namedayDue())openNameday();
    else if(installDue(now))openInstall(true);
    else if(S.story.stage==='done'&&now>=S.nextEventAt)makeEvent();
  }
  hud();if(++ticks%5===0)save();if(ticks%20===0)updateTime();else if(tv){const d=new Date();$('#clk').textContent=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
  if(view==='cats'&&!renaming&&ticks%3===0)render();
}

/* ---------- start ---------- */
{
  S.style=Object.assign(DEF().style,S.style);S.styleOwned=Object.assign(DEF().styleOwned,S.styleOwned);S.outfit=Object.assign({},OUTFIT_DEF,S.outfit);S.wardrobe=Object.assign(DEF().wardrobe,S.wardrobe);S.rel=Object.assign({'mamos|nami':92},S.rel);
  if(S.nextEventAt&&S.nextEventAt-Date.now()<0&&S.story.stage==='done'&&!S.pending&&(S.v||0)<4){S.nextEventAt=Date.now()+rand(1,3)*HOUR}
  if((S.v||0)<5){/* move old shop items and Christmas box into the furniture catalog */
    const O=S.owned||{},D=S.deco||{},F={litter1:{v:'tray',x:470,y:291},bowl:{v:'bowl',x:214,y:286}},W={};
    const give=(k,v,on)=>{(W[k]??={})[v]=1;if(on){const c=FCAT(k);F[k]={v,x:c.home?c.home[0]:0,y:c.home?c.home[1]:0}}};
    [['basket','nook','basket'],['bed','bed','pink'],['post','post','sisal'],['cushion','cushion','lav'],['tree','tree','tall'],['pouf','pouf','knit'],['tunnel','tunnel','blue'],['feeder','feeder','wood'],['rug','rug','round'],['plant','plant','monstera'],['lights','lights','twinkle'],['lamp','lamp','reading'],['art','art','sunset'],['clock','clock','kitty'],['hplant','hplant','pothos'],['shelf','shelf','books'],['litter2','litter2','tray']].forEach(([o,k,v])=>{if(O[o])give(k,v,true)});
    give('xtree','xmas',D.xtree!==false);give('stockings','xmas',D.stockings!==false);give('mantel','pine',D.garland!==false);give('wreath','xmas',D.garland!==false);give('windeco','flakes',D.flakes!==false);give('hats','santa',!!D.hats);
    S.furn=F;S.fown=W;S.owned={wand:O.wand?1:0};delete S.deco;
  }
  if(S.story.stage==='done'&&!S.story.bonus&&!S.story.bonusAt)S.story.bonusAt=Date.now()+10*MIN;S.orn??={};
  if((S.v||0)<6&&S.fown.xtree?.xmas){S.fown.orn={baubles:1,lights:1,gifts:1};S.orn={baubles:1,lights:1,gifts:1}}
  if(S.projOn===false){S.projMode=0;delete S.projOn}
  S.wardrobe.hair.wavy=1;S.wardrobe.hcolor.ombre=1;if(!S.hairReal){S.hairReal=1;if(S.outfit.hair==='long'&&S.outfit.hcolor==='blonde'){S.outfit.hair='wavy';S.outfit.hcolor='ombre'}}
  S.zoom.batches??=(S.zoom.batch?[Object.assign(S.zoom.batch,{id:'b0'})]:[]);delete S.zoom.batch;{const nw=Date.now();for(const b of S.zoom.batches){b.secs??=300;if(b.start>nw){b.ready=nw+(b.ready-b.start);b.start=nw}b.start??=b.ready-b.secs*1000;b.used??=[...b.clays];b.bake??=b.secs>=20000?'long':b.secs>=3000?'medium':'quick';delete b.style;delete b.focus}restockTick(nw)}S.zoom.boxCap??=24;S.jar??=0;S.promo??={n:5,at:0};S.tasks??={};S.orders??=[];S.gifts??=[];S.furn.jar??={v:'small'};(S.fown.jar??={}).small=1;
  for(const o of S.orders||[])if(o.req&&o.req.q)delete o.req.q;
  snowing=S.snowSet!==false;
  if(!S.arrFix1){S.arrFix1=1;if(S.story.stage==='done'&&!S.pending)S.nextEventAt=Math.max(S.nextEventAt||0,Date.now()+arrivalGap())}
  if(!S.coatFix1){S.coatFix1=1;const seen=new Set();for(const c of S.cats){if(c.story||c.coat==='mamos'||c.coat==='nami'){seen.add(c.coat);continue}if(seen.has(c.coat)&&COAT_ALT[c.coat]){const alt=COAT_ALT[c.coat].find(k=>!seen.has(k));if(alt)c.coat=alt}seen.add(c.coat)}}
  if(!S.care1)S.care1=S.story.stage!=='intro'?{due:1}:{done:1};
  S.v=6;S.furn.litter1??={v:'tray',x:470,y:291};S.furn.bowl??={v:'bowl',x:214,y:286};(S.fown.bowl??={}).bowl=1;
  const away=Math.min(14*86400,(Date.now()-S.lastSeen)/1000);
  for(const c of S.cats){c.energy??=70;c.fun??=60;c.lit??=0;c.bond??=10;c.traits??=[];c.pets??=1;if(c.id==='nami'&&c.coat==='tux')c.coat='nami';c.size??=(c.id==='mamos'?1.12:c.id==='nami'?.86:+rand(.88,1.1).toFixed(2))}
  if(S.cats.length&&away>60){{const r=simulate(away,true);afterTitle(()=>awayNote(r))}const nw=Date.now();for(const c of S.cats){if(c.outside)continue;if(c.need)delete c.need.out;const out=(c.traits||[]).includes('outgoing');if(c.outNext==null||c.outNext<nw+5*MIN)c.outNext=nw+(out?rand(10,40):rand(60,180))*MIN}if(S.jar>=1)setTimeout(()=>toast(`The coin jar on the mantel has ${Math.floor(S.jar)} coins waiting. Tap it!`),600)}
  $('#ball').innerHTML=BALL;drawBall();
  $('#taskchip').addEventListener('click',()=>openSheet('tasks'));
  if(!['claude','lofi','jazz'].includes(S.station)){S.ctrack=CTRACKS.some(t=>t.k===S.station)?S.station:'room';S.station='claude'}
  if(!S.letter&&S.story.stage!=='intro'&&S.story.stage!=='mamos')S.letter={at:Date.now()+60000};
  gInit();bfInit();bfInitSpot();initRoomArt();syncLitter();renderAnna();syncActors();for(const c of S.cats)if(c.outside){const a=A.get(c.id);if(away>60){letIn(c,true,true)}else if(a){goneOut(a);renderWinCat()}}
  renderRoom();hud();updateNotice();fit();setTimeout(fit,300);showTitle();
  afterTitle(()=>{if(innerHeight>innerWidth)tip('pan','Swipe the room left and right to look around.')});
  if(S.story.stage==='intro')afterTitle(()=>setTimeout(intro,400));
  else if(S.pending&&S.pending.story==='mamos')afterTitle(()=>setTimeout(()=>openStory('mamos'),400));
  setInterval(tick,1000);requestAnimationFrame(frame);
  addEventListener('visibilitychange',()=>{if(document.hidden)save();else if(tv)keepAwake()});addEventListener('pagehide',save);
}

addEventListener('pointerdown',()=>{try{audioInit();primePlayer()}catch(e){}if(S.music&&!mTimer)startMusic()},{capture:true});
document.addEventListener('visibilitychange',()=>{try{if(!ac)return;document.hidden?ac.suspend():ac.resume()}catch(e){}});
