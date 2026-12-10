/* ===== Quiet classroom (TV mode): noise scares the cats away, silence brings them back =====
   The microphone is only used to measure how loud the room is. Nothing is recorded or sent anywhere. */
const Q={on:false,stream:null,ctx:null,an:null,buf:null,timer:0,lvl:0,loudFor:0,quietSince:0,scared:false,returning:0,lastTick:0};
const qSet=()=>{S.quiet??={sens:5,secs:30,meter:true,music:'pause'};S.quiet.music??='pause';return S.quiet};
/* 5 is as forgiving as the old 1; lower numbers need a properly loud room, higher ones follow the old steps */
const qThr=()=>{const v=qSet().sens;return v<=5?.3*Math.pow(1.19,5-v):.3*Math.pow(.72,v-5)};

function qPanel(open){
  const p=$('#qpanel');if(!p)return;if(open===false){p.hidden=true;return}
  const s=qSet();p.hidden=false;
  p.innerHTML=`<div class="qhead"><b>🤫 Quiet classroom</b><button class="qx" data-q="close" aria-label="Close">✕</button></div>
  <p>When the room gets noisy, the cats get scared and run away. Stay quiet long enough and they come back, one by one.</p>
  <label class="qrow"><span>Sensitivity</span><input type="range" min="1" max="10" step="1" value="${s.sens}" data-q="sens" aria-label="Sensitivity"><em>${s.sens}</em></label>
  <div class="qrow"><span>Quiet time</span><div class="qseg">${[10,30,60].map(v=>`<button class="${s.secs===v?'on':''}" data-q="secs" data-v="${v}">${v}s</button>`).join('')}</div></div>
  <div class="qrow"><span>Game music</span><div class="qseg"><button class="${s.music==='pause'?'on':''}" data-q="music" data-v="pause">Pause</button><button class="${s.music==='keep'?'on':''}" data-q="music" data-v="keep">Keep on</button></div></div>
  <label class="qrow"><span>Noise meter</span><button class="qtog ${s.meter?'on':''}" data-q="meter">${s.meter?'Shown':'Hidden'}</button></label>
  <div class="qmeter big"><i></i><b></b></div>
  <p class="qmsg" id="qmsg">${Q.on?'Listening… make some noise to test it.':'5 suits a normal classroom. Lower numbers need more noise to scare the cats, higher numbers less.'}</p>
  <button class="qgo ${Q.on?'stop':''}" data-q="go">${Q.on?'Stop quiet mode':'Start quiet mode'}</button>
  <p class="qfine">The microphone only measures loudness. Nothing is recorded.</p>`;
}
function qMsg(t){const m=$('#qmsg');if(m)m.textContent=t}

