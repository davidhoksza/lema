// Landscapes, backdrops and goals for the serious looks. Every colour is a CSS variable --z<name> from PALETTES,
// so each scene is drawn once per style. The path has to pass the stops that js/app.js uses for the level buttons.
import {S,L,K,X,cir,starP,rocket,isFilm} from '../things.mjs';
const f1=n=>String(Math.round(n*10)/10),rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const NAMES='sky ray cl cs far mid near path tree trunk rock wall roof ac at bg'.split(' ');
// ink and film colours of a palette, in the order of NAMES; the film sky is a gradient of three colours
const COLOURS={
garden:['#f0a23c #f8c768 #fdebc6 #eec083 #5b9a98 #3f8170 #6a9c49 #efcf95 #2f6d58 #5d3520 #7c8f86 #c9803c #a92f25 #b8261f #ffffff #2f4a52','#2b78cc,#7cc0ee,#e6f6f7 - #ffffff #b9d3ec #7fb6c4 #5f9f7a #86bb5d #f4e0b8 #3f7d56 #7b5644 #9aa7a5 #d49a5c #c4564a #c24a36 #ffffff #cfe6ea'],
raspberry:['#e2688f #f093ae #ffe6e6 #f2b3bd #7f5a98 #4f8f8a #69a888 #f6dcb4 #2f7a70 #5d3520 #8a7f98 #d9884a #6b2a94 #7a2f9c #ffffff #4a2850','#c65a94,#f6a8b8,#ffe9d8 - #fff0f0 #f0b4c8 #a58cc0 #6faea4 #93c795 #fbe6c8 #3f8a78 #7b5644 #a89aae #dc9a68 #8a4aa8 #8a3f9e #ffffff #f3d3dc'],
evening:['#1f3a78 #2c4c92 #8f9ccb #6672ab #23506a #1f4c56 #2d5a44 #b9a886 #173c3c #2c2020 #44566a #a8692f #8f2a26 #c22f28 #ffffff #14203f','#14255c,#4a4f98,#e59a86 - #c9b4d4 #8478ae #3a5f86 #2f5a62 #446f50 #cbb394 #1f4a48 #3f3038 #56657a #b57c50 #a8443c #c24a36 #ffffff #55588e'],
storm:['#3c4485 #565ba0 #a99bc4 #7a6fa3 #2a5f7a #3d4a66 #565066 #c3b3bb #3a3648 #2b2735 #3a3648 #e6dac8 #e0702a #b84e14 #ffffff #2b2f52','#2a3f7c,#a77bab,#ffc795 - #ffe3cf #c793ae #4d7ba6 #4f5b85 #6d6d8f #e3cdc9 #474a70 #474a70 #474a70 #f3e5da #e88a55 #b9541f #ffffff #d9a9a4'],
ice:['#6fb4d8 #93cae6 #f4fbff #c2dcee #2f6f9c #7f9fc0 #a9c0d8 #f4f8fb #4a6a92 #3a5478 #5f7fa6 #eef3f8 #2f5fb0 #2a52b0 #ffffff #2a4a78','#3f86c4,#a8d6ee,#f6fbff - #ffffff #cfe2f2 #5f9cc4 #8fafcf #b9cfe4 #fbfdff #5f82aa #5f82aa #7090b6 #f8fbff #4a78c4 #2f5cba #ffffff #d5e6f2'],
fire:['#b23a2a #cf5a36 #f0b48a #c8705a #5a2030 #5f2c36 #6b3a38 #e0b27a #3a1a24 #2c141c #43202a #e9cfae #f0a82c #a02a1e #ffffff #3f1822','#5a1f4a,#d2583f,#ffc870 - #ffd9b0 #dc8468 #7a3a52 #6f3a4c #875048 #edc79a #4a2434 #4a2434 #54303e #f6e0c4 #e89a3c #b03a26 #ffffff #c8765c'],
moon:['#1d2a5e #27386f #ffffff #ccd6e2 #3b4a80 #6d7aa8 #93a0c4 #e6eaf6 #6d7aa8 #3b4a80 #6a76a0 #f2f4fa #e0702a #1b7a71 #ffffff #1a2550','#101a48,#33488e,#8fa4d8 - #ffffff #ccd6e2 #4a5c98 #7f8cba #a8b4d4 #eef1fa #7f8cba #4a5c98 #7a86b0 #fafcff #e88a55 #22807a #ffffff #b9c4e4'],
mars:['#8f3a30 #a24a38 #ffffff #e8c0a0 #7a2f28 #a84c30 #c96a40 #f4cf9c #8a3a28 #5a241c #8a4030 #f6ead8 #2f6fc0 #2a5fa8 #ffffff #4a1f1c','#5a2440,#c8644c,#ffc890 - #ffffff #e8c0a0 #94484a #b8603f #d58455 #f8dcb0 #94484a #5a2a2a #a05440 #fbf2e4 #4a82c8 #2f66b0 #ffffff #ecc4a4'],
nebula:['#4a2580 #5c3296 #ffffff #d8b8f0 #3f2a78 #6a48a8 #9070ca #ecdcfa #5a3d94 #38225c #6a4c9c #f6effc #e0609c #a8347c #ffffff #301a58','#2a1660,#9a4cb0,#ffb0c4 - #ffffff #d8b8f0 #5c4498 #8462bc #a688d4 #f4e8fd #6a4ca4 #422a70 #7c5cb0 #fcf6ff #e87fb0 #a83c80 #ffffff #dcc4f0'],
peach:['#ee7f5c #f7a47c #fff0dc #f6c2a0 #a8607c #c9705c #8f9f56 #fbe2b4 #5f7f4c #6a3a2c #b0806c #e2b070 #a8326a #9a2c60 #ffffff #6a3448','#e0647c,#ffab86,#fff0d2 - #fff6ea #f8c8ac #b887a4 #d98f78 #a5b873 #fdecca #6f9860 #7b5044 #bc9a8c #ecc48c #c0508a #a8386e #ffffff #f8d8c0'],
mint:['#2fa396 #56bcaa #ecfbf0 #aedfce #2f6f8c #3a8f78 #6fb868 #fae8b8 #2a7458 #57402c #6f988c #d8a864 #1f5f86 #1f6484 #ffffff #1c4a50','#1f8fa0,#86d8c4,#f4fbe0 - #ffffff #bfe6da #6aa6b8 #58ab90 #92cc80 #fdf0ca #3c8a68 #6f5640 #92b0a4 #e4bc80 #3a7ca4 #23708f #ffffff #cdeade'],
midnight:['#2a1f62 #3a2c7c #a898d8 #7466b0 #2f3a78 #34306a #3a4a78 #b8a8d0 #221f50 #1c1634 #4c4880 #b08850 #a8407c #b03a78 #ffffff #1c1540','#181248,#5c409c,#f09cb0 - #d8c4ec #9484c4 #44508c #403c7c #4c5c8c #cfc0e0 #2c2a62 #2c2448 #5c5890 #c49c68 #c05c94 #b4447f #ffffff #6a58a0']};
// colours of the figure that a palette changes; film is a little lighter than ink
const FIGURE={ice:{hair:'#9fb4d2',tip:'#4a74d8',coat:'#22386e',trim:'#a9d4f8',eye:'#3f86f0',clip:'#4a74d8',boot:'#16264e',pant:'#4a5f8c'},fire:{hair:'#5f1c2e',tip:'#f0b02e',coat:'#a87a48',trim:'#8f2430',eye:'#d89a10',clip:'#f0b02e',boot:'#4a2a20',pant:'#5f4038'},mars:{rbody:'#4a8cc4',racc:'#f2c230'},nebula:{rbody:'#b79be6',racc:'#ff8ad0'}};
const mix=(h,t,to=255)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-t)+to*t).toString(16).padStart(2,'0')).join('');
const dark=h=>parseInt(h.slice(1,3),16)*.3+parseInt(h.slice(3,5),16)*.59+parseInt(h.slice(5,7),16)*.11<=120;
/** CSS variables of a palette in a style: colours of the screen, of the scene (z…) and of the figure (names). */
export function colours(id,style,names,basic){const film=style==='film',v=Object.fromEntries(COLOURS[id][+film].split(' ').map((c,i)=>[NAMES[i],c])),g=v.sky.split(','),out={btn:v.ac,btnd:mix(v.ac,.35,0),at:v.at,back:v.bg,near:v.near,onnear:dark(v.near)?'#ffffff':'#140f12'};
 for(const n of NAMES)if(!['at','bg','ac'].includes(n)&&v[n][0]==='#')out['z'+n]=n==='sky'?g[0]:v[n];
 if(film){out.zskym=g[1];out.zskyl=g[2]}
 for(const n of names){const o=FIGURE[id]?.[n];out['z'+n]=o?film?mix(o,.14):o:basic[n]}
 return out}

