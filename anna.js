/* ===== Anna: drawn from her outfit ===== */
const HAIR_COLORS={ombre:{name:'Honey ombré',c:['#9a744e','#c49a60','#e3c27e','#ecd29c'],price:0},blonde:{name:'Blonde',c:['#f1d184','#e3b860','#c99a45','#fbe7b0'],price:0},honey:{name:'Honey',c:['#e8b46a','#d39a4a','#b07a34','#f6d59e'],price:30},
  auburn:{name:'Auburn',c:['#c86a4a','#a8503a','#863c2c','#e89a7a'],price:30},brown:{name:'Chocolate',c:['#8a5a3c','#6b4632','#523424','#b0805e'],price:30},
  black:{name:'Raven',c:['#4a4048','#332a32','#221c22','#6e6270'],price:30},pink:{name:'Pastel pink',c:['#f6b9cf','#eb9ab7','#d47c9c','#fcd9e6'],price:60}};
const WARDROBE={
  hair:{name:'Hair',items:[{k:'wavy',name:'Long waves',price:0},{k:'long',name:'Long and straight',price:0},{k:'pony',name:'Ponytail',price:40},{k:'bun',name:'Messy bun',price:40},{k:'bob',name:'Bob',price:60}]},
  hcolor:{name:'Hair colour',items:Object.entries(HAIR_COLORS).map(([k,v])=>({k,name:v.name,price:v.price}))},
  top:{name:'Tops',items:[{k:'rose',name:'Pink roll-neck',price:0,c:'#f2a0ad',collar:'roll'},{k:'cable',name:'Cream cable knit',price:60,c:'#f3ead8',collar:'roll'},{k:'hoodie',name:'Sage hoodie',price:60,c:'#a8cdb8',collar:'hood'},
    {k:'stripe',name:'Breton stripes',price:70,c:'#fbf6ee',collar:'crew'},{k:'xmas',name:'Christmas jumper',price:80,c:'#d9434f',collar:'crew'},{k:'cardigan',name:'Mustard cardigan',price:70,c:'#f2c46d',collar:'crew'},{k:'catjumper',name:'Kitty jumper',price:90,c:'#c7b6e8',collar:'crew'},
    {k:'dots',name:'Polka-dot pyjamas',price:40,c:'#f2b6bf',collar:'pj'},{k:'olive',name:'Olive jumper',price:45,c:'#646f40',collar:'crew'},{k:'teddy',name:'Teddy bear pyjamas',price:60,c:'#2f8a73',collar:'crew'},
    {k:'navy',name:'Navy half-zip fleece',price:60,c:'#222c48',collar:'zip',zc:'#efe2c8'},{k:'sherpa',name:'Cream sherpa half-zip',price:70,c:'#efe5d6',collar:'zip',zc:'#e2d5bf'},{k:'tiedye',name:'Berry tie-dye fleece',price:70,c:'#f3d2cd',collar:'zip',zc:'#5e2833'},
    {k:'aztec',name:'Patterned fleece',price:80,c:'#38333a',collar:'zip',zc:'#e9dcc4'},{k:'floral',name:'Floral quilted bomber',price:85,c:'#eadbb8',collar:'bomber'},{k:'mountain',name:'Mountain sherpa jacket',price:90,c:'#f1e8d6',collar:'zip',zc:'#4f5a3a'}]},
  glasses:{name:'Glasses & face',items:[{k:'none',name:'No glasses',price:0},{k:'round',name:'Round gold frames',price:40},{k:'cateye',name:'Cat-eye frames',price:50},{k:'mask',name:'Sheet face mask',price:10}]},
  head:{name:'Hair accessories',items:[{k:'bow',name:'Pink bow clip',price:0},{k:'none',name:'Nothing',price:0},{k:'ears',name:'Cat-ear headband',price:45},{k:'beanie',name:'Mustard beanie',price:40},{k:'santa',name:'Santa hat',price:35},{k:'flowers',name:'Flower crown',price:70},{k:'antlers',name:'Reindeer antlers',price:35},{k:'sombrero',name:'Giant sombrero',price:120},{k:'band',name:'Patterned headband',price:25}]},
  ear:{name:'Earrings',items:[]},
  socks:{name:'Socks',items:[{k:'pink',name:'Fuzzy pink',price:0},{k:'stripe',name:'Candy stripes',price:20},{k:'cat',name:'Kitty socks',price:30},{k:'mint',name:'Mint',price:20}]},
  mug:{name:'Mug',items:[{k:'mint',name:'Mint stripe mug',price:0},{k:'cat',name:'Kitty mug',price:30},{k:'heart',name:'Heart mug',price:25},{k:'zoomies',name:'Zoomies mug',price:40}]},
  blanket:{name:'Blanket',items:[{k:'cream',name:'Cream knit',price:0},{k:'plaid',name:'Red plaid',price:50},{k:'sage',name:'Sage knit',price:40},{k:'lav',name:'Lavender knit',price:40},{k:'snow',name:'Red snowflake throw',price:45}]}};
const OUTFIT_DEF={hair:'wavy',hcolor:'ombre',top:'rose',glasses:'none',head:'bow',ear:'none',socks:'pink',mug:'mint',blanket:'cream'};
const BLANKETS={cream:['#f7ecdc','#e6d3ba','#e8a0ac','#8fb9a8'],plaid:['#c9434f','#a8323d','#f3e3c7','#2f5a3c'],sage:['#c3dccd','#93b6a2','#fbf6ee','#f2c46d'],lav:['#e2d8f5','#b9a8e0','#fbf6ee','#f4a3b4'],snow:['#c8323f','#a82632','#fbf6ee','#fbf6ee']};

