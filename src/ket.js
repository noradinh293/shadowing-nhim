/* Nhím, bạn đồng hành, và bộ biểu tượng. Phụ kiện mở dần theo số sao. */
const GIFTS=[[10,'khăn quàng'],[30,'kính tròn'],[60,'tai nghe'],[100,'mũ tốt nghiệp']];
const giftLevel=n=>GIFTS.filter(g=>n>=g[0]).length;
const QUILL=(n,x,y,rx,ry,k)=>{let d='';for(let i=0;i<n*2;i++){const t=i/n*Math.PI-Math.PI/2,r=i%2?k:1;d+=(i?'L':'M')+(x+Math.cos(t)*rx*r).toFixed(1)+' '+(y+Math.sin(t)*ry*r).toFixed(1)}return d+'z'};
const QUILLS=QUILL(23,70,72,68,66,.82),QUILLS2=QUILL(19,70,70,54,53,.84);
function ket(mood='hi',lv=0,cls=''){                          // bạn Nhím
  const L='stroke="#3a2430" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"',up=mood==='joy';
  const eye={hi:x=>`<ellipse cx="${x}" cy="78" rx="7" ry="8.500" fill="#33202c"/><circle cx="${x+2.500}" cy="74.500" r="2.800" fill="#fff"/><circle cx="${x-2.500}" cy="81" r="1.400" fill="#fff"/>`,
    joy:x=>`<path d="M${x-8} 80q8-11 16 0" fill="none" ${L}/>`,
    wow:x=>`<circle cx="${x}" cy="77" r="9.500" fill="#33202c"/><circle cx="${x+3}" cy="73" r="3.600" fill="#fff"/>`,
    zzz:x=>`<path d="M${x-8} 77q8 7 16 0" fill="none" ${L}/>`}[mood];
  return `<svg class="ket ${cls}" viewBox="0 0 140 150" aria-hidden="true">
  <path d="${QUILLS}" fill="#7a4b3a" stroke="#7a4b3a" stroke-width="3" stroke-linejoin="round"/><path d="${QUILLS2}" fill="#9a6550"/>
  <circle cx="33" cy="52" r="12" fill="#c98f6c"/><circle cx="33" cy="53" r="6.500" fill="#ffb9b0"/><circle cx="107" cy="52" r="12" fill="#c98f6c"/><circle cx="107" cy="53" r="6.500" fill="#ffb9b0"/>
  <ellipse cx="54" cy="142" rx="13" ry="6.500" fill="#c98f6c"/><ellipse cx="86" cy="142" rx="13" ry="6.500" fill="#c98f6c"/>
  <path d="M36 112q-4 28 34 28t34-28z" fill="#c98f6c"/><ellipse cx="70" cy="124" rx="22" ry="16" fill="#fff0dc"/>
  <path d="M70 50c8-12 38-6 41 26 2 26-18 41-41 41S27 102 29 76c3-32 33-38 41-26z" fill="#ffe7cc"/>
  <ellipse cx="41" cy="94" rx="8" ry="5" fill="#ffaeb4"/><ellipse cx="99" cy="94" rx="8" ry="5" fill="#ffaeb4"/>
  ${eye(51)}${eye(89)}
  <ellipse cx="70" cy="89" rx="7.500" ry="5.800" fill="#33202c"/><ellipse cx="67.500" cy="87" rx="2.200" ry="1.400" fill="#fff"/>
  ${up||mood==='wow'?'<path d="M61 98q9 15 18 0z" fill="#c23b5a"/>':'<path d="M61 98q4.500 6 9 0q4.500 6 9 0" fill="none" stroke="#3a2430" stroke-width="3" stroke-linecap="round"/>'}
  ${lv>0?'<path d="M36 110q34 17 68 0l2 11q-36 17-72 0z" fill="#8a63e0"/><path d="M90 118l12 23-13 3-7-23z" fill="#6f49c4"/>':''}
  <path d="${up?'M33 116Q12 104 10 82q18 4 32 24z':'M34 114q-8 14 6 20 8-6 6-18z'}" fill="#c98f6c"/><path d="${up?'M107 116q21-12 23-34-18 4-32 24z':'M106 114q8 14-6 20-8-6-6-18z'}" fill="#c98f6c"/>
  ${lv>1?'<g fill="#ffffff55" stroke="#4a2f8f" stroke-width="3.500"><circle cx="51" cy="78" r="15"/><circle cx="89" cy="78" r="15"/><path d="M66 76h8"/></g>':''}
  ${lv>2?'<path d="M18 74Q16 8 70 8t52 66" fill="none" stroke="#5b3fa6" stroke-width="6"/><rect x="10" y="62" width="16" height="29" rx="8" fill="#b592f2"/><rect x="114" y="62" width="16" height="29" rx="8" fill="#b592f2"/>':''}
  ${lv>3?'<path d="M70 4l46 15-46 15-46-15z" fill="#3b2a6b"/><path d="M47 27v11q23 9 46 0V27L70 34z" fill="#2b1e52"/><path d="M108 21v18" stroke="#ffcb47" stroke-width="3.500"/><circle cx="108" cy="41" r="4" fill="#ffcb47"/>':''}
  ${mood==='zzz'?'<text x="118" y="24" font-size="24" font-weight="800" fill="#5b3fa6" font-family="sans-serif">z</text>':''}</svg>`}
