/* ===== Economy: coin jar, starter tasks, Zoomies orders, daily surprises, cat gifts ===== */

/* ---------- coin jar ---------- */
const JAR_CAP={small:150,large:300,cat:600};
const jarCap=()=>JAR_CAP[placed('jar')?.k||'small']||150;
function jarAdd(v){S.jar=Math.min(jarCap(),(S.jar||0)+v)}
let jarDrawn=-1;
function renderJar(force){
  const k=placed('jar')?.k||'small',f=clamp((S.jar||0)/jarCap(),0,1),key=k+Math.round(f*40);
  if(!force&&key===jarDrawn)return;jarDrawn=key;
  const full=f>=.999,sp=full?`<g class="spark"><path d="M311 70 l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1z" fill="#fff3b0"/></g><g class="spark s2"><path d="M336 74 l.8 2 2 .8 -2 .8 -.8 2 -.8 -2 -2 -.8 2 -.8z" fill="#fff3b0"/></g>`:'';
  const coins=(x,w,top,bot)=>{const h=(bot-top)*f,y=bot-h;let c='';for(let yy=bot-2;yy>y+1;yy-=2.6)c+=`<path d="M${x+1} ${yy.toFixed(1)} h${w-2}" stroke="#d4a93e" stroke-width=".6"/>`;return h>0?`<rect x="${x}" y="${y.toFixed(1)}" width="${w}" height="${h.toFixed(1)}" rx="1.6" fill="#e9c46a"/>${c}<ellipse cx="${x+w/2}" cy="${y.toFixed(1)}" rx="${w/2-.4}" ry="1.2" fill="#f5d77e"/>`:''};
  let art='';
  if(k==='small')art=`${coins(317,12,76,88.4)}<rect x="316" y="74.5" width="14" height="14.6" rx="3" fill="#eaf4fb" opacity=".4" stroke="#bfd3df" stroke-width=".8"/><path d="M318 77 v9" stroke="#fff" stroke-width="1" opacity=".7" stroke-linecap="round"/><rect x="315" y="72.4" width="16" height="3" rx="1.2" fill="#c49a6c"/>`;
  if(k==='large')art=`${coins(315,16,70,88.4)}<rect x="314" y="68.4" width="18" height="20.8" rx="4" fill="#eaf4fb" opacity=".4" stroke="#bfd3df" stroke-width=".8"/><path d="M316.4 71 v14" stroke="#fff" stroke-width="1.1" opacity=".7" stroke-linecap="round"/><rect x="313" y="65.6" width="20" height="3.4" rx="1.4" fill="#c49a6c"/><path d="M314 70 h18" stroke="#e8798f" stroke-width="1.6"/><path d="M323 70 l-3 3 M323 70 l3 3" stroke="#e8798f" stroke-width="1.2"/>`;
  if(k==='cat')art=`<path d="M313 89 Q312 74 323 73 Q334 74 333 89Z" fill="#f2b8c6"/><path d="M315.4 76 l1 -6 4 4z M330.6 76 l-1 -6 -4 4z" fill="#f2b8c6"/><path d="M316.4 75 l.6 -3.4 2.2 2.2z M329.6 75 l-.6 -3.4 -2.2 2.2z" fill="#f7d3dc"/><rect x="320" y="72.4" width="6" height="1.4" rx=".7" fill="#c9798d"/><circle cx="319.6" cy="80" r=".9" fill="#4a3434"/><circle cx="326.4" cy="80" r=".9" fill="#4a3434"/><path d="M322 82 q1 1 2 0" stroke="#4a3434" stroke-width=".6" fill="none"/>${f>.05?`<g fill="#e9c46a">${Array.from({length:Math.ceil(f*6)},(_,i)=>`<ellipse cx="${(316+i*3).toFixed(1)}" cy="88.2" rx="1.6" ry=".9"/>`).join('')}</g>`:''}<rect x="312" y="87.8" width="22" height="1.6" rx=".8" fill="#e69aad"/>`;
  $('#L-jar').innerHTML=`<g data-hit="jar" class="hit" transform="translate(-7 0)">${art}${sp}<rect x="308" y="62" width="30" height="30" fill="transparent"/></g>`;
}
function coinBurst(x,y,n){for(let i=0;i<Math.min(8,n);i++)setTimeout(()=>{const g=document.createElementNS(NS,'g');g.setAttribute('transform',`translate(${(x+rand(-8,8)).toFixed(1)} ${y})`);g.innerHTML='<g class="heart"><circle r="2.6" fill="#e9c46a" stroke="#c9a24a" stroke-width=".6"/><path d="M-.8 -1.2 v2.4" stroke="#fff6d6" stroke-width=".7"/></g>';$('#fx').appendChild(g);setTimeout(()=>g.remove(),1000)},i*70)}
function collectJar(){
  const n=Math.floor(S.jar||0);
  if(n<1)return toast('The coin jar fills up slowly while you are away or watching in TV mode.');
  S.jar-=n;S.coins+=n;hud();sfx('bonus');coinBurst(316,72,n/10);toast(`+${n} coins from the jar!`);renderJar(true);save();
}

