/* Pictures for N100: dots in rows next to the question and explanations as a list of steps. Easy questions go row by row,
   harder ones are split into five rows and the rest, nines go through ten, fours are twice two. */
import {t,tn} from './i18n.js';
import {g,pic} from './draw.js';
const T1='var(--tens)',T2='var(--ones)',T0='var(--ink)',T3='var(--rest)';
const val=p=>p.op==='×'?p.a*p.b:p.a/p.b,range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const row=n=>tn('n.row',n),dot=n=>tn('n.dot',n),per=n=>tn('n.per',n),div=(a,b)=>`${a} ${t('op.div')} ${b}`;
/* rows of dots; a gap after the fifth row and column makes counting easier */
const rows=(x,y,n,C,s,fill,o='')=>range(n*C,k=>{const i=Math.floor(k/C),j=k%C;return`<circle cx="${(x+(j+.5)*s+(j>4?s*.35:0)).toFixed(1)}" cy="${(y+(i+.5)*s).toFixed(1)}" r="${(s*.38).toFixed(1)}" fill="${fill}" ${o}/>`}).join('');
/** Rows, dots in a row and the remainder of a question. */
const shape=p=>p.op===':'?[Math.floor(p.a/p.b),p.b,p.a%p.b]:p.f==='b'?[p.b,p.a,0]:[p.a,p.b,0];
/** The picture under a question; done = after the answer, with the split into five rows and the rest in colour. */
export function dots(p,done){const[R,C,z]=shape(p),n=R+(z?1:0),s=Math.min(24,126/(n+(n>5?.35:0)),310/(C+.35)),x=(340-(C+(C>5?.35:0))*s)/2,gap=R>5?s*.35:0,y=(132-n*s-gap)/2;
 return`<svg class="dots" viewBox="0 0 340 132" role="img" aria-label="${t('n.aria',{r:row(R),d:per(C)})}${z?t('n.ariaRest',{d:dot(z)}):''}">${rows(x,y,Math.min(R,5),C,s,done?T1:T0)}${R>5?rows(x,y+5*s+gap,R-5,C,s,done?T2:T0):''}${z?rows(x,y+R*s+gap,1,z,s,done?T3:T0,done?'':'opacity=".55"'):''}</svg>`}
/** One line under the picture after a typed answer. */
export const explain=p=>{const[R,C,z]=shape(p),n=R*C;return(R>5?t('n.after',{a:`5 × ${C}`,b:`${R-5} × ${C}`,n}):`${R} × ${C} = ${n}`)+(z?', '+t('n.restN',{n:z}):'')};