const ICONS={
think:'<path d="M12 2a7 7 0 014 12.700V17H8v-2.300A7 7 0 0112 2zM9 19h6v2H9z"/>',
store:'<path d="M3 4h18v5H3zM4.500 10.500h15V20h-15zM9 12.500v2h6v-2z"/>',
close:'<path d="M5.500 3.500L12 10l6.500-6.500 2 2L14 12l6.500 6.500-2 2L12 14l-6.500 6.500-2-2L10 12 3.500 5.500z"/>',
home:'<path d="M4 12l8-7 8 7v8h-5v-5H9v5H4z"/>',
reflex:'<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
speak:'<path d="M12 3a3.5 3.5 0 013.5 3.5v5a3.5 3.5 0 01-7 0v-5A3.5 3.5 0 0112 3zM5 11h2a5 5 0 0010 0h2a7 7 0 01-6 6.9V21h-2v-3.100A7 7 0 015 11z"/>',
talk:'<path d="M3 4h13v9H9l-4 3v-3H3zM18 8h3v9h-2v3l-4-3H9v-2h9z"/>',
shadow:'<path d="M12 3a9 9 0 019 9v7h-6v-7h4a7 7 0 00-14 0h4v7H3v-7a9 9 0 019-9z"/>',
chunks:'<path d="M4 5h5a2.500 2.500 0 015 0h5v5a2.500 2.500 0 000 5v5H4v-5a2.500 2.500 0 000-5z"/>',
email:'<path d="M3 5h18v2l-9 6-9-6zM3 9.500l9 6 9-6V19H3z"/>',
present:'<path d="M3 3h18v2h-1v10h-7v2l4 4h-3l-2-2-2 2H7l4-4v-2H4V5H3zm4 9h2V8H7zm4 0h2V6h-2zm4 0h2V9h-2z"/>',
spare:'<path d="M4 8h13v2h2.500a2.500 2.500 0 012.500 2.500v1a4 4 0 01-4 4h-1.300A5 5 0 0112.500 20h-4A4.500 4.500 0 014 15.500zm13 4v3.500h1a2 2 0 002-2V12zM7 2h2v4H7zm5 0h2v4h-2z"/>',
linear:'<path d="M6 3a3 3 0 011 5.800V11h10V8.800a3 3 0 112 0V13h-6v2.200a3 3 0 11-2 0V13H5V8.800A3 3 0 016 3z"/>',
write:'<path d="M4 16L15 5l4 4L8 20H4zM16.500 3.500L18 2l4 4-1.500 1.500z"/>',
short:'<path d="M6 3a3 3 0 012.700 4.300L12 10.500 19 4l2 1-7 7 7 7-2 1-7-6.500-3.300 3.200A3 3 0 116 14l1 .2L9.500 12 7 9.800A3 3 0 116 3z"/>',
three:'<path d="M9 1h6v2H9zM12 4a9 9 0 11-.1 0zm-1 4v6h5v-2h-3V8z"/>',
notes:'<path d="M5 3h14v18H5zm3 4v2h8V7zm0 4v2h8v-2zm0 4v2h5v-2z"/>',
method:'<path d="M12 2a7 7 0 014 12.700V17H8v-2.300A7 7 0 0112 2zM9 19h6v2H9z"/>',
path:'<path d="M5 2h2v2h11l-2.500 4L18 12H7v10H5z"/>',
journal:'<path d="M6 2h12v20l-6-4.500L6 22zm5 4v2.500H8.500v2H11V13h2v-2.500h2.500v-2H13V6z"/>',
more:'<path d="M4 4h4v16H4zM9.500 4h4v16h-4zM15 5l3.800-1L23 19l-3.800 1z"/>',
ear:'<path d="M3 9h4l6-5v16l-6-5H3zM15.500 8.200a5 5 0 010 7.600l-1.100-1.400a3.200 3.200 0 000-4.800zM18 5a9 9 0 010 14l-1.200-1.500a7 7 0 000-11z"/>',
next:'<path d="M12.500 4l8.500 8-8.500 8-2-2.100 4.700-4.400H3v-3h12.200l-4.700-4.400z"/>',
prev:'<path d="M11.500 4L3 12l8.500 8 2-2.100-4.700-4.400H21v-3H8.800l4.700-4.400z"/>',
clip:'<path d="M7 2h8l5 5v15H7zm7 2v4h4zM2 6h3v14H2zm8 6v2h7v-2zm0 4v2h7v-2z"/>',
eye:'<path d="M12 5c5 0 9 4 10.500 7-1.500 3-5.500 7-10.500 7S3 15 1.500 12C3 9 7 5 12 5zm0 2.500a4.500 4.500 0 100 9 4.500 4.500 0 000-9zm0 2.300a2.200 2.200 0 110 4.400 2.200 2.200 0 010-4.400z"/>',
keys:'<path d="M2 6h20v12H2zm3 3v2h2V9zm4 0v2h2V9zm4 0v2h2V9zm4 0v2h2V9zM7 13.500v2h10v-2z"/>',
play:'<path d="M7 4l13 8-13 8z"/>',
stop:'<path d="M6 6h12v12H6z"/>',
profile:'<path d="M12 3a4.500 4.500 0 110 9 4.500 4.500 0 010-9zM4 21c0-5 4-7 8-7s8 2 8 7z"/>',
star:'<path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21l1.400-7L2 9.300l7-.8z"/>',
fire:'<path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z"/>',
check:'<path d="M4 12l3-3 3.500 3.500L17.500 5l3 3L10.500 18.500z"/>'};
const icon=k=>`<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[k]||ICONS.star}</svg>`;