/* ---------- starter tasks ---------- */
const TASKS=[
  {k:'feed',t:'Fill the food bowl',pay:20},
  {k:'litter',t:'Scoop a litter box',pay:20},
  {k:'help',t:'Help a cat with a need: drag them to the bowl or a clean litter box',pay:30},
  {k:'bake',t:'Bake your first Zoomies',pay:30},
  {k:'sell',t:'Sell a pair of Zoomies',pay:30},
  {k:'dress',t:"Change something in Anna's outfit",pay:20},
  {k:'cuddle',t:'Give a perfect cuddle when a cat shows a heart',pay:40},
  {k:'bed',t:'Get a bed or a cosy nook for a future cat',pay:30},
  {k:'tree',t:'Put up the Christmas tree',pay:40}];
function task(k){
  if(!S.tasks||S.tasks[k]||S.story.stage==='intro')return;const t=TASKS.find(x=>x.k===k);if(!t)return;
  S.tasks[k]=1;S.coins+=t.pay;hud();sfx('coin');toast(`Task done! ${t.t}. +${t.pay} coins`);
  if(TASKS.every(x=>S.tasks[x.k])&&!S.tasks.all){S.tasks.all=1;setTimeout(()=>{S.coins+=50;hud();sfx('bonus');toast('You are all settled in! Here are 50 bonus coins.');save()},3800)}
  updTaskChip();if(view==='tasks')render();save();
}
function updTaskChip(){const c=$('#taskchip');if(!c)return;const done=TASKS.filter(x=>S.tasks?.[x.k]).length;c.hidden=S.story.stage==='intro'||done===TASKS.length;$('#taskn').textContent=`${done}/${TASKS.length}`}
function tasksHTML(){
  return `<p class="note">A few things to get settled in. Each one pays a little, and there is a bonus for finishing them all.</p>`+TASKS.map(t=>{const d=S.tasks?.[t.k];return`<div class="item task ${d?'done':''}"><span class="tick">${d?'✓':''}</span><div class="it"><b>${t.t}</b></div><em class="tag">${d?'Done':'+'+t.pay}</em></div>`}).join('');
}

