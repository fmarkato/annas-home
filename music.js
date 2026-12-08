/* ===== Radio: music stations, all made in code (MP3 stations can be added with {file:'music/x.mp3'}) ===== */
/* Loaded before game.js: only touch game.js globals (S, tv, pick) inside functions. */
let bus=null,ac=null,master=null,mFilter=null,verbSend=null,echo=null,mNoise=null,mTimer=null,nextBar=0,barN=0,curSt=null,amb=null,fileEl=null,shuffleAt=0;
const hz=m=>440*2**((m-69)/12),mR=(a,b)=>a+Math.random()*(b-a),mP=a=>a[Math.floor(Math.random()*a.length)];

function audioInit(ctx){
  if(ac)return;ac=ctx||new(window.AudioContext||window.webkitAudioContext)();
  master=ac.createGain();master.gain.value=0;mFilter=ac.createBiquadFilter();mFilter.type='lowpass';mFilter.frequency.value=1400;
  master.connect(mFilter).connect(ac.destination);
  /* soft room reverb from a decaying noise burst */
  const len=ac.sampleRate*2.6,ir=ac.createBuffer(2,len,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
  const conv=ac.createConvolver();conv.buffer=ir;verbSend=ac.createGain();verbSend.gain.value=.22;verbSend.connect(conv).connect(mFilter);
  /* echo for the music box and carol */
  echo=ac.createDelay(2);const fb=ac.createGain(),eg=ac.createGain();fb.gain.value=.32;eg.gain.value=.35;echo.connect(fb).connect(echo);echo.connect(eg).connect(mFilter);echo.delayTime.value=.48;
  mNoise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const nd=mNoise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
}
/* ---------- instruments ---------- */
function newBus(){const b={main:ac.createGain(),verb:ac.createGain(),echo:ac.createGain()};b.main.connect(master);b.verb.connect(verbSend);b.echo.connect(echo);return b}
function killBus(b,fade=.4){if(!b)return;const t=ac.currentTime;for(const g of [b.main,b.verb,b.echo]){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+fade)}setTimeout(()=>{try{b.main.disconnect();b.verb.disconnect();b.echo.disconnect()}catch(e){}},fade*1000+200)}
function out(g,{verb=0,ech=0}={}){const B=bus||(bus=newBus());g.connect(B.main);if(verb){const s=ac.createGain();s.gain.value=verb;g.connect(s).connect(B.verb)}if(ech){const s=ac.createGain();s.gain.value=ech;g.connect(s).connect(B.echo)}}
function osc(f,t,dur,{type='sine',vol=.05,att=.01,rel=null,verb=0,ech=0,trem=0}={}){
  const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+(rel??dur));
  if(trem){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=trem;lg.gain.value=vol*.35;l.connect(lg).connect(g.gain);l.start(t);l.stop(t+(rel??dur)+.1)}
  o.connect(g);out(g,{verb,ech});o.start(t);o.stop(t+(rel??dur)+.1);
}
const MI={
  pad:(m,t,d,v=.03)=>{osc(hz(m),t,d,{type:'triangle',vol:v,att:d*.35,verb:.6});osc(hz(m)*1.004,t,d,{type:'sine',vol:v*.7,att:d*.4,verb:.6})},
  keys:(m,t,d=1.6,v=.05)=>{osc(hz(m),t,d,{vol:v,att:.008,verb:.45,trem:4.6});osc(hz(m)*2,t,d*.45,{vol:v*.18,att:.004,verb:.3})},
  bass:(m,t,d=.7,v=.11)=>{osc(hz(m),t,d,{vol:v,att:.01});osc(hz(m)*2,t,d*.3,{type:'triangle',vol:v*.15,att:.005})},
  stab:(m,t,d=.45,v=.035)=>osc(hz(m),t,d,{type:'triangle',vol:v,att:.006,verb:.35}),
  bell:(m,t,d=1.4,v=.05,e=.5)=>{osc(hz(m),t,d,{vol:v,att:.003,verb:.4,ech:e});osc(hz(m)*4,t,d*.25,{vol:v*.22,att:.002,ech:e*.6});osc(hz(m)*2.01,t,d*.5,{vol:v*.25,att:.003,ech:e})},
  vibe:(m,t,d=1.8,v=.04)=>{osc(hz(m),t,d,{vol:v,att:.005,verb:.5,trem:5.5});osc(hz(m)*4,t,d*.2,{vol:v*.12,att:.002})},
  noiseHit:(t,d,{v=.05,type='highpass',f=6000,q=.7,att=.002,verb=0}={})=>{const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=mNoise;fl.type=type;fl.frequency.value=f;fl.Q.value=q;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl).connect(g);out(g,{verb});s.start(t,Math.random()*1.5);s.stop(t+d+.05)},
  kick:(t,v=.16)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.32);o.connect(g);out(g);o.start(t);o.stop(t+.4)},
};
const hat=(t,v=.018)=>MI.noiseHit(t,.05,{v,f:7000}),snare=(t,v=.045)=>MI.noiseHit(t,.18,{v,type:'bandpass',f:1800,q:.6,verb:.4}),brush=(t,v=.02,d=.22)=>MI.noiseHit(t,d,{v,type:'bandpass',f:3200,q:.5,att:d*.4});

