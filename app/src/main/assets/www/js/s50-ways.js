/* Picture explanations for S50. Every way to the answer is a list of steps, each with a caption and a picture. Tens are blue, ones are orange. */
import {t} from './i18n.js';
const val=p=>p.op==='+'?p.a+p.b:p.a-p.b;
const C={t:['var(--tens)','var(--tensb)'],o:['var(--ones)','var(--onesb)'],n:['var(--ink)','var(--soft)'],r:['#2a1c14','#ffd23b']};
const g=(s,cur,h)=>s>cur?'':`<g${s===cur&&s?' class="new"':''}>${h}</g>`;
const blocks=(v,x,y)=>{const t=Math.floor(v/10),o=v%10,w=t*6+(t&&o?4:0)+Math.min(o,5)*6;let h='',X=x-w/2;
 for(let i=0;i<t;i++)h+=`<rect x="${X+i*6+.5}" y="${y}" width="4.500" height="16" rx="1.500" fill="var(--tens)"/>`;X+=t*6+(t&&o?4:0);
 for(let i=0;i<o;i++)h+=`<circle cx="${X+(i%5)*6+3}" cy="${y+4+(i>4?8:0)}" r="2.600" fill="var(--ones)"/>`;return h};
const node=(x,r,v,c)=>{const y=r*92+4,res=c==='r';return`<rect x="${x-32}" y="${y}" width="64" height="56" rx="14" fill="${C[c][1]}" stroke="${C[c][0]}" stroke-width="3"/><text x="${x}" y="${y+27}" font-size="25" style="${res?'fill:#2a1c14':''}">${v}</text>${res?'':blocks(v,x,y+34)}`+(res?`<text x="${x}" y="${y+47}" font-size="13" style="fill:#2a1c14">${t("w.result")}</text>`:'')};
const link=(x1,r,x2,c)=>{const y=r*92+62,z=r*92+94;return`<path d="M${x1} ${y}C${x1} ${y+18} ${x2} ${z-18} ${x2} ${z}" fill="none" stroke="${C[c][0]}" stroke-width="5" stroke-linecap="round"/>`};
const op=(x,r,s)=>`<text x="${x}" y="${r*92+41}" font-size="${s==='&'?18:28}">${s==='&'?t('w.and'):s}</text>`;
const pic=(h,body)=>`<svg id="pic" viewBox="0 0 360 ${h}" role="img" aria-label="${t('w.pic')}">${body}</svg>`;

function byTens(p){let{a,b,op:o}=p,aT=a-a%10,aO=a%10;const bT=b-b%10,bO=b%10,sub=o==='−';
 if(sub&&bO>aO){aT-=10;aO+=10}
 const T=sub?aT-bT:aT+bT,O=sub?aO-bO:aO+bO;
 const parts=[],sp=(t,u,x,px)=>{if(t&&u)parts.push([x-40,t,'t',px],[x+40,u,'o',px]);else parts.push([x,t||u,t?'t':'o',px])};
 sp(aT,aO,88,88);sp(bT,bO,272,272);
 const s=[];if(aT&&aO)s.push(t('w.is',{n:a,x:aT,y:aO}));if(bT&&bO)s.push(t('w.is',{n:b,x:bT,y:bO}));if(!s.length)s.push(t('w.tensOnes',{x:a>b?a:b,y:a>b?b:a}));
 const calc=(x,y,r,n)=>x&&y?t('w.group',{n,c:`${x} ${o} ${y} = ${r}`}):`${n}: ${r}.`;
 return{name:t('w.byTens'),cap:[t('w.split'),s.join(' '),calc(aT,bT,T,t('w.tens'))+' '+calc(aO,bO,O,t('w.ones')),t('w.together',{c:`${T} + ${O} = ${T+O}`})],
 draw:c=>pic(338,g(0,c,node(88,0,a,'n')+op(180,0,o)+node(272,0,b,'n'))
 +g(1,c,parts.map(q=>link(q[3],0,q[0],q[2])+node(q[0],1,q[1],q[2])).join('')+(aT&&aO?op(88,1,'&'):'')+(bT&&bO?op(272,1,'&'):'')+op(180,1,o))
 +g(2,c,parts.map(q=>link(q[0],1,q[2]==='t'?110:250,q[2])).join('')+node(110,2,T,'t')+op(180,2,'+')+node(250,2,O,'o'))
 +g(3,c,link(110,2,180,'t')+link(250,2,180,'o')+node(180,3,T+O,'r')))}}