/* ---------- Zoomies orders ---------- */
const CUSTOMERS=['Eleni','Maria','Sofia','Katerina','Dimitra','Ioanna','Christina','Georgia','Vasiliki','Despina','Niki','Athina','Fotini','Marina'];
const BUILDW={stud:'studs',drop:'drops',link:'danglers'};
function newOrder(first){
  S.orders??=[];const req={};
  if(first){const own=Object.keys(S.zoom.clay).filter(k=>S.zoom.clay[k]>0);req.clay=own.length?pick(own):'blue'}
  else{
    const techs=Object.keys(S.zoom.techs).filter(k=>k!=='plain');
    const opts=['clay','shape','build'].concat(techs.length?['tech']:[]),n=Math.random()<.55?1:2;
    for(const o of [...opts].sort(()=>Math.random()-.5).slice(0,n)){
      if(o==='clay')req.clay=pick(CLAYS.filter(c=>!c.prem)).k;
      if(o==='shape')req.shape=pick(shapesUnlocked()).k;
      if(o==='build')req.build=pick(['stud'].concat(level()>=2?['drop']:[],level()>=4?['link']:[]));
      if(o==='tech')req.tech=pick(techs);
    }
  }
  if(req.shape&&req.build){const sh=SHAPES.find(x=>x.k===req.shape);if(sh&&req.build!=='link'&&!sh.builds.includes(req.build))req.build=sh.builds[0]}
  const pay=Math.round((30+Object.keys(req).length*16+(req.tech?8:0))*rand(.9,1.2));
  const o={id:'o'+Date.now().toString(36)+Math.floor(Math.random()*999),who:pick(CUSTOMERS),req,pay,until:Date.now()+30*HOUR};
  S.orders.push(o);return o;
}
const orderMatch=(o,p)=>(!o.req.clay||p.clays.includes(o.req.clay))&&(!o.req.shape||p.shape===o.req.shape)&&(!o.req.build||p.build===o.req.build)&&(!o.req.tech||p.tech===o.req.tech);
const ORDER_QM=[.7,1,1.4,2],orderPay=(o,p)=>Math.round(o.pay*(ORDER_QM[p?p.q:1]??1)),orderRange=o=>`${orderPay(o,{q:0})}–${orderPay(o,{q:3})}`;
const orderFor=p=>(S.orders||[]).find(o=>orderMatch(o,p));
function orderText(o){
  const r=o.req,clay=r.clay&&CLAYS.find(c=>c.k===r.clay)?.name.toLowerCase(),shape=r.shape&&SHAPES.find(s=>s.k===r.shape)?.name.toLowerCase().replace('christmas','Christmas'),tech=r.tech&&TECHS.find(t=>t.k===r.tech)?.name.toLowerCase();
  return `${clay?clay+' ':''}${shape?shape+' ':''}${r.build?BUILDW[r.build]:'earrings'}${tech?` with the ${tech} technique`:''}`.replace(/^./,c=>c.toUpperCase());
}
/* promotions: post Zoomies on social media to pull in an order within seconds */
const PROMO_MAX=3,PROMO_REFILL=4*3600*1000;
function promoTick(now){S.promo??={n:PROMO_MAX,at:0};const P=S.promo;if(P.n>PROMO_MAX)P.n=PROMO_MAX;while(P.n<PROMO_MAX&&P.at&&now>=P.at){P.n++;P.at=P.n<PROMO_MAX?P.at+PROMO_REFILL:0}}
function promote(){
  promoTick(Date.now());const P=S.promo;
  if(!S.zoom.made)return toast('Bake your first Zoomies before promoting them.');
  if(S.story.stage!=='done')return toast('Settle in with the cats first. You can promote your Zoomies soon.');
  if((S.orders||[]).length>=3)return toast('Your order board is full. Finish an order first.');
  if(P.n<1)return toast('No promotions left for now. They come back over time.');
  P.n--;if(!P.at)P.at=Date.now()+PROMO_REFILL;
  S.orderNext=Math.min(S.orderNext||Infinity,Date.now()+rand(4,12)*1000);
  sfx('pop');toast(pick(['You posted your newest Zoomies. The likes are rolling in!','Story posted: "Fresh out of the oven!" People are sharing it.','A cute photo of your earrings is going around. Someone will order soon!']));render();save();
}
function promoHTML(){
  promoTick(Date.now());const P=S.promo,next=P.at?Math.max(1,Math.ceil((P.at-Date.now())/60000)):0;
  const dis=!S.zoom.made||S.story.stage!=='done'||P.n<1||(S.orders||[]).length>=3;
  return `<div class="promo"><button class="sm" data-act="promote" ${dis?'disabled':''}>Promote on social media</button><span class="note">${'●'.repeat(P.n)}${'○'.repeat(PROMO_MAX-P.n)} ${P.n}/${PROMO_MAX} left${P.n<PROMO_MAX?` · next in ${next>=60?Math.floor(next/60)+' h '+next%60+' min':next+' min'}`:''}</span></div>`;
}
function ordersHTML(){
  const L=S.orders||[];
  if(!L.length)return`<h3>Orders</h3>${promoHTML()}<p class="note">${S.zoom.made?'No orders right now. New ones arrive every few hours.':'Bake your first batch and customers will start sending orders.'}</p>`;
  return `<h3>Orders</h3>${promoHTML()}`+L.map(o=>{const h=Math.max(0,Math.round((o.until-Date.now())/HOUR));return`<div class="item order"><div class="it"><b>${esc(o.who)}</b><span>${orderText(o)}</span><small class="note">${h} h left · better quality pays more</small></div><div class="cbtns"><em class="tag pay">+${orderRange(o)}</em><button class="sm ghost" data-decline="${o.id}">Say no</button></div></div>`}).join('')+`<p class="note">When a pair matches an order, a "Give to…" button appears on it. If you can't make one, say no politely: customers whose orders run out without a word are disappointed.</p>`;
}
const deliverBtn=p=>{const o=orderFor(p);return o?`<button class="sm deliver" data-deliver="${p.id}">Give to ${esc(o.who)} +${orderPay(o,p)}</button>`:''};
function deliver(pid){
  let p=S.zoom.reveal.find(x=>x.id===pid),from=S.zoom.reveal;if(!p){p=S.zoom.box.find(x=>x.id===pid);from=S.zoom.box}if(!p)return;
  const o=orderFor(p);if(!o)return;from.splice(from.indexOf(p),1);S.orders.splice(S.orders.indexOf(o),1);
  if(S.outfit.ear===p.id){S.outfit.ear='none';renderAnna()}
  const earned=orderPay(o,p);S.coins+=earned;S.zoom.xp+=10;S.story.sold=1;sfx('bonus');toast(`${o.who} loves them!${p.q>=2?' Such lovely work.':''} +${earned} coins`);task('sell');hud();renderRoom();render();save();
}
function declineOrder(id){const i=(S.orders||[]).findIndex(o=>o.id===id);if(i<0)return;const o=S.orders.splice(i,1)[0];sfx('away');toast(`You let ${o.who} know you can't make that one. ${o.who} says thanks for being honest!`);render();save()}
function ordersTick(now){
  for(const o of S.orders||[]){if(!o.warned&&o.until-now<4*HOUR&&o.until>now){o.warned=1;toast(`${o.who}'s order runs out in about 4 hours.`)}}
  const gone=(S.orders||[]).filter(o=>o.until<=now);
  if(gone.length){S.orders=S.orders.filter(o=>o.until>now);S.promo??={n:PROMO_MAX,at:0};S.promo.n=Math.max(0,S.promo.n-1);if(!S.promo.at&&S.promo.n<PROMO_MAX)S.promo.at=now+PROMO_REFILL;S.orderNext=Math.max(S.orderNext||0,now)+3*HOUR;
    toast(`${gone[0].who}'s order ran out and ${gone[0].who} was disappointed. Word gets around: fewer orders for a while, and one less promotion.`)}
  if(S.story.stage==='done'&&S.zoom.made>0&&S.orders.length<3&&now>=(S.orderNext||0)){
    const o=newOrder(!S.orderEver);S.orderEver=1;S.orderNext=now+rand(3,5)*HOUR;sfx('parcel');toast(`New Zoomies order from ${o.who}! Have a look at the workbench.`);if(view==='zoomies')render();save();
  }
}

