// Drawing helpers and animals shared by several avatars.
export const P0=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`,LN=(d,c,w=6)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`,at=(x,y,k,h)=>`<g transform="translate(${x} ${y}) scale(${k})">${h}</g>`;
// animals in a 100 × 100 box, feet at the bottom
const ears={round:c=>`<circle cx="29" cy="19" r="10" fill="${c}"/><circle cx="71" cy="19" r="10" fill="${c}"/>`,tip:c=>P0('M25 30L24 2L46 14zM75 30L76 2L54 14z',c),long:c=>P0('M36 20Q22-22 38-24Q50-20 46 16zM64 20Q78-22 62-24Q50-20 54 16z',c)};
export const cub=(c,l,ear,back='',front='')=>back+ear+P0('M26 98Q18 60 50 58Q82 60 74 98z',c)+P0('M38 96Q34 70 50 68Q66 70 62 96z',l,'stroke="none"')+`<circle cx="50" cy="37" r="27" fill="${c}"/>`+front.replace('@',`<ellipse cx="50" cy="48" rx="14" ry="10" fill="${l}" stroke="none"/>`)+'<g fill="#17121f" stroke="none"><circle cx="39" cy="37" r="4.500"/><circle cx="61" cy="37" r="4.500"/><ellipse cx="50" cy="45" rx="4.500" ry="3.200"/></g>'+LN('M43 51Q47 55 50 50Q53 55 57 51','#17121f',3);
export const parrot=(c,w,b)=>P0('M60 80L88 104L70 104L52 90z',w)+P0('M30 92Q18 50 36 26Q50 6 68 22Q80 36 76 62Q72 92 52 96z',c)+P0('M52 46Q78 50 74 78Q66 92 52 90Q42 66 52 46z',w)+P0('M44 14Q40-4 28-6Q34 6 36 20zM54 12Q56-6 48-12Q46 2 46 14z',b)+P0('M34 32Q14 30 18 50Q26 48 34 48z','#ffc043')+'<circle cx="46" cy="32" r="8" fill="#fff" stroke-width="3"/><circle cx="45" cy="32" r="3.500" fill="#17121f" stroke="none"/>';
export const PET={
tiger:cub('#f79b32','#fff1d8',ears.round('#f79b32'),LN('M72 90Q100 90 92 62','#17121f',14)+LN('M72 90Q100 90 92 62','#f79b32',7),'@'+LN('M50 11v10M40 13l2 8M60 13l-2 8M24 36h8M25 45h7M76 36h-8M75 45h-7M28 78h9M27 87h9M72 78h-9M73 87h-9','#17121f',4)),
fox:cub('#e8652a','#fff1d8',ears.tip('#e8652a'),P0('M70 94Q104 98 100 58Q84 60 76 78z','#e8652a')+P0('M100 58Q88 60 82 68Q92 74 100 72z','#fff1d8'),P0('M24 40Q34 62 50 63Q66 62 76 40Q62 40 50 47Q38 40 24 40z','#fff1d8','stroke="none"')),
panda:cub('#fff','#fff',ears.round('#2a2630'),'','<g fill="#2a2630" stroke="none"><ellipse cx="38" cy="38" rx="9" ry="11"/><ellipse cx="62" cy="38" rx="9" ry="11"/><path d="M26 98Q22 78 30 68L40 98zM74 98Q78 78 70 68L60 98z"/></g><g fill="#fff" stroke="none"><circle cx="39" cy="37" r="6"/><circle cx="61" cy="37" r="6"/></g>'),
rabbit:cub('#f4eef2','#ffd5de',ears.long('#f4eef2'),'','@'),
hedge:cub('#f0cf9e','#fff1d8','',P0('M12 98L4 82L14 74L4 58L18 50L10 34L26 28L24 10L40 12L50-2L60 12L76 10L74 28L90 34L82 50L96 58L86 74L96 82L88 98z','#7a4a2a'),''),
dragon:cub('#48b56a','#d8f3a8',P0('M32 18L26-4L44 10zM68 18L74-4L56 10z','#ffd23b'),P0('M28 72L-4 48L4 70L-6 80L26 90zM72 72L104 48L96 70L106 80L74 90z','#2c8a5a'),'@'),
owl:P0('M26 28L22 2L42 14H58L78 2L74 28Q88 60 72 90Q50 104 28 90Q12 60 26 28z','#9a6a3c')+P0('M36 60Q50 50 64 60Q68 82 50 92Q32 82 36 60z','#f3dfbd')+'<circle cx="37" cy="34" r="13" fill="#fff"/><circle cx="63" cy="34" r="13" fill="#fff"/><g fill="#17121f" stroke="none"><circle cx="39" cy="35" r="6"/><circle cx="61" cy="35" r="6"/></g>'+P0('M44 44H56L50 55z','#ffc043','stroke-width="4"'),
parrot:parrot('#e23c3c','#2f86e0','#ffd23b')};
export const star5=(x,y,q)=>P0(`M${x} ${y-q}l${q*.3} ${q*.65}l${q*.7} ${q*.08}l${-q*.52} ${q*.47}l${q*.15} ${q*.7}l${-q*.63} ${-q*.35}l${-q*.63} ${q*.35}l${q*.15} ${-q*.7}l${-q*.52} ${-q*.47}l${q*.7} ${-q*.08}z`,'#ffd23b','stroke-width="3"');
export const fly=(x,y,c)=>P0(`M${x} ${y}q-34-40-40-8q-2 22 40 14q-26 22-6 30q14 0 6-30q10 28 20 26q12-12-12-28q38 4 32-18q-10-24-40 14z`,c);
export const burst=(x,y,q,c)=>LN([0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4,u=Math.cos(a),w=Math.sin(a);return`M${(x+u*q*.4).toFixed(1)} ${(y+w*q*.4).toFixed(1)}L${(x+u*q).toFixed(1)} ${(y+w*q).toFixed(1)}`}).join(''),c,8);
export const BOW=(h,m)=>['#e23c3c','#ffb52e','#48b56a','#2f86e0'].map((c,i)=>LN(h(i),c,m)).join('');

/* Colours that every palette must have. An avatar palette overrides only what it wants to change. */
export const LIGHT={panel:'#fff',ink:'#2a1c14',soft:'#eef7dc',mute:'#6a574a',line:'#2a1c14',sky1:'#22a7d6',sky2:'#a5e5ee',hill:'#8fd06a',lawn:'#5cb545',lawn2:'#469a35',onlawn:'#10240a',flat:'#22a7d6',path:'#f6dfae',btn:'#d8342b',btnd:'#96201a',at:'#fff',tens:'#1763c6',ones:'#c44a00',tensb:'#dcebff',onesb:'#ffe6d3'};
export const DARK={...LIGHT,panel:'#14262e',ink:'#fdf3e3',soft:'#20383f',mute:'#c3cfcb',line:'#070f13',sky1:'#132a63',sky2:'#46539c',hill:'#2c5f56',lawn:'#1f4c3c',lawn2:'#163b30',onlawn:'#e6efe0',flat:'#1c3478',path:'#8a7fae',tens:'#8dc1ff',ones:'#ffa866',tensb:'#1b3a63',onesb:'#5a2f14'};