const c=n=>`var(--z${n})`;
// the path: points and its width
const TR=[[60,720,120],[110,625,92],[215,580,74],[292,532,62],[250,482,52],[150,452,46],[116,410,40],[180,372,34],[256,342,29],[232,312,24],[176,290,20],[190,264,16],[262,246,13]];
const STOPS=[[112,622],[288,530],[122,428],[254,342],[176,288],[196,466],[112,405]];
function ribbon(){const at=(i,j)=>TR[Math.max(0,Math.min(TR.length-1,i))][j],a=[],b=[];
 for(let i=0;i<TR.length-1;i++)for(let k=0;k<4+(i===TR.length-2);k++){const t=k/4,q=[0,1].map(j=>{const[p0,p1,p2,p3]=[at(i-1,j),at(i,j),at(i+1,j),at(i+2,j)];return[.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3),.5*(p2-p0+2*(2*p0-5*p1+4*p2-p3)*t+3*(3*p1-p0-3*p2+p3)*t*t)]}),
  l=Math.hypot(q[0][1],q[1][1])||1,w=(TR[i][2]+(TR[i+1][2]-TR[i][2])*t)/2,nx=-q[1][1]/l,ny=q[0][1]/l;a.push([q[0][0]+nx*w*.8,q[1][0]+ny*w*.55]);b.push([q[0][0]-nx*w*.8,q[1][0]-ny*w*.55])}
 return a.concat(b.reverse())}