/* ---------- daily surprise ---------- */
const dayKey=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
function dailySurprise(){
  S.daily=dayKey();
  const R=[
    ()=>{const n=Math.round(rand(25,45));S.coins+=n;return['A card from Grandma',`“For something cosy.” There are ${n} coins tucked inside.`]},
    ()=>{const ks=CLAYS.filter(c=>!c.prem);const a=pick(ks),b=pick(ks);S.zoom.clay[a.k]=(S.zoom.clay[a.k]||0)+1;S.zoom.clay[b.k]=(S.zoom.clay[b.k]||0)+1;return['A little parcel',`A friend sent clay for Zoomies: ${a.name.toLowerCase()} and ${b.name.toLowerCase()}.`]},
    ()=>{S.treats+=3;return['Treats on the doorstep','A neighbour left 3 tuna treats. The cats are very interested.']},
    ()=>{S.food.premium+=2;return['Sample box','A pet shop sample: 2 meals of premium food.']},
    ()=>{S.pens.orders.push({at:Date.now()+15*MIN});return['A surprise order','Someone ordered you a mystery pen! It arrives in about 15 minutes.']}];
  const [title,text]=pick(R)();hud();save();sfx('parcel');
  card.innerHTML=`<svg class="portrait" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#fbe4dc"/><rect x="10" y="16" width="20" height="14" rx="2" fill="#e8798f"/><rect x="9" y="12.6" width="22" height="5" rx="1.6" fill="#f4a3b2"/><rect x="18.4" y="12.6" width="3.2" height="17.4" fill="#f2c46d"/><path d="M20 12.6 q-5 -6 -7 -1 q3 2 7 1 q5 -6 7 -1 q-3 2 -7 1" fill="#f2c46d"/></svg><h2>${title}</h2><p>${text}</p><button class="primary" data-close="1">Lovely</button>`;
  modal.classList.add('open');
}