/* ---------- ambience (rain on the window, vinyl crackle) ---------- */
function startAmb(kind){
  stopAmb();if(!kind)return;const g=ac.createGain();g.gain.setValueAtTime(0,ac.currentTime);g.gain.linearRampToValueAtTime(1,ac.currentTime+2);g.connect(mFilter);
  const src=ac.createBufferSource();src.buffer=mNoise;src.loop=true;const lp=ac.createBiquadFilter(),hp=ac.createBiquadFilter(),rg=ac.createGain();lp.type='lowpass';lp.frequency.value=kind==='rain'?2600:900;hp.type='highpass';hp.frequency.value=kind==='rain'?500:200;rg.gain.value=kind==='rain'?.045:.008;
  src.connect(hp).connect(lp).connect(rg).connect(g);src.start();
  const tick=setInterval(()=>{const now=ac.currentTime;for(let i=0;i<4;i++)if(Math.random()<(kind==='rain'?.5:.25)){const at=now+Math.random()*.25,s=ac.createBufferSource(),f=ac.createBiquadFilter(),cg=ac.createGain();s.buffer=mNoise;f.type='highpass';f.frequency.value=kind==='rain'?2500+Math.random()*3000:3000;
    const v=kind==='rain'?.01+Math.random()*.02:.006+Math.random()*.01;cg.gain.setValueAtTime(v,at);cg.gain.exponentialRampToValueAtTime(.0001,at+.012);s.connect(f).connect(cg).connect(g);s.start(at,Math.random());s.stop(at+.03)}},200);
  amb={g,src,tick};
}
function stopAmb(){if(!amb)return;const a=amb;amb=null;clearInterval(a.tick);const t=ac.currentTime;a.g.gain.cancelScheduledValues(t);a.g.gain.setValueAtTime(a.g.gain.value,t);a.g.gain.linearRampToValueAtTime(0,t+.6);setTimeout(()=>{try{a.src.stop();a.g.disconnect()}catch(e){}},800)}