function cloud(x,y,s,seed){const R=rnd(seed),n=8,v=[],P=[];for(let i=0;i<=n;i++){const a=Math.PI*(1-i/n);v.push([x+Math.cos(a)*74*s,y-Math.sin(a)*(34+R()*12)*s*(i%n?1:0)])}
 for(let i=0;i<n;i++){const a=v[i],b=v[i+1],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],k=.42+R()*.16;P.push([a[0],a[1],1],[a[0]+dx*.16+dy*k*.8,a[1]+dy*.16-dx*k*.8],[mx+dy*k*1.2,my-dx*k*1.2],[a[0]+dx*.84+dy*k*.8,a[1]+dy*.84-dx*k*.8])}P.push([x+74*s,y,1],[x+60*s,y+9*s],[x-60*s,y+9*s]);
 return isFilm()?`<g opacity=".95">${S(P,c('cl'),{w:0,in:[[P.map(q=>[q[0]-6*s,q[1]+20*s]),c('cs')]]})}</g>`:S(P,c('cl'),{w:3.5,in:[[P.map(q=>[q[0]-8*s,q[1]+20*s]),c('cs')]]})}
function rays(cx,cy,n=46,seed=5){const R=rnd(seed);let d='';for(let i=0;i<n;i++){const a=(i+R()*.8)/n*Math.PI*2,w=.008+R()*.03,r=60+R()*50;d+=`M${f1(cx+Math.cos(a)*r)} ${f1(cy+Math.sin(a)*r)}L${f1(cx+Math.cos(a-w)*900)} ${f1(cy+Math.sin(a-w)*900)}L${f1(cx+Math.cos(a+w)*900)} ${f1(cy+Math.sin(a+w)*900)}Z`}return`<path d="${d}" fill="${c('ray')}"/>`}
const sky=(H,id)=>isFilm()?`<linearGradient id="${id}g" x2="0" y2="1"><stop offset="0" stop-color="${c('sky')}"/><stop offset=".55" stop-color="${c('skym')}"/><stop offset="1" stop-color="${c('skyl')}"/></linearGradient><path d="M0 0H390V${H}H0z" fill="url(#${id}g)"/><radialGradient id="${id}r"><stop stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><circle cx="262" cy="215" r="190" fill="url(#${id}r)"/>`
 :`<path d="M0 0H390V${H}H0z" fill="${c('sky')}"/>`+rays(262,230);