function bySteps(p,x,y,why){const{a,b,op:o}=p,m=o==='+'?a+x:a-x,r=val(p);
 return{name:t('w.bySteps'),cap:[t(o==='+'?'w.addParts':'w.subParts',{n:b}),t(why,{n:b,x,y}),t('w.first',{c:`${a} ${o} ${x} = ${m}`}),t('w.then',{c:`${m} ${o} ${y} = ${r}`})],
 draw:c=>pic(338,g(0,c,node(70,0,a,'n')+op(155,0,o)+node(245,0,b,'n'))
 +g(1,c,link(70,0,70,'n')+link(245,0,190,'t')+link(245,0,300,'o')+node(70,1,a,'n')+op(130,1,o)+node(190,1,x,'t')+op(245,1,'&')+node(300,1,y,'o'))
 +g(2,c,link(70,1,130,'n')+link(190,1,130,'t')+link(300,1,300,'o')+node(130,2,m,'t')+op(215,2,o)+node(300,2,y,'o'))
 +g(3,c,link(130,2,180,'t')+link(300,2,180,'o')+node(180,3,r,'r')))}}
function jumps(p){let s,e,L;const js=[];
 if(p.f){const v=val(p),known=p.f==='a'?p.b:p.a;s=p.op==='+'?known:v;e=p.op==='+'?v:p.a}else{s=p.a;e=val(p)}
 const d=e>s?1:-1;let at=s;const go=n=>{if(n){js.push([at,at+d*n]);at+=d*n}};
 if(p.f){const up=(10-s%10)%10;if(s+up<=e){go(up);go(Math.floor((e-at)/10)*10)}go(e-at)}
 else{go(p.b-p.b%10);const r=Math.abs(e-at),h=d>0?(10-at%10)%10:at%10;if(h&&h<r){go(h);go(r-h)}else go(r)}
 const sg=d>0?'+':'−',sz=js.map(([x,y])=>Math.abs(y-x)),lo=Math.floor(Math.min(s,e)/10)*10,hi=Math.max(lo+10,Math.ceil(Math.max(s,e)/10)*10),X=v=>22+(v-lo)/(hi-lo)*316,Y=150;
 const cap=[p.f?t('w.gap',{s,e}):js.length>1?t(d>0?'w.addJumps':'w.subJumps',{s,n:p.b,c:sz.join(' + ')}):t(d>0?'w.addJump':'w.subJump',{s,n:p.b}),...js.map(([x,y],i)=>t('w.jump',{j:sg+sz[i],x,y}))];
 if(p.f)cap[js.length]+=js.length>1?' '+t('w.sum',{c:`${sz.join(' + ')} = ${e-s}`}):' '+t('w.missing',{n:e-s});else cap[js.length]+=js.length>1?' '+t('w.wholeNumber',{n:p.b,e}):' '+t('w.resultIs',{e});
 let ticks='';for(let v=lo;v<=hi;v++)ticks+=`<path d="M${X(v)} ${Y-(v%10?6:12)}V${Y+(v%10?6:12)}" stroke="var(--ink)" stroke-width="${v%10?1.500:3}"/>`+(v%10?'':`<text x="${X(v)}" y="${Y+33}" font-size="16">${v}</text>`);
 const pts=[s,...js.map(j=>j[1])];let row={},used=[];pts.forEach(v=>{if(v%10===0)return;let r=0;while(used.some(u=>u[1]===r&&Math.abs(X(u[0])-X(v))<30))r++;used.push([v,r]);row[v]=r});
 const dot=(v,k)=>`<circle cx="${X(v)}" cy="${Y}" r="8" fill="${k?'#ffd23b':'var(--ink)'}" stroke="var(--ink)" stroke-width="3"/>`+(v%10?`<text x="${X(v)}" y="${Y+54+row[v]*21}" font-size="20">${v}</text><path d="M${X(v)} ${Y+12}V${Y+38+row[v]*21}" stroke="var(--ink)" stroke-width="1.500" stroke-dasharray="3 3"/>`:'');
 let pm=-99,pr=0;
 const arcs=js.map(([x,y],i)=>{const w=Math.abs(X(y)-X(x)),h=Math.min(84,26+w*.4),m=(X(x)+X(y))/2,c=sz[i]%10?'var(--ones)':'var(--tens)';pr=Math.abs(m-pm)<42?pr+1:0;pm=m;const ty=Y-h-14-pr*25;
  return g(i+1,99,'')&&[`<path d="M${X(x)} ${Y-10}Q${m} ${Y-10-h*1.700} ${X(y)} ${Y-10}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><text x="${m}" y="${Math.max(18,ty)}" font-size="22" style="fill:${c}">${sg}${sz[i]}</text>`,dot(y,i===js.length-1)]});
 // the whole number and its jumps are on top, future jumps are hinted at to show that something is still left
 const parts=c=>p.f||js.length<2?'':`<text x="180" y="-10" font-size="24">${p.b} = ${sz.map((n,i)=>`<tspan style="fill:${n%10?'var(--ones)':'var(--tens)'}" opacity="${i<c?1:.4}">${n}</tspan>`).join(' + ')}</text>`;
 const ghost=c=>js.map(([x,y],i)=>{if(i<c)return'';const w=Math.abs(X(y)-X(x)),h=Math.min(84,26+w*.4),m=(X(x)+X(y))/2;return`<path d="M${X(x)} ${Y-10}Q${m} ${Y-10-h*1.700} ${X(y)} ${Y-10}" fill="none" stroke="var(--mute)" opacity=".55" stroke-width="3" stroke-dasharray="4 7" stroke-linecap="round"/>`}).join('');
 return{name:t('w.jumps'),cap,draw:c=>pic(270,`<g transform="translate(0 34)">${parts(c)}${ghost(c)}<path d="M12 ${Y}H348" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>${ticks}`+arcs.map((r,i)=>g(i+1,c,r[0]+r[1])).join('')+dot(s,0)+'</g>')}}