/* ---------- stations ---------- */
const SILENT=[[67,3],[69,1],[67,2],[64,6],[67,3],[69,1],[67,2],[64,6],[74,4],[74,2],[71,6],[72,4],[72,2],[67,6],[69,4],[69,2],[72,3],[71,1],[69,2],[67,3],[69,1],[67,2],[64,6],[69,4],[69,2],[72,3],[71,1],[69,2],[67,3],[69,1],[67,2],[64,6],[74,4],[74,2],[77,3],[74,1],[71,2],[72,6],[76,6],[72,3],[67,1],[64,2],[67,3],[65,1],[62,2],[60,12]];
const SILENT_CH=['C','C','C','C','G','G','C','C','F','F','C','C','F','F','C','C','G','G','C','C','C','G','C','C'],TRI={C:[48,52,55,60],G:[43,50,55,59],F:[41,48,53,57]};
const CTRACKS=[
  {k:'room',name:"Anna's room",desc:'The soft, dreamy one you know.',len:3.6,cut:1400,
    bar(t,n){const CH=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],ch=CH[n%4],L=3.6;ch.forEach(m=>osc(hz(m),t,L+.8,{type:'triangle',vol:.035,att:1.2}));MI.bass(ch[0]-12,t,1.6,.09);MI.bass(ch[0]-12,t+L*.62,1.2,.06);for(let i=0;i<8;i++)if(Math.random()<.55)osc(hz(mP(ch)+12),t+i*L/8,.9,{vol:.045})}},
  {k:'rain',name:'Rainy afternoon',desc:'Slow lo-fi beats for a grey afternoon.',len:4*60/72,cut:2300,vol:.6,
    bar(t,n){const b=60/72,sw=b*.58,CH=[[55,58,62,65],[52,58,62,67],[53,57,60,64],[50,53,57,60]],RT=[43,36,41,38],ch=CH[n%4];
      ch.forEach((m,i)=>MI.keys(m,t+i*.012,b*3.4,.042));if(Math.random()<.5)ch.slice(1).forEach(m=>MI.keys(m+12,t+b*2.5,b*1.2,.018));
      MI.bass(RT[n%4],t,b*1.6,.1);MI.bass(RT[n%4]+(Math.random()<.5?7:12),t+b*2.5,b*.9,.07);
      MI.kick(t);MI.kick(t+b*2.5,.11);if(Math.random()<.4)MI.kick(t+b*1.75,.07);snare(t+b);snare(t+b*3);
      for(let i=0;i<4;i++){hat(t+i*b,.016);hat(t+i*b+sw,.01)}
      if(n%2&&Math.random()<.8){const pent=[65,67,69,72,74,77];for(let i=0;i<3;i++)if(Math.random()<.6)MI.keys(mP(pent)+12,t+b*(1+i*1.1)+mR(0,.05),1.2,.03)}}},
  {k:'jazz',name:'Fireside jazz',desc:'Brushes, walking bass and a warm piano.',len:4*60/100,cut:3200,amb:'vinyl',
    bar(t,n){const b=60/100,sw=b*.66,PR=[[48,[60,64,67,71]],[45,[57,61,64,67]],[50,[57,60,62,65]],[43,[53,55,59,62]],[40,[52,55,59,62]],[45,[57,61,64,67]],[50,[57,60,62,65]],[43,[53,55,59,62]]];
      const[r,ch]=PR[n%8],nr=PR[(n+1)%8][0],third=ch[1]%12,fifth=ch[2]%12,oct=m=>{while(m<36)m+=12;while(m>50)m-=12;return m};
      [r,oct(r-r%12+third),oct(r-r%12+fifth),nr+(Math.random()<.5?1:-1)].forEach((m,i)=>MI.bass(m,t+i*b,b*.95,.1));
      const comp=[[1,sw],[3,0],[2,sw]].filter(()=>Math.random()<.6);if(!comp.length)comp.push([1,sw]);comp.forEach(([bt,o])=>ch.forEach(m=>MI.stab(m,t+bt*b+o,.4,.028)));
      for(let i=0;i<4;i++){brush(t+i*b,i%2?.03:.018,.26);if(Math.random()<.5)brush(t+i*b+sw,.012,.12)}hat(t+b,.012);hat(t+b*3,.012);
      if(Math.random()<.55){const sc=ch.map(m=>m+12);let at=t+b*mR(0,1.5);for(let i=0;i<3;i++){if(Math.random()<.7)MI.vibe(mP(sc),at,1.6,.032);at+=b*(Math.random()<.5?sw:1)}}}},
  {k:'snow',name:'Snowy morning',desc:'A gentle music box, like snow falling.',len:8*.34,cut:5200,vol:1.15,
    bar(t,n){const e=.34,CH=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],ch=CH[n%4],tones=[...ch.map(m=>m+24),ch[0]+36],PAT=[[0,1,2,1,3,2,1,2],[0,2,1,3,2,1,0,1],[3,2,1,2,0,1,2,3]][Math.floor(n/4)%3];
      PAT.forEach((p,i)=>{if(i===7&&Math.random()<.3)return;MI.bell(tones[p],t+i*e+mR(0,.012),1.6,i%4?.034:.046,.5)});
      if(Math.random()<.35)MI.bell(mP(tones)+12,t+e*mR(1,7),1.2,.016,.7);MI.pad(ch[0],t,e*8.6,.02);MI.pad(ch[2]-12,t,e*8.6,.014)}},
  {k:'carol',name:'Silent Night',desc:'An old carol from 1818, softly on bells.',len:24*6*.33+.66*6,cut:4200,
    bar(t,n){const e=.33,oct=n%2?-12:0;let at=t;for(const[m,d]of SILENT){MI.bell(m+12+oct,at,Math.min(2.4,d*e*1.6),.05,.35);if(n%2===0&&d>=6)MI.bell(m,at,2,.02,.3);at+=d*e}
      SILENT_CH.forEach((c,i)=>{const bt=t+i*6*e;TRI[c].forEach(m=>MI.pad(m+12,bt,6*e+.6,.016));MI.bass(TRI[c][0]-12,bt,2,.06)})}},
  {k:'shuffle',name:'Shuffle',desc:'Changes station every few minutes.'}];
