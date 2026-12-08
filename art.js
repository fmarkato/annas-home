/* ===== Anna's Home — art (all drawn in code) ===== */
let UID=0; const uid=p=>`${p}${++UID}`;
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shade(hex,amt){let n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(amt<0?v*(1+amt):v+(255-v)*amt)));return'#'+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1)}
const circleD=(cx,cy,r)=>`M${cx-r},${cy} a${r},${r} 0 1,0 ${2*r},0 a${r},${r} 0 1,0 ${-2*r},0Z`;

/* ---------------- cats ---------------- */
const P={
  sitBody:'M2,-64 C14,-64 22,-54 21,-41 C20,-30 22,-15 23,-4 C23,0 20,1 16,1 L-20,1 C-31,1 -35,-7 -33,-17 C-31,-30 -24,-41 -16,-50 C-10,-58 -6,-64 2,-64 Z',
  sitHaunch:'M-34,-14 C-34,-28 -22,-34 -12,-30 C-2,-26 0,-12 -4,-2 C-6,1 -10,1 -14,1 L-26,1 C-32,0 -34,-7 -34,-14 Z',
  sitTail:'M-28,-8 C-46,-8 -54,-24 -50,-42 C-49,-47 -43,-47 -44,-42 C-47,-28 -42,-18 -26,-16 Z',
  head:'M-19,3 C-21,-11 -13,-22 0,-22 C13,-22 21,-11 19,3 C18,11 10,15 0,15 C-10,15 -18,11 -19,3 Z',
  earL:'M-17,-9 Q-21,-28 -15,-32 Q-6,-26 -4,-20 Z', earR:'M4,-20 Q6,-26 15,-32 Q21,-28 17,-9 Z',
  inL:'M-14.5,-12 Q-17,-25 -14,-27.5 Q-9,-23 -7.5,-19.5 Z', inR:'M7.5,-19.5 Q9,-23 14,-27.5 Q17,-25 14.5,-12 Z',
  walkBody:'M-32,-40 C-32,-53 -17,-57 0,-56 C17,-55 30,-51 32,-40 C33,-30 25,-23 10,-23 L-16,-23 C-29,-23 -32,-30 -32,-40 Z',
  walkTail:'M-30,-44 C-46,-48 -52,-64 -46,-80 C-44,-84 -39,-83 -40,-79 C-44,-66 -40,-55 -28,-50 Z',
  sleepBody:'M-34,-2 C-38,-18 -26,-34 -4,-34 C18,-34 34,-24 34,-10 C34,-2 28,1 20,1 L-26,1 C-31,1 -33,0 -34,-2 Z',
  sleepTail:'M-31,-5 C-38,6 -10,8 12,4 C18,3 21,1 16,-1 C0,2 -18,2 -25,-7 Z'};
