/* ===== Room: furniture catalog, holiday sets and arranging ===== */

/* ---------- extra art ---------- */
const BOWL_SVG='<ellipse cx="0" cy="3" rx="13" ry="2.4" fill="url(#shd)"/><path d="M-10 -3 h20 l-2.5 5.5 h-15z" fill="url(#bowlG)"/><ellipse cy="-3" rx="10" ry="2.6" fill="#b8cbee"/><g id="kib" style="display:none" fill="#c98b55"><circle cx="-4" cy="-4.4" r="1.7"/><circle cx="0" cy="-5.2" r="1.7"/><circle cx="4" cy="-4.4" r="1.7"/><circle cx="-1.6" cy="-3.6" r="1.5"/><circle cx="2.4" cy="-3.4" r="1.5"/></g><path d="M-2 .8 a1 1 0 1 0 .1 0 M2 .8 a1 1 0 1 0 .1 0" stroke="#fff" stroke-width=".6" fill="none" opacity=".6"/><rect data-hit="feed" class="hit" x="-16" y="-10" width="32" height="16" fill="transparent"/>';
const FEEDER_SVG='<ellipse cx="0" cy="3" rx="15" ry="2.6" fill="url(#shd)"/><rect x="-9" y="-34" width="18" height="31" rx="4" fill="#f6f1ea" stroke="#d8cfc3" stroke-width=".8"/><rect x="-6" y="-30" width="12" height="18" rx="2.5" fill="#e3ecf7"/><rect id="hop" x="-6" y="-12" width="12" height="0" rx="2" fill="#c98b55"/><rect x="-6" y="-30" width="4" height="18" rx="2" fill="#fff" opacity=".35"/><rect x="-10.5" y="-37.5" width="21" height="5.5" rx="2.6" fill="#e8798f"/><path d="M-3 -35 h6" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".7"/><circle cx="5.6" cy="-7.4" r="1.1" fill="#8fd39a"/><path d="M-12.5 -4 h25 l-2.6 6 h-19.8z" fill="url(#bowlG)"/><ellipse cy="-4" rx="12.5" ry="2.7" fill="#b8cbee"/><g id="kib" style="display:none" fill="#c98b55"><circle cx="-5" cy="-5.2" r="1.7"/><circle cx="-1" cy="-5.8" r="1.7"/><circle cx="3" cy="-5.4" r="1.7"/><circle cx="-2.6" cy="-4.2" r="1.5"/><circle cx="1.6" cy="-4" r="1.5"/><circle cx="6" cy="-4.6" r="1.4"/></g><rect data-hit="feed" class="hit" x="-16" y="-40" width="32" height="46" fill="transparent"/>';
const BAT='<path d="M1 -1 Q5 -5 9 -3 Q8 -1 9 1 Q6 0 5 2 Q3 0 1 1Z M-1 -1 Q-5 -5 -9 -3 Q-8 -1 -9 1 Q-6 0 -5 2 Q-3 0 -1 1Z"/><ellipse cx="0" cy="0" rx="1.8" ry="2.6"/><path d="M-1.4 -2 l.2 -1.8 l.9 1.2z M1.4 -2 l-.2 -1.8 l-.9 1.2z"/>';
const LIGHT_PALS={
  twinkle:{c:['#ffd58a','#ff9fb0','#ffd58a','#9fe0bf'],h:['#ffd58a','#ffc2cc','#ffd58a','#c9f0dc']},
  spooky:{c:['#ff9a3c','#b38be8','#ff9a3c','#9be07a'],h:['#ffc08a','#d9c2f5','#ffc08a','#c9f0b8']}};