function tree(x,y,s,seed,fruit){const R=rnd(seed),P=[];for(let i=0;i<11;i++){const a=i/11*Math.PI*2,r=(27+R()*7)*s;P.push([x+Math.cos(a)*r*1.05,y-46*s+Math.sin(a)*r]);const b=(i+.5)/11*Math.PI*2;P.push([x+Math.cos(b)*23*s,y-46*s+Math.sin(b)*22*s,1])}
 return S(K([[x-6*s,y-30*s],[x+6*s,y-30*s],[x+8*s,y+2*s],[x-8*s,y+2*s]]),c('trunk'),{w:4*s})+S(P,c('tree'),{w:5*s,sh:[P.map(q=>[q[0]-8*s,q[1]+22*s])],hi:[[[x+4*s,y-70*s],[x+18*s,y-62*s],[x+22*s,y-50*s],[x+14*s,y-58*s]]],in:fruit?[[-14,-58],[10,-40],[-4,-32],[18,-56]].map(([u,v])=>[cir(x+u*s,y+v*s,4.5*s),fruit]):[]})}
// a flowering bush, for the garden of the cat
function bush(x,y,s,seed){const R=rnd(seed),P=[[x-36*s,y+3*s,1]];for(let i=0;i<6;i++){const a=Math.PI*(1-(i+.5)/6),r=(30+R()*8)*s;P.push([x+Math.cos(a)*r*1.1,y-Math.sin(a)*r]);if(i<5){const b=Math.PI*(1-(i+1)/6);P.push([x+Math.cos(b)*25*s,y-Math.sin(b)*23*s,1])}}P.push([x+36*s,y+3*s,1]);
 return S(P,c('tree'),{w:5*s,sh:[P.map(q=>[q[0]-7*s,q[1]+18*s])]})+[[-16,-12],[4,-22],[20,-8],[-2,-6]].map(([u,v])=>S(starP(x+u*s,y+v*s,8*s).map(q=>q.slice(0,2)),'#fff6ea',{w:2.2*s})+S(cir(x+u*s,y+v*s,2.4*s),'#f2c230',{w:0})).join('')}
function rock(x,y,s){return S([[x-34*s,y+4,1],[x-24*s,y-34*s,1],[x-8*s,y-62*s,1],[x+8*s,y-40*s,1],[x+22*s,y-30*s,1],[x+34*s,y+4,1]],c('rock'),{w:5*s,sh:[[[x-40*s,y+6],[x-24*s,y-40*s],[x-8*s,y-62*s],[x-10*s,y-20*s],[x-2*s,y+6]]],hi:[[[x-4*s,y-52*s],[x+6*s,y-38*s],[x+4*s,y-28*s],[x-4*s,y-38*s]]],ln:[[[[x+8*s,y-38*s],[x+6*s,y-18*s],[x+14*s,y-4*s]],2.5*s]]})}
const crater=(x,y,s)=>S(cir(x,y,40*s,13*s),c('rock'),{sh:[[[x-44*s,y-14*s],[x+44*s,y-14*s],[x+30*s,y-2*s],[x-30*s,y-2*s]]],w:4*s});
const stars=(n,H,seed,s=1)=>{const R=rnd(seed);return`<path d="${Array.from({length:n},()=>{const x=R()*390,y=R()*H,r=(1.6+R()*3.4)*s,p=[x,y];return`M${f1(x)} ${f1(y-r)}Q${p.map(f1)} ${f1(x+r)} ${f1(y)}Q${p.map(f1)} ${f1(x)} ${f1(y+r)}Q${p.map(f1)} ${f1(x-r)} ${f1(y)}Q${p.map(f1)} ${f1(x)} ${f1(y-r)}z`}).join('')}" fill="#fff6d8"/>`};
const planet=(x,y,s,v)=>`<g transform="translate(${x} ${y}) scale(${s})">${X.pl(v)}</g>`;