const OL='stroke="rgba(60,35,35,.3)" stroke-width="1.1" stroke-linejoin="round"';
function catDefs(){
  let s=`<clipPath id="c-head"><path d="${P.head}"/></clipPath><clipPath id="c-sit"><path d="${P.sitBody}"/></clipPath><clipPath id="c-walk"><path d="${P.walkBody}"/></clipPath><clipPath id="c-sleep"><path d="${P.sleepBody}"/></clipPath>`;
  for(const k in COAT){const c=COAT[k];
    s+=`<linearGradient id="g-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.l}"/><stop offset=".5" stop-color="${c.b}"/><stop offset="1" stop-color="${c.d}"/></linearGradient><radialGradient id="i-${k}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="${c.i[0]}"/><stop offset="1" stop-color="${c.i[1]}"/></radialGradient>`}
  return s;
}
const HAT='<g transform="translate(1 -19) rotate(-14)"><path d="M-15,2 Q-6,-27 15,-17 Q7,-10 14,2Z" fill="#d9434f"/><path d="M-15,2 Q-6,-27 15,-17 Q4,-18 -4,1Z" fill="#e85c66"/><rect x="-17.5" y="-1" width="33" height="7.5" rx="3.75" fill="#fffaf4"/><circle cx="15.5" cy="-17" r="4.2" fill="#fffaf4"/></g>';
const WITCH='<g transform="translate(1 -19) rotate(-12)"><ellipse cx="0" cy="3" rx="19" ry="4.6" fill="#3a3150"/><path d="M-10 3 L2 -29 Q5 -33 8 -30 L11 -25 Q7 -27 5.6 -23 L10 3Z" fill="#4b3f66"/><path d="M-10 3 L2 -29 Q3 -31 4.4 -31.4 L-3 3Z" fill="#5a4d78"/><rect x="-10.4" y="-3.4" width="20.6" height="4.4" rx="1" fill="#f08a3c"/><rect x="-2.6" y="-4.2" width="5.4" height="5.8" rx="1" fill="none" stroke="#f2c46d" stroke-width="1.2"/></g>';
function headSVG(k,closed,hat,hiss){
  const c=COAT[k], G=`url(#g-${k})`;
  const eL=c.p==='calico'?'#e8a15a':c.p==='points'?c.pt:G, eR=c.p==='calico'?'#3d3843':c.p==='points'?c.pt:G;
  let mark='';
  if(c.p==='tabby')mark=`<path d="M-6,-21 l1.5,8 M0,-22 v9 M6,-21 l-1.5,8 M-19,-1 l6,1.5 M-19,4 l5,0 M19,-1 l-6,1.5 M19,4 l-5,0" stroke="${c.st}" stroke-width="2.2" stroke-linecap="round"/>`;
  if(c.p==='tux')mark=c.face==='mask'?`<path d="M-17,7 Q-9,2.4 0,3.2 Q9,2.4 17,7 L18,22 L-18,22Z" fill="#fbf8f3"/>`:`<path d="M-2.5,-9 Q0,-15 2.5,-9 L8,16 L-8,16Z" fill="#fbf8f3"/>`;
  if(c.p==='calico')mark=`<ellipse cx="-13" cy="-14" rx="11" ry="10" fill="#e8a15a"/><ellipse cx="13" cy="-16" rx="9" ry="8" fill="#3d3843"/>`;
  if(c.p==='mamos')mark=`<ellipse cx="11" cy="-14" rx="10" ry="8" fill="${c.br}" opacity=".55"/><path d="M-5,-21 l1,6 M0,-22 v7 M5,-21 l-1,6" stroke="${c.d}" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>`;
  const mask=c.p==='points'?`<ellipse cx="0" cy="4" rx="13" ry="11" fill="${c.pt}" opacity=".85"/>`:'';
  const wh=c.dark||c.p==='points'?'rgba(255,255,255,.75)':'rgba(90,65,65,.45)';
  const eyes=closed==='x'?`<path d="M-10,-4 l6,6 M-4,-4 l-6,6 M4,-4 l6,6 M10,-4 l-6,6" stroke="${c.dark||c.p==='points'?'#f2e8f0':'#3a2a2e'}" stroke-width="1.6" stroke-linecap="round"/><path d="M-3,8 q3,-2 6,0" stroke="${c.dark?'#f2e8f0':'#3a2a2e'}" stroke-width="1" fill="none"/>`:closed?`<path d="M-11,-.5 Q-7,3 -3,-.5 M3,-.5 Q7,3 11,-.5" stroke="${c.dark||c.p==='points'?'#e2d6e2':'#3a2a2e'}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`:
    `<g class="eyes" style="animation-delay:${(Math.random()*5).toFixed(1)}s"><ellipse cx="-7" cy="-1" rx="4.3" ry="4.9" fill="url(#i-${k})" stroke="#2a1f24" stroke-width=".7"/><ellipse cx="7" cy="-1" rx="4.3" ry="4.9" fill="url(#i-${k})" stroke="#2a1f24" stroke-width=".7"/><ellipse cx="-6.6" cy="-.5" rx="1.9" ry="3.6" fill="#1b1418"/><ellipse cx="7.4" cy="-.5" rx="1.9" ry="3.6" fill="#1b1418"/><circle cx="-5.4" cy="-3" r="1.5" fill="#fff"/><circle cx="8.6" cy="-3" r="1.5" fill="#fff"/><circle cx="-8.4" cy="1.6" r=".7" fill="#fff" opacity=".8"/><circle cx="5.6" cy="1.6" r=".7" fill="#fff" opacity=".8"/></g>`;
  return `<path d="${P.earL}" fill="${eL}" ${OL}/><path d="${P.earR}" fill="${eR}" ${OL}/><path d="${P.inL}" fill="#f2b0bb"/><path d="${P.inR}" fill="#f2b0bb"/><path d="M-12,-14 l-1.5,-6 M-10,-15 l-.5,-5 M12,-14 l1.5,-6 M10,-15 l.5,-5" stroke="#fff" stroke-width=".6" opacity=".7"/>
  <path d="${P.head}" fill="${G}" ${OL}/><g clip-path="url(#c-head)">${mark}<ellipse cx="-3.4" cy="7.2" rx="4.8" ry="3.6" fill="${c.mz}"/><ellipse cx="3.4" cy="7.2" rx="4.8" ry="3.6" fill="${c.mz}"/><ellipse cx="0" cy="10" rx="4" ry="2.6" fill="${c.mz}"/>${mask}</g>
  <path d="M-19,2 l-3.5,1.2 l3,1.4 l-2.5,2 l3.6,-.2 M19,2 l3.5,1.2 l-3,1.4 l2.5,2 l-3.6,-.2" fill="${G}" stroke="rgba(60,35,35,.25)" stroke-width=".6"/>
  ${eyes}
  <path d="M-2.6,3.8 Q0,3.2 2.6,3.8 Q2.4,5.6 0,6.8 Q-2.4,5.6 -2.6,3.8 Z" fill="#e98a9a"/><ellipse cx="-.8" cy="4.3" rx=".8" ry=".4" fill="#fff" opacity=".6"/>
  ${hiss?'<path d="M-4,8 Q0,15 4,8 Q0,10 -4,8Z" fill="#7a2f3a"/><path d="M-3,8.4 l.8,2.2 .8,-2 M3,8.4 l-.8,2.2 -.8,-2" fill="#fff"/>':'<path d="M0,6.8 V8 M0,8 Q-1.8,10 -4,8.8 M0,8 Q1.8,10 4,8.8" stroke="#6b4a4a" stroke-width=".75" fill="none" stroke-linecap="round"/>'}
  <ellipse cx="-11.5" cy="5" rx="3" ry="1.8" fill="#f3a3a8" opacity=".45"/><ellipse cx="11.5" cy="5" rx="3" ry="1.8" fill="#f3a3a8" opacity=".45"/>
  <path d="M-6,6.5 L-24,3.5 M-6,7.6 L-24,8 M-6,8.6 L-22,12 M6,6.5 L24,3.5 M6,7.6 L24,8 M6,8.6 L22,12" stroke="${wh}" stroke-width=".5"/>${hat?(hat==='witch'?WITCH:HAT):''}`;
}
function bodyMarks(c,pose){
  const st=d=>`<path d="${d}" stroke="${c.st}" stroke-width="3.4" stroke-linecap="round" fill="none"/>`;
  const M={
    tabby:{sit:st('M-12,-52 q7,6 3,15 M-3,-60 q7,7 4,16 M7,-63 q5,7 3,14 M-33,-22 q9,1 12,10 M-30,-33 q9,-1 13,8 M-22,-42 q8,0 11,9'),walk:st('M-22,-55 q4,8 1,17 M-10,-57 q4,8 1,17 M2,-57 q4,8 1,17 M14,-55 q4,8 1,15 M-30,-44 q6,4 6,12'),sleep:st('M-22,-27 q7,6 5,15 M-10,-33 q7,6 5,17 M2,-34 q7,6 5,17 M14,-31 q6,6 4,15')},
    tux:{sit:'<path d="M7,-62 C22,-52 25,-30 23,1 L6,1 C4,-22 2,-44 7,-62Z" fill="#fbf8f3"/>',walk:'<path d="M18,-50 C30,-46 33,-32 24,-23 L2,-23 C12,-28 15,-40 18,-50Z" fill="#fbf8f3"/>',sleep:'<ellipse cx="22" cy="-6" rx="12" ry="7" fill="#fbf8f3"/>'},
    calico:{sit:'<ellipse cx="-20" cy="-30" rx="15" ry="13" fill="#e8a15a"/><ellipse cx="4" cy="-52" rx="11" ry="9" fill="#3d3843"/><ellipse cx="-30" cy="-6" rx="9" ry="7" fill="#3d3843"/>',walk:'<ellipse cx="-16" cy="-46" rx="13" ry="10" fill="#e8a15a"/><ellipse cx="10" cy="-50" rx="9" ry="7" fill="#3d3843"/><ellipse cx="-28" cy="-34" rx="7" ry="6" fill="#3d3843"/>',sleep:'<ellipse cx="-14" cy="-22" rx="14" ry="10" fill="#e8a15a"/><ellipse cx="10" cy="-28" rx="9" ry="7" fill="#3d3843"/>'},
    points:{sit:`<ellipse cx="-12" cy="-40" rx="16" ry="20" fill="${c.pt}" opacity=".18"/>`,walk:`<ellipse cx="-4" cy="-52" rx="24" ry="8" fill="${c.pt}" opacity=".18"/>`,sleep:`<ellipse cx="-4" cy="-28" rx="22" ry="8" fill="${c.pt}" opacity=".18"/>`},
    mamos:{sit:`<ellipse cx="-18" cy="-32" rx="13" ry="11" fill="${c.br}" opacity=".5"/><ellipse cx="-28" cy="-10" rx="7" ry="6" fill="${c.br}" opacity=".45"/>`,walk:`<ellipse cx="-14" cy="-48" rx="14" ry="8" fill="${c.br}" opacity=".5"/>`,sleep:`<ellipse cx="-12" cy="-24" rx="14" ry="9" fill="${c.br}" opacity=".5"/>`}};
  return (M[c.p]&&M[c.p][pose])||'';
}
function catSVG(k,pose,hat){
  const c=COAT[k], G=`url(#g-${k})`;
  const tailF=c.p==='points'?c.pt:c.p==='calico'?'#e8a15a':G, paw0=c.p==='tux'?'#fbf8f3':c.p==='points'?c.pt:null, paw=c.paws?(c.paws.near||null):paw0, pawF=c.paws?(c.paws.far||null):paw0, pawB=c.paws?(c.paws.back||null):paw0, far=c.p==='points'?c.pt:c.d, farF=c.legW==='far'?'#fbf8f3':far;
  const tip=(x,y,r)=>c.tip?`<circle cx="${x}" cy="${y}" r="${r}" fill="${c.tip}"/>`:'';
  const chest=c.ch!==c.b&&c.p!=='tux'?`<path d="M9,-60 C19,-52 22,-40 19,-28 C14,-36 9,-46 9,-60Z" fill="${c.ch}" opacity=".9"/>`:'';
  const shadow=(rx=34)=>`<ellipse cx="-2" cy="1" rx="${rx}" ry="5" fill="rgba(40,20,20,.22)"/>`;
  const head=(tf,closed,hiss,cls='',origin='')=>`<g transform="${tf}"><g class="${cls}" ${origin?`style="transform-origin:${origin}"`:''}>${headSVG(k,closed,hat,hiss)}</g></g>`;
  if(pose==='sleep')return `${shadow(38)}
    <g class="breath"><path d="${P.sleepBody}" fill="${G}" ${OL}/><g clip-path="url(#c-sleep)">${bodyMarks(c,'sleep')}</g><path d="M-24,-6 C-24,-20 -10,-26 2,-20" stroke="rgba(60,35,35,.22)" stroke-width="1.3" fill="none"/></g>
    <path d="${P.sleepTail}" fill="${tailF}" ${OL}/>${tip(17,1,2.7)}<ellipse cx="30" cy="-2" rx="7" ry="3.2" fill="${pawF||G}" ${OL}/>
    ${head('translate(23 -15) rotate(-10) scale(.86)',true)}`;
  /* --- four-legged poses --- */
  if(['walk','leap','crouch','arch','knead','eat','bury'].includes(pose)){
    const bury=pose==='bury',eat=pose==='eat',crouch=pose==='crouch'||eat||bury,arch=pose==='arch',leap=pose==='leap',knead=pose==='knead';
    const LH=crouch?22:arch?34:knead?25:32, top=-LH;
    const leg=(x,cls,ox,fill,ol,rot,pw=paw)=>`<g class="${cls==='dig'?'dig':leap||crouch||arch?'':cls}" ${rot?`transform="rotate(${rot} ${ox} ${top+4})"`:`style="transform-origin:${ox}px ${top+2}px"`}><rect x="${x}" y="${top}" width="8" height="${LH}" rx="4" fill="${fill}" ${ol?OL:''}/>${pw?`<rect x="${x}" y="-8" width="8" height="8" rx="4" fill="${pw}"/>`:''}<ellipse cx="${x+4}" cy="-1" rx="5" ry="2.2" fill="${pw||fill}" ${ol?OL:''}/></g>`;
    const body=arch?`<path d="M-30,-30 C-30,-54 -16,-68 0,-68 C16,-68 30,-54 30,-30 L22,-28 C20,-42 12,-48 0,-48 C-12,-48 -20,-42 -22,-28Z" fill="${G}" ${OL}/>`
      :`<path d="${P.walkBody}" fill="${G}" ${OL}/><g clip-path="url(#c-walk)">${bodyMarks(c,'walk')}</g><path d="M-30,-36 C-28,-27 -20,-23 -12,-24" stroke="rgba(60,35,35,.22)" stroke-width="1.2" fill="none"/>`;
    const tail=arch?`<path d="M-28,-40 C-40,-52 -36,-76 -30,-90" stroke="rgba(60,35,35,.3)" stroke-width="11.5" fill="none" stroke-linecap="round"/><path d="M-28,-40 C-40,-52 -36,-76 -30,-90" stroke="${tailF==='G'?c.b:(tailF.startsWith('url')?c.b:tailF)}" stroke-width="10" fill="none" stroke-linecap="round"/>${tip(-30,-90,5)}`
      :`<g class="${crouch?'tail twitch':'tail'}" style="transform-origin:-30px -47px"><path d="${P.walkTail}" fill="${tailF}" ${OL}/>${tip(-42.2,-81.4,3.1)}</g>`;
    const shift=crouch?'translate(0 10)':knead?'translate(0 7)':'';
    const rf=leap?-40:0, rb=leap?36:0;
    const legs1=arch?leg(-30,'legB',-26,far,0,0,pawB)+leg(20,'legA',24,far,0,0,pawF):knead?leg(-24,'',-20,far,0,0,pawB)+leg(14,'kneadB',18,far,0,0,pawF):leg(-24,'legB',-20,far,0,rb,pawB)+leg(14,'legA',18,far,0,rf,pawF);
    const legs2=arch?leg(-24,'legA',-20,G,1,0,pawB)+leg(26,'legB',30,c.legW?'#fbf8f3':G,1):knead?leg(-18,'',-14,G,1,0,pawB)+leg(20,'kneadA',24,c.legW?'#fbf8f3':G,1):leg(-18,'legA',-14,G,1,rb,pawB)+leg(20,bury?'dig':'legB',24,c.legW?'#fbf8f3':G,1,rf);
    const hd=bury?head('translate(33 -40) rotate(16) scale(.9)',false):eat?head('translate(36 -27) rotate(24) scale(.88)',true,false,'nom','0px 14px'):knead?head('translate(31 -47) rotate(8) scale(.9)',true):arch?head('translate(32 -52) scale(.92)',false,true):crouch?head('translate(31 -40) scale(.9)',false):head('translate(30 -58) scale(.92)',false);
    return `${shadow(36)}<g ${leap?'transform="rotate(-12 0 -30)"':''} class="${crouch&&!eat&&!bury?'wiggle':''}" style="transform-origin:20px 0">${legs1}${tail}<g transform="${shift}">${body}</g>${legs2}${hd}</g>`;
  }
  /* --- sitting poses --- */
  const closed=pose==='content'||pose==='groom'||pose==='groomOther';
  let near=`<rect x="12" y="-31" width="9" height="31" rx="4.5" fill="${G}" ${OL}/>${paw?'<rect x="12" y="-9" width="9" height="9" rx="4.5" fill="'+paw+'" '+OL+'/>':''}<path d="M15,-1.5 v-2.6 M18,-1.5 v-2.6" stroke="rgba(60,35,35,.3)" stroke-width=".7"/>`;
  let hd=head('translate(9 -74)',closed);
  if(pose==='paw'){near=`<rect x="12" y="-9" width="9" height="9" rx="4.5" fill="${paw||G}" opacity=".0"/><g class="swipe" style="transform-origin:16px -28px"><rect x="12" y="-31" width="9" height="27" rx="4.5" fill="${G}" ${OL}/><ellipse cx="16.5" cy="-4.5" rx="5.2" ry="4" fill="${paw||G}" ${OL}/></g>`;hd=head('translate(10 -74) rotate(-6)',false)}
  if(pose==='groom'){near=`<g transform="rotate(173 16 -28)"><rect x="12" y="-31" width="9" height="36" rx="4.5" fill="${G}" ${OL}/><ellipse cx="16.5" cy="3" rx="5" ry="4" fill="${paw||G}" ${OL}/></g>`;hd=head('translate(8 -72) rotate(16)',true,false,'lick','0px 10px')}
  if(pose==='groomOther')hd=head('translate(15 -70) rotate(24)',true,false,'lick','0px 10px');
  if(pose==='groomFace'){near=`<g class="wash" style="transform-origin:16px -30px"><g transform="rotate(158 16 -30)"><rect x="12" y="-31" width="9" height="34" rx="4.5" fill="${G}" ${OL}/><ellipse cx="16.5" cy="2" rx="5" ry="4" fill="${paw||G}" ${OL}/></g></g>`;hd=head('translate(7 -73) rotate(-12)',true,false,'')}
  if(pose==='groomSide')hd=head('translate(-4 -64) rotate(-38) scale(.94)',true,false,'lick','0px 10px');
  if(pose==='groomLeg'){const pad=c.p==='points'||c.b==='#2b2b33'||c.b==='#26262e'?'#c78a96':'#f2a7b5';
    return `${shadow(36)}<g class="tail" style="transform-origin:-28px -12px"><path d="${P.sitTail}" fill="${tailF}" ${OL}/>${tip(-46.6,-44.3,3.2)}</g>
    <path d="M-30,-2 C-34,-20 -26,-44 -6,-48 C10,-50 22,-40 22,-24 C22,-10 18,0 8,1 L-20,1 C-26,1 -29,0 -30,-2Z" fill="${G}" ${OL}/>${chest?`<path d="M10,-46 C18,-38 20,-28 18,-18 C14,-26 10,-34 10,-46Z" fill="${c.ch}" opacity=".9"/>`:''}
    <rect x="12" y="-26" width="9" height="26" rx="4.5" fill="${G}" ${OL}/>${paw?`<rect x="12" y="-9" width="9" height="9" rx="4.5" fill="${paw}"/>`:''}
    ${head('translate(6 -40) rotate(34) scale(.88)',true,false,'lick','0px 12px')}
    <g class="legup" style="transform-origin:-14px -14px"><g transform="rotate(-8 -14 -14)"><rect x="-19" y="-80" width="11" height="70" rx="5.5" fill="${G}" ${OL}/>${paw?`<rect x="-19" y="-80" width="11" height="12" rx="5.5" fill="${paw}"/>`:''}<ellipse cx="-13.5" cy="-80" rx="6.4" ry="4.6" fill="${paw||G}" ${OL}/><ellipse cx="-13.5" cy="-81" rx="2.6" ry="2" fill="${pad}"/>${c.p==='tabby'?`<path d="M-19 -60 h7 M-19 -46 h8 M-19 -32 h7" stroke="${c.st}" stroke-width="3" stroke-linecap="round"/>`:''}</g></g>
    <ellipse cx="-14" cy="-14" rx="13" ry="12" fill="${G}" ${OL}/>${c.p==='tabby'?`<path d="M-24 -18 q8 -2 12 6 M-22 -8 q7 -3 12 3" stroke="${c.st}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M-20 -40 q5 6 2 14 M-8 -46 q6 6 3 14" stroke="${c.st}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`:''}`}
  if(pose==='strain')hd=head('translate(9 -70)','x')+`<path class="sweat" d="M30 -92 q3 5 0 7 q-3 -2 0 -7z" fill="#9fd3ef" stroke="#6fb0d8" stroke-width=".6"/><g class="strainlines" stroke="#8a6f6a" stroke-width="1.4" stroke-linecap="round"><path d="M-24 -70 l-5 -3 M-26 -60 l-6 0 M38 -78 l5 -3 M40 -68 l6 0"/></g>`;
  const sitOut=`${shadow(34)}
  <g class="tail" style="transform-origin:-28px -12px"><path d="${P.sitTail}" fill="${tailF}" ${OL}/>${tip(-46.6,-44.3,3.2)}</g>
  <rect x="5" y="-30" width="8" height="30" rx="4" fill="${farF}"/>${pawF?'<rect x="5" y="-8" width="8" height="8" rx="4" fill="'+pawF+'"/>':''}
  <path d="${P.sitBody}" fill="${G}" ${OL}/>${chest}<path d="${P.sitHaunch}" fill="${G}"/>
  <g clip-path="url(#c-sit)">${bodyMarks(c,'sit')}</g><path d="${P.sitHaunch}" fill="none" ${OL}/>
  <ellipse cx="-8" cy="-2.5" rx="9.5" ry="3.8" fill="${pawB||G}" ${OL}/>${pose==='groom'?hd+near:near+hd}`;
  return pose==='strain'?`<g class="strain">${sitOut}</g>`:sitOut;
}
const BUBBLE=`<g transform="translate(14 -48)"><circle r="6.5" fill="#fff" stroke="rgba(70,45,45,.25)"/><circle cx="-5" cy="7" r="1.6" fill="#fff"/><ellipse cx=".8" rx="3" ry="1.8" fill="#7d9ad1"/><path d="M-2 0l-2.4 -1.8v3.6z" fill="#7d9ad1"/></g>`;
const WANT=`<g transform="translate(14 -46)"><g class="wantpet"><circle r="6" fill="#fff" stroke="rgba(70,45,45,.25)"/><circle cx="-4.6" cy="6.4" r="1.4" fill="#fff"/><path d="M0 2.6C-4.2 -.6 -2.4 -4.4 0 -2.2C2.4 -4.4 4.2 -.6 0 2.6Z" fill="#e8798f"/></g></g>`;
const NEED_LIT=`<g transform="translate(14 -46)"><g class="wantpet"><circle r="6.5" fill="#fff" stroke="rgba(70,45,45,.25)"/><circle cx="-4.8" cy="6.8" r="1.5" fill="#fff"/><g transform="translate(0 2.2) scale(.72)"><path d="M-4.5,0 q4.5,-2 9,0 q-1,-3 -4.5,-3 q-3.5,0 -4.5,3z" fill="#7a5134"/><path d="M-3,-2.6 q3,-1.6 6,0 q-.6,-2.4 -3,-2.4 q-2.4,0 -3,2.4z" fill="#8a5d3d"/><path d="M-1.4,-4.6 q1.4,-1 2.8,0 q-.4,-1.8 -1.4,-1.8 q-1,0 -1.4,1.8z" fill="#9a6a46"/></g></g></g>`;
const NEED_OUT=`<g transform="translate(14 -46)"><g class="wantpet"><circle r="6.5" fill="#fff" stroke="rgba(70,45,45,.25)"/><circle cx="-4.8" cy="6.8" r="1.5" fill="#fff"/><rect x="-3.4" y="-3.6" width="6.8" height="6.8" rx=".8" fill="#9fcfee" stroke="#a87650" stroke-width=".9"/><path d="M0 -3.6 V3.2 M-3.4 0 H3.4" stroke="#a87650" stroke-width=".7"/><path d="M1 -2.6 l1 1.6 1-1.6" stroke="#fff" stroke-width=".5" fill="none"/></g></g>`;
const NEED_FOOD=`<g transform="translate(14 -46)"><g class="wantpet"><circle r="6.5" fill="#fff" stroke="rgba(70,45,45,.25)"/><circle cx="-4.8" cy="6.8" r="1.5" fill="#fff"/><ellipse cx=".8" rx="3" ry="1.8" fill="#7d9ad1"/><path d="M-2 0l-2.4 -1.8v3.6z" fill="#7d9ad1"/><circle cx="2" cy="-.4" r=".45" fill="#fff"/></g></g>`;
const ANGRY=`<g transform="translate(14 -46)"><g class="angry"><path d="M-4,-1.5 q2,-2 0,-4 M1.5,-4 q2,2 4,0 M4,1.5 q-2,2 0,4 M-1.5,4 q-2,-2 -4,0" stroke="#e0424f" stroke-width="1.6" fill="none" stroke-linecap="round"/></g></g>`;
const STARTLE=`<g transform="translate(10 -48)"><path d="M0,-6 v6" stroke="#e0424f" stroke-width="2" stroke-linecap="round"/><circle cy="3" r="1.1" fill="#e0424f"/></g>`;
const PRR=`<text x="12" y="-40" class="prr">prrr</text>`;
function cloudSVG(k1,k2){const c1=COAT[k1]||COAT.grey,c2=COAT[k2]||COAT.grey;
  return `<g class="cloud"><g class="puffs" fill="#fffaf2" stroke="rgba(120,90,70,.35)" stroke-width=".8"><circle cx="-14" cy="-10" r="10"/><circle cx="0" cy="-16" r="12"/><circle cx="14" cy="-10" r="10"/><circle cx="-6" cy="-2" r="9"/><circle cx="8" cy="-3" r="9"/></g>
  <g class="pops"><g class="pop" style="animation-delay:0s"><ellipse cx="-20" cy="-20" rx="3.4" ry="2.6" fill="${c1.b}"/><circle cx="-22" cy="-22.6" r="1" fill="${c1.b}"/><circle cx="-19" cy="-23.4" r="1" fill="${c1.b}"/></g>
  <g class="pop" style="animation-delay:.35s"><path d="M16,-24 q6,-4 8,2" stroke="${c2.b}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
  <g class="pop" style="animation-delay:.7s"><path d="M2,-32 l1.2,2.6 2.8,.4 -2,2 .5,2.8 -2.5,-1.3 -2.5,1.3 .5,-2.8 -2,-2 2.8,-.4z" fill="#f7d264"/></g>
  <g class="pop" style="animation-delay:1s"><ellipse cx="20" cy="-6" rx="3.4" ry="2.6" fill="${c2.b}"/><circle cx="22" cy="-8.6" r="1" fill="${c2.b}"/></g>
  <g class="pop" style="animation-delay:.5s"><path d="M-24,-6 q-6,-2 -7,-8" stroke="${c1.b}" stroke-width="3" fill="none" stroke-linecap="round"/></g></g></g>`}
const BALL=`<g><ellipse cx="0" cy="1" rx="5" ry="1.4" fill="rgba(40,20,20,.2)"/><g class="ballspin"><circle cy="-3.6" r="4" fill="#e8798f"/><path d="M-3.6,-5 q3.6,3 7.2,0 M-3.2,-2 q3.2,2.6 6.4,0 M-1.4,-7.2 q-1.6,3.6 0,7.2" stroke="#c95d74" stroke-width=".6" fill="none"/></g><path d="M3.6,-1.6 q6,3 12,1" stroke="#e8798f" stroke-width=".6" fill="none"/></g>`;
const portrait=(k,cls='portrait')=>`<svg class="${cls}" viewBox="-58 -108 86 114">${catSVG(k,'sit')}</svg>`;

/* ---------------- Zoomies earrings ---------------- */
const rotP=(x,y,a,cx,cy)=>{const s=Math.sin(a),c=Math.cos(a);return[(cx+x*c-y*s).toFixed(2),(cy+x*s+y*c).toFixed(2)]};
function petalD(cx,cy,a,len=14,w=8){const pts=[[0,0],[-w*.75,-2],[-w,-len*.86],[0,-len],[w,-len*.86],[w*.75,-2],[0,0]].map(([x,y])=>rotP(x,y,a,cx,cy));
  return `M${pts[0]} C${pts[1]} ${pts[2]} ${pts[3]} C${pts[4]} ${pts[5]} ${pts[6]}Z`}
function starD(cx,cy,ro,ri){let d='';for(let i=0;i<10;i++){const r=i%2?ri:ro,a=-Math.PI/2+i*Math.PI/5;d+=(i?'L':'M')+(cx+r*Math.cos(a)).toFixed(2)+','+(cy+r*Math.sin(a)).toFixed(2)}return d+'Z'}
const SHAPE_GEO={
  stud:{d:()=>circleD(0,9,9),c:[0,9,9]},
  blob:{d:()=>'M0,1 C8,0 14,5 13,12 C13,20 7,26 -1,25 C-9,25 -14,19 -13,12 C-13,5 -8,1 0,1Z',c:[0,13,12]},
  heart:{d:()=>'M0,28 C-13,19 -16,8 -10,2 C-6,-1 -2,1 0,5 C2,1 6,-1 10,2 C16,8 13,19 0,28Z',c:[0,14,12]},
  tear:{d:()=>'M0,1 C9,8 14,17 12,24 C10,32 -10,32 -12,24 C-14,17 -9,8 0,1Z M0,14 C3,17 4,20 3,22 C2,24.5 -2,24.5 -3,22 C-4,20 -3,17 0,14Z',c:[0,20,12]},
  donut:{d:()=>'M0,2 C9,1 15,7 14,15 C14,23 8,29 0,28 C-9,29 -14,22 -14,15 C-15,7 -8,2 0,2Z '+circleD(0,15,4.6),c:[0,15,13]},
  leaf:{d:()=>'M0,0 C12,6 14,22 0,32 C-14,22 -12,6 0,0Z '+circleD(0,4.5,1.3),c:[0,17,12]},
  fish:{d:()=>'M-13,11 C-8,3 4,3 9,9 L16,4 C15,8 15,14 16,18 L9,13 C4,19 -8,19 -13,11Z '+circleD(-8.5,10,1.3),c:[-2,11,11]},
  arch:{d:()=>'M-9,1 H9 V15 C9,25 -9,25 -9,15Z',c:[0,12,9]},
  star:{d:()=>starD(0,13,12.5,5.6),c:[0,13,12]},
  flower:{d:()=>[45,135,225,315].map(a=>petalD(0,14,a*Math.PI/180)).join(' '),c:[0,14,13]},
  daisy:{d:()=>[0,60,120,180,240,300].map(a=>petalD(0,14,a*Math.PI/180,12,6)).join(' '),c:[0,14,12]},
  cat:{d:()=>'M-12,13 L-11,1 L-5,7 C-2,6 2,6 5,7 L11,1 L12,13 C13,23 7,29 0,29 C-7,29 -13,23 -12,13Z',c:[0,18,12]},
  paw:{d:()=>'M-8,18 C-9,12 -4,10 0,10 C4,10 9,12 8,18 C8,24 3,26 0,25 C-3,26 -8,24 -8,18Z '+circleD(-8.5,8,3)+' '+circleD(-3,3.6,3)+' '+circleD(3,3.6,3)+' '+circleD(8.5,8,3),c:[0,15,11]},
  moon:{d:()=>'M5,1 A13,13 0 1,0 5,25 A13.5,13.5 0 0,1 5,1Z',c:[-3,13,11]},
  cloud:{d:()=>'M-10,21 C-16,21 -16,12 -10,11 C-10,5 -3,3 0,7 C3,2 11,3 11,10 C16,10 17,21 11,21Z',c:[0,13,12]},
  mushroom:{d:()=>'M-13,13 C-13,4 -6,1 0,1 C6,1 13,4 13,13 Z M-4.5,13 H4.5 C5.5,19 4.5,24 0,24 C-4.5,24 -5.5,19 -4.5,13Z',c:[0,10,12]},
  rainbow:{d:()=>'M-13,22 A13,13 0 0,1 13,22 H7.5 A7.5,7.5 0 0,0 -7.5,22Z',c:[0,16,12]},
  ghost:{d:()=>'M-10,25 V11 C-10,4 -5,1 0,1 C5,1 10,4 10,11 V25 L6.6,22 L3.3,25 L0,22 L-3.3,25 L-6.6,22Z',c:[0,13,10]}};
function techOverlay(t,shape,base,cols,R){
  const [cx,cy,r]=SHAPE_GEO[shape].c, dk=shade(base,-.24);
  if(t==='emboss'){
    if(shape==='heart'||shape==='leaf'){let s=`<path d="M0,${shape==='leaf'?6:6} Q-1.5,${cy} 0,${cy+r-1}" stroke="${dk}" stroke-width="1" fill="none"/>`;for(let i=0;i<5;i++){const y=cy-r*.55+i*r*.32;s+=`<path d="M0,${y} q-6,-1 -9,-4 M0,${y} q6,-1 9,-4" stroke="${dk}" stroke-width=".8" fill="none" opacity=".8"/>`}return s}
    let s='';for(let i=-3;i<=3;i++)s+=`<path d="M${cx+i*4-8},${cy-r} l16,${2*r}" stroke="${dk}" stroke-width=".8" opacity=".55"/>`;return s}
  if(t==='stamp'){let s=`<circle cx="${cx}" cy="${cy}" r="${r*.25}" fill="none" stroke="${dk}" stroke-width=".9"/>`;for(let i=0;i<12;i++){const a=i*Math.PI/6;s+=`<ellipse cx="${(cx+Math.cos(a)*r*.62).toFixed(2)}" cy="${(cy+Math.sin(a)*r*.62).toFixed(2)}" rx="${(r*.2).toFixed(2)}" ry="${(r*.08).toFixed(2)}" transform="rotate(${i*30} ${(cx+Math.cos(a)*r*.62).toFixed(2)} ${(cy+Math.sin(a)*r*.62).toFixed(2)})" fill="${dk}" opacity=".75"/>`}return s}
  if(t==='folk'){const b='#2f62b8';
    if(shape==='fish'){let s='';for(let i=0;i<3;i++)s+=`<path d="M${-6+i*4.5},4 q-1,7 0,14" stroke="${b}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;return s}
    let s=`<circle cx="${cx}" cy="${cy}" r="${r*.18}" fill="${b}"/>`;for(let i=0;i<8;i++){const a=i*Math.PI/4,x=cx+Math.cos(a)*r*.48,y=cy+Math.sin(a)*r*.48;s+=`<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="${(r*.2).toFixed(2)}" ry="${(r*.09).toFixed(2)}" transform="rotate(${i*45} ${x.toFixed(2)} ${y.toFixed(2)})" fill="${b}"/>`}
    for(let i=0;i<14;i++){const a=i*Math.PI/7;s+=`<circle cx="${(cx+Math.cos(a)*r*.84).toFixed(2)}" cy="${(cy+Math.sin(a)*r*.84).toFixed(2)}" r=".7" fill="${b}"/>`}return s}
  if(t==='floral'){let s='';for(let f=0;f<4;f++){const fx=cx+(R()-.5)*r*1.6,fy=cy+(R()-.5)*r*1.6,fr=r*(.35+R()*.3),fc=cols[f%cols.length];
      for(let i=0;i<7;i++){const a=i*2*Math.PI/7+R();s+=`<ellipse cx="${(fx+Math.cos(a)*fr*.55).toFixed(2)}" cy="${(fy+Math.sin(a)*fr*.55).toFixed(2)}" rx="${(fr*.5).toFixed(2)}" ry="${(fr*.2).toFixed(2)}" transform="rotate(${(a*180/Math.PI).toFixed(0)} ${(fx+Math.cos(a)*fr*.55).toFixed(2)} ${(fy+Math.sin(a)*fr*.55).toFixed(2)})" fill="${fc}"/>`}
      s+=`<circle cx="${fx.toFixed(2)}" cy="${fy.toFixed(2)}" r="${(fr*.18).toFixed(2)}" fill="${shade(fc,-.45)}"/>`}return s}
  if(t==='marble'){let s='';for(let i=0;i<4;i++){const y=cy-r+R()*2*r,w=(.8+R()*1.6).toFixed(1),col=cols[(i+1)%cols.length];s+=`<path d="M${cx-r-2},${y.toFixed(1)} C${cx-r/2},${(y-6+R()*12).toFixed(1)} ${cx+r/2},${(y-6+R()*12).toFixed(1)} ${cx+r+2},${(y-3+R()*6).toFixed(1)}" stroke="${col}" stroke-width="${w}" fill="none" opacity=".85"/>`}return s}
  if(t==='terrazzo'){let s='';const tc=[...cols,'#e8798f','#f2cf5b','#3a3640','#8ec9ee'];for(let i=0;i<16;i++){const x=cx+(R()-.5)*2*r,y=cy+(R()-.5)*2*r,z=.8+R()*1.4;s+=`<path d="M${(x-z).toFixed(1)},${y.toFixed(1)} l${(z*1.2).toFixed(1)},${(-z).toFixed(1)} l${z.toFixed(1)},${(z*1.4).toFixed(1)}Z" fill="${tc[i%tc.length]}"/>`}return s}
  if(t==='pressed'){let s='';const pc=['#7b5ea7','#b49bd8','#8a6fc0'];for(let f=0;f<3;f++){const fx=cx+(R()-.5)*r*1.2,fy=cy+(R()-.5)*r*1.2,fr=r*(.3+R()*.18),c=pc[f%3],rot=R()*72;
      s+=`<path d="M${(fx+fr*1.1).toFixed(1)},${(fy+fr*.9).toFixed(1)} q${(fr*.6).toFixed(1)},${(-fr*.2).toFixed(1)} ${(fr*1.2).toFixed(1)},${(fr*.5).toFixed(1)}" stroke="#7a9a62" stroke-width=".7" fill="none" opacity=".8"/>`;
      for(let i=0;i<5;i++){const a=(i*72+rot)*Math.PI/180;s+=`<ellipse cx="${(fx+Math.cos(a)*fr*.55).toFixed(2)}" cy="${(fy+Math.sin(a)*fr*.55).toFixed(2)}" rx="${(fr*.55).toFixed(2)}" ry="${(fr*.42).toFixed(2)}" transform="rotate(${(i*72+rot).toFixed(0)} ${(fx+Math.cos(a)*fr*.55).toFixed(2)} ${(fy+Math.sin(a)*fr*.55).toFixed(2)})" fill="${c}" opacity=".82"/>`}
      s+=`<circle cx="${fx.toFixed(2)}" cy="${fy.toFixed(2)}" r="${(fr*.22).toFixed(2)}" fill="#f2cf5b"/>`}return s}
  if(t==='goldleaf'){let s='';for(let i=0;i<7;i++){const x=cx+(R()-.5)*1.8*r,y=cy+(R()-.5)*1.8*r,z=1+R()*2.2;s+=`<path d="M${x.toFixed(1)},${(y-z).toFixed(1)} l${(z*.9).toFixed(1)},${(z*.7).toFixed(1)} l${(-z*.3).toFixed(1)},${(z*1.1).toFixed(1)} l${(-z*1.1).toFixed(1)},${(-z*.4).toFixed(1)}Z" fill="#e2b84a" stroke="#f7e3a0" stroke-width=".3"/>`}return s}
  return '';
}
function earringOne(p,R){
  const cl=p.clays.map(k=>CLAYS.find(c=>c.k===k)||CLAYS[0]);
  const c1=cl[0].c,c2=(cl[1]||cl[0]).c,cols=cl.map(c=>c.c);
  let base=c1; if(p.tech==='folk'||p.tech==='floral')base='#f6f1e8'; if(p.tech==='glow')base='#eef6e2';
  const speck=cl.some(c=>c.speck);
  const geo=SHAPE_GEO[p.shape], d=geo.d(), id=uid('ec');
  let over=techOverlay(p.tech,p.shape,base,cols.length>1?cols:[c1,shade(c1,-.2),'#e8798f'],R);
  if(speck){for(let i=0;i<16;i++)over+=`<circle cx="${(geo.c[0]+(R()-.5)*geo.c[2]*2).toFixed(1)}" cy="${(geo.c[1]+(R()-.5)*geo.c[2]*2).toFixed(1)}" r="${(.3+R()*.4).toFixed(2)}" fill="#4a3f38" opacity=".7"/>`}
  const glow=p.tech==='glow'?`<circle cx="${geo.c[0]}" cy="${geo.c[1]}" r="${geo.c[2]*1.5}" fill="url(#glowEar)" opacity=".9"/>`:'';
  let body=`${glow}<path d="${d}" fill="${base}" fill-rule="evenodd" stroke="rgba(60,40,30,.28)" stroke-width=".6"/><clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})">${over}<path d="M${geo.c[0]-geo.c[2]*.7},${geo.c[1]-geo.c[2]*.2} q${geo.c[2]*.3},${-geo.c[2]*.6} ${geo.c[2]*.9},${-geo.c[2]*.7}" stroke="#fff" stroke-width="1.2" fill="none" opacity=".35" stroke-linecap="round"/></g>`;
  if(p.shape==='rainbow'){const rb=[c1,c2,(cl[2]||cl[0]).c];body=`<path d="${d}" fill="${rb[2]}" stroke="rgba(60,40,30,.28)" stroke-width=".6"/><path d="M-11.2,22 A11.2,11.2 0 0,1 11.2,22 H9.3 A9.3,9.3 0 0,0 -9.3,22Z" fill="${rb[1]}"/><path d="M-13,22 A13,13 0 0,1 13,22 H11.2 A11.2,11.2 0 0,0 -11.2,22Z" fill="${rb[0]}"/>`}
  if(p.shape==='mushroom')body+=`<path d="M-4.5,13 H4.5 C5.5,19 4.5,24 0,24 C-4.5,24 -5.5,19 -4.5,13Z" fill="#f6f1e8" stroke="rgba(60,40,30,.28)" stroke-width=".6"/><circle cx="-6" cy="7" r="1.6" fill="#fffaf4"/><circle cx="2" cy="4.6" r="1.3" fill="#fffaf4"/><circle cx="7" cy="9" r="1.4" fill="#fffaf4"/>`;
  if(p.shape==='cat')body+=`<circle cx="-4" cy="17" r="1.1" fill="#2a2420"/><circle cx="4" cy="17" r="1.1" fill="#2a2420"/><path d="M-1,20 h2 l-1,1.1z" fill="#e98a9a"/><path d="M-5,21 l-5,-.6 M-5,22 l-5,.8 M5,21 l5,-.6 M5,22 l5,.8" stroke="#2a2420" stroke-width=".35"/>`;
  if(p.shape==='ghost')body+=`<ellipse cx="-3.2" cy="11" rx="1.3" ry="1.8" fill="#2a2420"/><ellipse cx="3.2" cy="11" rx="1.3" ry="1.8" fill="#2a2420"/>`;
  if(p.shape==='daisy')body+=`<circle cx="0" cy="14" r="4.2" fill="${c2===c1?'#f2cf5b':c2}" stroke="rgba(60,40,30,.25)" stroke-width=".6"/>`;
  if(p.shape==='fish')body=`<g transform="scale(.8) translate(2 3)">${body}</g>`;
  if(p.shape==='flower')body+=`<circle cx="0" cy="14" r="5.4" fill="${p.tech==='folk'?'#2f62b8':c2}" stroke="rgba(60,40,30,.25)" stroke-width=".6"/>`;
  const ring=(y)=>`<circle cx="0" cy="${y}" r="2.1" fill="none" stroke="#d9a93a" stroke-width="1"/>`;
  if(p.build==='drop')return `<circle cx="0" cy="4.5" r="4.5" fill="${c2}" stroke="rgba(60,40,30,.28)" stroke-width=".6"/>${ring(10.5)}<g transform="translate(0 12)">${body}</g>`;
  if(p.build==='link')return `<g transform="translate(0 0) scale(.62)"><path d="${SHAPE_GEO.donut.d()}" fill="${c2}" fill-rule="evenodd" stroke="rgba(60,40,30,.28)" stroke-width=".9"/></g><g stroke="#d9a93a" stroke-width=".9" fill="none"><ellipse cx="0" cy="17.6" rx="2.6" ry="1.2"/><ellipse cx="0" cy="18.8" rx="2.6" ry="1.2"/><ellipse cx="0" cy="20" rx="2.6" ry="1.2"/></g><g transform="translate(0 20)">${body}</g>`;
  return `<circle cx="0" cy="2" r="1.1" fill="#d9a93a"/>${body}`;
}
function earringPair(p,cls='pair'){
  const R1=rng(p.seed),R2=rng(p.seed);
  return `<svg class="${cls}" viewBox="-36 -4 72 60"><g transform="translate(-16 4)">${earringOne(p,R1)}</g><g transform="translate(16 4) scale(-1 1)">${earringOne(p,R2)}</g></svg>`;
}
function cardSVG(p){
  const R1=rng(p.seed),R2=rng(p.seed);
  return `<svg class="kcard" viewBox="0 0 72 96"><rect x="1" y="1" width="70" height="94" rx="4" fill="#c99d6b"/><rect x="1" y="1" width="70" height="94" rx="4" fill="url(#kraft)"/>
  <circle cx="36" cy="11" r="2.6" fill="#a87b4f"/>
  <text x="15" y="25" font-family="Caveat, cursive" font-size="13" fill="#2a2420">z</text>
  <g stroke="#2a2420" stroke-width=".7" fill="#fff"><circle cx="25.5" cy="20.5" r="3.4"/><circle cx="33.5" cy="20.5" r="3.4"/></g><circle cx="26.3" cy="21" r="1.4" fill="#2a2420"/><circle cx="34.3" cy="21" r="1.4" fill="#2a2420"/>
  <text x="38" y="25" font-family="Caveat, cursive" font-size="13" fill="#2a2420">mies</text>
  <path d="M29.5 25 l-1 1.2 h2z M29.5 26.2 q-1.5 1.8 -3 .6 M29.5 26.2 q1.5 1.8 3 .6 M27 25.6 l-6 -1 M27 26.4 l-6 .6 M32 25.6 l6 -1 M32 26.4 l6 .6" stroke="#2a2420" stroke-width=".5" fill="none"/>
  <g transform="translate(22 34)">${earringOne(p,R1)}</g><g transform="translate(50 34) scale(-1 1)">${earringOne(p,R2)}</g>
  <text x="36" y="89" text-anchor="middle" font-family="Nunito, sans-serif" font-size="5" fill="#2a2420">Handmade <tspan fill="#c9283c">&#9829;</tspan> with love</text></svg>`;
}

/* ---------------- Pen Pals ---------------- */
const face=(y=5,dark='#2b2228',blush=1)=>`<circle cx="-2.6" cy="${y}" r=".95" fill="${dark}"/><circle cx="2.6" cy="${y}" r=".95" fill="${dark}"/><circle cx="-2.3" cy="${y-.35}" r=".3" fill="#fff"/><circle cx="2.9" cy="${y-.35}" r=".3" fill="#fff"/>${blush?`<ellipse cx="-4.6" cy="${y+1.8}" rx="1.4" ry=".8" fill="#f4a3b2" opacity=".8"/><ellipse cx="4.6" cy="${y+1.8}" rx="1.4" ry=".8" fill="#f4a3b2" opacity=".8"/>`:''}<path d="M-1,${y+1.8} q1,.9 1,0 q0,.9 1,0" stroke="${dark}" stroke-width=".45" fill="none" stroke-linecap="round"/>`;
const TOPPERS={
  bunny:()=>`<ellipse cx="-3.4" cy="-6" rx="2.3" ry="6.5" fill="#fbf7f4"/><ellipse cx="3.4" cy="-6" rx="2.3" ry="6.5" fill="#fbf7f4"/><ellipse cx="-3.4" cy="-5.5" rx="1.1" ry="4.5" fill="#f6c0cc"/><ellipse cx="3.4" cy="-5.5" rx="1.1" ry="4.5" fill="#f6c0cc"/><circle cy="5" r="7.5" fill="#fbf7f4"/>${face(5)}`,
  bear:()=>`<circle cx="-6" cy="-1" r="3" fill="#a8775a"/><circle cx="6" cy="-1" r="3" fill="#a8775a"/><circle cx="-6" cy="-1" r="1.5" fill="#d9a882"/><circle cx="6" cy="-1" r="1.5" fill="#d9a882"/><circle cy="5" r="7.5" fill="#a8775a"/><ellipse cy="8" rx="3.6" ry="2.6" fill="#ecd2b4"/>${face(4.5)}<ellipse cy="7" rx="1.2" ry=".8" fill="#3a2a2a"/>`,
  chick:()=>`<path d="M-1,-3 q1,-4 2,0 q2,-3 2,1" stroke="#f2b632" stroke-width="1.2" fill="none"/><circle cy="5" r="7.5" fill="#ffd95a"/>${face(4.5)}<path d="M-1.4,6.4 L1.4,6.4 L0,8.4Z" fill="#f08a3c"/>`,
  frog:()=>`<circle cx="-4.2" cy="-1" r="3.4" fill="#7fc57a"/><circle cx="4.2" cy="-1" r="3.4" fill="#7fc57a"/><ellipse cy="5.5" rx="8.5" ry="6.8" fill="#7fc57a"/><circle cx="-4.2" cy="-1" r="1.6" fill="#fff"/><circle cx="4.2" cy="-1" r="1.6" fill="#fff"/><circle cx="-4" cy="-.8" r=".9" fill="#2b2228"/><circle cx="4.4" cy="-.8" r=".9" fill="#2b2228"/><path d="M-4,6 q4,3 8,0" stroke="#2f6a35" stroke-width=".6" fill="none"/><ellipse cx="-5.5" cy="7.6" rx="1.3" ry=".7" fill="#f4a3b2"/><ellipse cx="5.5" cy="7.6" rx="1.3" ry=".7" fill="#f4a3b2"/>`,
  penguin:()=>`<circle cy="5" r="7.5" fill="#2c3550"/><path d="M0,1 C-3,-1 -6,2 -6,6 C-6,10 -3,12 0,12 C3,12 6,10 6,6 C6,2 3,-1 0,1Z" fill="#fff"/>${face(5)}<path d="M-1.3,6.6 L1.3,6.6 L0,8.4Z" fill="#f2a43a"/>`,
  hamster:()=>`<circle cx="-5" cy="-.5" r="2.4" fill="#e9b98a"/><circle cx="5" cy="-.5" r="2.4" fill="#e9b98a"/><circle cx="-5" cy="-.5" r="1.2" fill="#f6c0cc"/><circle cx="5" cy="-.5" r="1.2" fill="#f6c0cc"/><circle cy="5" r="7.5" fill="#f0c896"/><ellipse cx="-4.6" cy="7.4" rx="3" ry="2.4" fill="#fff6ea"/><ellipse cx="4.6" cy="7.4" rx="3" ry="2.4" fill="#fff6ea"/>${face(4.4)}<circle cy="6.2" r=".6" fill="#c9748a"/>`,
  duck:()=>`<path d="M0,-2.6 q-1,-3 1.5,-3" stroke="#f2c832" stroke-width="1.4" fill="none"/><circle cy="5" r="7.5" fill="#ffe066"/>${face(4)}<ellipse cy="7.4" rx="3.2" ry="1.7" fill="#f2953a"/>`,
  fox:()=>`<path d="M-7.5,2 L-6,-7 L-1.8,-1.5Z M7.5,2 L6,-7 L1.8,-1.5Z" fill="#f08a4b"/><path d="M-6.3,-4.5 L-6,-7 L-4.6,-5.2Z M6.3,-4.5 L6,-7 L4.6,-5.2Z" fill="#3a2a2a"/><circle cy="5" r="7.5" fill="#f08a4b"/><path d="M-7.4,5 C-5,4 -2,6 0,9 C2,6 5,4 7.4,5 C7,10 3,12.5 0,12.5 C-3,12.5 -7,10 -7.4,5Z" fill="#fff6ea"/>${face(4.3,'#2b2228',0)}<circle cy="8.6" r=".9" fill="#2b2228"/>`,
  panda:()=>`<circle cx="-6" cy="-1" r="3" fill="#2c2c2c"/><circle cx="6" cy="-1" r="3" fill="#2c2c2c"/><circle cy="5" r="7.5" fill="#fff"/><ellipse cx="-3" cy="4.8" rx="2.1" ry="2.6" transform="rotate(-25 -3 4.8)" fill="#2c2c2c"/><ellipse cx="3" cy="4.8" rx="2.1" ry="2.6" transform="rotate(25 3 4.8)" fill="#2c2c2c"/><circle cx="-2.8" cy="4.6" r=".7" fill="#fff"/><circle cx="2.8" cy="4.6" r=".7" fill="#fff"/><ellipse cy="7.6" rx="1" ry=".7" fill="#2c2c2c"/><ellipse cx="-5" cy="8.4" rx="1.3" ry=".7" fill="#f4a3b2"/><ellipse cx="5" cy="8.4" rx="1.3" ry=".7" fill="#f4a3b2"/>`,
  llama:()=>`<ellipse cx="-3.6" cy="-6" rx="1.6" ry="4" fill="#f9f3e8"/><ellipse cx="3.6" cy="-6" rx="1.6" ry="4" fill="#f9f3e8"/><rect x="-6.5" y="-2" width="13" height="15" rx="6" fill="#f9f3e8"/><circle cx="-2.5" cy="-2" r="2.6" fill="#fffdf8"/><circle cx="1" cy="-2.8" r="2.8" fill="#fffdf8"/><circle cx="3.8" cy="-1.8" r="2.3" fill="#fffdf8"/>${face(5)}<ellipse cy="9" rx="3" ry="2" fill="#f1e2cc"/><circle cx="-6.2" cy="10" r="1.1" fill="#f4a3b4"/><circle cx="6.2" cy="10" r="1.1" fill="#7fc5e6"/>`,
  koala:()=>`<circle cx="-6.5" cy="0" r="3.6" fill="#b9c1c9"/><circle cx="6.5" cy="0" r="3.6" fill="#b9c1c9"/><circle cx="-6.5" cy="0" r="2" fill="#eef1f4"/><circle cx="6.5" cy="0" r="2" fill="#eef1f4"/><circle cy="5" r="7.5" fill="#b9c1c9"/>${face(4)}<ellipse cy="7" rx="1.8" ry="2.2" fill="#3c4650"/>`,
  owl:()=>`<path d="M-7,2 L-6.5,-5 L-3,-1Z M7,2 L6.5,-5 L3,-1Z" fill="#6a5a9a"/><circle cy="5" r="7.5" fill="#6a5a9a"/><circle cx="-3" cy="4.5" r="2.8" fill="#fff"/><circle cx="3" cy="4.5" r="2.8" fill="#fff"/><circle cx="-3" cy="4.7" r="1.4" fill="#2b2228"/><circle cx="3" cy="4.7" r="1.4" fill="#2b2228"/><path d="M-1,7.2 L1,7.2 L0,9Z" fill="#f2b632"/><path d="M-4,10 q4,2 8,0" stroke="#8d7dbd" stroke-width=".8" fill="none"/>`,
  sloth:()=>`<circle cy="5" r="7.5" fill="#b49678"/><ellipse cy="5.6" rx="6.4" ry="5.6" fill="#ecdcc6"/><ellipse cx="-3" cy="4.6" rx="2.4" ry="1.4" transform="rotate(-20 -3 4.6)" fill="#6d5440"/><ellipse cx="3" cy="4.6" rx="2.4" ry="1.4" transform="rotate(20 3 4.6)" fill="#6d5440"/><circle cx="-2.6" cy="4.6" r=".6" fill="#fff"/><circle cx="2.6" cy="4.6" r=".6" fill="#fff"/><ellipse cy="7" rx="1" ry=".7" fill="#3a2a2a"/><path d="M-1.5,8.6 q1.5,1 3,0" stroke="#3a2a2a" stroke-width=".5" fill="none"/>`,
  dino:()=>`<path d="M-5,0 l1.6,-4 1.6,4 M-1.6,-1 l1.6,-4.4 1.6,4.4 M1.8,0 l1.6,-4 1.6,4" fill="#5fae4f" stroke="#5fae4f" stroke-width=".4"/><ellipse cy="5.5" rx="8" ry="7" fill="#8fcf72"/>${face(4.5)}<circle cx="-1.6" cy="8" r=".4" fill="#2f5a25"/><circle cx="1.6" cy="8" r=".4" fill="#2f5a25"/>`,
  axo:()=>`<g fill="#f08aa6"><ellipse cx="-9" cy="2" rx="3" ry="1" transform="rotate(-30 -9 2)"/><ellipse cx="-9.6" cy="5" rx="3" ry="1"/><ellipse cx="-9" cy="8" rx="3" ry="1" transform="rotate(30 -9 8)"/><ellipse cx="9" cy="2" rx="3" ry="1" transform="rotate(30 9 2)"/><ellipse cx="9.6" cy="5" rx="3" ry="1"/><ellipse cx="9" cy="8" rx="3" ry="1" transform="rotate(-30 9 8)"/></g><ellipse cy="5.5" rx="7.8" ry="6.6" fill="#f9c6d4"/>${face(4.6)}<path d="M-2.6,7.2 q2.6,2 5.2,0" stroke="#c9748a" stroke-width=".5" fill="none"/>`,
  uni:()=>`<path d="M-1.6,-1 L0,-10 L1.6,-1Z" fill="#f3cf6a"/><path d="M-1.2,-4 l2.4,-1 M-.8,-6.6 l1.6,-.7" stroke="#d9a93a" stroke-width=".4"/><circle cy="5" r="7.5" fill="#fff"/><g><circle cx="-6.4" cy="-.4" r="2.2" fill="#f6b3cf"/><circle cx="-7.4" cy="3" r="2.2" fill="#c7b6e8"/><circle cx="-7.4" cy="6.6" r="2" fill="#9fd3ef"/><circle cx="-4" cy="-1.6" r="2" fill="#ffe08a"/></g><path d="M-4,4.6 q1.4,1.4 2.8,0 M1.2,4.6 q1.4,1.4 2.8,0" stroke="#2b2228" stroke-width=".55" fill="none" stroke-linecap="round"/><ellipse cx="-4.6" cy="7.4" rx="1.4" ry=".8" fill="#f4a3b2"/><ellipse cx="4.6" cy="7.4" rx="1.4" ry=".8" fill="#f4a3b2"/>`};
function penPattern(p,R){
  const c=p.pc,s=[];
  const rows=(fn,step=7)=>{for(let y=19;y<92;y+=step)s.push(fn(y))};
  switch(p.pat){
    case 'dots':rows(y=>`<circle cx="${(y%14?-2:2)}" cy="${y}" r="1.2" fill="${c}"/>`,6);break;
    case 'stripes':rows(y=>`<rect x="-6" y="${y}" width="12" height="2.6" fill="${c}"/>`,8);break;
    case 'snow':rows(y=>`<circle cx="${(R()*8-4).toFixed(1)}" cy="${y}" r=".7" fill="${c}"/><circle cx="${(R()*8-4).toFixed(1)}" cy="${y+3}" r=".5" fill="${c}"/>`,6);break;
    case 'waves':rows(y=>`<path d="M-6,${y} q1.5,-1.5 3,0 t3,0 t3,0 t3,0" stroke="${c}" stroke-width=".8" fill="none"/>`,7);break;
    case 'bamboo':s.push(`<rect x="-2.6" y="58" width="2.4" height="38" fill="${c}"/><rect x="1" y="66" width="2" height="30" fill="#6fb46c"/><path d="M-2.6,70 h2.4 M-2.6,82 h2.4 M1,76 h2" stroke="#4f8a4c" stroke-width=".5"/><ellipse cx="-4" cy="62" rx="2.4" ry=".8" transform="rotate(-30 -4 62)" fill="${c}"/>`);break;
    case 'leaves':rows(y=>`<ellipse cx="${y%14?-2:2}" cy="${y}" rx="1.8" ry=".9" transform="rotate(${y%14?-35:35} ${y%14?-2:2} ${y})" fill="${c}"/>`,7);break;
    case 'stars':rows(y=>`<path d="${starD(y%14?-2:2,y,1.6,.7)}" fill="${c}"/>`,8);break;
    case 'spots':rows(y=>`<ellipse cx="${(R()*6-3).toFixed(1)}" cy="${y}" rx="1.6" ry="1.2" fill="${c}"/>`,7);break;
    case 'paws':rows(y=>{const x=y%14?-1.6:1.6;return`<g fill="${c}"><ellipse cx="${x}" cy="${y+.6}" rx="1.1" ry=".9"/><circle cx="${x-1}" cy="${y-.8}" r=".42"/><circle cx="${x}" cy="${y-1.2}" r=".42"/><circle cx="${x+1}" cy="${y-.8}" r=".42"/></g>`},8);break;
    case 'bubbles':rows(y=>`<circle cx="${(R()*6-3).toFixed(1)}" cy="${y}" r="${(.6+R()).toFixed(1)}" fill="none" stroke="${c}" stroke-width=".5"/>`,6);break;
    case 'fish':rows(y=>`<g fill="${c}"><ellipse cx="0" cy="${y}" rx="1.8" ry=".9"/><path d="M1.6,${y} l1.2,-.9 v1.8z"/></g>`,9);break;
    case 'rainbow':['#f6b3cf','#ffe08a','#9fe0bf','#9fd3ef','#c7b6e8'].forEach((col,i)=>s.push(`<rect x="-6" y="${30+i*12}" width="12" height="6" fill="${col}" opacity=".8"/>`));break;
  }
  return s.join('');
}
function penSVG(p,cls='pen'){
  const R=rng(p.id.length*997+p.id.charCodeAt(0)), id=uid('pc');
  const top=p.coat?`<g transform="translate(0 7) scale(.4)">${headSVG(p.coat,false)}</g>`:`<g transform="translate(0 1)">${TOPPERS[p.id]()}</g>`;
  return `<svg class="${cls}" viewBox="-13 -14 26 128"><defs><clipPath id="${id}"><rect x="-5" y="15" width="10" height="79" rx="3"/></clipPath></defs>
  <rect x="-5" y="15" width="10" height="79" rx="3" fill="${p.bc}" stroke="rgba(0,0,0,.15)" stroke-width=".5"/><g clip-path="url(#${id})">${penPattern(p,R)}<rect x="2.6" y="15" width="1.4" height="79" fill="#fff" opacity=".25"/></g>
  <text transform="translate(-1.4 24) rotate(90)" font-family="Fredoka, sans-serif" font-size="4" fill="${p.tc}">${esc(p.s)}</text>
  <rect x="-5" y="90" width="10" height="6" rx="1.5" fill="${p.tc}" opacity=".9"/><path d="M-3.4,96 H3.4 L1.2,104 H-1.2Z" fill="#e9e3dc"/><circle cy="104.5" r=".8" fill="#5a5a6a"/>
  ${top}</svg>`;
}

/* ---------------- room bits ---------------- */
const LIT_COL={basic:'#d9c7a5',clumping:'#ebe2d0',premium:'#f5f2ec'};
function litterFront(i){return`<g data-hit="litter" data-i="${i}" class="hit"><path d="M-17,-7 H17 L14,3 H-14Z" fill="#a9c7da"/><path d="M-17,-7 H17 L16,-4 H-16Z" fill="#c2dbe9"/><path d="M-17,-7 H17" stroke="#d4e6f0" stroke-width="1.2"/></g>`}
function litterSVG(box,i,whole){
  const dirt=box.dirt;let s=`<g data-hit="litter" data-i="${i}" class="hit"><ellipse cx="0" cy="3" rx="22" ry="3.2" fill="url(#shd)"/><path d="M-15,-8 H15 V-4 H-15Z" fill="#8fb2c8"/>${whole?'<path d="M-17,-7 H17 L14,3 H-14Z" fill="#a9c7da"/><path d="M-17,-7 H17 L16,-4 H-16Z" fill="#c2dbe9"/>':''}<rect x="-18" y="-9.5" width="36" height="3.4" rx="1.7" fill="#d4e6f0"/><rect x="-15.5" y="-8.8" width="31" height="2" rx="1" fill="${LIT_COL[box.tier]||LIT_COL.basic}"/>`;
  if(box.tier==='premium')s+=`<circle cx="-8" cy="-7.8" r=".5" fill="#7fb0e0"/><circle cx="4" cy="-7.9" r=".5" fill="#7fb0e0"/><circle cx="10" cy="-7.7" r=".5" fill="#7fb0e0"/>`;
  if(dirt>40)s+=`<ellipse cx="-6" cy="-8.4" rx="2" ry="1" fill="#a07a50"/>`;
  if(dirt>65)s+=`<ellipse cx="5" cy="-8.5" rx="2.2" ry="1.1" fill="#8d6a44"/><ellipse cx="10" cy="-8.2" rx="1.6" ry=".8" fill="#a07a50"/>`;
  if(dirt>82)s+=`<g class="stink" stroke="#9db37a" stroke-width=".9" fill="none" stroke-linecap="round"><path d="M-6,-12 q-2,-3 0,-6 t0,-6"/><path d="M2,-12 q-2,-3 0,-6 t0,-6"/><path d="M9,-12 q-2,-3 0,-6 t0,-6"/></g>`;
  s+=`<g transform="translate(22 0)"><path d="M0,-1 l6,-10" stroke="#e8798f" stroke-width="1.6" stroke-linecap="round"/><path d="M-3,0 h6 l-1,3 h-4z" fill="#e8798f"/></g><rect x="-20" y="-24" width="46" height="30" fill="transparent"/></g>`;
  return s;
}
const POOP='<g class="hit"><ellipse cx="0" cy="1" rx="5" ry="1.4" fill="rgba(40,20,10,.2)"/><path d="M-4.5,0 q4.5,-2 9,0 q-1,-3 -4.5,-3 q-3.5,0 -4.5,3z" fill="#7a5134"/><path d="M-3,-2.6 q3,-1.6 6,0 q-.6,-2.4 -3,-2.4 q-2.4,0 -3,2.4z" fill="#8a5d3d"/><path d="M-1.4,-4.6 q1.4,-1 2.8,0 q-.4,-1.8 -1.4,-1.8 q-1,0 -1.4,1.8z" fill="#9a6a46"/><rect x="-8" y="-9" width="16" height="12" fill="transparent"/></g>';
const PARCEL='<g class="hit parcel"><ellipse cx="0" cy="1" rx="13" ry="2.4" fill="url(#shd)"/><rect x="-10" y="-14" width="20" height="14" rx="1.2" fill="#d4a373"/><rect x="-10" y="-14" width="20" height="3.4" fill="#c18f5e"/><rect x="-1.6" y="-14" width="3.2" height="14" fill="#ecd3a6"/><path d="M5,-7 c-1.6,-1 -1.6,-2.6 -.6,-2.6 c.4,0 .6,.3 .6,.5 c0,-.2 .2,-.5 .6,-.5 c1,0 1,1.6 -.6,2.6z" fill="#e8798f"/><rect x="-14" y="-20" width="28" height="22" fill="transparent"/></g>';
function stockingsSVG(names){
  return names.slice(0,6).map((n,i)=>{const x=272+i*15.5,col=i%2?'#4f8a5b':'#d9434f';
    return `<g transform="translate(${x} 107)"><path d="M0,-8 v10" stroke="#a87650" stroke-width=".8"/><path d="M-4,2 h8 v11 q0,3 3.5,4.4 q2.6,1.2 1.6,3.6 q-1,2 -5,.8 q-5.4,-1.6 -8.1,-5.2z" fill="${col}"/><rect x="-5" y="1" width="10" height="4.4" rx="1.4" fill="#fffaf4"/><text x="0" y="4.3" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="3.1" font-weight="600" fill="${col}" ${n.length>5?'textLength="9" lengthAdjust="spacingAndGlyphs"':''}>${esc(n)}</text><circle cx="2" cy="11" r=".6" fill="#fff" opacity=".7"/></g>`}).join('');
}
function penCupSVG(ownedIds){
  const cols=ownedIds.slice(-7).map(id=>{const p=PENS.find(x=>x.id===id);return p?p.bc:'#ccc'});
  let s='';cols.forEach((c,i)=>{const x=-3.2+i*1.1,a=(i-3)*5;s+=`<g transform="rotate(${a} ${x} 0)"><rect x="${x-.8}" y="-11" width="1.6" height="12" rx=".6" fill="${c}" stroke="rgba(0,0,0,.2)" stroke-width=".2"/><circle cx="${x}" cy="-11.4" r="1.3" fill="${c}" stroke="rgba(0,0,0,.2)" stroke-width=".2"/></g>`});
  return `${s}<path d="M-4.6,-1 H4.6 L4,9 H-4Z" fill="#8fb9a8"/><path d="M-4.6,-1 H4.6 L4.5,.6 H-4.5Z" fill="#a8cdbd"/><path d="M-1.6,4 c-1.2,-.8 -1.2,-2 -.4,-2 c.2,0 .4,.2 .4,.4 c0,-.2 .2,-.4 .4,-.4 c.8,0 .8,1.2 -.4,2z" fill="#fff" opacity=".8"/>`;
}