function pumpkinSVG(cx,by,w,h,face){
  const rx=w/2,ry=h/2,cy=by-ry,f=n=>n.toFixed(1);
  let s=`<g><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="#e2702a"/><ellipse cx="${f(cx-rx*.45)}" cy="${f(cy)}" rx="${f(rx*.52)}" ry="${f(ry*.96)}" fill="#f08a3c"/><ellipse cx="${f(cx+rx*.45)}" cy="${f(cy)}" rx="${f(rx*.52)}" ry="${f(ry*.96)}" fill="#f08a3c"/><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx*.4)}" ry="${f(ry)}" fill="#f59c4c"/><path d="M${f(cx)} ${f(cy-ry+1)} q-1 -4 2.4 -6" stroke="#5f7a3a" stroke-width="${f(Math.max(1.3,w*.08))}" fill="none" stroke-linecap="round"/>`;
  if(face)s+=`<g class="jackface" fill="#ffd36a"><path d="M${f(cx-rx*.56)} ${f(cy-ry*.12)} l${f(rx*.2)} ${f(-ry*.36)} l${f(rx*.2)} ${f(ry*.36)}z M${f(cx+rx*.16)} ${f(cy-ry*.12)} l${f(rx*.2)} ${f(-ry*.36)} l${f(rx*.2)} ${f(ry*.36)}z"/><path d="M${f(cx-rx*.58)} ${f(cy+ry*.2)} q${f(rx*.58)} ${f(ry*.52)} ${f(rx*1.16)} 0 q${f(-rx*.58)} ${f(ry*.16)} ${f(-rx*1.16)} 0z"/></g>`;
  return s+'</g>';
}
function treatBagsSVG(names){
  return names.slice(0,6).map((n,i)=>{const x=272+i*15.5,col=i%2?'#8e6bbf':'#f08a3c',dk=i%2?'#6f4f9e':'#d0672a';
    return `<g transform="translate(${x} 107)"><path d="M0,-8 v9" stroke="#a87650" stroke-width=".8"/><path d="M-5,2.6 h10 l1,13.4 h-12z" fill="${col}"/><path d="M-5,2.6 l1.6 -2.2 h6.8 l1.6 2.2z" fill="${dk}"/><rect x="-4.6" y="4.4" width="9.2" height="4.2" rx="1.2" fill="#fffaf4"/><text x="0" y="7.6" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="3" font-weight="600" fill="${dk}">${esc(n).slice(0,7)}</text><circle cx="-1.8" cy="11.6" r=".8" fill="#2e2a33"/><circle cx="1.8" cy="11.6" r=".8" fill="#2e2a33"/><path d="M-1.6 13.6 q1.6 1 3.2 0" stroke="#2e2a33" stroke-width=".6" fill="none"/></g>`}).join('');
}
function furnDefs(){
  const leaves=[[266,98,-30,'#e8762e'],[276,101,25,'#d9434f'],[286,103,-20,'#e9b44a'],[296,102,30,'#b5562e'],[306,100,-25,'#e8762e'],[316,99,20,'#e9b44a'],[326,99,-30,'#d9434f'],[336,98,25,'#e8762e'],[346,97,-20,'#b5562e'],[356,96,30,'#e9b44a']];
  const spokes=[[498,8],[500,22],[507,34],[518,42],[532,40]],hub=[528,10];
  return `
  <g id="d-astro"><ellipse cx="462" cy="238.6" rx="10" ry="2.2" fill="url(#shd)"/><rect x="456.6" y="228.6" width="4.6" height="9" rx="2.2" fill="#eceef3"/><rect x="462.8" y="228.6" width="4.6" height="9" rx="2.2" fill="#dfe2ea"/><rect x="456" y="235.4" width="5.6" height="2.8" rx="1.3" fill="#9aa3b5"/><rect x="462.4" y="235.4" width="5.6" height="2.8" rx="1.3" fill="#8b94a7"/><rect x="452.4" y="219.6" width="4.2" height="9.6" rx="2.1" fill="#e4e7ee"/><rect x="467.4" y="219.6" width="4.2" height="9.6" rx="2.1" fill="#d8dce5"/><rect x="455.2" y="218.6" width="13.6" height="12.4" rx="4.2" fill="#f5f6f9"/><rect x="458.6" y="221.6" width="6.8" height="4.4" rx="1" fill="#7d9ad1"/><circle cx="460.2" cy="223.8" r=".7" fill="#e8798f"/><circle cx="462" cy="223.8" r=".7" fill="#f2c46d"/><circle cx="463.8" cy="223.8" r=".7" fill="#9fe0bf"/><path d="M455.4 227.4 h13.2" stroke="#d6dae3" stroke-width=".8"/><circle cx="462" cy="212.6" r="7.8" fill="#f5f6f9"/><circle cx="462" cy="212.6" r="7.8" fill="none" stroke="#dfe2ea" stroke-width=".8"/><ellipse cx="462.6" cy="213" rx="5.6" ry="4.6" fill="#2b2f4a"/><path d="M459.2 210.8 q2 -2 5.2 -1.4" stroke="#8fb0e8" stroke-width="1" fill="none" stroke-linecap="round"/><circle class="projlens" cx="463.4" cy="214.2" r="1.5" fill="#bfe0ff"/><rect x="455.4" y="204.6" width="2" height="3.6" rx="1" fill="#dfe2ea"/><circle cx="456.4" cy="204.4" r="1.1" fill="#e8798f"/></g>
  <g id="d-bedbox"><ellipse cx="430" cy="277" rx="28" ry="4" fill="url(#shd)"/><rect x="408" y="257" width="44" height="9" fill="#9a6a42"/><path d="M406 266 H454 V277 H406Z" fill="#d4a373"/><path d="M406 266 H454 V268.4 H406Z" fill="#c18f5e"/><path d="M406 266 L397 259.5 L401 257 L409 263Z" fill="#e3b98b"/><path d="M454 266 L463 259 L460 256.6 L451 263Z" fill="#e3b98b"/><rect x="424" y="270" width="12" height="4.6" rx="1" fill="#f3e3c7"/><path d="M427 272.4 h6" stroke="#c18f5e" stroke-width=".7"/><path d="M412 268.5 l-3 7 M448 268.5 l3 7" stroke="#c18f5e" stroke-width=".6" opacity=".7"/></g>
  <g id="d-beddonut"><ellipse cx="430" cy="278" rx="31" ry="4.5" fill="url(#shd)"/><ellipse cx="430" cy="270.5" rx="28" ry="10.5" fill="#d8cdc3"/><ellipse cx="430" cy="269" rx="27" ry="9.6" fill="#efe7df"/><ellipse cx="430" cy="268" rx="17.5" ry="5.4" fill="#cdbfb2"/><ellipse cx="430" cy="269" rx="15.5" ry="4.3" fill="#e4d9ce"/><g fill="#fff" opacity=".75"><circle cx="408" cy="266" r="1.6"/><circle cx="416" cy="261.6" r="1.4"/><circle cx="428" cy="260" r="1.6"/><circle cx="441" cy="260.8" r="1.4"/><circle cx="452" cy="265" r="1.6"/><circle cx="420" cy="276.4" r="1.4"/><circle cx="438" cy="276.8" r="1.5"/></g></g>
  <g id="d-igloo"><ellipse cx="150" cy="282" rx="27" ry="4.5" fill="url(#shd)"/><path d="M126 281 Q123 249 150 246 Q177 249 174 281 Q150 285 126 281Z" fill="#a4bcdc"/><path d="M129 268 Q150 261 171 268 M127.5 257 Q150 250 172.5 257" stroke="#8ea8cc" stroke-width="1.1" fill="none"/><path d="M140.5 282 Q139.5 266 150 265 Q160.5 266 159.5 282Z" fill="#4a4258"/><path d="M138.5 282 Q137.5 263 150 262 Q162.5 263 161.5 282" stroke="#f3e3c7" stroke-width="1.6" fill="none"/><circle cx="150" cy="245.6" r="2.6" fill="#e8798f"/></g>
  <g id="d-tree2"><ellipse cx="510" cy="216" rx="30" ry="4" fill="url(#shd)"/><rect x="486" y="204" width="48" height="12" rx="6" fill="url(#plushG)"/><rect x="504" y="150" width="11" height="56" fill="url(#sisalG)"/><path d="M504 160 l11 -4 M504 168 l11 -4 M504 176 l11 -4 M504 184 l11 -4 M504 192 l11 -4 M504 200 l11 -4" stroke="#bf9864" stroke-width=".9"/><rect x="486" y="144" width="48" height="10" rx="5" fill="url(#plushG)"/><rect x="488" y="151" width="44" height="3" rx="1.5" fill="#b8987a"/><g class="swing"><path d="M530 153 V170" stroke="#8a6a50" stroke-width=".8"/><circle cx="530" cy="173" r="3.6" fill="#e8798f"/><circle cx="529" cy="172" r="1.2" fill="#f7c0ca"/></g></g>
  <g id="d-scratch"><ellipse cx="372" cy="267" rx="25" ry="3.6" fill="url(#shd)"/><path d="M350 266 Q351 252 361 253.5 Q372 258 383 252 Q393 248 394 266Z" fill="#d4a373"/><path d="M352.5 264 Q354 255.5 361.5 256.5 Q372 260.5 383 255 Q390.5 252 392 264" stroke="#b8865a" stroke-width="1" fill="none"/><path d="M356 266 v-9 M360.5 266 v-10 M365 266 v-8.4 M369.5 266 v-7.6 M374 266 v-8.4 M378.5 266 v-10 M383 266 v-11 M387.5 266 v-12" stroke="#c18f5e" stroke-width=".6"/><path d="M349.6 266 H394.4" stroke="#a4744a" stroke-width="1.4"/></g>
  <g id="d-cushion2"><path d="M401 127 q-2.4 -5 1.6 -8 q2 -3.4 6 -2.2 q3 -3 7 -1.2 q4 -2 7 0 q4 -2 7 0 q4 -2 7 .2 q4 -1.4 6.4 2 q4 2.4 2 9.2z" fill="#fbf6ee"/><path d="M403.5 125.6 q20 3 41 0" stroke="#e6dccf" stroke-width="1.2" fill="none"/><g fill="#efe6da"><circle cx="410" cy="121" r="1.2"/><circle cx="421" cy="120" r="1.2"/><circle cx="433" cy="120.4" r="1.2"/><circle cx="441" cy="121.6" r="1.1"/></g></g>
  <g id="d-rug2"><g transform="translate(300 271.6) scale(1 .3)">${[1,.82,.62,.42,.22].map((sc,i)=>`<path transform="translate(0 -32) scale(${sc}) translate(0 32)" d="M0 30 C-60 -10 -90 -40 -60 -70 C-35 -95 -5 -80 0 -55 C5 -80 35 -95 60 -70 C90 -40 60 -10 0 30Z" style="fill:var(--rg${i})"/>`).join('')}</g></g>
  <g id="d-lamp2"><ellipse cx="74" cy="205" rx="15" ry="3" fill="url(#shd)"/><ellipse cx="74" cy="203" rx="11" ry="3.4" fill="#4a3c46"/><ellipse cx="74" cy="201.6" rx="11" ry="2.6" fill="#5e4e58"/><path d="M74 201 V112 Q74 70 120 73" stroke="#c9a46a" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M107 82 Q120 63 133 82Z" fill="#f2c46d"/><path d="M110 80 Q120 67 130 80" stroke="#f7d68e" stroke-width="1.2" fill="none"/><ellipse cx="120" cy="82" rx="13" ry="2.2" fill="#ffe9b0"/></g>
  <g id="d-cactus"><ellipse cx="520" cy="298" rx="22" ry="3" fill="url(#shd)"/>
    <rect x="503.5" y="270" width="7" height="18" rx="3.5" fill="#7fae7b"/><path d="M504 279 h-3 q-2 0 -2 -2 v-5" stroke="#7fae7b" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M505.5 274 v12 M508.5 274 v12" stroke="#6a9a67" stroke-width=".5"/><path d="M500 287 H514 L512.6 297 H501.4Z" fill="#e8a083"/>
    <circle cx="521" cy="280" r="8" fill="#8fbe8a"/><path d="M516 276 q5 -4 10 0 M515 281 q6 -3 12 0" stroke="#78a874" stroke-width=".6" fill="none"/><circle cx="521" cy="271.6" r="2.2" fill="#f2a8bd"/><circle cx="521" cy="271.6" r=".8" fill="#f2c46d"/><path d="M512 286 H530 L528 297 H514Z" fill="#7d9ad1"/><rect x="511.4" y="285" width="19.2" height="3" rx="1.5" fill="#6d8ac1"/>
    <rect x="533" y="264" width="6" height="24" rx="3" fill="#6fa36c"/><path d="M539 275 h2.6 q2 0 2 -2 v-6" stroke="#6fa36c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M530 288 H542 L541 297 H531Z" fill="#f2c46d"/></g>
  <g id="d-art2"><rect x="124" y="38" width="68" height="52" rx="2" fill="url(#goldG)"/><rect x="129" y="43" width="58" height="42" fill="#f9e2dc"/><path d="M129 76 Q158 70 187 76 V85 H129Z" fill="#f2c9c1"/>
    <g transform="translate(145 68) scale(.62)">${headSVG('mamos',false)}</g><g transform="translate(171.5 70) rotate(8) scale(.56)">${headSVG('tux',false)}</g>
    <path d="M158 82 c-3 -2 -3 -4.6 -1.2 -4.6 c.6 0 1 .4 1.2 .9 c.2 -.5 .6 -.9 1.2 -.9 c1.8 0 1.8 2.6 -1.2 4.6z" fill="#e8798f"/><path d="M126 40 L190 40" stroke="#fff3c8" stroke-width=".8" opacity=".7"/></g>
  <g id="d-clock2"><circle cx="236" cy="64" r="13" fill="#a87650"/><circle cx="236" cy="64" r="11" fill="#fffaf4"/><g stroke="#a87650" stroke-width="1" stroke-linecap="round">${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,r1=i%3?9.2:8.2;return`<path d="M${(236+Math.sin(a)*r1).toFixed(2)} ${(64-Math.cos(a)*r1).toFixed(2)} L${(236+Math.sin(a)*10).toFixed(2)} ${(64-Math.cos(a)*10).toFixed(2)}"/>`}).join('')}</g><path class="ch" d="M236 64 V58.6" stroke="#4a3c46" stroke-width="1.6" stroke-linecap="round"/><path class="cm" d="M236 64 V56" stroke="#4a3c46" stroke-width="1" stroke-linecap="round"/><circle cx="236" cy="64" r="1.1" fill="#e8798f"/></g>
  <g id="d-pumpkins"><ellipse cx="52" cy="298" rx="46" ry="4" fill="url(#shd)"/><rect x="20" y="272" width="64" height="25" rx="4" fill="#e2c37a"/><rect x="20" y="272" width="64" height="5" rx="2.5" fill="#efd592"/><path d="M23 283 h58 M23 291 h58" stroke="#c9a65a" stroke-width=".8"/><path d="M30 278 l-2 4 M44 279 l2 4.6 M60 278 l-1 4.6 M74 279 l2 4 M36 286 l-1 4 M68 286 l2 4" stroke="#c9a65a" stroke-width=".7"/>
    ${pumpkinSVG(40,274,26,19)}${pumpkinSVG(66,274,23,18,true)}${pumpkinSVG(94,298,17,12)}${pumpkinSVG(10,298,14,10)}<g fill="#2e2a33" transform="translate(80 252) scale(.7) rotate(-12)">${BAT}</g></g>
  <g id="d-garland2"><path d="M260 96 Q285 106 311 99 T362 96" stroke="#8a6a50" stroke-width="1.1" fill="none"/>${leaves.map(([x,y,r,c])=>`<ellipse cx="${x}" cy="${y}" rx="3.8" ry="2" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('')}${pumpkinSVG(322,89.4,9.6,7.2)}${pumpkinSVG(312,89.4,6.4,5)}</g>
  <g id="d-wreath2"><circle cx="311" cy="50" r="15" fill="none" stroke="#3d3843" stroke-width="6.5"/><circle cx="311" cy="50" r="15" fill="none" stroke="#5b4f6b" stroke-width="2" stroke-dasharray="3 4"/><g fill="#f08a3c"><circle cx="299.5" cy="40" r="2.2"/><circle cx="324.5" cy="45" r="2"/><circle cx="297.5" cy="57" r="1.9"/><circle cx="321" cy="61" r="1.8"/></g><g fill="#a684d8"><circle cx="318" cy="36.4" r="1.6"/><circle cx="326" cy="54" r="1.6"/><circle cx="304" cy="63.6" r="1.4"/><circle cx="296.4" cy="48" r="1.5"/></g><path d="M311 63 l-6 6 l2 1 l4 -4 l4 4 l2 -1z" fill="#f08a3c"/><circle cx="311" cy="63" r="2.2" fill="#f5a35a"/><g fill="#2e2a33" transform="translate(311 34) scale(.9)">${BAT}</g></g>
  <g id="d-batsdecal" fill="#2e2a33" opacity=".88"><g transform="translate(393 46) scale(1.3) rotate(-8)">${BAT}</g><g transform="translate(456 48) scale(1.1) rotate(10)">${BAT}</g><g transform="translate(406 66) scale(.85) rotate(6)">${BAT}</g><g transform="translate(446 64) scale(.75) rotate(-12)">${BAT}</g></g>
  <g id="d-web"><g stroke="#f4f1f6" stroke-width=".55" fill="none" opacity=".95">${spokes.map(([x,y])=>`<path d="M${hub[0]} ${hub[1]} L${x} ${y}"/>`).join('')}${[.3,.55,.8].map(t=>`<path d="${spokes.map(([x,y],i)=>`${i?'L':'M'}${(hub[0]+(x-hub[0])*t).toFixed(1)} ${(hub[1]+(y-hub[1])*t).toFixed(1)}`).join(' ')}"/>`).join('')}</g><path d="M514 26 V36" stroke="#f4f1f6" stroke-width=".4"/><g fill="#2e2a33"><ellipse cx="514" cy="38.4" rx="2" ry="2.4"/><circle cx="514" cy="35.6" r="1.3"/><path d="M512 37 l-2.4 -1.6 M512 38.6 l-2.6 .2 M512 40 l-2.2 1.6 M516 37 l2.4 -1.6 M516 38.6 l2.6 .2 M516 40 l2.2 1.6" stroke="#2e2a33" stroke-width=".5"/></g></g>`;
}

/* ---------- catalog ---------- */
/* layer: rug | floor (sorted with the cats) | wall | ceil | fixed (one place) | none (worn by cats)
   home: anchor point the art is drawn around; y: allowed anchor rows when arranging */
const FURN=[
  {k:'rug',tab:'home',name:'Rug',desc:'Its colours follow the rug style in the Style tab.',layer:'rug',home:[300,262],y:[244,282],decor:1,vars:[
    {k:'round',name:'Round braided rug',price:50,def:'d-rug'},{k:'heart',name:'Heart rug',price:70,def:'d-rug2'}]},
  {k:'lamp',tab:'home',name:'Floor lamp',desc:'Warm light once it gets dark.',layer:'floor',home:[74,204],y:[200,228],decor:1,vars:[
    {k:'reading',name:'Reading lamp',price:65,def:'d-lamp',light:[4,-92]},{k:'arc',name:'Arc lamp',price:95,def:'d-lamp2',light:[46,-104]}]},
  {k:'shelf',tab:'home',name:'Bookshelf',layer:'floor',home:[36,203],y:[200,226],decor:1,vars:[
    {k:'books',name:'Oak bookshelf',price:90,def:'d-shelf'},{k:'white',name:'White bookshelf',price:110,def:'d-shelf2'},{k:'sage',name:'Sage bookshelf',price:130,def:'d-shelf3'}]},
  {k:'proj',tab:'home',name:'Star projector',desc:'A little astronaut who projects stars onto the ceiling. Tap him to switch it on or off.',layer:'floor',home:[462,238],y:[226,297],hit:'proj',decor:1,vars:[
    {k:'astro',name:'Astronaut star projector',price:450,def:'d-astro'}]},
  {k:'plant',tab:'home',name:'Floor plant',layer:'floor',home:[520,298],y:[232,298],decor:1,vars:[
    {k:'monstera',name:'Monstera',price:35,def:'d-plant'},{k:'cactus',name:'Cactus trio',price:30,def:'d-cactus'}]},
  {k:'hplant',tab:'home',name:'Hanging plant',layer:'ceil',home:[104,0],decor:1,vars:[
    {k:'pothos',name:'Hanging pothos',price:40,def:'d-hplant'}]},
  {k:'art',tab:'home',name:'Wall art',layer:'wall',home:[158,64],decor:1,vars:[
    {k:'sunset',name:'Sunset cat painting',price:70,def:'d-art'},{k:'portrait',name:'Mamos and Nami portrait',price:90,def:'d-art2'}]},
  {k:'clock',tab:'home',name:'Wall clock',desc:'Shows the real time.',layer:'wall',home:[236,64],decor:1,vars:[
    {k:'kitty',name:'Kitty clock',price:45,def:'d-clock'},{k:'wood',name:'Wooden clock',price:35,def:'d-clock2'}]},
  {k:'jar',tab:'home',name:'Coin jar',desc:'Coins collect here while you are away or watching TV mode. A bigger jar holds more.',layer:'fixed',noNone:1,vars:[
    {k:'small',name:'Little glass jar (150)',price:0},{k:'large',name:'Big glass jar (300)',price:120},{k:'cat',name:'Ceramic cat jar (600)',price:320}]},
  {k:'lights',tab:'home',name:'String lights',desc:'They glow in the evening.',layer:'fixed',decor:1,vars:[
    {k:'twinkle',name:'Twinkle lights',price:55,pal:'twinkle'},{k:'spooky',name:'Spooky lights',price:45,pal:'spooky',hol:'hall'}]},

  {k:'bed',tab:'cats',name:'Cat bed',desc:'Every bed is room for one more cat.',layer:'floor',home:[430,276],y:[236,297],spots:[{id:'bed',dx:0,dy:-5,sleep:1,top:1}],vars:[
    {k:'pink',name:'Pink cushion bed',price:60,room:1,def:'d-bed'},{k:'box',name:'Cardboard box',price:25,room:1,def:'d-bedbox',inside:1},{k:'donut',name:'Fluffy donut bed',price:80,room:1,def:'d-beddonut'}]},
  {k:'bed2',tab:'cats',name:'Second cat bed',desc:'Another bed, so two cats can nap at once. Room for one more cat.',start:[322,292],layer:'floor',home:[430,276],y:[236,297],spots:[{id:'bed2',dx:0,dy:-5,sleep:1,top:1}],vars:[
    {k:'pink',name:'Pink cushion bed',price:60,room:1,def:'d-bed'},{k:'box',name:'Cardboard box',price:25,room:1,def:'d-bedbox',inside:1},{k:'donut',name:'Fluffy donut bed',price:80,room:1,def:'d-beddonut'}]},
  {k:'nook',tab:'cats',name:'Cosy nook',desc:'Room for one more cat.',layer:'floor',home:[150,281],y:[236,297],spots:[{id:'basket',dx:0,dy:-6,sleep:1,top:1}],vars:[
    {k:'basket',name:'Blanket basket',price:30,room:1,def:'d-basket'},{k:'igloo',name:'Felt cat cave',price:70,room:1,def:'d-igloo',inside:1}]},
  {k:'pouf',tab:'cats',name:'Pouf',desc:'A squishy nap spot. Room for one more cat.',layer:'floor',home:[190,249],y:[232,297],spots:[{id:'pouf',dx:0,dy:-21,elev:1,base:[22,-1],sleep:1}],vars:[
    {k:'knit',name:'Knitted pouf',price:40,room:1,def:'d-pouf'},{k:'velvet',name:'Pink knit pouf',price:55,room:1,def:'d-pouf2'},{k:'plush',name:'Velvet pouf',price:75,room:1,def:'d-pouf3'}]},
  {k:'tree',tab:'cats',name:'Cat tree',desc:'Perches for proud cats, and a toy too.',layer:'floor',home:[510,216],y:[208,240],spots:[{id:'p1',dx:-1,dy:-71,elev:1,base:[-14,12]},{id:'p2',dx:1,dy:-119,elev:1,via:'p1',sleep:1}],vars:[
    {k:'tall',name:'Tall cat tree',price:140,room:2,toy:1,def:'d-tree'},{k:'small',name:'Little cat tree',price:70,room:1,toy:1,def:'d-tree2',spots:['p1']}]},
  {k:'post',tab:'cats',name:'Scratcher',desc:'A toy cats love.',layer:'floor',home:[372,266],y:[236,297],spots:[{id:'post',dx:22,dy:-2}],vars:[
    {k:'sisal',name:'Scratching post',price:45,toy:1,def:'d-post'},{k:'card',name:'Cardboard scratcher',price:25,toy:1,def:'d-scratch'}]},
  {k:'tunnel',tab:'cats',name:'Tunnel',desc:'Cats zoom straight through it.',layer:'floor',home:[272,230],y:[228,297],vars:[
    {k:'blue',name:'Crinkle tunnel',price:55,toy:1,def:'d-tunnel'},{k:'lilac',name:'Lilac tunnel',price:65,toy:1,def:'d-tunnel2'}]},
  {k:'cushion',tab:'cats',name:'Window seat',desc:'A snow-watching seat. Room for one more cat.',layer:'fixed',vars:[
    {k:'lav',name:'Lavender cushion',price:50,room:1,def:'d-cushion'},{k:'fluffy',name:'Sheepskin cushion',price:65,room:1,def:'d-cushion2'}]},
  {k:'feeder',tab:'cats',name:'Bird feeder',desc:'Birds visit and the cats stare.',layer:'fixed',vars:[
    {k:'wood',name:'Bird feeder',price:60,toy:1,def:'d-feeder'}]},
  {k:'litter3',tab:'cats',req:'litter2',name:'Third litter box',desc:'For a busy home: three boxes keep up to 6 cats happy.',layer:'floor',origin:1,home:[300,296],y:[238,296],vars:[
    {k:'tray',name:'Litter box',price:70}]},
  {k:'litter2',tab:'cats',name:'Second litter box',desc:'Each box serves about 2 cats.',layer:'floor',origin:1,home:[112,292],y:[238,296],vars:[
    {k:'tray',name:'Litter box',price:50}]},

  {k:'xtree',tab:'hol',name:'Big decoration',layer:'floor',home:[52,297],y:[240,298],hit:'deco',spots:[{id:'treehide',dx:10,dy:-41}],vars:[
    {k:'xmas',name:'Christmas tree',price:60,hol:'xmas',def:'d-xtree',hole:[4,-61,56,76]},{k:'pumpkins',name:'Pumpkin pile',price:50,hol:'hall',def:'d-pumpkins',hole:[14,-26,52,40]}]},
  {k:'orn',tab:'hol',name:'Tree decorations',desc:'Add as many as you like. They go on the Christmas tree.',layer:'none',multi:1,vars:[
    {k:'baubles',name:'Baubles and star',price:20,def:'d-orn-baubles'},{k:'lights',name:'Tree lights',price:30,def:'d-orn-lights'},{k:'gifts',name:'Presents',price:40,def:'d-orn-gifts'}]},
  {k:'wreath',tab:'hol',name:'Wreath',layer:'wall',home:[311,50],vars:[
    {k:'xmas',name:'Christmas wreath',price:35,hol:'xmas',def:'d-wreath'},{k:'bats',name:'Bat wreath',price:35,hol:'hall',def:'d-wreath2'}]},
  {k:'mantel',tab:'hol',name:'Mantel garland',layer:'fixed',vars:[
    {k:'pine',name:'Pine garland',price:30,hol:'xmas',def:'d-garland'},{k:'autumn',name:'Autumn leaves',price:30,hol:'hall',def:'d-garland2'}]},
  {k:'stockings',tab:'hol',name:'On the mantel hooks',desc:'One for each cat, with their names.',layer:'fixed',vars:[
    {k:'xmas',name:'Stockings',price:25,hol:'xmas'},{k:'bags',name:'Treat bags',price:25,hol:'hall'}]},
  {k:'windeco',tab:'hol',name:'Window decals',layer:'fixed',vars:[
    {k:'flakes',name:'Paper snowflakes',price:15,hol:'xmas',def:'d-flakes'},{k:'bats',name:'Paper bats',price:15,hol:'hall',def:'d-batsdecal'}]},
  {k:'web',tab:'hol',name:'Curtain rod',layer:'fixed',vars:[
    {k:'web',name:'Spider web',price:15,hol:'hall',def:'d-web'}]},
  {k:'hats',tab:'hol',name:'Cat hats',desc:'Tiny hats for every cat. They tolerate it.',layer:'none',vars:[
    {k:'santa',name:'Santa hats',price:20,hol:'xmas'},{k:'witch',name:'Witch hats',price:20,hol:'hall'}]},

  {k:'litter1',hidden:1,noNone:1,layer:'floor',origin:1,home:[470,291],y:[238,296],vars:[{k:'tray',name:'Litter box',price:0}]},
  {k:'bowl2',tab:'cats',name:'Second food bowl',desc:'Two cats can eat at once, and it holds one more meal per cat.',layer:'floor',origin:1,home:[252,292],y:[240,296],vars:[{k:'bowl',name:'Food bowl',price:40}]},
  {k:'bowl',tab:'cats',noNone:1,name:'Food bowl',desc:'The automatic feeder holds 3 meals per cat, so they can eat by themselves while you are away.',layer:'floor',origin:1,home:[214,286],y:[240,296],vars:[{k:'bowl',name:'Food bowl',price:0},{k:'auto',name:'Automatic feeder',price:180}]}];
const HOLIDAYS=[{k:'xmas',name:'Christmas'},{k:'hall',name:'Halloween'}];
const FCAT=k=>FURN.find(f=>f.k===k), fvar=(k,v)=>FCAT(k)?.vars.find(x=>x.k===v);
const placed=k=>{const f=S.furn[k];return f&&f.v&&f.v!=='none'?fvar(k,f.v):null};
const has=k=>!!placed(k);
const hatType=()=>placed('hats')?.k||null;
function setFurn(k,v){const c=FCAT(k),f=S.furn[k],st=c.start||c.home;if(f)f.v=v;else S.furn[k]={v,x:st?st[0]:0,y:st?st[1]:0}}
const roomOf=(k,v)=>(v&&v!=='none'?fvar(k,v)?.room||0:0);
const furnRoom=()=>FURN.reduce((n,c)=>n+(placed(c.k)?.room||0),0);

/* ---------- art setup ---------- */
const DEFHTML={},DEFBB={};
function initRoomArt(){
  const defs=document.querySelector('#scene defs');defs.insertAdjacentHTML('beforeend',furnDefs());
  const recolor=(src,id,map,strip,extra='')=>{let h=document.getElementById(src).innerHTML;for(const[a,b]of map)h=h.split(a).join(b);if(strip)h=h.replace(strip,'');h+=extra;defs.insertAdjacentHTML('beforeend',`<g id="${id}">${h}</g>`)};
  recolor('d-pouf','d-pouf2',[['#f2c46d','#eaa1b4'],['#f7d68e','#f5c1ce'],['#d9a94a','#cf8197']]);
  recolor('d-pouf','d-pouf3',[['#f2c46d','#4f8f86'],['#f7d68e','#6fb0a5'],['#d9a94a','#3f7a72']],/<path[^>]*url\(#kn\)[^>]*>(<\/path>)?/g,'<path d="M176 236 Q180 232 188 232" stroke="#a9ddd3" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="190" cy="231" r="1.4" fill="#3f7a72"/>');
  const noPlant=/<path d="M40 92[^>]*>(<\/path>)?|<g fill="#6fae7b">.*?<\/g>|<path d="M58 86[^>]*>(<\/path>)?|<g fill="#7fbf8a">.*?<\/g>/g;
  recolor('d-shelf','d-shelf2',[['url(#woodH)','#f4efe8'],['#7f5537','#e3d9cc'],['#b98258','#fffdf8'],['#a0704a','#e8dfd3']],noPlant,'<g><ellipse cx="25" cy="88.6" rx="6" ry="4" fill="#fbfaf7" stroke="#ddd6cc" stroke-width=".6"/><circle cx="29.6" cy="83.4" r="3.4" fill="#fbfaf7" stroke="#ddd6cc" stroke-width=".6"/><path d="M27.4 81 l.4 -3 1.8 2z M31.8 81 l-.4 -3 -1.8 2z" fill="#fbfaf7" stroke="#ddd6cc" stroke-width=".5"/><path d="M19.4 88 q-4 -1 -3 -5" stroke="#ddd6cc" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="28.6" cy="83.2" r=".45" fill="#8a7f78"/><circle cx="31" cy="83.2" r=".45" fill="#8a7f78"/><rect x="44" y="84" width="9" height="8" rx="1.6" fill="#f3d9c9" opacity=".9"/><path class="candle" d="M48.5 78.6 q-1.8 3 0 5 q1.8 -2 0 -5z" fill="#ffc35a"/></g>');
  recolor('d-shelf','d-shelf3',[['url(#woodH)','#8fb39e'],['#7f5537','#5f8571'],['#b98258','#a9c9b6'],['#a0704a','#7ea18c']],noPlant,'<g><path d="M18 91 h12 M24 91 v-3" stroke="#a87650" stroke-width="1.4" stroke-linecap="round"/><path d="M17.4 80 a6.8 6.8 0 0 0 13.2 3" stroke="#c9a46a" stroke-width="1" fill="none"/><circle cx="24" cy="81" r="6" fill="#7d9ad1"/><path d="M20 78 q2 -2 4 0 q1 2 -1 3 q-3 0 -3 -3z M25.4 82 q2 -1 3 1 q-1 2.6 -3 1.4z" fill="#9cc9a4"/><rect x="40" y="88" width="16" height="4" rx="1" fill="#e8798f"/><rect x="41" y="84.4" width="14" height="3.6" rx="1" fill="#f2c46d"/><rect x="42.4" y="81" width="12" height="3.4" rx="1" fill="#fffaf4"/></g>');
  recolor('d-tunnel','d-tunnel2',[['#8fb9d6','#d9b8ea'],['#6f9cbf','#b993d4'],['#7fabcc','#c9a4de']]);
  $('#L-wall').insertAdjacentHTML('afterend','<g id="L-web"></g>');
  const m=document.createElementNS(NS,'svg');m.setAttribute('style','position:fixed;left:0;top:0;width:10px;height:10px;opacity:0;pointer-events:none');m.setAttribute('viewBox','0 0 540 300');document.body.appendChild(m);
  for(const c of FURN)for(const v of c.vars)if(v.def&&!DEFHTML[v.def]){const d=document.getElementById(v.def);if(!d)continue;{const at=[...d.attributes].filter(a=>a.name!=='id').map(a=>`${a.name}="${a.value}"`).join(' ');DEFHTML[v.def]=at?`<g ${at}>${d.innerHTML}</g>`:d.innerHTML}
    m.innerHTML=`<use href="#${v.def}"/>`;try{const b=m.firstChild.getBBox();DEFBB[v.def]=[b.x,b.y,b.width,b.height]}catch(e){DEFBB[v.def]=[0,0,540,300]}}
  m.remove();
}

/* ---------- rendering ---------- */
const SLOTS={};
/* items a cat can be inside: the back part sits behind the cat, the front part in front of it */
const SPLITS={
  box:{b:'<ellipse cx="430" cy="277" rx="28" ry="4" fill="url(#shd)"/><rect x="408" y="257" width="44" height="9" fill="#9a6a42"/><rect x="408" y="262" width="44" height="4" fill="#7a5131"/>',
       f:'<path d="M406 266 H454 V277 H406Z" fill="#d4a373"/><path d="M406 266 H454 V268.4 H406Z" fill="#c18f5e"/><path d="M406 266 L397 259.5 L401 257 L409 263Z" fill="#e3b98b"/><path d="M454 266 L463 259 L460 256.6 L451 263Z" fill="#e3b98b"/><rect x="424" y="270" width="12" height="4.6" rx="1" fill="#f3e3c7"/><path d="M427 272.4 h6" stroke="#c18f5e" stroke-width=".7"/><path d="M412 268.5 l-3 7 M448 268.5 l3 7" stroke="#c18f5e" stroke-width=".6" opacity=".7"/>'},
  igloo:{b:'<ellipse cx="150" cy="282" rx="27" ry="4.5" fill="url(#shd)"/><path d="M128 281 Q126 252 150 249 Q174 252 172 281Z" fill="#3e3650"/>',
       f:'<path fill-rule="evenodd" d="M126 281 Q123 249 150 246 Q177 249 174 281 Q150 285 126 281Z M140.5 282 Q139.5 266 150 265 Q160.5 266 159.5 282Z" fill="#a4bcdc"/><path d="M129 268 Q134 266.4 139.4 265.8 M160.6 265.8 Q166 266.4 171 268 M127.5 257 Q150 250 172.5 257" stroke="#8ea8cc" stroke-width="1.1" fill="none"/><path d="M138.5 282 Q137.5 263 150 262 Q162.5 263 161.5 282" stroke="#f3e3c7" stroke-width="1.6" fill="none"/><circle cx="150" cy="245.6" r="2.6" fill="#e8798f"/>'}};
function splitOf(c,v){if(c.k==='litter1'||c.k==='litter2'||c.k==='litter3'){const i={litter1:0,litter2:1,litter3:2}[c.k];return{b:litterSVG(S.litter[i]||{dirt:0,tier:'basic'},i),f:litterFront(i)}}if((c.k==='bed'||c.k==='bed2'||c.k==='nook')&&v&&SPLITS[v.k])return SPLITS[v.k];return null}
function slotHTML(c,v){
  if(c.k==='litter1'||c.k==='litter2'||c.k==='litter3'){const i={litter1:0,litter2:1,litter3:2}[c.k];return litterSVG(S.litter[i]||{dirt:0,tier:'basic'},i)}
  if(c.k==='bowl')return v.k==='auto'?FEEDER_SVG:BOWL_SVG;
  if(c.k==='bowl2')return BOWL_SVG.replace(' id="kib"',' class="kib2"');
  if(c.k==='xtree'&&v.k==='xmas')return DEFHTML[v.def]+FCAT('orn').vars.filter(o=>S.orn?.[o.k]).map(o=>DEFHTML[o.def]).join('');
  return DEFHTML[v.def]||'';
}
function placeSlot(c,el){
  const f=S.furn[c.k],o=c.origin?[0,0]:c.home,s=SLOTS[c.k],fr=s&&s.fr;if(s)el=s.el;const tf=`translate(${(f.x-o[0]).toFixed(1)} ${(f.y-o[1]).toFixed(1)})`;
  setA(el,'transform',tf);const dy=String(fr?f.y-14:f.y);if(el.dataset.y!==dy)el.dataset.y=dy;
  if(fr){setA(fr,'transform',tf);const fy=String(f.y+.5);if(fr.dataset.y!==fy)fr.dataset.y=fy}
  const parent=c.layer==='rug'?$('#L-rug'):c.layer==='wall'||c.layer==='ceil'?$('#L-wall'):f.y<=222?$('#L-back'):catsG;
  if(el.parentNode!==parent)parent.appendChild(el);if(fr&&fr.parentNode!==parent)parent.appendChild(fr);
  if(parent.id==='L-back'){const ch=[...parent.children],so=[...ch].sort((a,b)=>a.dataset.y-b.dataset.y);if(so.some((e,i)=>e!==ch[i]))so.forEach(e=>parent.appendChild(e))}
}
function renderFurniture(){
  for(const c of FURN){
    const v=placed(c.k),cur=SLOTS[c.k];
    if(c.layer==='fixed'||c.layer==='none')continue;
    const key=v?v.k+(c.k==='xtree'?Object.keys(S.orn||{}).filter(o=>S.orn[o]).join():''):'';
    if(!v){if(cur){cur.el.remove();cur.fr&&cur.fr.remove();delete SLOTS[c.k]}continue}
    const sp=splitOf(c,v);
    if(!cur||cur.v!==key){if(cur){cur.el.remove();cur.fr&&cur.fr.remove()}const mk=()=>{const el=document.createElementNS(NS,'g');el.setAttribute('class','slot'+(c.hit?' hit':''));el.dataset.mov=c.k;if(c.hit)el.dataset.hit=c.hit;return el};const el=mk();{const h=sp?sp.b:slotHTML(c,v);el._h=h;el.innerHTML=h}SLOTS[c.k]={el,v:key};if(sp){const fr=mk();fr._h=sp.f;fr.innerHTML=sp.f;SLOTS[c.k].fr=fr}}
    else if(c.origin){const h=sp?sp.b:slotHTML(c,v);if(cur.el._h!==h){cur.el._h=h;cur.el.innerHTML=h;cur.bb=null}if(sp&&cur.fr&&cur.fr._h!==sp.f){cur.fr._h=sp.f;cur.fr.innerHTML=sp.f}}
    placeSlot(c,SLOTS[c.k].el);
  }
  const fx=(k,id)=>{const v=placed(k);setHTML($(id),v?DEFHTML[v.def]||'':'')};
  fx('cushion','#L-cushion');fx('mantel','#L-mantel');fx('windeco','#L-windeco');fx('web','#L-web');
  $('#f-feeder').style.display=has('feeder')?'':'none';
  const st=placed('stockings'),names=S.cats.map(c=>c.name);setHTML($('#x-stockings'),!st?'':st.k==='bags'?treatBagsSVG(names):stockingsSVG(names));
  buildLights(placed('lights'));
  const xt=placed('xtree'),th=$('#treehole');
  if(xt&&xt.hole){const f=S.furn.xtree;th.style.display='';setA(th,'cx',f.x+xt.hole[0]);setA(th,'cy',f.y+xt.hole[1]);setA(th,'rx',xt.hole[2]);setA(th,'ry',xt.hole[3])}else th.style.display='none';
  const lp=placed('lamp');
  if(lp){const f=S.furn.lamp,lx=f.x+lp.light[0],ly=f.y+lp.light[1];setA($('#lamphole'),'cx',lx);setA($('#lamphole'),'cy',ly);const g=$('#lampG');setA(g,'cx',lx);setA(g,'cy',ly)}
  const pj=placed('proj'),mode=S.projMode??2,on=pj&&mode>0,sky=$('#projsky');
  sky.style.display=on?'':'none';$('#projhole').style.display=on?'':'none';
  if(on){const f=S.furn.proj,lx=f.x+1.4,ly=f.y-23.8;if(!sky.dataset.built){sky.innerHTML=projSkySVG();sky.dataset.built=1}
    setA($('#projbeam'),'points',`${lx},${ly} ${lx-190},-44 ${lx+190},-44`);sky.querySelector('.neb').style.display=mode===2?'':'none';setA($('#projhole'),'cx',lx);setA($('#projhole'),'cy',ly-8)}
  rebuildSpots();
}
function projSkySVG(){
  const C=[ /* little constellations: [x,y] stars and the lines that join them */
    {p:[[30,22],[44,14],[58,20],[70,12],[84,18]],l:[[0,1],[1,2],[2,3],[3,4]]},
    {p:[[120,40],[132,30],[146,36],[150,50],[138,58],[124,52]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]]},
    {p:[[205,10],[214,4],[222,10],[230,4],[238,10],[230,24],[214,24],[222,32]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,7],[7,6],[6,0]]},
    {p:[[300,30],[310,22],[320,30],[310,44]],l:[[0,1],[1,2],[2,3],[3,0]]},
    {p:[[360,8],[372,16],[386,12],[398,22],[412,18],[420,30],[408,36]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]]},
    {p:[[470,40],[478,28],[486,38],[494,28],[502,40],[486,52]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]]},
    {p:[[90,-30],[104,-40],[118,-34],[130,-46]],l:[[0,1],[1,2],[2,3]]},{p:[[330,-36],[344,-48],[358,-38],[350,-24],[336,-24]],l:[[0,1],[1,2],[2,3],[3,4],[4,0]]}];
  let st='',ln='';C.forEach((c,ci)=>{c.l.forEach(([a,b])=>ln+=`<path d="M${c.p[a][0]} ${c.p[a][1]} L${c.p[b][0]} ${c.p[b][1]}"/>`);c.p.forEach(([x,y],i)=>st+=`<circle class="pstar" cx="${x}" cy="${y}" r="${(i%3?1:1.5)}" style="animation-delay:-${((ci*7+i*3)%9)/3}s"/>`)});
  let dust='';for(let i=0;i<90;i++)dust+=`<circle cx="${((i*97)%580-20).toFixed(0)}" cy="${((i*53)%110-70).toFixed(0)}" r="${(.4+(i%4)*.18).toFixed(2)}"/>`;
  const NB=[[90,10,92,34,-10,'#ff4fa3',11,0],[205,-2,110,32,8,'#8a5cff',14,-3],[320,18,80,38,-20,'#2fc6ff',9,-6],[432,4,100,32,12,'#ff7a4a',13,-2],[528,16,70,30,-5,'#a64dff',10,-8],[150,34,70,22,25,'#3dffc4',12,-5],[384,38,80,24,-15,'#ff4fd0',15,-9],[262,-20,130,30,0,'#5a7bff',16,-4],[40,-14,80,26,10,'#2fc6ff',13,-7],[480,-22,90,26,-8,'#ff4fa3',12,-1]];
  const W=[[120,6,'#ff8fd0',4.2,0],[250,16,'#a58bff',3.4,-1.2],[350,0,'#7fe0ff',5,-2.5],[470,12,'#ffb08a',3.8,-.6],[60,22,'#7fffd8',4.6,-3],[300,-10,'#b9a0ff',5.4,-1.8]];
  const grads=NB.map(([, , , , ,c],i)=>`<radialGradient id="nbg${i}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".45" stop-color="${c}" stop-opacity=".4"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('');
  const neb=NB.map(([x,y,rx,ry,r,c,d,dl],i)=>`<g transform="translate(${x} ${y}) rotate(${r})"><ellipse class="nb" rx="${rx}" ry="${ry}" fill="url(#nbg${i})" style="--d:${d}s;--dl:${dl}s"/><ellipse class="nb nb2" cx="${(rx*.3).toFixed(0)}" cy="${(-ry*.2).toFixed(0)}" rx="${(rx*.55).toFixed(0)}" ry="${(ry*.7).toFixed(0)}" fill="url(#nbg${(i+3)%NB.length})" style="--d:${(d*.7).toFixed(1)}s;--dl:${dl-2}s"/></g>`).join('')
    +W.map(([x,y,c,d,dl],i)=>`<ellipse class="nbw" cx="${x}" cy="${y}" rx="34" ry="9" fill="url(#nbg${(i*3+1)%NB.length})" style="--d:${d}s;--dl:${dl}s"/>`).join('');
  return `<defs>${grads}</defs><polygon id="projbeam" points="0,0 0,0 0,0" fill="url(#beamProj)"/><g class="neb">${neb}</g><g transform="translate(0 -16)"><g class="psky"><g fill="#cfe4ff" opacity=".55">${dust}</g><g stroke="#bcd8ff" stroke-width=".5" opacity=".55">${ln}</g><g fill="#f1f7ff">${st}</g><circle cx="262" cy="26" r="7" fill="#f6edd4" opacity=".85"/><circle cx="265" cy="24" r="6.4" fill="#1d2140" opacity=".5"/><g transform="translate(440 10)"><circle r="4.6" fill="#f2b8c6" opacity=".8"/><ellipse rx="8" ry="2" fill="none" stroke="#f7d264" stroke-width=".8" opacity=".8" transform="rotate(-18)"/></g></g></g>`;
}
let builtLights='';
function buildLights(v){
  const g=$('#f-lights'),key=v?v.pal:'';if(key===builtLights)return;builtLights=key;if(!v){g.innerHTML='';return}
  const P=LIGHT_PALS[v.pal];let d='M-160 18 Q-120 32 -80 20';for(let x=0;x<=720;x+=80)d+=` T${x} ${x===720?18:20}`;
  let h='',b='',i=0;for(let x=-140;x<=700;x+=40,i++){const y=i%2?23:25;h+=`<circle class="halo" cx="${x}" cy="${y}" r="7" fill="${P.h[i%4]}"/>`;b+=`<circle class="bulb" cx="${x}" cy="${y}" r="2.6" fill="${P.c[i%4]}"/>`}
  g.innerHTML=`<path d="${d}" stroke="#6b5a52" stroke-width="1" fill="none"/><g>${h}</g><g>${b}</g>`;
}