async function qStart(){
  if(Q.on)return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){qMsg('This browser can\'t use the microphone here. Try Chrome or Safari on the game\'s own link.');return}
  try{
    Q.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}});
  }catch(e){qMsg(e&&e.name==='NotAllowedError'?'Microphone permission was blocked. Allow it in the browser settings for this site, then try again.':'Couldn\'t reach a microphone on this device.');return}
  const AC=window.AudioContext||window.webkitAudioContext;Q.ctx=new AC();try{await Q.ctx.resume()}catch(e){}
  const src=Q.ctx.createMediaStreamSource(Q.stream);Q.an=Q.ctx.createAnalyser();Q.an.fftSize=1024;src.connect(Q.an);
  Q.buf=new Float32Array(Q.an.fftSize);
  Q.on=true;Q.lvl=0;Q.loudFor=0;Q.quietSince=Date.now();Q.scared=false;Q.lastTick=Date.now();
  Q.musicWas=false;if(S.music&&qSet().music!=='keep'){Q.musicWas=true;try{stopMusic()}catch(e){}}
  Q.timer=setInterval(qTick,100);
  document.body.classList.add('quietmode');qBadge();qPanel(true);
}
function qStop(){
  clearInterval(Q.timer);Q.timer=0;clearInterval(Q.returning);Q.returning=0;
  try{Q.stream&&Q.stream.getTracks().forEach(t=>t.stop())}catch(e){}
  try{Q.ctx&&Q.ctx.close()}catch(e){}
  Q.stream=null;Q.ctx=null;Q.an=null;
  const was=Q.on;Q.on=false;Q.scared=false;
  document.body.classList.remove('quietmode');qBadge();
  if(was)qReturnAll();
  if(Q.musicWas){Q.musicWas=false;try{if(S.music)startMusic()}catch(e){}}
  if(!$('#qpanel').hidden)qPanel(true);
}
function qTick(){
  if(!Q.on||!Q.an)return;
  const now=Date.now(),dt=now-Q.lastTick;Q.lastTick=now;
  Q.an.getFloatTimeDomainData(Q.buf);let sum=0;for(let i=0;i<Q.buf.length;i++)sum+=Q.buf[i]*Q.buf[i];
  const rms=Math.sqrt(sum/Q.buf.length);Q.lvl=Math.max(rms,Q.lvl*.86);
  const thr=qThr(),loud=rms>thr;
  Q.loudFor=loud?Q.loudFor+dt:0;
  if(Q.lvl>thr*.7)Q.quietSince=now;
  if(Q.loudFor>=300&&!Q.scared)qScare();
  else if(Q.scared&&!Q.returning&&now-Q.quietSince>=qSet().secs*1000)qComeBack();
  /* meters */
  const f=Math.min(1,Q.lvl/(thr*1.5));
  document.querySelectorAll('.qmeter i').forEach(el=>{el.style.width=(f*100).toFixed(0)+'%';el.classList.toggle('hot',f>=.66)});
  const left=Q.scared&&!Q.returning?Math.max(0,qSet().secs-(now-Q.quietSince)/1000):0;
  const bt=$('#qbadge b');if(bt)bt.textContent=Q.scared?(Q.returning?'Here they come…':`Shh… ${Math.ceil(left)}s`):'Listening';
}
function qCatsHere(){return [...A.values()].filter(a=>!['outside','qhide','drag'].includes(a.state)&&!a.el.classList.contains('hidden'))}
function qScare(){
  Q.scared=true;Q.quietSince=Date.now();clearInterval(Q.returning);Q.returning=0;
  try{sfx('whoosh')}catch(e){}
  for(const a of qCatsHere()){
    if(a.state==='lap'){try{const c=S.cats.find(x=>x.id===a.id);leaveLap(a,c,false)}catch(e){}}
    mark(a,'angry',1.4);a.qflee=true;
    const side=a.x<265?-70:610;
    goTo(a,side,Math.max(236,Math.min(290,a.y)),null,95);
  }
  /* catch cats that reached the edge (or got stuck) and tuck them away */
  setTimeout(qTuck,900);setTimeout(qTuck,2200);setTimeout(qTuck,4000);
}
function qTuck(){
  if(!Q.scared)return;
  for(const a of A.values()){
    if(!a.qflee||a.state==='qhide')continue;
    if(a.state==='walk'&&a.x>-60&&a.x<600&&Date.now()-Q.quietSince<3800)continue;
    a.el.classList.add('hidden');a.state='qhide';a.timer=1e9;a.on=null;a.spot=null;a.path=[];
  }
}
function qComeBack(){
  const hid=[...A.values()].filter(a=>a.state==='qhide'||a.qflee);
  if(!hid.length){Q.scared=false;return}
  let i=0;
  Q.returning=setInterval(()=>{
    if(!Q.on){clearInterval(Q.returning);Q.returning=0;return}
    const a=hid[i++];
    if(a)qBring(a,true);
    if(i>=hid.length){clearInterval(Q.returning);Q.returning=0;Q.scared=false}
  },1400);
}
function qBring(a,walk){
  a.qflee=false;if(a.state!=='qhide'&&a.state!=='walk'&&!a.el.classList.contains('hidden'))return;
  const [x,y]=floorPt();
  a.el.classList.remove('hidden');
  if(walk){a.x=x<265?-50:590;a.y=y;a.state='sit';a.timer=0;goTo(a,x,y,'sit',45)}
  else{a.x=x;a.y=y;a.state='sit';a.timer=.1;a.path=[];finish(a)}
}
function qReturnAll(){
  for(const a of A.values())if(a.state==='qhide'||a.qflee)qBring(a,false);
  Q.scared=false;
}
function qBadge(){
  let b=$('#qbadge');
  if(!Q.on){if(b)b.remove();return}
  if(!b){b=document.createElement('button');b.id='qbadge';b.className='qbadge';$('.tvui').appendChild(b);
    b.addEventListener('click',e=>{e.stopPropagation();qPanel(true)})}
  b.innerHTML=`<span>🤫</span><b>Listening</b>${qSet().meter?'<span class="qmeter"><i></i></span>':''}`;
}

$('#tvquiet')?.addEventListener('click',e=>{e.stopPropagation();qPanel(true)});
$('#qpanel')?.addEventListener('click',e=>{
  e.stopPropagation();const t=e.target.closest('[data-q]');if(!t)return;const k=t.dataset.q,s=qSet();
  if(k==='close')qPanel(false);
  else if(k==='secs'){s.secs=+t.dataset.v;save();qPanel(true)}
  else if(k==='music'){s.music=t.dataset.v;save();qPanel(true)}
  else if(k==='meter'){s.meter=!s.meter;save();qBadge();qPanel(true)}
  else if(k==='go'){Q.on?qStop():qStart()}
});
$('#qpanel')?.addEventListener('input',e=>{const t=e.target;if(t.dataset.q==='sens'){qSet().sens=+t.value;const em=t.parentNode.querySelector('em');if(em)em.textContent=t.value;save()}});