/* ---- goals, standing on 0, 0 ---- */
const t=q=>q.map(a=>[...a,1]);
const kennel=()=>S(t([[-34,0],[-34,-44],[0,-74],[34,-44],[34,0]]),c('wall'),{ln:[[t([[-34,-14],[34,-14]]),2,2],[t([[-34,-29],[34,-29]]),2,2],[t([[-34,-44],[34,-44]]),2,2]],sh:[t([[-40,-60],[-18,-60],[-18,4],[-40,4]])]})+S([[-17,0,1],[-17,-24],[0,-40],[17,-24],[17,0,1]],'#1b1417',{w:3})+S(t([[-46,-38],[0,-82],[46,-38],[38,-30],[0,-66],[-38,-30]]),c('roof'),{sh:[t([[-50,-34],[0,-72],[0,-60],[-40,-24]])]});
const tower=()=>S(t([[-24,0],[-16,-100],[16,-100],[24,0]]),c('wall'),{sh:[t([[-30,2],[-20,-104],[-4,-104],[-6,2]])],ln:[[t([[4,-70],[14,-70]]),2.5,2],[t([[6,-44],[17,-44]]),2.5,2],[t([[2,-20],[13,-20]]),2.5,2],[t([[-12,-58],[-3,-58]]),2.5,2]]})+S(t([[-26,-100],[26,-100],[22,-112],[-22,-112]]),c('roof'),{w:4})+S(t([[-14,-112],[14,-112],[14,-134],[-14,-134]]),'#ffe08a',{w:4,ln:[[t([[0,-112],[0,-134]]),2.5,2]]})+S(t([[-22,-134],[0,-162],[22,-134]]),c('roof'),{sh:[t([[-24,-132],[0,-164],[-4,-132]])]})+S(t([[-7,0],[-7,-22],[0,-30],[7,-22],[7,0]]),'#1b1417',{w:3});
// a wicker basket with a cushion under a small canopy
const basket=()=>L([[-36,-26],[-38,-60],[-22,-84],[0,-90],[22,-84],[38,-60],[36,-26]],9,2)+L([[-36,-26],[-38,-60],[-22,-84],[0,-90],[22,-84],[38,-60],[36,-26]],4.5,2,c('wall'))
 +S([[-42,-52,1],[-36,-76],[-18,-92],[0,-96],[18,-92],[36,-76],[42,-52,1],[28,-60],[14,-52,1],[0,-60],[-14,-52,1],[-28,-60]],c('roof'),{sh:[[[-46,-50],[-34,-78],[-14,-94],[-20,-70],[-16,-48]]],hi:[[[10,-90],[26,-82],[32,-70],[18,-80]]]})
 +S([[-36,-22],[-30,-38],[0,-44],[30,-38],[36,-22],[0,-16]],c('roof'),{sh:[[[-40,-20],[0,-28],[40,-20],[0,-10]]]})
 +S([[-44,-28,1],[0,-20],[44,-28,1],[40,-6],[30,2],[-30,2],[-40,-6]],c('wall'),{ln:[[[[-44,-17],[0,-9],[44,-17]],2.5,2],[[[-42,-8],[0,-1],[42,-8]],2,2],...[-26,-9,9,26].map(x=>[[[x,-28],[x*.92,4]],2,2])],sh:[[[-48,-30],[-28,-24],[-24,6],[-48,6]]]});
const GOAL={dog:kennel,cat:basket,girl:tower,robot:()=>rocket(c('roof'),c('wall'))},SIZE={dog:.95,cat:.92,girl:.85,robot:.76};
/** The goal in the same box of 168 × 184 as the goal of a package. */
export const goal=w=>{const[x,y,u,h]={dog:[-52,-88,104,94],cat:[-52,-102,104,108],girl:[-40,-170,80,176],robot:[-50,-164,100,166]}[w],k=Math.min(168/u,184/h);return`<g transform="translate(${f1(84-(x+u/2)*k)} ${f1(184-(y+h)*k)}) scale(${f1(k*10)/10})">${GOAL[w]()}</g>`};