/* ---------- cat spots that come from furniture ---------- */
const DYN=[];let TUN=null;
function rebuildSpots(){
  DYN.forEach(k=>delete SP[k]);DYN.length=0;
  for(const c of FURN){const v=placed(c.k);if(!v||!c.spots)continue;const f=S.furn[c.k];
    for(const s of c.spots){if(v.spots&&!v.spots.includes(s.id))continue;
      const sp={x:f.x+s.dx,y:f.y+s.dy,cat:c.k};if(s.sleep)sp.sleep=1;
      if(s.elev){sp.elev=1;if(s.via)sp.via=s.via;else sp.base=[f.x+s.base[0],f.y+s.base[1]]}
      if(s.top&&!v.inside)sp.topKey=f.y+.5;
      SP[s.id]=sp;DYN.push(s.id)}}
  const t=S.furn.tunnel;TUN=has('tunnel')?{in:[t.x-44,t.y-6],out:[t.x+42,t.y]}:null;
  BOWL.x=S.furn.bowl.x;BOWL.y=S.furn.bowl.y;if(S.furn.bowl2){BOWL2.x=S.furn.bowl2.x;BOWL2.y=S.furn.bowl2.y}
  LITTER_POS[0].x=S.furn.litter1.x;LITTER_POS[0].y=S.furn.litter1.y;
  const l2=S.furn.litter2||{x:112,y:292};LITTER_POS[1].x=l2.x;LITTER_POS[1].y=l2.y;const l3=S.furn.litter3||{x:300,y:296};LITTER_POS[2].x=l3.x;LITTER_POS[2].y=l3.y;
}
/* cats that were on or heading to furniture that changed */
function kickCats(k){
  for(const a of A.values()){
    const bad=key=>key&&(!SP[key]||SP[key].cat===k);
    if(!(bad(a.on)||bad(a.spot)||(a.state==='jump'&&a.j&&bad(a.j.on))||(k==='tunnel'&&a.state==='tunnel')))continue;
    if(a.state==='drag'||a.state==='lap')continue;
    a.el.classList.remove('hidden','run');a.path=[];a.then=null;a.after=null;a.on=null;a.spot=null;a.top=null;
    a.y=clamp(Math.max(a.y,236),236,292);a.state='sit';a.timer=rand(.5,2);setPose(a,'sit',true);
  }
}