/* the three stations: Claude Radio (made in code) plus two playlists of royalty-free tracks */
const LISTS={
  lofi:[['chillhop-cozyvibes','Lofi & Chillhop','CozyVibes'],['lofi-background-delosound','Lofi Background','Delosound'],['background-2-delosound','Background Music 2','Delosound'],['background-2b-delosound','Background Music 2 (II)','Delosound'],['chill-rnb-danyvin','Chill R&B','Danyvin'],['ambient-pulsebox','Ambient','Pulsebox'],['ambient-2-pulsebox','Ambient II','Pulsebox'],['drift-away-dusk-fss','Drift Away, Dusk','FreeSoundServer']],
  jazz:[['jazz-waveloom','Jazz','Waveloom'],['jazz-cafe-waveloom','Jazz Café','Waveloom'],['jazz-background-music-waveloom','Background Jazz','Waveloom'],['jazz-chill-waveloom','Chill Jazz','Waveloom'],['jazz-2-waveloom','Jazz II','Waveloom'],['jazz-background-waveloom','Jazz Background','Waveloom'],['jazz-piano-waveloom','Jazz Piano','Waveloom'],['jazz-bar-waveloom','Jazz Bar','Waveloom'],['study-session-alexmorgan','Study Session','Alex Morgan'],['kitchen-show-alexmorgan','Kitchen Show','Alex Morgan']]};
const RADIO=[{k:'claude',name:'Claude Radio',desc:'Tracks made in code, just for this game.'},
  {k:'lofi',name:'Lofi',desc:'Slow beats and soft chords.',list:'lofi',vol:.35},
  {k:'jazz',name:'Jazz',desc:'Piano, brushes and warm bass.',list:'jazz',vol:.35}];
let curTrack=null;const queues={};
const realStations=()=>CTRACKS.filter(s=>s.k!=='shuffle');
const stationName=()=>!curSt?'':curSt.list?`${curSt.name} · ${curTrack?curTrack[1]:''}`:(S.station==='claude'?'Claude Radio · ':'')+curSt.name;
const mVol=()=>(tv?.5:.3)*((curSt&&curSt.vol)||1);
function radioKey(){const k=(typeof S!=='undefined'&&S.station)||'claude';return RADIO.some(r=>r.k===k)?k:'claude'}
function nextTrack(list){let q=queues[list];if(!q||!q.length){q=queues[list]=[...LISTS[list]].sort(()=>Math.random()-.5);if(curTrack&&q[0]===curTrack&&q.length>1)q.push(q.shift())}return q.shift()}
/* one audio element is reused for every file track, so phones allow it to keep playing after the first tap */
let player=null,fileGain=null;
function ensurePlayer(){if(player||!ac)return;player=new Audio();player.preload='auto';fileGain=ac.createGain();fileGain.gain.value=0;fileGain.connect(master);
  try{ac.createMediaElementSource(player).connect(fileGain)}catch(e){}}