/* ---------- little gifts from lap cats ---------- */
const GIFTS={
  feather:{n:'feather',svg:'<path d="M-6 2 Q-1 -6 7 -4 Q2 3 -6 2Z" fill="#9fc3e6"/><path d="M-6 2 L6 -3.6" stroke="#6f97c0" stroke-width=".6"/>'},
  sock:{n:'missing sock',svg:'<path d="M-3 -6 h5 v6 q0 4 -4 4 h-3 q-2 0 -2 -2 q0 -2 2 -2 h2z" fill="#f4a3b2"/><path d="M-3 -6 h5 v2 h-5z" fill="#fff"/>'},
  coin:{n:'shiny coin',svg:'<circle r="3.4" fill="#e9c46a" stroke="#c9a24a" stroke-width=".7"/><path d="M-1 -1.6 v3.2" stroke="#fff6d6" stroke-width=".8"/>'},
  flower:{n:'flower from outside',svg:'<path d="M0 0 v5" stroke="#6fae7b" stroke-width=".8"/><g fill="#f6b3cf"><circle cx="0" cy="-2.4" r="1.6"/><circle cx="2.2" cy="-.6" r="1.6"/><circle cx="-2.2" cy="-.6" r="1.6"/><circle cx="1.4" cy="1.8" r="1.6"/><circle cx="-1.4" cy="1.8" r="1.6"/></g><circle r="1" fill="#f2c46d"/>'}};
function renderGifts(){setHTML($('#giftsG'),(S.gifts||[]).map((g,i)=>`<g transform="translate(${(+g.x||300).toFixed(1)} ${(+g.y||270).toFixed(1)})" data-hit="gift" data-i="${i}" class="hit"><g class="gift">${(GIFTS[g.k]||GIFTS.coin).svg}<circle r="9" fill="transparent"/></g></g>`).join(''))}
function giftsTick(secs){
  if(S.story.stage!=='done')return;S.gifts??=[];if(S.gifts.length>=3)return;
  for(const c of S.cats){if(!c.lapFirst)continue;const a=A.get(c.id);if(!a||a.on||['drag','lap','tunnel','jump','fall'].includes(a.state))continue;
    if(Math.random()<secs/(2.5*3600)){S.gifts.push({x:clamp(a.x+rand(-14,14),40,490),y:clamp(a.y+3,238,294),k:pick(Object.keys(GIFTS)),from:c.name});renderGifts();save();break}}
}
function pickGift(i){
  const g=(S.gifts||[])[i];if(!g)return;S.gifts.splice(i,1);const n=g.val??(g.k==='coin'?Math.round(rand(15,25)):Math.round(rand(8,14)));
  S.coins+=n;hud();sfx('coin');coinBurst(g.x,g.y-6,3);toast(`${g.from} brought you ${g.txt||'a '+GIFTS[g.k].n}! +${n} coins`);renderGifts();save();
}