/** The level selection, 390 × 700. what: dog, cat, girl or robot; the group a-sky holds a thing for the sky. */
export function land(w,id){const garden=w==='dog'||w==='cat',R=rnd(garden?77:91),film=isFilm(),lw=film?0:3.5;let h=sky(720,id);
 h+=w==='robot'?stars(60,330,17)+planet(338,196,.42,0)+planet(28,214,.34,3):cloud(70,190,1.1,11)+cloud(340,140,.9,23)+cloud(180,232,1.25,31);
 h+='<g transform="translate(330 128) scale(.62)"><g class="a-sky"></g></g>';
 h+=garden?S([[-20,270],[40,238],[100,252],[160,226],[230,246],[300,222],[410,250],[410,420],[-20,420]],c('far'),{w:lw,sh:[[[-20,290],[80,262],[170,262],[240,280],[410,270],[410,420],[-20,420]]]})
  :S(K([[-20,262],[410,262],[410,440],[-20,440]]),c('far'),{w:lw,ln:w==='robot'?[]:Array.from({length:22},()=>{const x=R()*380,y=268+R()*70,l=16+R()*40;return[[[x,y],[x+l/2,y-2],[x+l,y]],2.2,0,c('cl')]})});
 // a hill with the goal, then the near one
 h+=S(garden?[[-20,372],[60,330],[130,300],[200,262],[262,240],[330,252],[410,300],[410,560],[-20,560]]:[[100,420,1],[112,350,1],[140,318,1],[166,286,1],[206,262,1],[236,242,1],[300,240,1],[330,262,1],[372,276,1],[410,330,1],[410,560,1],[60,560,1]],c('mid'),{w:lw+1.5,sh:[garden?[[-20,420],[90,350],[190,320],[160,420],[60,470],[-20,500]]:[[90,430],[130,320],[190,270],[170,340],[150,420],[90,480]]],ln:w==='girl'?[[[[320,264],[326,300],[316,330]],3],[[[366,280],[360,330],[372,372]],3],[[[214,268],[206,300]],2.5]]:[]});
 h+=S(garden?[[-20,470],[70,420],[180,430],[300,410],[410,450],[410,740],[-20,740]]:K([[-20,470],[40,430],[90,408],[170,424],[300,408],[350,430],[410,420],[410,740],[-20,740]]),c('near'),{w:lw+1.5,sh:[[[-20,560],[60,520],[120,560],[60,650],[-20,690]],[[330,560],[410,520],[410,740],[260,740],[300,650]]]});
 h+=S(ribbon(),c('path'),{w:lw+1,sh:[[[60,560],[170,590],[320,555],[320,572],[180,620],[60,640]]]});
 // blades of grass or pebbles
 for(let i=0;i<46;i++){const x=R()*390,y=440+R()*260,k=(y-250)/420;if(STOPS.some(q=>Math.hypot(q[0]-x,q[1]-y)<44))continue;h+=garden?L([[x,y],[x+2*k,y-8*k],[x+5*k,y-15*k]],3*k,1)+L([[x+5*k,y],[x+6*k,y-6*k],[x+11*k,y-12*k]],3*k,1):L([[x,y],[x+9*k,y-3*k],[x+18*k,y+1]],3*k)}
 h+=w==='dog'?tree(48,398,.62,3)+tree(338,300,.5,8)+tree(362,478,1.05,5)+tree(26,556,1.25,9)+tree(366,690,1.6,14)
  :w==='cat'?tree(44,396,.66,3,'#f0826a')+bush(342,304,.5,8)+bush(368,472,.9,5)+tree(22,560,1.2,9,'#f0826a')+bush(352,694,1.35,14)
  :rock(30,470,.9)+rock(368,470,1.1)+rock(20,570,1.2)+rock(360,690,1.7)+(w==='robot'?crater(270,660,.7)+crater(76,506,.5)+crater(330,440,.4):'');
 h+=`<g transform="translate(266 250) scale(${SIZE[w]})">${GOAL[w]()}</g>`;
 return h+(film?`<path d="M0 0H390V720H0z" fill="${garden?'#fff3c4':'#ffb27a'}" opacity=".1"/>`:'')}
/** The backdrop behind the figure on other screens, 390 × 320. */
export function back(w,id){const lw=isFilm()?0:4;return sky(330,id)+(w==='robot'?stars(46,270,17,1.3)+planet(214,96,.42,3):cloud(330,130,1.2,23)+cloud(40,250,1.6,11)+cloud(290,290,2,31))
 +(w==='dog'||w==='cat'?S([[-20,300],[120,262],[260,280],[410,252],[410,360],[-20,360]],c('near'),{w:lw}):S(K([[-20,276],[410,276],[410,360],[-20,360]]),c('far'),{w:lw}))
 +'<g transform="translate(318 176) scale(.82)"><g class="a-sky"></g></g>'}