function primePlayer(){if(!ac)return;ensurePlayer();if(player&&!player.dataset.primed&&player.paused){player.dataset.primed=1;player.muted=true;player.play().then(()=>{player.pause();player.muted=false}).catch(()=>{player.muted=false})}}
function fileFade(v,secs){if(!fileGain)return;const t=ac.currentTime;fileGain.gain.cancelScheduledValues(t);fileGain.gain.setValueAtTime(fileGain.gain.value,t);fileGain.gain.linearRampToValueAtTime(v,t+secs)}
function stopFile(secs=.4){if(!player)return;fileFade(0,secs);player.onended=null;const p=player;clearTimeout(stopFile.t);stopFile.t=setTimeout(()=>{if(!curSt||!curSt.list)p.pause()},secs*1000+80)}
let musicFlat=false; /* songs may sit in music/<station>/ or loose next to index.html */
try{fetch(`music/lofi/${LISTS.lofi[0][0]}.mp3`,{method:'HEAD',cache:'no-store'}).then(r=>{if(!r.ok)musicFlat=true}).catch(()=>{})}catch(e){}
function playFile(st){
  ensurePlayer();curTrack=nextTrack(st.list);clearTimeout(stopFile.t);
  player.onended=()=>{if(curSt===st){playFile(st);showSong()}};const nm=curTrack[0],paths=musicFlat?[`${nm}.mp3`,`music/${st.list}/${nm}.mp3`]:[`music/${st.list}/${nm}.mp3`,`${nm}.mp3`];let pi=0;
  player.onerror=()=>{if(curSt!==st||++pi>=paths.length)return;musicFlat=!musicFlat;player.src=paths[pi];player.play().catch(()=>{})};
  player.src=paths[0];player.muted=false;
  fileFade(1,.6);player.play().catch(()=>{});
}
function playStation(st){
  killBus(bus,.3);bus=newBus();curSt=st;barN=0;mFilter.frequency.setTargetAtTime(st.list?20000:(st.cut||2000),ac.currentTime,.3);startAmb(st.amb);
  if(st.list)return playFile(st);stopFile(.3);
  nextBar=ac.currentTime+.35;
}
function pickStation(){const r=RADIO.find(x=>x.k===radioKey());if(r.list)return r;
  const k=S.ctrack||'room';if(k==='shuffle'){shuffleAt=Date.now()+mR(4,6)*60000;const pool=realStations().filter(s=>s!==curSt);return mP(pool)}return CTRACKS.find(s=>s.k===k)||CTRACKS[0]}
function skipTrack(){if(!curSt||!curSt.list||!ac)return;const t=ac.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(0,t+.4);
  setTimeout(()=>{if(!curSt||!curSt.list)return;playFile(curSt);const t2=ac.currentTime;master.gain.setValueAtTime(0,t2);master.gain.linearRampToValueAtTime(mVol(),t2+1);showSong()},450)}
function startMusic(){
  try{audioInit();ac.resume();const t=ac.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);if(!mTimer){playStation(pickStation());mTimer=setInterval(musicTick,250)}master.gain.linearRampToValueAtTime(mVol(),t+2)}catch(e){}
}
function musicTick(){
  if(!curSt||curSt.list)return;
  if(S.station==='claude'&&S.ctrack==='shuffle'&&Date.now()>shuffleAt){switchStation(true);return}
  while(nextBar<ac.currentTime+1.2){try{curSt.bar(nextBar,barN++)}catch(e){}nextBar+=curSt.len}
}
function stopMusic(){if(!ac)return;master.gain.cancelScheduledValues(ac.currentTime);master.gain.setValueAtTime(master.gain.value,ac.currentTime);master.gain.linearRampToValueAtTime(0,ac.currentTime+1);clearInterval(mTimer);mTimer=null;stopAmb();killBus(bus,1);bus=null;curSt=null;stopFile(1)}
/* change station with a short fade; keeps playing in TV mode */
function switchStation(auto){
  if(!ac||!mTimer){if(S.music)startMusic();showSong();return}
  const t=ac.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(0,t+.5);
  clearInterval(mTimer);mTimer=null;killBus(bus,.5);bus=null;stopAmb();const wasList=curSt&&curSt.list;curSt=null;if(wasList)stopFile(.5);
  setTimeout(()=>{if(!S.music||mTimer)return;playStation(pickStation());const t2=ac.currentTime;master.gain.setValueAtTime(0,t2);master.gain.linearRampToValueAtTime(mVol(),t2+1.2);mTimer=setInterval(musicTick,250);showSong()},600);
}
function showSong(){const el=document.getElementById('nowplaying');if(!el||!S.music)return;el.textContent='♪ '+stationName();el.classList.add('show');clearTimeout(showSong.t);showSong.t=setTimeout(()=>el.classList.remove('show'),tv?5000:2600)}
