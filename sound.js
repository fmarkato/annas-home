/* ===== Sound effects, made in code (no audio files) ===== */
let SX=null,SXG=null,noiseBuf=null;
function sxInit(){
  if(SX)return SX.state==='suspended'&&SX.resume();
  try{SX=new(window.AudioContext||window.webkitAudioContext)();SXG=SX.createGain();SXG.gain.value=.55;SXG.connect(SX.destination);
    noiseBuf=SX.createBuffer(1,SX.sampleRate*1.5,SX.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){SX=null}
}
addEventListener('pointerdown',sxInit,{capture:true});addEventListener('keydown',sxInit,{capture:true});
function tone(f,t,dur,{type='sine',vol=.1,f2=null,att=.005,rel=null}={}){
  const o=SX.createOscillator(),g=SX.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+(rel??dur));
  o.connect(g).connect(SXG);o.start(t);o.stop(t+(rel??dur)+.05);
}
function noise(t,dur,{vol=.1,type='bandpass',f=2000,q=1,f2=null,att=.01}={}){
  const s=SX.createBufferSource(),fl=SX.createBiquadFilter(),g=SX.createGain();s.buffer=noiseBuf;fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(fl).connect(g).connect(SXG);s.start(t,Math.random()*.5);s.stop(t+dur+.05);
}
const SFX={
  tap:t=>tone(1250,t,.045,{vol:.035,f2:900}),
  open:t=>{noise(t,.16,{vol:.05,f:500,f2:2400,q:.8});tone(660,t+.02,.09,{vol:.025,f2:880})},
  close:t=>noise(t,.14,{vol:.04,f:2200,f2:500,q:.8}),
  pop:t=>tone(520,t,.07,{vol:.07,f2:820}),
  away:t=>tone(700,t,.08,{vol:.05,f2:420}),
  coin:t=>{tone(988,t,.07,{type:'square',vol:.035});tone(1319,t+.07,.22,{type:'square',vol:.035})},
  buy:t=>{SFX.coin(t);[1568,1976,2349].forEach((f,i)=>tone(f,t+.18+i*.06,.25,{vol:.035}))},
  error:t=>{tone(240,t,.12,{type:'triangle',vol:.08,f2:170});tone(180,t+.1,.16,{type:'triangle',vol:.06,f2:140})},
  feed:t=>{for(let i=0;i<9;i++)noise(t+i*.045+Math.random()*.02,.03,{vol:.09,f:2600+Math.random()*1600,q:4})},
  scratch:t=>{for(let i=0;i<3;i++){const d=i*.16+Math.random()*.03;noise(t+d,.11,{vol:.05,type:'bandpass',f:3200+Math.random()*900,f2:1800,q:1.2,att:.02});noise(t+d+.02,.07,{vol:.025,type:'highpass',f:5200})}},
  litter:t=>{noise(t,.22,{vol:.07,type:'lowpass',f:1600,f2:700});noise(t+.25,.25,{vol:.06,type:'lowpass',f:1500,f2:600})},
  ding:t=>{tone(1568,t,1.3,{vol:.07});tone(2349,t,.9,{vol:.03});tone(3136,t,.5,{vol:.015})},
  knock:t=>{[0,.17,.62,.79].forEach(d=>{tone(150,t+d,.09,{vol:.16,f2:90});noise(t+d,.05,{vol:.08,type:'lowpass',f:900})})},
  parcel:t=>{tone(784,t,.5,{vol:.07});tone(659,t+.28,.7,{vol:.07})},
  unbox:t=>{for(let i=0;i<5;i++)noise(t+i*.07,.06,{vol:.05,type:'highpass',f:3000+i*300});[1047,1319,1568,2093].forEach((f,i)=>tone(f,t+.38+i*.08,.35,{vol:.045}))},
  pet:t=>tone(660,t,.08,{vol:.04,f2:990}),
  purr:t=>{const s=SX.createBufferSource(),fl=SX.createBiquadFilter(),g=SX.createGain(),lfo=SX.createOscillator(),lg=SX.createGain();s.buffer=noiseBuf;fl.type='lowpass';fl.frequency.value=260;
    lfo.frequency.value=24;lg.gain.value=.05;lfo.connect(lg).connect(g.gain);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+.15);g.gain.linearRampToValueAtTime(.06,t+.7);g.gain.linearRampToValueAtTime(0,t+1.1);
    s.connect(fl).connect(g).connect(SXG);s.start(t);s.stop(t+1.2);lfo.start(t);lfo.stop(t+1.2)},
  hiss:t=>noise(t,.45,{vol:.05,type:'highpass',f:3200,att:.04}),
  levelup:t=>[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.09,.4,{type:'triangle',vol:.06})),
  welcome:t=>[659,784,988,1319].forEach((f,i)=>tone(f,t+i*.1,.45,{vol:.06})),
  place:t=>{tone(170,t,.1,{vol:.12,f2:90});noise(t,.06,{vol:.05,type:'lowpass',f:700})},
  ignite:t=>{noise(t,.5,{vol:.09,f:300,f2:1400,q:.6,att:.15});tone(90,t,.5,{vol:.05,f2:140})},
  douse:t=>{noise(t,.7,{vol:.07,type:'highpass',f:2500,f2:900,att:.03})},
  whoosh:t=>noise(t,.6,{vol:.06,type:'bandpass',f:500,f2:1800,q:.5,att:.12}),
  tap:t=>{tone(420,t,.05,{vol:.05,f2:300});tone(420,t+.12,.05,{vol:.05,f2:300})},
  bonus:t=>{for(let i=0;i<6;i++)SFX.coin(t+i*.11);[1047,1319,1568,2093].forEach((f,i)=>tone(f,t+.75+i*.09,.5,{vol:.05}))},
};
function sfx(name){
  try{if(!SX||(typeof S!=='undefined'&&S.sfx===false)||(typeof tv!=='undefined'&&tv))return;if(SX.state==='suspended')SX.resume();const f=SFX[name];if(f)f(SX.currentTime+.01)}catch(e){}
}
document.addEventListener('click',e=>{if(e.target.closest('button'))sfx('tap')},true);

