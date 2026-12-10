/* ===== Outdoor adventures: cats ask to go out through the window and come back with finds ===== */
const WIN_PT={x:426,y:110};
const outInterval=c=>(c.traits||[]).includes('outgoing')?rand(60,120)*MIN:rand(4,7)*HOUR;
let winTimer=0;
function openWindowFx(){
  const w=$('#winopen');if(!w)return;w.style.display='';sfx('whoosh');clearTimeout(winTimer);winTimer=setTimeout(()=>{w.style.display='none'},1800);
}
function outdoorTick(now,secs){
  if(S.story.stage!=='done')return;
  for(const c of S.cats){
    const a=A.get(c.id);if(!a)continue;
    if(c.outNext==null)c.outNext=now+((c.traits||[]).includes('outgoing')?rand(10,25)*MIN:rand(1,3)*HOUR);
    if(c.outside){
      const o=c.outside;
      if(o.phase==='out'&&now>=o.until){
        if(tv){letIn(c,true,true);continue}
        o.phase='back';o.since=now;renderWinCat();if(!sheet.classList.contains('open'))panTo(430);sfx('knock');toast(`${c.name} is back and tapping on the window! Tap the window to let ${c.sex==='f'?'her':'him'} in.`);
      }else if(o.phase==='back'){
        if(tv||now-o.since>12*MIN){letIn(c,true,true);continue}
        if(Math.random()<secs/25)sfx('tap');
      }
      continue;
    }
    c.need??={};
    if(!tv&&!c.need.out&&now>=c.outNext&&!S.cats.some(o=>o!==c&&o.need?.out)&&!['sleep','lap','drag','outside'].includes(a.state)){c.need.out={at:now};tip('needout',`${c.name} wants to go outside! Tap the window to open it.`)}
    if(c.need.out&&a.state==='askout'&&Math.random()<secs/5&&!tv)mark(a,'meow',1.4);
  }
}
function windowTap(){
  const asking=[...A.values()].find(a=>a.state==='askout');
  if(asking){letOut(asking,catById(asking.id));return}
  const back=S.cats.find(c=>c.outside&&c.outside.phase==='back');
  if(back){letIn(back,true,false);return}
  const heading=S.cats.find(c=>c.need?.out);
  toast(heading?`${heading.name} is on the way to the window.`:"Brr! It's cold outside. The window stays shut for now.");
}
function letOut(a,c){
  openWindowFx();delete c.need.out;c.outside={phase:'out',until:Date.now()+rand(15,35)*MIN};
  a.path=[];a.spot=null;a.top=null;a.state='jump';planJump(a,WIN_PT.x,WIN_PT.y,'goneout');
  bumpBond(c,.5);toast(`${c.name} hops out for an adventure.`);save();
}
function goneOut(a){a.el.classList.add('hidden');a.state='outside';a.on=null;a.timer=1e9;a.ovk='';a.ov.innerHTML=''}
function letIn(c,reward,quiet){
  const a=A.get(c.id);c.outside=null;c.outNext=Date.now()+outInterval(c);renderWinCat();
  if(!a)return;
  if(!quiet)openWindowFx();
  a.el.classList.remove('hidden');a.x=WIN_PT.x;a.y=WIN_PT.y;a.on=null;a.spot=null;a.state='jump';
  const tx=clamp(rand(380,470),40,490),ty=rand(240,262);planJump(a,tx,ty,'sit');
  c.happy=Math.min(happyCap(c),c.happy+5);
  if(!reward){if(!quiet)toast(`${c.name} came running at the pspsps. No present this time, the adventure was cut short.`);save();return}
  const r=outReward(c);
  if(!r.gift){bumpBond(c,1);if(!quiet)toast(`${c.name} came back with ${r.what}.`);save();return}
  if(quiet){S.gifts??=[];if(S.gifts.length<8){S.gifts.push({x:tx,y:clamp(ty+4,238,294),k:r.gift||'coin',from:c.name,val:r.coins,txt:r.what});renderGifts()}save();return}
  S.coins+=r.coins;bumpBond(c,1);hud();setTimeout(()=>{coinBurst(tx,ty-30,Math.max(2,r.coins/8));sfx(r.coins>=40?'bonus':'coin')},700);
  toast(`${c.name} came back with ${r.what}!${r.coins?` +${r.coins} coins`:''}${r.extra?` ${r.extra}`:''}`);save();
}
const bumpBond=(c,v)=>{c.bond=Math.min(100,c.bond+v)};
/* what a cat brings back depends on its bond with Anna: a closer cat brings something more often, and nicer things */
function outReward(c){
  const b=c.bond||0,R=(a,x)=>Math.round(rand(a,x));
  if(Math.random()>.3+b*.006)return{what:'nothing but muddy paws and a happy face',coins:0,gift:null};
  if(b>=95&&Math.random()<.12){const pc=pick(CLAYS.filter(x=>x.prem&&!x.gold));S.zoom.clay[pc.k]=(S.zoom.clay[pc.k]||0)+2;return{what:`two blocks of ${pc.name.toLowerCase()} clay, carried home very proudly`,coins:10,gift:'coin'}}
  const r=Math.random()*70+b*.9;
  if(r<40){const[w,a,x,g]=pick([['a crinkly leaf',4,8,'flower'],['a pine cone',5,9,'feather'],['a little twig',3,6,'feather']]);return{what:w,coins:R(a,x),gift:g}}
  if(r<80){const[w,a,x]=pick([['a shiny button',14,24],['a lost hair clip',12,20],['a bottle cap',10,18]]);return{what:w,coins:R(a,x),gift:'coin'}}
  if(r<115)return pick([{what:'a tiny jingly bell',coins:R(30,45),gift:'coin'},{what:'a ball of red yarn',coins:R(28,40),gift:'coin'}]);
  if(Math.random()<.4){S.pens.orders.push({at:Date.now()+5*MIN});return{what:'a parcel tag in its mouth',coins:15,extra:'A mystery pen is on its way!',gift:'coin'}}
  return{what:'a tiny golden key',coins:R(70,110),gift:'coin'};
}
function renderWinCat(){
  const g=$('#winCat');if(!g)return;const c=S.cats.find(x=>x.outside&&x.outside.phase==='back');
  g.innerHTML=c?`<g transform="translate(440 122) scale(${(CS*.72*((c&&c.size)||1)).toFixed(3)})">${catSVG(c.coat,'paw',hatType())}</g>`:'';
}