function whole(p){const v=val(p),W=p.op==='+'?v:p.a,k=p.op==='−'?v:p.f==='a'?p.b:p.a,q=W-k,w=Math.min(262,Math.max(66,328*k/W)),bar=(x,y,w,t,c)=>`<rect x="${x}" y="${y}" width="${w}" height="58" rx="12" fill="${C[c][1]}" stroke="${C[c][0]}" stroke-width="3"/><text x="${x+w/2}" y="${y+39}" font-size="28" style="${c==='r'?'fill:#2a1c14':''}">${t}</text>`;
 return{name:t('w.parts'),cap:[t('w.whole',{w:W,k}),t('w.check',{a:`${W} − ${k} = ${q}`,b:`${k} + ${q} = ${W}`})],draw:c=>pic(180,`<text x="180" y="20" font-size="16">${t("w.wholeWord")}</text>`+bar(16,28,328,W,'n')+bar(16,96,w-3,k,'t')+(c?g(1,c,bar(16+w+3,96,325-w,q,'r')):bar(16+w+3,96,325-w,'?','o'))+`<text x="${16+w/2}" y="174" font-size="16">${t("w.known")}</text><text x="${19+w+(325-w)/2}" y="174" font-size="16">${t("w.unknown")}</text>`)}}
function dots(p){const{a,b,op:o}=p,r=val(p),sub=o==='−',D=i=>[52+(i%5)*64,42+Math.floor(i/5)*66];
 const frame=Array.from({length:10},(_,i)=>{const[x,y]=D(i);return`<rect x="${x-30}" y="${y-31}" width="60" height="62" rx="10" fill="var(--soft)"/>`}).join(''),ball=(i,c)=>`<circle cx="${D(i)[0]}" cy="${D(i)[1]}" r="21" fill="${c}"/>`;
 return{name:t('w.dots'),cap:[t('w.here',{n:a}),sub?t('w.cross',{n:b}):t('w.addDots',{n:b}),sub?t('w.left',{r,c:`${a} − ${b} = ${r}`}):t('w.all',{r,c:`${a} + ${b} = ${r}`})],
 draw:c=>pic(146,frame+Array.from({length:a},(_,i)=>ball(i,'var(--tens)')).join('')+g(1,c,Array.from({length:b},(_,i)=>{if(!sub)return ball(a+i,'var(--ones)');const[x,y]=D(a-1-i);return`<path d="M${x-22} ${y+22}L${x+22} ${y-22}" stroke="var(--panel)" stroke-width="13"/><path d="M${x-22} ${y+22}L${x+22} ${y-22}" stroke="var(--ones)" stroke-width="6" stroke-linecap="round"/>`}).join('')))}}
export const ways=p=>{if(p.f)return[jumps(p),whole(p)];
 if(p.lv===0)return[dots(p),jumps(p)];
 if(p.lv===4)return[byTens(p),bySteps(p,p.b-p.b%10,p.b%10,'w.partsTens'),jumps(p)];
 const h=p.op==='+'?10-p.a%10:p.a%10;
 if((p.lv===1||p.lv===3)&&h<p.b&&h>0&&h<10)return[bySteps(p,h,p.b-h,'w.partsTen'),jumps(p)];
 return[byTens(p),jumps(p)]};