const lab=(x,y,s,c=T0,z=19)=>`<text x="${x}" y="${y}" font-size="${z}" style="text-anchor:start;fill:${c}">${s}</text>`;
const result=(y,s)=>`<rect x="70" y="${y}" width="220" height="42" rx="13" fill="#ffd23b" stroke="#2a1c14" stroke-width="3"/><text x="180" y="${y+30}" font-size="25" style="fill:#2a1c14">${s}</text>`;
const brace=(x,y,h,c)=>`<path d="M${x} ${y+3}h6v${h-6}h-6" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
const geo=(n,C)=>{const s=Math.min(27,206/n,226/(C+.35));return{s,x:14,w:(C+(C>5?.35:0))*s,H:n*s+14}},y=8;
function rowsWay(p){const{a,b}=p,v=a*b;let R=a,C=b;
 if(a!==b&&(b===9&&a!==10&&a>2||a===10||(a!==9||b<3)&&a>5&&b<=5))[R,C]=[b,a];
 const eq=`${a} × ${b} = ${v}`,intro=(R!==a?t('n.same',{a:`${a} × ${b}`,b:`${R} × ${C}`})+' ':'')+tn('n.rowsOf',R,{d:per(C)});
 if(C===10||R===1||C===1){const G=geo(R,C);return{name:t('w.dots'),cap:[intro,C===10?t('n.byTens',{c:range(R,i=>(i+1)*10).join(', ')}):R===1?tn('n.oneRow',C):t('n.oneEach',{v}),eq+'.'],
  draw:c=>pic(G.H+56,rows(G.x,y,R,C,G.s,c?T1:T0)+(C===10?g(1,c,range(R,i=>lab(G.x+G.w+12,y+(i+.72)*G.s,(i+1)*10,T1,Math.min(19,G.s*.85))).join('')):'')+g(2,c,result(G.H+8,eq)))}}
 if(R===9){const G=geo(10,C),T=C*10,at=G.x+G.w;return{name:t('n.viaTen'),cap:[intro,t('n.extraRow',{c:`10 × ${C} = ${T}`}),t('n.takeBack',{c:`${T} − ${C} = ${v}`}),t('n.so',{c:eq})],
  draw:c=>pic(G.H+56,rows(G.x,y,9,C,G.s,c?T1:T0)+(c?`<g class="${c===1?'new':''}">${rows(G.x,y+9*G.s,1,C,G.s,T2,c>1?'opacity=".35"':'')}</g>`:'')+(c===1?brace(at+6,y,10*G.s,T1)+lab(at+20,y+5*G.s,`10 × ${C}`,T1)+lab(at+20,y+5*G.s+24,`= ${T}`,T1):'')
   +g(2,c,`<path d="M${G.x-4} ${y+9.5*G.s}H${at+4}" stroke="${T2}" stroke-width="4" stroke-linecap="round"/>`+brace(at+6,y,9*G.s,T1)+lab(at+20,y+4.5*G.s,`${T} − ${C}`,T1)+lab(at+20,y+4.5*G.s+24,`= ${v}`,T1)+lab(at+10,y+9.75*G.s,`− ${C}`,T2,17))+g(3,c,result(G.H+8,eq)))}}
 if(R<6){const G=geo(R,C),sum=i=>(i+1)*C;return{name:t('w.dots'),cap:[intro,...range(R,i=>i?`${row(i+1)}: ${sum(i-1)} + ${C} = ${sum(i)}.${i===R-1?' '+t('n.so',{c:eq}):''}`:`${row(1)}: ${C}.`)],
  draw:c=>pic(G.H+56,rows(G.x,y,R,C,G.s,T0,'opacity=".25"')+range(R,i=>g(i+1,c,rows(G.x,y+i*G.s,1,C,G.s,i%2?T2:T1)+lab(G.x+G.w+14,y+(i+.74)*G.s,sum(i),i%2?T2:T1))).join('')+(c===R?result(G.H+8,eq):''))}}
 const k=R-5,G=geo(R+.5,C),y2=y+5.5*G.s,at=G.x+G.w;return{name:t('n.split5'),cap:[intro,t('n.split',{r:tn('n.rowAcc',k)}),`5 × ${C} = ${5*C}.`,`${k} × ${C} = ${k*C}.`,t('n.sumSo',{a:`${5*C} + ${k*C} = ${v}`,b:eq})],
  draw:c=>pic(G.H+56,rows(G.x,y,5,C,G.s,c?T1:T0)+rows(G.x,c?y2:y+5*G.s,k,C,G.s,c?T2:T0)+g(1,c,brace(at+6,y,5*G.s,T1)+brace(at+6,y2,k*G.s,T2))+(c?lab(at+20,y+2.5*G.s+7,`5 × ${C}${c>1?` = ${5*C}`:''}`,T1)+lab(at+20,y2+k*G.s/2+7,`${k} × ${C}${c>2?` = ${k*C}`:''}`,T2):'')+g(4,c,result(G.H+8,`${5*C} + ${k*C} = ${v}`)))}}
function doubleWay(p){const C=p.a===4?p.b:p.a,G=geo(4.5,C),y2=y+2.5*G.s,at=G.x+G.w,sum=`${2*C} + ${2*C} = ${4*C}`;return{name:t('n.double'),cap:[t('n.twice',{c:`${p.a} × ${p.b}`}),`2 × ${C} = ${2*C}.`,t('n.half',{c:sum})],
 draw:c=>pic(G.H+56,rows(G.x,y,2,C,G.s,c?T1:T0)+rows(G.x,y2,2,C,G.s,c>1?T2:T0)+g(1,c,brace(at+6,y,2*G.s,T1)+lab(at+20,y+G.s+7,`2 × ${C} = ${2*C}`,T1))+g(2,c,brace(at+6,y2,2*G.s,T2)+lab(at+20,y2+G.s+7,`2 × ${C} = ${2*C}`,T2)+result(G.H+8,sum)))}}
/* ten boxes with the multiples of C, from a place the child knows (1×, 5×, 10×) step by step */
const path=q=>q>8?range(11-q,i=>10-i):q>5?range(q-4,i=>5+i):range(q,i=>i+1);
const walk=(C,st)=>st.map((n,i)=>i?n<st[i-1]?t('n.stepBack',{c:`${st[i-1]*C} − ${C} = ${n*C}`}):t('n.stepOn',{n:C,c:`${st[i-1]*C} + ${C} = ${n*C}`}):n>4?t('n.known',{c:`${n} × ${C} = ${n*C}`}):`1 × ${C} = ${C}.`);
const strip=(C,st,cap)=>({name:t('n.multiples'),cap,draw:c=>pic(196,range(10,i=>{const n=i+1,x=8+i%5*70,Y=8+Math.floor(i/5)*68,on=st.slice(0,c).includes(n),end=c>=st.length&&n===st.at(-1),ink=end?'fill:#2a1c14':'';
 return`<g class="${n===st[c-1]?'new':''}"><rect x="${x}" y="${Y}" width="64" height="58" rx="12" fill="${end?'#ffd23b':on?'var(--tensb)':'var(--soft)'}" stroke="${end?'#2a1c14':on?T1:'none'}" stroke-width="3"/><text x="${x+32}" y="${Y+18}" font-size="14" style="${ink||'fill:var(--mute)'}">${n} × ${C}</text><text x="${x+32}" y="${Y+46}" font-size="25" style="${ink}">${on?n*C:'·'}</text></g>`}).join('')+`<text x="180" y="176" font-size="19">${t('n.boxes',{n:C})}</text>`)});
function mulStrip(p){let R=p.a,C=p.b;if(p.b===10||p.a!==10&&C>1&&C<=5&&R>5)[R,C]=[C,R];const st=path(R),w=walk(C,st);w[w.length-1]+=' '+t('n.so',{c:`${p.a} × ${p.b} = ${p.a*p.b}`});return strip(C,st,[t('n.find',{o:t('n.ord.'+R),n:C}),...w])}
/* dividing, missing numbers and remainders: how many rows of d can be made */
const parts=p=>{const d=p.f==='b'?p.a:p.b,N=p.f?val(p):p.a;return{d,N,q:Math.floor(N/d),r:N%d}};
function shareWay(p){const{d,N,q,r}=parts(p),f=p.f,k=q>5?q-5:0,A=q-k,G=geo(q+(r?1:0)+(k?.5:0),d),y2=y+A*G.s+(k?G.s*.5:0),y3=y2+k*G.s,at=G.x+G.w,tens=Math.ceil(N/10),hs=geo(Math.max(tens,4),10).s,H=Math.max(G.H,geo(tens,10).H);
 const eq=f?`${p.a} × ${p.b} = ${N}`:div(N,d)+` = ${q}`,cap=[f?t('n.howManyMake',{d:per(d),n:N}):t('n.howMany',{d:dot(N),n:d}),tn('n.make',A,{d,v:A*d})+(k?' '+t('n.left',{n:N-A*d}):'')];
 if(k)cap.push(tn('n.more',k,{c:`${k} × ${d} = ${k*d}`}));
 if(r)cap.push(tn('n.over',r),t('n.restSo',{a:eq,r,b:`${q} × ${d} + ${r} = ${N}`}));else cap.push(f?t('n.missing',{r:row(q),q,c:eq}):t('n.rowsSo',{r:row(q),a:eq,b:`${q} × ${d} = ${N}`}));
 const e=cap.length-1,start=f?rows(G.x,y,1,d,G.s,T1)+lab(at+14,y+G.s*.76,t('n.want',{n:N}),T0,17):rows(G.x,y,Math.floor(N/10),10,hs,T0)+(N%10?rows(G.x,y+Math.floor(N/10)*hs,1,N%10,hs,T0):'');
 return{name:t('w.dots'),cap,draw:c=>pic(H+56,c?g(1,c,rows(G.x,y,A,d,G.s,T1)+brace(at+6,y,A*G.s,T1)+lab(at+20,y+A*G.s/2+7,`${A} × ${d} = ${A*d}`,T1))
  +(k?c<2?rows(G.x,y2,k,d,G.s,T0,'opacity=".25"'):g(2,c,rows(G.x,y2,k,d,G.s,T2)+brace(at+6,y2,k*G.s,T2)+lab(at+20,y2+k*G.s/2+7,`${k} × ${d} = ${k*d}`,T2)):'')
  +(r?c<e-1?rows(G.x,y3,1,r,G.s,T0,'opacity=".25"'):g(e-1,c,rows(G.x,y3,1,r,G.s,T3)+lab(G.x+r*G.s+14,y3+G.s*.76,t('n.restN',{n:r}),T0,17)):'')+g(e,c,result(H+8,r?t('n.restShort',{a:eq,r}):eq)):start)}}
function shareStrip(p){const{d,N,q,r}=parts(p),st=path(q),w=walk(d,st);
 if(r){if(q<10)w[w.length-1]+=' '+t('n.tooMuch',{n:(q+1)*d});w.push(t('n.toGo',{n:N,r,c:`${N} − ${q*d} = ${r}`,s:div(N,d)+` = ${q}`}))}else w[w.length-1]+=' '+t('n.ordIs',{o:t('n.ord.'+q),n:q});
 return strip(d,st,[t(r?'n.biggest':'n.which',{d,n:N}),...w])}
export const ways=p=>p.f||p.op===':'?[shareWay(p),shareStrip(p)]:[rowsWay(p),...(p.a===4||p.b===4)&&Math.min(p.a,p.b)>2&&p.a!==10&&p.b!==10?[doubleWay(p)]:[],mulStrip(p)];