/* sticker và cuốn sổ lò xo ở trang chủ */
const BOOK=`<svg class="sheet0" viewBox="0 0 460 420" preserveAspectRatio="none" aria-hidden="true"><path d="M30 14h414v398H30z" fill="#6a4a3c"/><path d="M34 8h406a6 6 0 016 6v382a6 6 0 01-6 6H34z" fill="#fffef8"/><g stroke="#d5c6f3" stroke-width="2">${Array.from({length:12},(_,i)=>`<path d="M40 ${58+i*28}h400"/>`).join('')}</g><path d="M78 8v394" stroke="#f3a6cf" stroke-width="2"/>${Array.from({length:13},(_,i)=>`<g transform="translate(0 ${32+i*29})"><circle cx="48" cy="0" r="6" fill="#8f7a72"/><path d="M48 0C20-14-2-8 8 4s28 6 40-2" fill="none" stroke="#b9975a" stroke-width="5" stroke-linecap="round"/><path d="M46-2C22-13 2-8 9 1" fill="none" stroke="#f0dca8" stroke-width="2" stroke-linecap="round"/></g>`).join('')}</svg>`;
const ST_STAR='M50 14L60 38 86 40 66 57 73 83 50 69 27 83 34 57 14 40 40 38z';
const puff=(c,d,h)=>`<path d="${ST_STAR}" fill="#fffbd0" stroke="#fffbd0" stroke-width="24" stroke-linejoin="round"/><path d="${ST_STAR}" fill="${d}" stroke="${d}" stroke-width="16" stroke-linejoin="round"/><path d="${ST_STAR}" fill="${c}" stroke="${c}" stroke-width="11" stroke-linejoin="round"/><path d="${ST_STAR}" fill="none" stroke="${h}" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round"/><path d="M45 26q3-6 6-6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
const STK={
 star:puff('#ab86dc','#8a63c4','#f3e9ff'),
 flower:'<g stroke="#fffbd0" stroke-width="9">'+[0,72,144,216,288].map(a=>`<circle cx="50" cy="28" r="15" transform="rotate(${a} 50 50)"/>`).join('')+'</g>'+[0,72,144,216,288].map(a=>`<g transform="rotate(${a} 50 50)"><circle cx="50" cy="28" r="15" fill="#c9a9f2"/><circle cx="50" cy="26" r="7" fill="#e6d5fc"/></g>`).join('')+'<circle cx="50" cy="50" r="12" fill="#fbe58c" stroke="#e0c04c" stroke-width="2.5"/>',
 camera:'<path d="M12 32h18l6-12h28l6 12h18a5 5 0 015 5v42a5 5 0 01-5 5H12a5 5 0 01-5-5V37a5 5 0 015-5z" fill="#fffbd0" stroke="#fffbd0" stroke-width="11" stroke-linejoin="round"/><path d="M12 32h18l6-12h28l6 12h18a5 5 0 015 5v42a5 5 0 01-5 5H12a5 5 0 01-5-5V37a5 5 0 015-5z" fill="#d8d3e6"/><path d="M7 46h86v28H7z" fill="#4b3c72"/><circle cx="50" cy="58" r="23" fill="#efeaf8"/><circle cx="50" cy="58" r="18" fill="#2b1a55"/><circle cx="50" cy="58" r="11" fill="#7d5cc9"/><circle cx="45" cy="53" r="4" fill="#fff"/><rect x="43" y="23" width="14" height="8" rx="2" fill="#4b3c72"/><rect x="74" y="25" width="12" height="7" rx="2" fill="#f2a9d6"/><circle cx="82" cy="41" r="3" fill="#fbe58c"/>',
 pin:'<path d="M66 20v54a14 14 0 01-28 0V28a9 9 0 0118 0v42" fill="none" stroke="#fff6cf" stroke-width="13" stroke-linecap="round"/><path d="M66 20v54a14 14 0 01-28 0V28a9 9 0 0118 0v42" fill="none" stroke="#8a7aa8" stroke-width="5" stroke-linecap="round"/><path d="M64.500 22v50" stroke="#e8e0f6" stroke-width="1.500"/>',
 spark:'<path d="M50 10q5 35 40 40-35 5-40 40-5-35-40-40 35-5 40-40z" fill="#fffbd0"/>',
};
const stk=(n,s='')=>`<svg class="stk s-${n}" style="${s}" viewBox="0 0 100 100" aria-hidden="true">${STK[n]}</svg>`;