/* ---------- holidays ---------- */
function decorateFor(h){
  const put=[],missing=[];
  for(const c of FURN){
    if(c.multi||!c.vars.some(v=>v.hol))continue;
    const target=h&&c.vars.find(v=>v.hol===h&&S.fown[c.k]?.[v.k]);
    if(target){setFurn(c.k,target.k);put.push(target.name);continue}
    if(h){const want=c.vars.find(v=>v.hol===h);if(want)missing.push(want.name)}
    const cur=placed(c.k);if(cur&&cur.hol){const neutral=c.vars.find(v=>!v.hol&&S.fown[c.k]?.[v.k]);setFurn(c.k,neutral?neutral.k:'none')}
  }
  {const G=S.garden;if(G&&G.deco){let ch=0;for(const k in G.deco){const want=h==='xmas'?'on':'off';if(G.deco[k]!==want){G.deco[k]=want;ch=1}if(want==='on')put.push(GDECO[k].name)}if(ch&&typeof renderGarden==='function'&&typeof inGarden!=='undefined'&&inGarden)renderGarden(true)}}
  rebuildSpots();FURN.forEach(c=>kickCats(c.k));
  return{put,missing};
}

/* ---------- shop pieces ---------- */
const NONE_SW='<svg class="sws" viewBox="0 0 28 28"><circle cx="14" cy="14" r="10" fill="none" stroke="#cdb9b0" stroke-width="2"/><path d="M8 20 L20 8" stroke="#cdb9b0" stroke-width="2" stroke-linecap="round"/></svg>';
function furnSwatch(c,v){
  if(c.k==='orn'&&DEFBB['d-xtree']){const[x,y,w,h]=DEFBB['d-xtree'],q=Math.max(w,h)+6;return`<svg class="sws" viewBox="${(x+w/2-q/2).toFixed(1)} ${(y+h/2-q/2).toFixed(1)} ${q.toFixed(1)} ${q.toFixed(1)}"><use href="#d-xtree" opacity=".55"/><use href="#${v.def}"/></svg>`}
  if(v.def&&DEFBB[v.def]){const[x,y,w,h]=DEFBB[v.def],s=Math.max(w,h)+6;return`<svg class="sws" viewBox="${(x+w/2-s/2).toFixed(1)} ${(y+h/2-s/2).toFixed(1)} ${s.toFixed(1)} ${s.toFixed(1)}"><use href="#${v.def}"/></svg>`}
  if(c.k==='jar')return`<svg class="sws" viewBox="306 60 34 34">${(()=>{const sv=S.furn.jar;S.furn.jar={v:v.k};const j=S.jar;S.jar=jarCap()*.6;jarDrawn=-1;renderJar(true);const h=$('#L-jar').innerHTML;S.furn.jar=sv;S.jar=j;jarDrawn=-1;renderJar(true);return h.replace(/data-hit="jar"/,'')})()}</svg>`;
  if(c.k==='bowl2')return`<svg class="sws" viewBox="-21 -40 42 46">${BOWL_SVG.replace(/ id="[^"]*"/g,'').replace(/ style="display:none"/g,'').replace(/ data-hit="feed"/g,'')}</svg>`;
  if(c.k==='bowl')return`<svg class="sws" viewBox="-21 -40 42 46">${(v.k==='auto'?FEEDER_SVG:BOWL_SVG).replace(/ id="[^"]*"/g,'').replace(/ style="display:none"/g,'').replace(/ data-hit="feed"/g,'')}</svg>`;
  if(c.k==='litter2'||c.k==='litter3')return`<svg class="sws" viewBox="-24 -30 50 40">${litterSVG({dirt:0,tier:'basic'},9,1)}</svg>`;
  if(c.k==='lights'){const P=LIGHT_PALS[v.pal];return`<svg class="sws" viewBox="0 0 28 28"><path d="M1 10 Q7 16 14 11 T27 10" stroke="#6b5a52" fill="none"/>${[4,10,16,22].map((x,i)=>`<circle cx="${x}" cy="${i%2?12:13.5}" r="4" fill="${P.h[i]}" opacity=".5"/><circle cx="${x}" cy="${i%2?12:13.5}" r="2.2" fill="${P.c[i]}"/>`).join('')}</svg>`}
  if(c.k==='stockings')return`<svg class="sws" viewBox="264 96 34 34">${v.k==='bags'?treatBagsSVG(['Mamos','Nami']):stockingsSVG(['Mamos','Nami'])}</svg>`;
  if(c.k==='hats')return`<svg class="sws" viewBox="-26 -54 52 52">${headSVG('mamos',false,v.k)}</svg>`;
  return NONE_SW;
}
function furnShopHTML(tab){
  let h=`<div class="arrrow"><button class="sm" data-act="arrange">Arrange room</button><span class="note">Drag your things to new spots.</span></div>`;
  if(tab==='hol')h+=`<h3>Decorate for…</h3><div class="row2 wrap">${HOLIDAYS.map(x=>`<button class="sm" data-holiday="${x.k}">${x.name}</button>`).join('')}<button class="sm ghost" data-holiday="">No holiday</button></div><p class="note">Puts out every decoration you own for that holiday and packs the others away.</p>`;
  h+=`<p class="note">Tap something you're using to put it away.</p>`;
  for(const c of FURN.filter(c=>c.tab===tab&&!c.hidden&&(!c.req||has(c.req)))){
    const vars=[...c.vars].sort((a,b)=>a.price-b.price);
    if(c.multi){
      const tree=placed('xtree')?.k==='xmas';
      h+=`<h3>${c.name}</h3><p class="note">${tree?c.desc:'You need the Christmas tree first.'}</p><div class="styles">`;
      for(const v of vars){const own=S.fown[c.k]?.[v.k],on=!!S.orn?.[v.k];
        h+=`<button class="stl ${on?'on':''}" data-orn="${v.k}" ${tree?'':'disabled'}>${furnSwatch(c,v)}<b>${v.name}</b><small>${on?'On the tree':own?'Add':v.price+' coins'}</small></button>`}
      h+='</div>';continue;
    }
    const cur=S.furn[c.k]?.v||'none';
    h+=`<h3>${c.name}</h3>${c.desc?`<p class="note">${c.desc}</p>`:''}<div class="styles">`;
    for(const v of vars){const own=S.fown[c.k]?.[v.k],on=cur===v.k;
      h+=`<button class="stl ${on?'on':''}" data-fset="${c.k}:${v.k}">${furnSwatch(c,v)}<b>${v.name}</b><small>${on?'Using':own?'Use':v.price+' coins'}</small>${v.room?`<em class="tag">+${v.room} cat</em>`:''}${v.hol?`<em class="tag hol-${v.hol}">${HOLIDAYS.find(x=>x.k===v.hol).name}</em>`:''}</button>`}
    h+='</div>';
  }
  if(tab==='cats'){const own=S.owned.wand;h+=`<h3>Toys to keep in a drawer</h3><div class="item"><svg class="pv" viewBox="0 0 30 30"><use href="#d-wand"/></svg><div class="it"><b>Feather wand toy</b><span>Playful cats love it. Helps win over playful strays.</span></div><button class="buy" data-buywand="1" ${own||S.coins<35?'disabled':''}>${own?'Owned':'35 coins'}</button></div>`}
  return h;
}
function furnChoose(k,v){
  const cur=S.furn[k]?.v||'none';if(cur===v){if(FCAT(k).noNone)return;v='none'}
  const cap=2+furnRoom()-roomOf(k,cur)+roomOf(k,v);
  if(S.cats.length>cap)return toast(`There wouldn't be room for all ${S.cats.length} cats. Get another bed or seat first.`);
  let bought=false;if(v!=='none'&&!S.fown[k]?.[v]){const vv=fvar(k,v);if(S.coins<vv.price)return toast('Not enough coins.');S.coins-=vv.price;bought=true;(S.fown[k]??={})[v]=1;toast(vv.room?`${vv.name} added. Room for ${cap} cats now.`:`${vv.name} added!`)}
  setFurn(k,v);if(v!=='none'){if(k==='bed'||k==='nook')task('bed');if(k==='xtree'&&v==='xmas')task('tree')}syncLitter();renderRoom();kickCats(k);if(k==='hats')applyHats();sfx(bought?'buy':v==='none'?'away':'pop');hud();render();save();
}