function setAnnaColors(o){
  const h=(HAIR_COLORS[o.hcolor]||HAIR_COLORS.blonde).c;
  ['hs1','hs2','hs3'].forEach((id,i)=>{const e=document.getElementById(id);if(e)e.setAttribute('stop-color',h[i])});
  const b=BLANKETS[o.blanket]||BLANKETS.cream;
  ['bs1','bs2'].forEach((id,i)=>{const e=document.getElementById(id);if(e)e.setAttribute('stop-color',b[i])});
}
function annaSVG(o,earPair,petting){
  o=Object.assign({},OUTFIT_DEF,o);const H=(HAIR_COLORS[o.hcolor]||HAIR_COLORS.blonde).c;
  const top=WARDROBE.top.items.find(t=>t.k===o.top)||WARDROBE.top.items[0],tc=top.c,td=shade(tc,-.18);
  const B=BLANKETS[o.blanket]||BLANKETS.cream;
  const BODY='M130,132 C130,124 138,120 150,120 C162,120 170,124 170,132 L174,170 C174,178 166,182 150,182 C134,182 126,178 126,170 Z';
  /* back hair */
  const back={
    long:'M126,104 C122,86 134,77 150,77 C168,77 179,89 176,106 C175,122 181,140 177,160 C174,172 165,175 160,168 C156,177 142,177 138,168 C132,175 121,171 124,158 C120,140 128,122 126,104 Z',
    wavy:'M126,104 C122,86 134,77 150,77 C168,77 179,89 176,106 C176,120 183,134 179,148 C184,156 178,168 171,166 C168,175 158,176 155,168 C150,176 140,175 137,168 C130,173 120,166 124,156 C118,146 125,132 124,118 C124,112 126,108 126,104Z',
    pony:'M131,104 C129,88 138,80 150,80 C163,80 172,89 170,104Z',bun:'M131,104 C129,88 138,80 150,80 C163,80 172,89 170,104Z',
    bob:'M128,104 C126,86 136,78 150,78 C164,78 174,86 172,104 C173,114 175,122 170,128 C164,130 160,126 158,122 L142,122 C140,126 136,130 130,128 C125,122 127,114 128,104Z'}[o.hair];
  let extraBack='';
  if(o.hair==='pony')extraBack=`<path d="M164,90 C178,86 187,100 183,118 C181,132 188,144 181,155 C176,145 170,136 172,121 C174,108 170,99 163,97Z" fill="url(#hairG)"/><circle cx="166" cy="93" r="2.6" fill="#e8798f"/>`;
  if(o.hair==='bun')extraBack=`<circle cx="150" cy="76" r="9" fill="url(#hairG)"/><path d="M143 74 q7 -6 14 0 M145 79 q5 3 10 0" stroke="${H[2]}" stroke-width=".8" fill="none"/><path d="M158 70 q5 -4 7 0" stroke="${H[1]}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  /* front hair */
  let front;
  if(o.hair==='bob')front=`<path d="M134,99 C133,84 142,80 150,80 C158,80 167,84 166,99 C162,94 156,92 150,93 C144,92 138,94 134,99 Z" fill="url(#hairG)"/><path d="M134,96 C131,106 132,116 131,124 C135,120 137,110 137,102Z M166,96 C169,106 168,116 169,124 C165,120 163,110 163,102Z" fill="${H[1]}"/>`;
  else if(o.hair==='pony'||o.hair==='bun')front=`<path d="M133,100 C132,84 142,80 150,80 C160,80 169,86 168,100 C165,92 160,88 154,90 C152,94 147,95 143,92 C140,94 136,96 133,100 Z" fill="url(#hairG)"/><path d="M134,98 q-2,8 1,14 M166,98 q2,8 -1,14" stroke="${H[1]}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  else if(o.hair==='wavy')front=`<path d="M133,100 C132,84 142,80 150,80 C160,80 169,86 168,100 C165,92 160,88 154,90 C152,94 147,95 143,92 C140,94 136,96 133,100 Z" fill="url(#hairG)"/><path d="M134,96 C129,104 135,112 130,120 C126,128 133,136 128,144 C135,138 139,128 136,118 C140,110 136,102 137,98Z M166,96 C171,104 165,112 170,120 C174,128 167,136 172,144 C165,138 161,128 164,118 C160,110 164,102 163,98Z" fill="${H[1]}"/>`;
  else front=`<path d="M133,100 C132,84 142,80 150,80 C160,80 169,86 168,100 C165,92 160,88 154,90 C152,94 147,95 143,92 C140,94 136,96 133,100 Z" fill="url(#hairG)"/><path d="M134,96 C130,110 132,126 128,142 C134,134 138,120 137,104 Z" fill="${H[1]}"/><path d="M166,96 C170,110 168,128 173,144 C166,136 162,120 163,104 Z" fill="${H[1]}"/><path d="M131 116 C130 126 131 134 129 142 M170 116 C171 126 170 134 172 142" stroke="${H[3]}" stroke-width="1" fill="none" opacity=".7"/>`;
  front+=`<path d="M139 86 C145 82 154 82 161 86" stroke="${H[3]}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/>`;
  /* top pattern */
  let pat='';
  if(o.top==='rose')pat=`<g stroke="#fff" stroke-width=".7" opacity=".18"><path d="M134 126V182M140 124V182M146 122V182M152 122V182M158 122V182M164 124V182"/></g>`;
  if(o.top==='cable')pat=`<g stroke="#ddcfb3" stroke-width="1.2" fill="none"><path d="M138 124 q3 4 0 8 t0 8 t0 8 t0 8 t0 8 t0 8 t0 8"/><path d="M150 122 q3 4 0 8 t0 8 t0 8 t0 8 t0 8 t0 8 t0 8"/><path d="M162 124 q3 4 0 8 t0 8 t0 8 t0 8 t0 8 t0 8 t0 8"/></g>`;
  if(o.top==='hoodie')pat=`<path d="M140 160 h20 v10 h-20z" fill="${td}" opacity=".5"/>`;
  if(o.top==='stripe')pat=`<g fill="#34497a">${[130,140,150,160,170].map(y=>`<rect x="120" y="${y}" width="60" height="3.6"/>`).join('')}</g>`;
  if(o.top==='xmas')pat=`<rect x="120" y="146" width="60" height="12" fill="#fffaf4"/><g fill="#d9434f">${[132,142,152,162].map(x=>`<path d="M${x} 152 l2 -3 2 3 -2 3z"/>`).join('')}</g><rect x="120" y="174" width="60" height="8" fill="#2f7148"/><g fill="#fff"><circle cx="138" cy="134" r="1"/><circle cx="160" cy="138" r="1"/><circle cx="148" cy="166" r="1"/></g>`;
  if(o.top==='cardigan')pat=`<path d="M146 122 h8 v60 h-8z" fill="#fbf6ee"/><g fill="#a87650"><circle cx="157" cy="136" r="1"/><circle cx="157" cy="148" r="1"/><circle cx="157" cy="160" r="1"/></g><path d="M146 122 V182 M154 122 V182" stroke="${td}" stroke-width=".8"/>`;
  if(o.top==='catjumper')pat=`<g transform="translate(150 152)"><path d="M-9 -2 L-8 -11 L-3 -6 H3 L8 -11 L9 -2 C10 6 4 9 0 9 C-4 9 -10 6 -9 -2Z" fill="#fbf6ee"/><circle cx="-3.4" cy="0" r="1" fill="#3a3640"/><circle cx="3.4" cy="0" r="1" fill="#3a3640"/><path d="M-1 3 h2 l-1 1z" fill="#e8798f"/></g>`;
  const dotsAt=(pts,r,c)=>`<g fill="${c}">${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  const grid=(x0,y0,dx,dy,nx,ny,off)=>{const a=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)a.push([x0+i*dx+(j%2?off:0),y0+j*dy]);return a};
  if(o.top==='dots')pat=dotsAt(grid(124,126,8,8,8,8,4),1.3,'#8a7d8c');
  if(o.top==='olive')pat=`<g stroke="#56603a" stroke-width=".8" opacity=".8">${[128,134,140,146,152,158,164,170].map(x=>`<path d="M${x} 124 v58" stroke-dasharray="2 1.4"/>`).join('')}</g>`;
  if(o.top==='teddy')pat=grid(126,128,14,13,5,5,7).map(([x,y])=>`<g transform="translate(${x} ${y})"><circle cx="-2" cy="-2.4" r="1.2" fill="#e9d4b8"/><circle cx="2" cy="-2.4" r="1.2" fill="#e9d4b8"/><circle r="2.6" fill="#e9d4b8"/><ellipse cy="3.6" rx="2.4" ry="2.4" fill="#e9d4b8"/><path d="M-1.8 1.6 l1.8 .9 1.8 -.9 v1.4 l-1.8 -.9 -1.8 .9z" fill="#d9434f"/><circle cx="-.9" cy="-.3" r=".35" fill="#4a3434"/><circle cx=".9" cy="-.3" r=".35" fill="#4a3434"/></g>`).join('');
  if(o.top==='navy')pat=`<path d="M138 160 h24 v12 h-24z" fill="none" stroke="#2c375a" stroke-width="1"/><path d="M140 162 l-3 8 M160 162 l3 8" stroke="#efe2c8" stroke-width="1"/><rect x="156" y="130" width="6" height="4" rx="1" fill="#efe2c8"/>`;
  if(o.top==='sherpa')pat=dotsAt(grid(122,124,4.2,4,15,15,2.1),.9,'#fffaf2')+`<path d="M139 162 l-2 9 M161 162 l2 9" stroke="#d8c9b0" stroke-width="1.1"/>`;
  if(o.top==='tiedye')pat=`<g opacity=".95"><ellipse cx="132" cy="134" rx="7" ry="5" fill="#a87382" transform="rotate(-20 132 134)"/><ellipse cx="160" cy="142" rx="8" ry="5" fill="#6b2f3a" transform="rotate(15 160 142)"/><ellipse cx="140" cy="158" rx="9" ry="5.6" fill="#a8452f" transform="rotate(-10 140 158)"/><ellipse cx="166" cy="168" rx="7" ry="5" fill="#a87382"/><ellipse cx="128" cy="174" rx="6" ry="4" fill="#6b2f3a"/><ellipse cx="152" cy="128" rx="5" ry="3.4" fill="#6b2f3a" transform="rotate(25 152 128)"/><ellipse cx="170" cy="130" rx="5" ry="4" fill="#a8452f"/></g>`;
  if(o.top==='aztec')pat=`<rect x="120" y="118" width="60" height="26" fill="#8d96ad"/><rect x="120" y="126" width="60" height="5" fill="#efe2c8"/><g fill="#c0473e">${[124,134,144,156,166,176].map(x=>`<path d="M${x} 121 l3 3 -3 3 -3 -3z M${x} 136 l3 3 -3 3 -3 -3z"/>`).join('')}</g><path d="M120 128.5 l4 -2 4 2 4 -2 4 2 4 -2 4 2 4 -2 4 2 4 -2 4 2 4 -2 4 2 4 -2 4 2" stroke="#4a4048" stroke-width=".9" fill="none"/><rect x="148" y="118" width="5" height="28" fill="#1e1a20"/>`;
  if(o.top==='floral')pat=`<g stroke="#d9c9a4" stroke-width=".5" opacity=".9">${[-20,-10,0,10,20,30,40].map(d=>`<path d="M${120+d} 120 l40 62 M${180-d} 120 l-40 62"/>`).join('')}</g>`+[[130,130,'#e9a0a8'],[158,128,'#9fb7d9'],[146,146,'#e9c46a'],[170,150,'#e9a0a8'],[128,160,'#b9a8e0'],[152,168,'#9fb7d9'],[170,176,'#e9c46a']].map(([x,y,c])=>`<g transform="translate(${x} ${y})"><ellipse cx="-3.6" cy="1.4" rx="2.8" ry="1.3" fill="#8fb39a" transform="rotate(-30)"/><circle cx="-1.6" r="1.8" fill="${c}"/><circle cx="1.6" r="1.8" fill="${c}"/><circle cy="-1.6" r="1.8" fill="${c}"/><circle cy="1.6" r="1.8" fill="${c}"/><circle r="1" fill="#fff6d6"/></g>`).join('');
  if(o.top==='mountain')pat=dotsAt(grid(122,124,4.4,4.2,14,10,2.2),.8,'#fffaf2')+`<path d="M120 144 L130 130 L136 136 L146 120 L154 134 L160 126 L172 140 L180 134 V182 H120Z" fill="#b5aed3" opacity=".85"/><path d="M120 152 L128 140 L134 146 L142 134 L150 148 L158 138 L166 150 L174 142 L180 148 V182 H120Z" fill="#5c6a44"/><path d="M146 120 l3 5 -6 0z" fill="#fffaf2" opacity=".8"/>`;
  /* collar */
  let collar='';
  if(top.collar==='roll')collar=`<path d="M139 123 Q150 130 161 123 Q161 117 150 117 Q139 117 139 123Z" fill="${shade(tc,-.06)}"/><path d="M141 121 h18 M141 123.5 q9 4 18 0" stroke="${td}" stroke-width=".7" fill="none"/>`;
  if(top.collar==='crew')collar=`<path d="M140 121 Q150 128 160 121" stroke="${td}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  if(top.collar==='zip')collar=`<path d="M139.5 124 Q150 129 160.5 124 L159.6 115.6 Q150 119 140.4 115.6Z" fill="${shade(tc,-.05)}" stroke="${top.zc}" stroke-width="1"/><path d="M150 119.6 V140" stroke="${top.zc}" stroke-width="1.5"/><rect x="148.8" y="136" width="2.4" height="4" rx="1" fill="#c9ccd2"/>`;
  if(top.collar==='pj')collar=`<path d="M140 120.5 L150 133 L146.6 120.5Z M160 120.5 L150 133 L153.4 120.5Z" fill="${shade(tc,.06)}" stroke="#8a7d8c" stroke-width=".7"/><circle cx="150" cy="140" r=".9" fill="#fffaf4"/><circle cx="150" cy="150" r=".9" fill="#fffaf4"/>`;
  if(top.collar==='bomber')collar=`<path d="M140 121 Q150 129 160 121" stroke="#b8b0a4" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M150 125 V182" stroke="#b8b0a4" stroke-width=".8"/>`;
  if(top.collar==='hood')collar=`<path d="M133 126 Q150 138 167 126 Q166 115 150 115 Q134 115 133 126Z" fill="${td}"/><path d="M145 125 v11 M155 125 v11" stroke="#fbf6ee" stroke-width=".9" stroke-linecap="round"/>`;
  /* socks */
  const sk={pink:['#e98e9c','#f2a3ae'],stripe:['#d9434f','#fbf6ee'],cat:['#8a8f96','#a3abb5'],mint:['#8fc9b0','#bfe6d6']}[o.socks]||['#e98e9c','#f2a3ae'];
  let socks=`<ellipse cx="214" cy="176" rx="5" ry="4" fill="${sk[0]}"/><ellipse cx="217" cy="180" rx="6.5" ry="4.8" fill="${sk[1]}"/>`;
  if(o.socks==='stripe')socks+=`<path d="M213 176 v8 M216.5 175.4 v9.4 M220 176 v8" stroke="#d9434f" stroke-width="1.4"/>`;
  if(o.socks==='cat')socks+=`<path d="M219.5 176 l1.2 -3 1.6 2.6z M223 177.6 l1.8 -2.6 1 3z" fill="#a3abb5"/><circle cx="220" cy="180" r=".6" fill="#3a3640"/><circle cx="223" cy="180.6" r=".6" fill="#3a3640"/>`;
  else socks+=`<path d="M212 178 q5 -1 9 3" stroke="#fff" stroke-width="1" fill="none" opacity=".5"/>`;
  /* mug */
  const mugs={mint:`<rect x="145" y="140" width="15" height="16" rx="3" fill="#fffaf4"/><rect x="145" y="146" width="15" height="3.4" fill="#8fb9a8"/>`,
    cat:`<path d="M146 141 l1.6 -4 2.4 4z M155 141 l2.4 -4 1.6 4z" fill="#fffaf4"/><rect x="145" y="140" width="15" height="16" rx="3" fill="#fffaf4"/><circle cx="150" cy="147" r=".9" fill="#3a3640"/><circle cx="155" cy="147" r=".9" fill="#3a3640"/><path d="M151.8 149 h1.4 l-.7 .8z" fill="#e8798f"/>`,
    heart:`<rect x="145" y="140" width="15" height="16" rx="3" fill="#d9434f"/><path d="M152.5 151 c-3 -2 -3 -4.6 -1.2 -4.6 c.6 0 1 .4 1.2 .8 c.2 -.4 .6 -.8 1.2 -.8 c1.8 0 1.8 2.6 -1.2 4.6z" fill="#fff"/>`,
    zoomies:`<rect x="145" y="140" width="15" height="16" rx="3" fill="#c99d6b"/><circle cx="150.6" cy="147" r="1.8" fill="#fff" stroke="#2a2420" stroke-width=".4"/><circle cx="154.6" cy="147" r="1.8" fill="#fff" stroke="#2a2420" stroke-width=".4"/><circle cx="151" cy="147.3" r=".7" fill="#2a2420"/><circle cx="155" cy="147.3" r=".7" fill="#2a2420"/>`}[o.mug]||'';
  const mug=`${mugs}<path d="M160 143.5 q5 0 5 4.5 t-5 4.5" stroke="#efe3d6" stroke-width="2" fill="none"/><ellipse cx="152.5" cy="140.6" rx="7.5" ry="1.4" fill="#a8775a"/>`;
  /* glasses */
  const glasses=o.glasses==='round'?`<g fill="none" stroke="#c99a45" stroke-width=".8"><circle cx="144" cy="101" r="4.2"/><circle cx="156.5" cy="101" r="4.2"/><path d="M148.2 100.4 q2 -1.2 4.1 0"/></g><circle cx="142.6" cy="99.6" r=".9" fill="#fff" opacity=".6"/>`
    :o.glasses==='cateye'?`<g fill="rgba(255,255,255,.12)" stroke="#2a2228" stroke-width="1"><path d="M139.4 99 Q144 97 148.6 99.4 Q148.4 104.6 144 104.8 Q139.8 104.4 139.4 99Z"/><path d="M161.1 99 Q156.5 97 151.9 99.4 Q152.1 104.6 156.5 104.8 Q160.7 104.4 161.1 99Z"/></g><path d="M148.6 100 q1.65 -1 3.3 0 M139.4 99 l-1.4 -1.6 M161.1 99 l1.4 -1.6" stroke="#2a2228" stroke-width="1" fill="none"/>`:'';
  /* head accessories */
  const mask=o.glasses==='mask'?`<path fill-rule="evenodd" d="M136.6 92.6 C138.6 84.4 144 82.6 150 82.6 C156.4 82.6 161.6 84.4 163.6 92.6 C165 99 164.6 105 162.6 109 C160.4 113.6 155.8 116 150 116 C144.2 116 139.6 113.6 137.4 109 C135.4 105 135.2 99 136.6 92.6Z M140.4 101 a3.6 3.3 0 1 0 7.2 0 a3.6 3.3 0 1 0 -7.2 0Z M152.9 101 a3.6 3.3 0 1 0 7.2 0 a3.6 3.3 0 1 0 -7.2 0Z M148.2 104.2 C148.6 101.6 152.4 101.6 152.8 104.2 C152.6 105.8 148.4 105.8 148.2 104.2Z M145.6 108.4 Q150 106.4 154.4 108.4 Q150 111.6 145.6 108.4Z" fill="#eef1f5" opacity=".94"/><path d="M139.4 95.6 q3 -1.6 6 -.6 M154.6 95 q3 -1 6 .6 M140 111 q2 1.4 3.6 1.4 M156.4 112.4 q2 -.4 3.4 -1.6 M150 84.6 v2.6" stroke="#d6dce4" stroke-width=".6" fill="none"/><path d="M139 89 q4 -4 9 -4" stroke="#fff" stroke-width="1" fill="none" opacity=".7"/>`:'';
  const headAcc={band:`<path d="M133.6 94 Q150 80 166.4 94" stroke="#2f4a7a" stroke-width="4.4" fill="none" stroke-linecap="round"/><g fill="#f4a3b2"><circle cx="138" cy="89.4" r="1.1"/><circle cx="147.4" cy="85" r="1.1"/><circle cx="156.6" cy="85.2" r="1.1"/><circle cx="163" cy="89.8" r="1.1"/></g><g fill="#fbf6ee"><circle cx="142.6" cy="86.8" r=".9"/><circle cx="152" cy="84.4" r=".9"/><circle cx="160.4" cy="87.2" r=".9"/></g><path d="M165 91.6 q4.6 -3.4 7 .4 q-3.6 1.4 -7 1.6z" fill="#2f4a7a"/>`,antlers:`<path d="M133.5 93 Q150 75 166.5 93" stroke="#7a2f36" stroke-width="2.2" fill="none"/><g stroke="#8a5d3d" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M139.5 84 L134 68 M136.2 74 l-6 -3.4 M135 70.4 l3.6 -5"/><path d="M160.5 84 L166 68 M163.8 74 l6 -3.4 M165 70.4 l-3.6 -5"/></g><circle cx="137.6" cy="88.6" r="3.4" fill="#d9434f"/><circle cx="162.4" cy="88.6" r="3.4" fill="#3f8f52"/>`,sombrero:`<g><ellipse cx="150" cy="86" rx="44" ry="10" fill="#8fb9c9"/>${[['#e05a5a',40],['#8a5cb8',34],['#e9c46a',28],['#e05a5a',23],['#3f8f6a',18]].map(([c,r])=>`<ellipse cx="150" cy="85.6" rx="${r}" ry="${(r*.23).toFixed(1)}" fill="none" stroke="${c}" stroke-width="2.6"/>`).join('')}<path d="M137 85 C137 72 141 64 150 64 C159 64 163 72 163 85Z" fill="#e05a5a"/><path d="M139 78 Q150 74 161 78 M138.4 82 Q150 78 161.6 82" stroke="#8a5cb8" stroke-width="1.8" fill="none"/><path d="M141 70 Q150 67 159 70" stroke="#e9c46a" stroke-width="1.4" fill="none"/></g>`,bow:`<g transform="translate(164 87) rotate(20)"><path d="M0 0 l-5 -3 v6z M0 0 l5 -3 v6z" fill="#e8798f"/><circle r="1.6" fill="#f4a3b2"/></g>`,none:'',
    ears:`<path d="M134 92 Q150 74 166 92" stroke="#2a2228" stroke-width="2" fill="none"/><path d="M137 86 l1 -10 7 6z M163 86 l-1 -10 -7 6z" fill="#2a2228"/><path d="M139 84 l.6 -5.4 3.6 3.2z M161 84 l-.6 -5.4 -3.6 3.2z" fill="#f4a3b2"/>`,
    beanie:`<path d="M132 96 C130 80 140 74 150 74 C160 74 170 80 168 96Z" fill="#f2c46d"/><rect x="130.5" y="92" width="39" height="7" rx="3.5" fill="#e0ad4e"/><path d="M137 78 v14 M143 75.6 v16 M150 74.6 v17 M157 75.6 v16 M163 78 v14" stroke="#e0ad4e" stroke-width=".7"/><circle cx="150" cy="72" r="4.6" fill="#fbf6ee"/>`,
    santa:`<path d="M133 95 C134 80 146 72 158 74 C168 76 174 84 178 92 C172 88 166 86 162 90 C164 92 166 94 167 95Z" fill="#d9434f"/><rect x="131" y="92" width="38" height="7" rx="3.5" fill="#fffaf4"/><circle cx="178" cy="93" r="3.6" fill="#fffaf4"/>`,
    flowers:`<path d="M134 92 Q150 80 166 92" stroke="#6fae7b" stroke-width="1.6" fill="none"/>${[[136,90,'#f6b3cf'],[142,86,'#ffe08a'],[150,84.4,'#c7b6e8'],[158,86,'#f6b3cf'],[164,90,'#9fd3ef']].map(([x,y,c])=>`<g transform="translate(${x} ${y})"><circle cx="-1.6" r="1.6" fill="${c}"/><circle cx="1.6" r="1.6" fill="${c}"/><circle cy="-1.6" r="1.6" fill="${c}"/><circle cy="1.6" r="1.6" fill="${c}"/><circle r="1" fill="#fff6c8"/></g>`).join('')}`}[o.head]||'';
  /* earrings */
  let ears='';if(o.ear==='hoops')ears=`<circle cx="134.4" cy="109.4" r="2.7" fill="none" stroke="#e9c46a" stroke-width="1"/><circle cx="165.6" cy="109.4" r="2.7" fill="none" stroke="#e9c46a" stroke-width="1"/>`;else if(earPair){const R1=rng(earPair.seed),R2=rng(earPair.seed);ears=`<g transform="translate(134.6 106) scale(.2)">${earringOne(earPair,R1)}</g><g transform="translate(165.4 106) scale(-.2 .2)">${earringOne(earPair,R2)}</g>`}
  const blStripe=`<path d="M129 195 C150 201 186 199 213 193" stroke="${B[2]}" stroke-width="4" fill="none"/><path d="M129 189 C150 195 186 193 213 187" stroke="${B[3]}" stroke-width="1.6" fill="none"/>`;
  const flake=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="#fbf6ee" stroke-width=".7" stroke-linecap="round"><path d="M0 -4 V4 M-3.5 -2 L3.5 2 M-3.5 2 L3.5 -2 M0 -4 l-1 -1 M0 -4 l1 -1 M0 4 l-1 1 M0 4 l1 1"/></g>`;
  const blPat=o.blanket==='snow'?`<g clip-path="url(#c-blanket)" opacity=".9">${[[134,176,1],[150,170,.8],[168,174,1.1],[188,170,.9],[204,178,1],[142,192,1.1],[162,190,.8],[182,192,1.2],[200,196,.9],[150,206,.9],[174,206,1],[196,208,.8]].map(([x,y,k])=>flake(x,y,k)).join('')}</g>`:o.blanket==='plaid'?`<g clip-path="url(#c-blanket)" stroke-width="2" opacity=".7"><path d="M120 176 H220 M120 190 H220 M120 204 H220" stroke="${B[2]}"/><path d="M140 160 V214 M160 160 V214 M180 160 V214 M200 160 V214" stroke="${B[3]}"/></g>`:`<path d="${BL}" fill="url(#kn)" opacity=".7"/>`;
  return `<g class="annahead"><path d="${back}" fill="url(#hairG)"/>${extraBack}</g>
    <path d="${BODY}" fill="${tc}"/><g clip-path="url(#c-annabody)">${pat}<rect x="120" y="118" width="60" height="66" fill="url(#topShade)"/></g>
    <rect x="145" y="111" width="10" height="12" rx="3" fill="#ecbb9c"/>${collar}
    <path d="${BL}" fill="url(#blanketG)"/>${blPat}${o.blanket==='plaid'||o.blanket==='snow'?'':blStripe}
    <path d="M134 209 l-1 5 M142 211 l-1 5 M150 211 v5 M158 210 v5 M166 212 v5 M176 212 v5 M186 210 v5 M196 209 v5 M206 207 v5" stroke="${B[1]}" stroke-width="1.4" stroke-linecap="round"/>
    ${socks}
    <path d="M135 132 C127 146 133 157 146 157" stroke="${td}" stroke-width="10.5" fill="none" stroke-linecap="round"/>
    ${petting?'':`<path class="steam" d="M150 137 q-2.5 -4 0 -8 q2.5 -4 0 -8" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".7"/><path class="steam" d="M155 137 q-2.5 -4 0 -8 q2.5 -4 0 -8" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".7"/>
    ${mug}
    <path d="M166 132 C173 146 168 157 157 157" stroke="${tc}" stroke-width="10.5" fill="none" stroke-linecap="round"/>`}
    <ellipse cx="146" cy="152" rx="4.4" ry="3.8" fill="#f6cfb4"/>${petting?'':'<ellipse cx="158" cy="152.5" rx="4.4" ry="3.8" fill="#f6cfb4"/>'}
    <g class="annahead">
      <circle cx="150" cy="98" r="16.5" fill="url(#skinG)"/>
      <g class="ablink"><ellipse cx="144" cy="101" rx="2.3" ry="3" fill="#5a3c32"/><ellipse cx="156.5" cy="101" rx="2.3" ry="3" fill="#5a3c32"/><ellipse cx="144" cy="101.6" rx="1.3" ry="1.9" fill="#2e1f1c"/><ellipse cx="156.5" cy="101.6" rx="1.3" ry="1.9" fill="#2e1f1c"/><circle cx="144.9" cy="99.9" r=".9" fill="#fff"/><circle cx="157.4" cy="99.9" r=".9" fill="#fff"/><circle cx="143.3" cy="102.6" r=".4" fill="#fff" opacity=".8"/><circle cx="155.8" cy="102.6" r=".4" fill="#fff" opacity=".8"/></g>
      <path d="M141.6 99.2 l-1.2 -1 M141.9 100.3 l-1.4 -.4 M158.9 99.2 l1.2 -1 M158.6 100.3 l1.4 -.4" stroke="#4a3330" stroke-width=".7" stroke-linecap="round"/>
      <path d="M141.4 94.6 q2.8 -2 5.4 -.6 M153.7 94 q2.6 -1.4 5.4 .6" stroke="${o.hcolor==='blonde'||o.hcolor==='honey'?'#cf9f5c':H[2]}" stroke-width=".8" fill="none" stroke-linecap="round"/>
      <ellipse cx="139.5" cy="106" rx="3.6" ry="2.1" fill="#f4a3a5" opacity=".55"/><ellipse cx="160.5" cy="106" rx="3.6" ry="2.1" fill="#f4a3a5" opacity=".55"/>
      <path d="M150.5 102.6 q1.2 2 -.6 2.8" stroke="#d99a85" stroke-width="1" fill="none" stroke-linecap="round"/>
      <path d="M146.6 108 Q150 111 153.4 108" stroke="#b25f5c" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      ${mask}${front}${ears}${o.glasses==='mask'?'':glasses}${headAcc}
    </g>`;
}
const BL='M128,170 C140,164 168,162 190,164 C204,165 212,170 212,180 L214,206 C200,212 184,210 172,213 C158,210 144,213 132,208 C126,196 124,180 128,170 Z';

/* Anna's petting arm, drawn above the cat on her lap */
function annaPetArm(o){
  o=Object.assign({},OUTFIT_DEF,o);const top=WARDROBE.top.items.find(t=>t.k===o.top)||WARDROBE.top.items[0];
  return `<g class="petstroke"><path d="M166 132 C176 140 180 152 184 160" stroke="${shade(top.c,-.06)}" stroke-width="10.5" fill="none" stroke-linecap="round"/><ellipse cx="186.5" cy="162.5" rx="5" ry="3.9" fill="#f6cfb4" transform="rotate(20 186.5 162.5)"/><path d="M184 165 q3 1.4 6 .4" stroke="#e4ae90" stroke-width=".7" fill="none"/></g>`;
}

/* ===== Him: sits on the right cushion with Anna's feet in his lap, one arm along the back of the sofa ===== */
const BF_OUTFITS={
  hoodie:{name:'Black hoodie and jacket',top:'#2e2b2f',jacket:'#1b191c',pants:'#9b9ca1',sleeve:'#1b191c',kind:'hoodie'},
  rust:{name:'Rust tee and red glasses',top:'#b5532f',pants:'#3d4250',kind:'tee',glasses:'red'},
  sage:{name:'Sage tee and sunglasses',top:'#c8cabc',pants:'#4b5670',kind:'tee',glasses:'sun'}};
function bfSVG(k){
  const o=BF_OUTFITS[k]||BF_OUTFITS.hoodie,skin='#edc2a3',hair='#3a2a21',hl='#5c4535',beard='#33251e',grey='#a8a098',sl=o.kind==='hoodie'?o.sleeve:o.top;
  const back=`<g data-hit="bf" class="hit bf">
    <path d="M200,128 C192,124 184,121.5 177,121" stroke="${o.kind==='tee'?skin:sl}" stroke-width="10.5" fill="none" stroke-linecap="round"/>${o.kind==='tee'?`<path d="M200,128 C197,126.5 194,125 190.5,124" stroke="${o.top}" stroke-width="11.5" fill="none" stroke-linecap="round"/>`:''}
    <path d="M194,182 L236,182 L236,200 C236,204 232,206 228,206 L200,206 C196,206 194,204 194,200Z" fill="${o.pants}"/>
    <rect x="200" y="200" width="11" height="28" rx="5" fill="${o.pants}"/><rect x="219" y="200" width="11" height="28" rx="5" fill="${o.pants}"/>
    <path d="M202 214 h7 M221 214 h7" stroke="rgba(0,0,0,.12)" stroke-width="1"/>
    <ellipse cx="205" cy="229.2" rx="7.6" ry="3.4" fill="#2d2b30"/><ellipse cx="225" cy="229.2" rx="7.6" ry="3.4" fill="#2d2b30"/><path d="M198 230.6 h14 M218 230.6 h14" stroke="#efe9e0" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M196,130 C196,120 204,116 214,116 C224,116 232,120 232,130 L236,176 C236,184 226,188 214,188 C202,188 192,184 192,176 Z" fill="${o.top}"/>
    ${o.kind==='hoodie'?`<path d="M200,122 Q214,132 228,122 Q227,112 214,112 Q201,112 200,122Z" fill="${shade(o.top,-.25)}"/><path d="M214 122 V187" stroke="#8d8d92" stroke-width="1"/>
      <path d="M196,130 C196,121 200,117 205,117 L208,187 C200,187 193,184 192,176Z" fill="${o.jacket}"/><path d="M232,130 C232,121 228,117 223,117 L220,187 C228,187 235,184 236,176Z" fill="${o.jacket}"/>
      <path d="M209.5 124 L208.6 148 M218.5 124 L219.4 148" stroke="#f1ede6" stroke-width="1.7" stroke-linecap="round"/><rect x="207.6" y="147" width="2" height="3.4" rx=".6" fill="#cfc9c0"/><rect x="218.4" y="147" width="2" height="3.4" rx=".6" fill="#cfc9c0"/>
      <path d="M205.5 140 L199 141.5 M222.5 140 L229 141.5" stroke="#2c2a2e" stroke-width=".8"/>`
     :`<path d="M206 119 Q214 124 222 119" stroke="${shade(o.top,-.2)}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M196 140 C197 160 196 172 193 178" stroke="${shade(o.top,-.12)}" stroke-width="1" fill="none"/>`}
    <ellipse cx="197.4" cy="99.5" rx="2.6" ry="4" fill="${skin}"/><ellipse cx="230.6" cy="99.5" rx="2.6" ry="4" fill="${skin}"/>
    <circle cx="216" cy="73.5" r="6.6" fill="${hair}"/><path d="M211.6 72 q4.4 -4.4 8.8 0" stroke="${hl}" stroke-width=".9" fill="none"/><rect x="211.2" y="77.4" width="9.6" height="2.2" rx="1.1" fill="#1f1714"/>
    <circle cx="214" cy="96" r="17" fill="url(#skinG)"/>
    <path d="M197.6,95 C196.6,80 205,74.6 214,74.6 C224,74.6 232,80.6 230.6,95 C229,90 226,87.4 222,86.2 C219,85.4 216.5,86.6 214,86 C211,86.6 208,85.4 205.6,86.4 C201.6,87.6 199,90.6 197.6,95Z" fill="${hair}"/>
    <path d="M203 80 q11 -5 22 0 M206 77.4 q8 -3 16 0" stroke="${hl}" stroke-width=".8" fill="none" opacity=".8"/>
    <path d="M198.4 90 q-1.6 -2.6 -1 -5.4 M229.8 90 q1.8 -2.4 1.2 -5.6 M209 76 q-2 -1.6 -1.6 -3.6 M222.6 76.6 q2.2 -1.2 2.2 -3.4" stroke="#6a5444" stroke-width=".5" fill="none" opacity=".6"/>
    <path d="M203.2 93.6 q3.4 -2.2 6.8 -.4 M218 93.2 q3.4 -1.8 6.8 .4" stroke="#2a1e18" stroke-width="1.9" fill="none" stroke-linecap="round"/>
    <g class="bblink"><ellipse cx="207.4" cy="99.4" rx="2.1" ry="2.6" fill="#4a3226"/><ellipse cx="220.6" cy="99.4" rx="2.1" ry="2.6" fill="#4a3226"/><ellipse cx="207.4" cy="100" rx="1.2" ry="1.7" fill="#22160f"/><ellipse cx="220.6" cy="100" rx="1.2" ry="1.7" fill="#22160f"/><circle cx="206.7" cy="98.6" r=".6" fill="#fff"/><circle cx="219.9" cy="98.6" r=".6" fill="#fff"/></g>
    <path d="M214.6 101 q1.8 2.8 -.8 3.8" stroke="#c98a72" stroke-width="1" fill="none" stroke-linecap="round"/>
    <path d="M197.8,99 C197.6,110 200.8,118.6 205.4,124 C208.8,127.8 219.2,127.8 222.6,124 C227.2,118.6 230.4,110 230.2,99 C228.4,105 226,108.4 223,109.6 C219.6,107.6 208.4,107.6 205,109.6 C202,108.4 199.6,105 197.8,99Z" fill="${beard}"/>
    <path d="M205.4,108.6 C208.6,105.2 211.8,105.6 214,106.8 C216.2,105.6 219.4,105.2 222.6,108.6 C219.6,110 216.4,109.6 214,109 C211.6,109.6 208.4,110 205.4,108.6Z" fill="#2a1e18"/>
    <path d="M211 111.2 Q214 112.4 217 111.2" stroke="#b9786e" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    <path d="M211.4 116 q.6 3 -.4 6.4 M214.6 115.4 q.4 3.6 -.2 7.4 M217.4 116.4 q-.6 2.8 .2 5.6" stroke="${grey}" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".5"/>
    <path d="M201 111 q2 2 1 4 M226.6 111 q-2 2 -1 4 M205 119 q2 1.4 1.6 3.2 M223 119 q-2 1.4 -1.6 3.2" stroke="#4a372c" stroke-width=".7" fill="none" opacity=".8"/>
    ${o.glasses==='red'?`<g><rect x="201.6" y="95.4" width="11.6" height="7.4" rx="2.6" fill="rgba(214,92,84,.42)" stroke="#1d1a1c" stroke-width="1.3"/><rect x="214.8" y="95.4" width="11.6" height="7.4" rx="2.6" fill="rgba(214,92,84,.42)" stroke="#1d1a1c" stroke-width="1.3"/><path d="M213.2 98 h1.6 M201.6 97 l-3.6 -.6 M226.4 97 l3.6 -.6" stroke="#1d1a1c" stroke-width="1.2"/></g>`:''}
    ${o.glasses==='sun'?`<g transform="translate(0 -9)"><path d="M202 84 h10.6 l-1.4 4.6 q-4 1.6 -7.6 0z M215.4 84 h10.6 l-1.8 4.6 q-3.8 1.6 -7.4 0z" fill="rgba(120,130,140,.75)"/><path d="M202 84 H226 M212.6 84.4 q1.4 -1 2.8 0" stroke="#c9ccd0" stroke-width=".9" fill="none"/></g>`:''}
  </g>`;
  const front=`<g data-hit="bf" class="hit bf"><path d="M229,128 C238,146 236,166 223.6,178.6" stroke="${o.kind==='tee'?skin:sl}" stroke-width="10.5" fill="none" stroke-linecap="round"/>${o.kind==='tee'?`<path d="M229,128 C232.6,134 234,139 234.4,144" stroke="${o.top}" stroke-width="11.5" fill="none" stroke-linecap="round"/>`:`<path d="M226.6 175.4 l-4.6 4.4" stroke="#efe9e0" stroke-width="2.6" stroke-linecap="round" opacity=".0"/>`}
    <ellipse cx="220.6" cy="180.6" rx="4.8" ry="3.9" fill="${skin}"/><path d="M217.4 179.4 q2.4 -1.6 5.4 -.6" stroke="#d9a588" stroke-width=".6" fill="none"/></g>`;
  return{back,front};
}