/* ---------- crackling fireplace (ambient loop) ---------- */
let fireNode=null,fireTimer=null;
function fireWanted(){return false /* crackle disabled until we have a recording Anna's boyfriend likes */}
function updateFireSound(){
  if(!SX)return;
  if(fireWanted()&&!fireNode){
    const t=SX.currentTime,g=SX.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+1.5);g.connect(SXG);
    const src=SX.createBufferSource();src.buffer=noiseBuf;src.loop=true;
    const lp=SX.createBiquadFilter();lp.type='lowpass';lp.frequency.value=320;const lg=SX.createGain();lg.gain.value=.05;src.connect(lp).connect(lg).connect(g);
    const bp=SX.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1800;bp.Q.value=.7;const bg=SX.createGain();bg.gain.value=.008;src.connect(bp).connect(bg).connect(g);
    const wob=SX.createOscillator(),wg=SX.createGain();wob.frequency.value=.23;wg.gain.value=.018;wob.connect(wg).connect(lg.gain);wob.start();
    src.start();fireNode={g,src,wob};
    fireTimer=setInterval(()=>{if(!fireNode)return;const now=SX.currentTime;
      for(let i=0;i<3;i++)if(Math.random()<.35){const at=now+Math.random()*.15,big=Math.random()<.08;
        const s=SX.createBufferSource(),f=SX.createBiquadFilter(),cg=SX.createGain();s.buffer=noiseBuf;f.type='highpass';f.frequency.value=big?900:1500+Math.random()*2500;
        const v=big?.11:.015+Math.random()*.045,d=big?.05:.006+Math.random()*.018;cg.gain.setValueAtTime(v,at);cg.gain.exponentialRampToValueAtTime(.0001,at+d);
        s.connect(f).connect(cg).connect(fireNode.g);s.start(at,Math.random());s.stop(at+d+.02)}},140);
  }else if(!fireWanted()&&fireNode){
    const n=fireNode;fireNode=null;clearInterval(fireTimer);const t=SX.currentTime;n.g.gain.cancelScheduledValues(t);n.g.gain.setValueAtTime(n.g.gain.value,t);n.g.gain.linearRampToValueAtTime(0,t+.8);
    setTimeout(()=>{try{n.src.stop();n.wob.stop();n.g.disconnect()}catch(e){}},1000);
  }
}
addEventListener('pointerdown',()=>setTimeout(updateFireSound,50),{capture:true});
document.addEventListener('visibilitychange',()=>updateFireSound());