/* ---------- arranging ---------- */
let arranging=false,adrag=null;
const WALL_BLOCK=[[350,14,498,142],[258,74,364,142]];
function startArrange(){closeSheet();arranging=true;document.body.classList.add('arranging');$('#arrbar').hidden=false;updateNotice();tip('arrange','Drag furniture, toys and decorations. Red means it overlaps something.')}
function stopArrange(){arranging=false;document.body.classList.remove('arranging');$('#arrbar').hidden=true;adrag=null;updateNotice();save()}
function slotBox(k){const c=FCAT(k),s=SLOTS[k];if(!s)return null;if(!s.bb){try{const r=s.el.getBBox();s.bb=[r.x,r.y,r.width,r.height]}catch(e){s.bb=[-20,-20,40,40]}}const f=S.furn[k],o=c.origin?[0,0]:c.home,b=s.bb;return[b[0]+f.x-o[0],b[1]+f.y-o[1],b[0]+b[2]+f.x-o[0],b[1]+b[3]+f.y-o[1]]}
const hit=(a,b,m=0)=>a[0]+m<b[2]&&a[2]-m>b[0]&&a[1]+m<b[3]&&a[3]-m>b[1];
function overlaps(k){
  const c=FCAT(k),box=slotBox(k);if(!box)return false;
  if(c.layer==='wall'||c.layer==='ceil'){
    if(c.layer==='wall'&&WALL_BLOCK.some(r=>hit(box,r,1)))return true;
    return FURN.some(o=>o.k!==k&&(o.layer==='wall'||o.layer==='ceil')&&SLOTS[o.k]&&hit(box,slotBox(o.k),2));
  }
  if(c.layer!=='floor')return false;
  const foot=k2=>{const b=slotBox(k2),y=S.furn[k2].y;return[b[0]+4,y-9,b[2]-4,y+2]};
  const me=foot(k);return FURN.some(o=>o.k!==k&&o.layer==='floor'&&SLOTS[o.k]&&hit(me,foot(o.k)));
}
document.getElementById('scene').addEventListener('pointerdown',e=>{
  if(!arranging)return;const el=e.target.closest('[data-mov]');if(!el)return;
  e.stopPropagation();e.preventDefault();const k=el.dataset.mov,c=FCAT(k),f=S.furn[k],p=svgPt(e),s=SLOTS[k];
  try{const b=el.getBBox();s.bb=[b.x,b.y,b.width,b.height]}catch(err){s.bb=[-20,-20,40,40]}
  adrag={k,c,el,dx:p.x-f.x,dy:p.y-f.y,x0:f.x,y0:f.y,pid:e.pointerId};el.classList.add('dragging');
},true);
addEventListener('pointermove',e=>{
  if(!adrag||e.pointerId!==adrag.pid)return;const{k,c,el}=adrag,f=S.furn[k],p=svgPt(e),b=SLOTS[k].bb,o=c.origin?[0,0]:c.home;
  const left=b[0]-o[0],right=b[0]+b[2]-o[0],top=b[1]-o[1],bot=b[1]+b[3]-o[1];
  let x=p.x-adrag.dx,y=p.y-adrag.dy;
  x=clamp(x,-14-left,554-right);
  if(c.layer==='ceil')y=c.home[1];
  else if(c.layer==='wall')y=clamp(y,12-top,138-bot);
  else y=clamp(y,c.y[0],c.y[1]);
  f.x=Math.round(x);f.y=Math.round(y);placeSlot(c,el);el.classList.toggle('bad',overlaps(k));
});
const arrEnd=e=>{
  if(!adrag||e.pointerId!==adrag.pid)return;const{k,c,el,x0,y0}=adrag,f=S.furn[k];adrag=null;el.classList.remove('dragging');
  if(el.classList.contains('bad')){el.classList.remove('bad');f.x=x0;f.y=y0;placeSlot(c,el);toast('That spot overlaps something, so it went back.')}else sfx('place');
  renderRoom();kickCats(k);save();
};
addEventListener('pointerup',arrEnd);addEventListener('pointercancel',arrEnd);
document.getElementById('arrdone').addEventListener('click',e=>{e.stopPropagation();stopArrange()});

function ornToggle(k){
  if(placed('xtree')?.k!=='xmas')return toast('You need the Christmas tree first.');
  const v=fvar('orn',k);S.orn??={};
  if(!S.fown.orn?.[k]){if(S.coins<v.price)return toast('Not enough coins.');S.coins-=v.price;(S.fown.orn??={})[k]=1;S.orn[k]=1;sfx('buy');toast(`${v.name} on the tree!`)}
  else{S.orn[k]=!S.orn[k];sfx(S.orn[k]?'pop':'away')}
  renderRoom();hud();render();save();
}
