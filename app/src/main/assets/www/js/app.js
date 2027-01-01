/* Screens and game flow. Teaching rules are in practice.js, modes in s50.js and n100.js, saved data in data.js. */
import * as D from './data.js';
import * as X from './practice.js';
import * as N from './platform.js';
import S50 from './s50.js';
import N100 from './n100.js';
import {t,tn,pick2,setLang,lang} from './i18n.js';
import {parsePack,mergePacks} from './packs.js';
import {SND,sound} from './sound.js';

/* A new mode is a new entry here. docs/new-mode.md describes the interface of a mode. */
const MODES={S50,N100};
const $=i=>document.getElementById(i),pick=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const STAR='<svg class="st" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.600 7.200.8-5.400 4.900 1.500 7.100L12 17.800l-6.300 3.600 1.500-7.100L1.800 9.400 9 8.600z" fill="#fff" stroke="#2a1c14" stroke-width="2" stroke-linejoin="round"/></svg>';
const LOCK='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#2a1c14" stroke-width="3"/><rect x="4" y="10" width="16" height="12" rx="3" fill="#2a1c14"/></svg>';
const BACK='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M15 4L7 12l8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---- state ---- */
let doc,packs=[],update='',adult=false,paused=null,nextT,talkT,last='',shown='',enterT,upd='';
const S0={scr:'home',m:'',lv:0,q:[],i:0,typed:'',tries:0,fb:'',wrong:'',tab:0,step:0,demo:false,mood:'',say:'',res:null,kind:0,grp:'',hint:false,bad:[],prev:null,msg:'',ask:null,fit:null,paid:0};
let S={...S0};
const kid=()=>doc.profiles[doc.current],set=()=>doc.settings;
/* The level selection shows one section of a mode at a time: adding, multiplying, dividing. A round keeps its mode in S.m. */
const hidden=(m,p=kid())=>!!p?.modes[m]?.hidden;
const sections=()=>Object.values(MODES).filter(m=>!hidden(m.id)).flatMap(m=>m.sections.map(s=>({...s,mode:m.id})));
const sec=()=>{const l=sections();return l.find(s=>s.id===kid()?.section)||l[0]};
const showSec=(m,lv)=>{kid().section=MODES[m].sections.find(s=>lv<s.from+s.n).id};
const mid=()=>S.m||sec().mode,mode=()=>MODES[mid()],M=(m=mid())=>kid().modes[m]??=D.newMode();
const enabled=()=>{const on=packs.filter(p=>!set().off.includes(p.id));return on.length?on:packs};
const pack=()=>enabled().find(p=>p.id===kid()?.avatar)||enabled()[0];
/* every avatar has its own completed levels, stars, items and colours; stars and items are shared by all modes */
const W=()=>kid().worlds[pack().id]??=D.newWorld(),done=m=>M(m).done[pack().id]??=[];
const form=(p,k)=>esc(p.forms?.[lang]?.[k]??pick2(p.name));
const palette=()=>pack().palettes.find(p=>p.id===(kid()&&W().pal))||pack().palettes[0];
const levels=()=>mode().levels.length,front=()=>X.frontier(done(),M().start,levels()),open=i=>X.isOpen(done(),M().start,levels(),i);
const kinds=(m=mid())=>X.kindsOf(pack(),m),kindOf=lv=>kinds()[lv%kinds().length];
const homeOf=k=>Object.keys(MODES).find(m=>kinds(m).includes(k)),lvOf=k=>kinds(homeOf(k)).indexOf(k);
const itemOpen=k=>i=>Object.keys(MODES).some(m=>{const l=kinds(m),j=l.indexOf(k);return j>=0&&X.itemOpen(l,j,kid().modes[m]?.done[pack().id]||[],i)}),avail=k=>itemOpen(k)(0);
let saveBad=false;
const save=()=>{if(kid())kid().updated=Date.now();saveBad=!N.persist(JSON.stringify(doc))};
const hello=()=>pack().lines[lang].hello[0];
const go=(scr,o={})=>{clearTimeout(nextT);S={...S0,scr,say:S.say,...o};draw(1)};
const home=()=>go('home',{say:hello()});

/* ---- time per question: measured silently, only while the question is visible ---- */
let spent=0,since=0;
const tick=on=>{if(since)spent+=performance.now()-since;since=on?performance.now():0};
const resume=()=>{if(S.scr!=='play')return;if(S.fb==='ok')nextT=setTimeout(next,1200);else tick(true)};
document.addEventListener('visibilitychange',()=>{tick(!document.hidden&&S.scr==='play'&&!S.fb&&!S.tries);noise()});

const noise=()=>sound(set(),pack().music);
const talk=(k,mood)=>{let s;const T=pack().lines[lang][k];do s=pick(T);while(s===last&&T.length>1);last=s;S.say=s;S.mood=mood||'';look();$('bubble').classList.remove('pop');void $('bubble').offsetWidth;$('bubble').classList.add('pop');$('actor').classList.add('talk');clearTimeout(talkT);talkT=setTimeout(()=>$('actor').classList.remove('talk'),s.length*45)};

/* ---- looks: B calm card, D comic, T ink comic, F anime film. T and F have drawings of their own in the package. ---- */
const STYLE={T:'ink',F:'film'};
/* the look in use; an avatar without drawings for the chosen look is shown in look B */
const look1=()=>{const l=kid()?.look||'B';return STYLE[l]&&!pack().styles?.[STYLE[l]]?'B':l};
const art=(p=pack())=>p.styles?.[STYLE[look1()]];
const vars=o=>Object.entries(o).map(([k,v])=>`--${k}:${v}`).join(';');

/* ---- level selection: a path or, in look D, comic panels ---- */
const PATHS={5:{trail:'M80 600C200 600 305 590 295 520S85 500 95 430S305 410 295 340S100 320 110 250S220 200 262 205',stops:[[80,600],[295,520],[95,430],[295,340],[110,250]]},
6:{trail:'M80 604C200 604 315 606 300 540S85 528 95 462S310 456 298 388S90 382 100 318S130 250 226 246Q262 240 262 205',stops:[[80,604],[300,540],[95,462],[298,388],[100,318],[226,246]]}};
const goalIcon=()=>`<svg class="goal" viewBox="-4 -4 176 192" aria-hidden="true">${(art()||pack()).goal}</svg>`;
const onPath=()=>S.scr==='home'&&look1()!=='D';
const lvName=i=>t(`${mid()}.${i}`),state=i=>done().includes(i)?'done':i===front()?'now':open(i)?'open':'locked',CLS={done:'ok',now:'now',open:'',locked:'lock'};
const title=()=>`<h1>${esc(pick2(pack().trail))}<small>${t('home.playing',{ins:form(pack(),'ins')})}</small></h1>`;
/* where the figure stands in the section that is shown */
const here=()=>{const s=sec();return Math.max(0,Math.min(front()-s.from,s.n-1))};
/* Looks T and F, in a landscape of 390 × 700. LAND: level buttons and their size, names [alignment, x, y],
   SPOT: where the figure stands at each level [x, feet, height, bubble x, y, width, class: up = above the figure, end = at the goal], tall figures have their own. */
const LAND={5:{stops:[[112,622],[288,530],[122,428],[254,342],[176,288]],size:[1,.94,.88,.8,.76],names:cur=>[['c',112,656],['r',262,572],['c',cur===1?100:122,459],cur===3?['c',254,370]:['r',280,342],cur===4?['r',200,288]:['l',152,288]]},
6:{stops:[[112,622],[288,530],[196,466],[112,405],[250,344],[176,286]],size:[1,.92,.84,.82,.8,.76],names:cur=>[['c',112,656],['c',300,563],['c',196,494],['c',112,431],cur===4?['c',250,371]:['r',277,344],['r',200,288]]}};
const SPOT={5:[[136,655,150,270,600,114,''],[141,617,157,272,436,114,''],[146,462,112,246,372,138,''],[286,370,98,262,200,122,'up'],[60,312,105,8,145,206,'up end']],
6:[[136,655,150,270,600,114,''],[154,618,108,272,430,114,''],[234,505,84,238,370,146,'up'],[146,434,86,232,376,148,''],[286,370,98,262,200,122,'up'],[60,312,105,8,145,206,'up end']],
tall5:[[138,655,185,266,600,118,''],[151,617,196,268,434,118,''],[150,462,130,238,385,142,''],[286,370,118,262,182,122,'up'],[60,314,122,8,142,206,'up end']],
tall6:[[138,655,185,266,600,118,''],[166,618,128,272,428,114,''],[238,508,92,238,362,146,'up'],[146,436,104,218,374,150,''],[286,370,118,262,182,122,'up'],[60,314,122,8,142,206,'up end']]};
function landMap(){const cur=here(),{from,n}=sec(),{stops,size,names}=LAND[n],pc=(v,k)=>(v/k*100).toFixed(2)+'%',px=v=>pc(v,390),py=v=>pc(v,700),m=$('map');m.dataset.k='';
 m.innerHTML=`<svg viewBox="0 0 390 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${art().land}</svg>${title()}`+stops.map(([x,y],j)=>{const i=from+j,s=state(i),[c,a,b]=names(cur)[j];return`<p class="${c}" style="left:${px(a)};top:${py(b)}">${lvName(i)}</p><button data-lv="${i}" class="${CLS[s]}" aria-disabled="${s==='locked'}" style="left:${px(x)};top:${py(y)};--k:${size[j]}" aria-label="${t('lv.title',{n:i+1,t:lvName(i)})}, ${t('lv.'+s)}">${s==='locked'?LOCK:i+1}</button>`}).join('');
 const[x,feet,h,bx,by,bw,c]=SPOT[(pack().tall?'tall':'')+n][cur];Object.assign($('actor').style,{height:py(h),top:py(feet-h),left:px(x)});const b=$('bubble');Object.assign(b.style,{left:px(bx),width:px(bw),...c?{top:'auto',bottom:py(703-feet+h)}:{top:py(by)}});b.style.setProperty('--tail',pc(x+h*(pack().tall?.33:.45)-bx,bw));b.className=c}
/* the sky behind the figure on the other screens of these looks */
function backdrop(){const m=$('map'),k=art()&&!PLAIN.includes(S.scr)?pack().id+look1():'';if(k&&m.dataset.k===k)return;m.dataset.k=k;m.innerHTML=k?`<svg viewBox="0 0 390 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${art().back}</svg>`:''}
function map(){if(art())return landMap();const p=pack(),cur=here(),{from,n}=sec(),{trail:TRAIL,stops:STOPS}=PATHS[n],six=n===6;
 $('map').innerHTML=`<svg viewBox="0 0 390 660" aria-hidden="true"><path d="M-2000-400H2400V300H-2000z" fill="var(--sky2)"/><path d="M-2000 190H0Q90 150 200 172T390 160H2400V400H-2000z" fill="var(--hill)"/><path d="M-2000 320H0Q190 270 390 320H2400V662H-2000z" fill="var(--lawn)"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${TRAIL}" stroke="#2a1c14" stroke-width="50"/><path d="${TRAIL}" stroke="var(--path)" stroke-width="42"/></g><g transform="translate(226 100) scale(.62)">${p.goal}</g>${[[28,400,.8],[362,250,.8],[352,452,.75],[26,540,.7],[350,640,.8]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})">${p.deco}</g>`).join('')}</svg>${title()}`+STOPS.map(([x,y],j)=>{const i=from+j,s=state(i);return`<p style="${six?`width:max-content;left:${x/3.9}%`:`left:${(j%2?300:84)/3.9}%`};top:calc(${y/6.6}% + ${six?30:36}px)">${lvName(i)}</p><button data-lv="${i}" class="${CLS[s]}" aria-disabled="${s==='locked'}" style="left:${x/3.9}%;top:${y/6.6}%" aria-label="${t('lv.title',{n:i+1,t:lvName(i)})}, ${t('lv.'+s)}">${i+1}${s==='locked'?LOCK:''}</button>`}).join('');
 // the figure stands at the current level with the bubble right next to it
 const[x,y]=STOPS[cur],R=cur%2||cur===5,b=$('bubble').style,w=p.place.w,dx=R?x-33-w:x+30;
 Object.assign($('actor').style,{top:(y-p.place.up)/6.6+'%',left:dx/3.9+'%'});
 Object.assign(b,{top:(R?y-(six?12:26):y-(six?12:4))/6.6+'%',...R?{left:'auto',right:100-dx/3.9+'%'}:{left:(dx+w)/3.9+'%'},width:(R?dx-8:382-w-dx)/3.9+'%'});$('bubble').className=R?'flip':''}
const strips=()=>`${title()}<div class="strips n${sec().n}">${mode().levels.map((e,i)=>{if(i<sec().from||i>=sec().from+sec().n)return'';const s=state(i);return`<button data-lv="${i}" class="${CLS[s]}" aria-disabled="${s==='locked'}"><span><b>${t('lv',{n:i+1})}</b>${lvName(i)}</span><i>${s==='locked'?LOCK:e}</i>${i===sec().from+sec().n-1?goalIcon():''}<small>${s==='open'?'':t('lv.'+s)}</small></button>`}).join('')}</div>`;
const tabs=()=>onHome()&&sections().length>1?sections().map(s=>`<button data-sec="${s.id}" aria-pressed="${s.id===sec().id}">${t('sec.'+s.id)}</button>`).join(''):'';
const onHome=()=>S.scr==='home';

/* ---- items ---- */
/* an item is tried on first (S.fit) and taken with a button, as a gift or for stars; what no completed level has opened yet stays a secret */
const PRICE=5,giftOf=(k,i)=>itemOpen(k)(i)&&W().gifts[k.id]>0,fitted=()=>S.fit&&{k:pack().kinds.find(k=>k.id===S.fit.k),i:S.fit.i};
const icon=(k,i)=>{const a=art(),d=a?a.kinds[k.id]:k;return`<svg viewBox="${d.box}" aria-hidden="true"${a?'':' stroke="#2a1c14" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'}><g${d.rot?` transform="${d.rot}"`:''}>${d.items[i].svg}</g></svg>`};
const wares=k=>{const w=W(),own=w.own[k.id]||[],is=itemOpen(k);return`<div class="wares">${k.items.map((it,i)=>{const has=own.includes(i),fit=S.fit?.k===k.id&&S.fit.i===i,no=!has&&!is(i),gift=!has&&giftOf(k,i),rare=i>=k.rare;
return`<button data-buy="${k.id}:${i}" class="${gift?'gift':''} ${rare?'rare':''} ${fit?'fitting':''}" aria-pressed="${fit||!S.fit&&w.wear[k.id]===i}" ${no?'disabled':''}>${no?`<i aria-hidden="true">?</i><b>${t(rare?'shop.rare':'shop.secret')}</b>`:`${icon(k,i)}<b>${esc(pick2(it.name))}</b>`}${fit?t('shop.fit'):has?t(w.wear[k.id]===i?'shop.on':'shop.use'):no?t(rare?'shop.rareLv':'lv',{n:lvOf(k)+1+(rare?kinds(homeOf(k)).length:0)}):t(gift?'shop.pick':'shop.buy')}</button>`}).join('')}</div>${counter()}`};
/* the bar under the items: the figure trying an item on with its price, or what has just been paid */
const counter=()=>{const f=fitted(),n=W().stars;if(!f)return S.paid?`<div class="fit paid" role="status">${STAR}<div><b>${t('pay.done',{n:S.paid})}</b><span>${tn('pay.left',n)}</span></div></div>`:'';
 const p=pack(),gift=giftOf(f.k,f.i),few=!gift&&n<PRICE;
 return`<div class="fit"><svg id="fitting" viewBox="${(art()||p).box}" class="fig fig-${p.id}" aria-hidden="true">${figure(p,'b')}</svg><div role="status"><b>${esc(pick2(f.k.items[f.i].name))}</b><span>${gift?t('pay.gift'):few?tn('pay.need',PRICE-n):`${tn('pay.have',n)} ${tn('pay.after',n-PRICE)}`}</span></div><button class="big" data-act="take" ${few?'disabled':''}>${t(gift?'pay.take':'pay.buy')}</button></div>`};
/* items are grouped by the mode they come from; those of a hidden mode stay visible once the child has some */
const groups=()=>Object.keys(MODES).filter(m=>{const l=pack().kinds.filter(k=>homeOf(k)===m);return l.length&&(!hidden(m)||l.some(k=>W().own[k.id]?.length||W().gifts[k.id]))});
const badge=n=>n?` <u>${n}</u>`:'';
const closet=()=>{const gs=groups(),grp=gs.includes(S.grp)?S.grp:gs.includes(sec().mode)?sec().mode:gs[0],l=kinds(grp),k=l[S.kind]||l[0],gift=W().gifts[k.id],n=lvOf(k)+1;
return`${gs.length>1?`<div class="tabs from" role="group" aria-label="${t('shop.groups')}">${gs.map(m=>`<button data-grp="${m}" aria-pressed="${m===grp}">${t('shop.'+m)}${badge(kinds(m).some(x=>W().gifts[x.id])&&t('home.gift'))}</button>`).join('')}</div>`:''}<div class="tabs kinds" role="group" aria-label="${t('shop.kinds')}">${l.map((x,j)=>`<button data-kind="${j}" aria-pressed="${x===k}" class="${avail(x)?'':'shut'}">${esc(pick2(x.name))}${badge(W().gifts[x.id])}</button>`).join('')}</div><p class="mute">${gift?t('shop.gift',{x:esc(pick2(k.pick))}):t(avail(k)?'shop.how':'shop.unlock',{n,m:t('shop.in'+homeOf(k))})}${k.rare===undefined?'':' '+t('shop.rareHow',{n:n+l.length})}</p>${wares(k)}`};

/* ---- screen parts ---- */
const bar=(h,to='menu')=>`<div class="bar"><button data-go="${to}" aria-label="${t('back')}">${BACK}</button><h1>${h}</h1></div>`;
const seg=(act,opts,cur,label)=>`<div class="seg" role="group" aria-label="${label}">${opts.map(([v,n])=>`<button data-set="${act}:${v}" aria-pressed="${String(v)===String(cur)}">${n}</button>`).join('')}</div>`;
const onoff=(act,on,label)=>seg(act,[[1,t('on')],[0,t('off')]],on?1:0,label);
const keypad=()=>`<div class="keys">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join('')}<button class="del" data-k="del">${t('del')}</button><button data-k="0">0</button><button class="go" data-k="go">${t('done')}</button></div>`;
const pips=()=>`<div class="pips" role="img" aria-label="${S.typed.length} / 4">${[0,1,2,3].map(i=>`<i class="${i<S.typed.length?'on':''}"></i>`).join('')}</div>`;
const langs=()=>seg('lang',[['cs','Čeština'],['en','English']],lang,t('par.lang'));
/* one part of a question; null is the box for the answer, 'rest' the second box for a remainder */
const cell=(v,p)=>{const x=S.fb==='ok'?String(mode().answer(p)):S.typed,two=mode().rest?.(p),box=(id,n,text)=>`<span id="${id}" class="${S.fb}" aria-label="${t(n)}">${text||'?'}</span>`;
 return v===null?box('box','play.answer',two?x[0]:x):v==='rest'?`<small>${t('play.rest')}</small>${box('box2','play.restBox',x[1])}`:`<span>${v}</span>`};
const show=(p,v)=>mode().show?.(p,v)??v;
/* below the card: options, or the keypad, or after the answer the dots that were hidden before it */
const answers=p=>{const ok=S.fb==='ok',right=mode().answer(p);
 if(ok&&mode().dots&&!p.d&&!S.hint)return`<div class="after ${p.m}">${mode().dots(p,true)}<p>${mode().explain(p)}</p></div>`;
 return p.m==='c'?`<div class="opts ${mode().rest(p)?'two':''}" role="group" aria-label="${t('play.options')}">${p.o.map(v=>{const x=S.bad.includes(v);return`<button data-o="${v}" class="${ok&&v===right?'ok':x?'x':''}" ${ok||x?'disabled':''}>${show(p,v)}</button>`}).join('')}</div>`:keypad()};
const msg=()=>`${S.msg?`<p class="msg" role="status">${S.msg}</p>`:''}${saveBad?`<p class="msg">${t('par.saveBad')}</p>`:''}`;
const spanOf={day:7,week:8,month:12,year:5};
function stats(){const kind=S.per||'day',cols=D.summary(kid(),kind,spanOf[kind]),sel=S.col??-1,r=sel<0?D.merge(cols):cols[sel],max=Math.max(1,...cols.map(c=>c.sum[0])),loc=lang==='cs'?'cs-CZ':'en-GB',fmt=(d,o)=>d.toLocaleDateString(loc,o);
 const short=d=>kind==='day'?fmt(d,{weekday:'short'}):kind==='week'?fmt(d,{day:'numeric',month:'numeric'}):kind==='month'?fmt(d,{month:'numeric'}):d.getFullYear();
 const long=d=>kind==='day'?fmt(d,{weekday:'long',day:'numeric',month:'long'}):kind==='week'?t('st.week.of',{d:fmt(d,{day:'numeric',month:'long'})}):kind==='month'?fmt(d,{month:'long',year:'numeric'}):d.getFullYear();
 const[n,ok,ms]=r.sum,pc=(a,b)=>b?Math.round(a/b*100)+' %':'–',best=cols.findIndex(c=>c.sum[0]===max),hard=Object.values(MODES).filter(m=>kid().modes[m.id]).flatMap(m=>X.mistakes(M(m.id),m).map(h=>({...h,text:m.text(h.p)}))).sort((a,b)=>b.w-a.w).slice(0,6);
 return`${bar(t('st.title'))}<p class="mute">${esc(kid().name)}</p><div class="tabs" role="group">${Object.keys(spanOf).map(k=>`<button data-per="${k}" aria-pressed="${k===kind}">${t('st.'+k)}</button>`).join('')}</div>
<div class="chart" role="group" aria-label="${t('st.chart')}">${cols.map((c,i)=>`<button data-col="${i}" aria-pressed="${i===sel}" aria-label="${long(c.from)}: ${c.sum[0]}">${i===sel||sel<0&&i===best?c.sum[0]:''}<i style="height:${c.sum[0]/max*82}%"></i></button>`).join('')}</div><div class="axis" aria-hidden="true">${cols.map(c=>`<span>${short(c.from)}</span>`).join('')}</div>
<p><b>${sel<0?t('st.last.'+kind):long(cols[sel].from)}</b></p>
${n||sel>=0?`<div class="tiles"><div><strong>${n}</strong>${t('st.count')}</div><div><strong>${pc(ok,n)}</strong>${t('st.ok')}</div><div><strong>${n?t('s',{n:Math.round(ms/n/1000)}):'–'}</strong>${t('st.time')}</div></div>`:`<p class="mute">${t('st.none')}</p>`}
${Object.entries(r.modes).map(([id,types])=>{const m=MODES[id];if(!m)return'';const rows={};for(const[k,v]of Object.entries(types)){const f=m.typeInfo(k),o=rows[f.lv]??={c:m.cols.map(()=>0),n:0,ok:0};o.c[f.col]+=v[0];o.n+=v[0];o.ok+=v[1]}
return`<div class="sec"><h2>${t('mode.'+id)}</h2><table><tr><th>${t('st.level')}</th>${m.cols.map(c=>`<th>${t(c)}</th>`).join('')}<th>${t('st.ok')}</th></tr>${Object.entries(rows).map(([lv,o])=>`<tr><td>${+lv+1}. ${t(id+'.'+lv)}</td>${o.c.map(x=>`<td>${x}</td>`).join('')}<td>${pc(o.ok,o.n)}</td></tr>`).join('')}</table></div>`}).join('')}
${hard.length?`<div class="sec"><h2>${t('st.hard')}</h2><div class="hard">${hard.map(h=>`<span>${h.text}<small>${tn('st.wrong',h.w)}</small></span>`).join('')}</div></div>`:''}`}

const PLAIN=['hi','kids','menu','stats','pin','parents'];
const SCR={
hi:()=>S.step===0?`<div class="trio" aria-hidden="true">${enabled().slice(0,4).map(p=>`<svg viewBox="${(art(p)||p).box}" style="${own(p)}" class="fig fig-${p.id}">${figure(p,'h')}</svg>`).join('')}</div><h1>${t('hi.title')}</h1><p>${t('hi.text')}</p>${msg()}<div class="opt sec"><span>${t('hi.lang')}</span>${langs()}</div><div class="sec"><label for="name"><h2>${t('hi.name')}</h2></label><input id="name" maxlength="20" autocomplete="off" value="${esc(S.name||'')}"><p class="mute">${t('hi.nameHint')}</p></div><button class="big" data-act="name">${t('next')}</button>${doc.current?`<button class="lnk" data-act="skippin">${t('cancel')}</button>`:`<button class="lnk" data-act="restore0">${t('hi.restore')}</button>`}`
 :`<h1>${t(S.step===1?'hi.pin':'hi.pinAgain')}</h1><p class="mute">${S.msg||t('hi.pinText')}</p>${pips()}${keypad()}<button class="lnk" data-act="skippin">${t(adult?'cancel':'hi.skip')}</button>`,
pin:()=>`${bar(t('menu.parents'))}<p>${S.msg||t('pin.enter')}</p>${pips()}${keypad()}<button class="lnk" data-act="forgot">${t('pin.forgot')}</button>`,
kids:()=>`${Object.keys(doc.profiles).length>1&&!S.prev?`<h1 style="margin-bottom:14px">${t('kids.title')}</h1>`:bar(t('kids.title'))}<div class="list">${Object.entries(doc.profiles).map(([id,p])=>`<button class="big ${id===doc.current?'':'y'}" data-kid="${id}">${esc(p.name)}</button>`).join('')}</div>`,
menu:()=>`${bar(t('menu.title'),'home')}<div class="list">${[['stats'],['look'],['kids'],['parents']].map(([k])=>`<button class="big y" data-go="${k}">${t('menu.'+k)}${k==='parents'&&update?` <u>${t('menu.update')}</u>`:''}</button>`).join('')}</div>`,
stats,
home:()=>`${look1()==='D'?strips():''}${paused?`<button class="big" data-act="continue" style="margin-bottom:14px">${t('home.resume')}</button>`:''}<button class="big y" data-go="shop">${t('home.dress',{acc:form(pack(),'acc')})}${Object.values(W().gifts).some(Boolean)?` <u>${t('home.gift')}</u>`:''}</button>`,
who:()=>`<h1>${t('who.title')}</h1><p class="mute">${t('who.note')}${paused?' '+t('who.ends'):''}</p><div class="pickers who ${enabled().length%3?'':'c3'}">${enabled().map(p=>`<button data-who="${p.id}" aria-pressed="${p.id===kid().avatar}"><svg viewBox="${(art(p)||p).box}" style="${own(p)}" class="fig fig-${p.id}" aria-hidden="true">${figure(p,'w')}</svg><b>${esc(pick2(p.name))}</b><span class="mute">${esc(pick2(p.about))}</span></button>`).join('')}</div>${kid().avatar?`<button class="big" data-act="back">${S.prev&&S.was===kid().avatar?t('back'):t('who.play',{ins:form(pack(),'ins')})}</button>`:''}`,
look:()=>{const q='<text x="50" y="54" text-anchor="middle" font-size="17" font-weight="800" fill="',k=(c,y)=>[0,1,2,3,4,5].map(i=>`<rect x="${14+i%3*25}" y="${y+(i>2?14:0)}" width="22" height="11" rx="4" fill="${c}"/>`).join(''),L=look1();
return`<h1>${t('look.title')}</h1><h2 style="margin-top:12px">${t('look.style')}</h2><div class="pickers">
<button data-look="B" aria-pressed="${L==='B'}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0h100v100H0z" fill="var(--flat)"/><circle cx="34" cy="26" r="13" fill="#dc9140" stroke="#2a1c14" stroke-width="2"/><rect x="10" y="34" width="80" height="30" rx="9" fill="var(--panel)"/>${q}var(--ink)">17 + 25</text>${k('var(--panel)',70)}</svg>${t('look.B')}</button>
<button data-look="D" aria-pressed="${L==='D'}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0h100v100H0z" fill="var(--panel)"/><g stroke="#2a1c14" stroke-width="2.500"><path d="M6 6H94V32L6 38z" fill="var(--sky1)"/><path d="M6 43L94 37V62L6 65z" fill="#ffd23b"/><circle cx="30" cy="23" r="10" fill="#dc9140"/></g>${q}#2a1c14">17 + 25</text>${k('var(--btn)',71)}</svg>${t('look.D')}</button>
${['T','F'].filter(l=>pack().styles?.[STYLE[l]]).map(l=>`<button data-look="${l}" aria-pressed="${L===l}">${thumb(l)}${t('look.'+l)}</button>`).join('')}</div>
<h2>${t('look.colors')}</h2><div class="pickers c3">${pack().palettes.map(p=>`<button data-pal="${p.id}" aria-pressed="${palette()===p}"><svg viewBox="0 0 60 30" aria-hidden="true">${(art()?['zsky','near','btn']:['flat','lawn','btn']).map((x,j)=>`<path d="M${j*20} 0h20v30h-20z" fill="${(art()?art().palettes[p.id]:p.vars)[x]}"/>`).join('')}</svg>${esc(pick2(p.name))}</button>`).join('')}</div>
<h2>${t('look.sound')}</h2><div class="sound"><div class="opt"><span>${t('look.answers')}</span>${onoff('snd',set().snd,t('look.answers'))}</div><div class="opt"><span>${t('look.music')}</span>${onoff('music',set().music,t('look.music'))}</div><label class="opt"><span>${t('look.vol')}</span><input class="vol" id="vol" type="range" min="0.1" max="1" step="0.1" value="${set().vol}"></label></div>
<button class="big" data-act="back" style="margin-top:10px">${t('done')}</button>`},
shop:()=>`<h1>${t('home.dress',{acc:form(pack(),'acc')})}</h1>${closet()}<div style="margin-top:14px"><button class="big" data-go="home">${t('shop.back')}</button></div>`,
play:()=>{const p=S.q[S.i];return`<div class="card"><div class="head"><span>${t('lv.title',{n:S.lv+1,t:lvName(S.lv)})}</span><button data-act="quit">${t('play.quit')}</button></div>
<div class="prog" role="img" aria-label="${t('play.pos',{i:S.i+1,n:S.q.length})}">${S.q.map((q,i)=>`<i class="${i===S.i&&!q.r?'now':q.r||''}"></i>`).join('')}${goalIcon()}</div>
<div class="task ${mode().rest?.(p)?'two':''}">${mode().cells(p).map(v=>cell(v,p)).join('')}</div>
<p class="hint">${S.fb==='ok'?t('play.right'):S.tries?t('play.wrong',{n:show(p,+S.wrong)}):p.sim?t('play.similar'):p.back?t('play.back'):p.lv<S.lv?t('play.older'):p.f?t('play.fill'):p.m?t(p.m==='c'?'play.choose':'play.write'):''}</p>${!mode().dots?'':p.d||S.hint?mode().dots(p,S.fb==='ok'):S.fb==='ok'?'':`<button class="tip" data-act="hint">${t('play.hint')}</button>`}</div>${answers(p)}`},
explain:()=>{const p=S.q[S.i],ws=mode().ways(p),w=ws[S.tab],end=S.step>=w.cap.length-1;return`<h2>${t('exp.title',{p:mode().text(p).replace(' = _','')})}</h2>
<div class="tabs" role="group" aria-label="${t('exp.ways')}">${ws.map((x,i)=>`<button data-tab="${i}" aria-pressed="${i===S.tab}">${x.name}</button>`).join('')}</div>${w.draw(S.step)}<p class="cap" aria-live="polite">${w.cap[S.step].replace(/ ([×:÷=+−]) /g,'\u00a0$1\u00a0')}</p>
${end?`<div class="row" style="margin:0"><button class="big y" data-step="0">${t('exp.again')}</button><button class="big" id="pri" data-act="next">${t(S.demo?'back':'exp.next')}</button></div>`:`<button class="big" id="pri" data-step="${S.step+1}">${t('exp.step')}</button>`}`},
end:()=>{const r=S.res,hard=S.q.filter(p=>p.r==='bad'),k=kindOf(S.lv),more=r.up&&S.lv<levels()-1;return`<h1>${r.up?t('end.up',{n:S.lv+1}):t('end.done')}</h1>
<div class="score">${STAR}<div><strong>${tn('end.stars',r.st)}</strong>${t('end.for',{n:r.st-r.bonus})}${r.bonus?t('end.bonus',{n:r.bonus}):''}</div></div>
<p>${t('end.first',{a:r.ok,b:S.q.length})} ${r.up?'':t('end.need')}</p>${hard.length?`<p class="mute">${t('end.return')} ${hard.map(p=>`<span style="white-space:nowrap">${mode().text(p)}</span>`).join(', ')}</p>`:''}
${r.up?`<h2 style="margin-top:14px">${W().gifts[k.id]?t('end.gift',{x:esc(pick2(k.pick))}):t(r.full?'end.full':'end.taken')}</h2>${W().gifts[k.id]||r.full?'':`<p class="mute">${t('end.buy')}</p>`}${wares(k)}`:`<p style="margin-top:12px">${t('end.later',{x:esc(pick2(k.pick))})}</p>`}
<div class="row"><button class="big y" data-go="home">${t('end.levels')}</button><button class="big" data-lv="${more?S.lv+1:S.lv}">${t(more?'end.nextLv':'end.more')}</button></div>`},
parents:()=>`${bar(t('par.title'))}${msg()}${update?`<p class="msg">${t('par.new',{v:esc(update)})} ${busy()?'':`<button class="sm" data-act="install" style="background:var(--btn);color:var(--at)">${t('par.get')}</button>`}</p>`:''}${updLine()}
<div class="opt"><span>${t('par.lang')}</span>${langs()}</div><div class="opt"><span>${t('par.round')}</span>${seg('round',[10,12,15].map(n=>[n,n]),set().round,t('par.round'))}</div>
<div class="sec"><h2>${t('par.kids')}</h2><p class="mute">${t('par.modesNote')}</p>${Object.entries(doc.profiles).map(([id,p])=>`<div class="kid">${S.edit===id?`<label for="name">${t('hi.name')}</label><input id="name" maxlength="20" autocomplete="off" value="${esc(p.name)}"><div class="acts" style="margin-top:8px"><button class="sm" data-act="rename">${t('done')}</button></div>`:`<b style="font-size:20px">${esc(p.name)}</b>${Object.keys(MODES).map(m=>{const L=MODES[m].levels.length,at=id+'-'+m,name=t('mode.'+m);return`<div class="mod"><b>${name}</b><div class="opt"><span>${t('par.show')}</span>${onoff('show-'+at,!hidden(m,p),`${t('par.show')}: ${name}`)}</div>${hidden(m,p)?'':`<div class="opt ${L>6?'many':''}"><span>${t('par.start')}</span>${seg('start-'+at,MODES[m].levels.map((_,i)=>[i,i+1]),p.modes[m]?.start||0,`${t('par.start')}: ${name}`)}</div>${MODES[m].choices?`<div class="opt many"><span>${t('par.answers')}</span>${seg('easy-'+at,[[0,t('par.mixed')],[1,t('par.easy')]],p.modes[m]?.easy?1:0,t('par.answers'))}</div>`:''}`}</div>`}).join('')}<div class="acts"><button class="sm" data-act="edit:${id}">${t('par.rename')}</button><button class="sm" data-act="delete:${id}">${t('par.delete')}</button></div>`}</div>`).join('')}<button class="sm" data-act="addkid">${t('kids.add')}</button></div>
<div class="sec"><h2>${t('par.avatars')}</h2><p class="mute">${t('par.avatarsNote')}</p>${packs.map(p=>`<div class="opt"><span>${esc(pick2(p.name))}${p.builtin?'':` <button class="sm" data-act="unpack:${p.id}">${t('par.remove')}</button>`}</span>${onoff('avatar-'+p.id,!set().off.includes(p.id),esc(pick2(p.name)))}</div>`).join('')}<button class="sm" data-act="import">${t('par.import')}</button></div>
<div class="sec"><h2>${t('par.exp')}</h2><p class="mute">${t('par.expNote')}</p><div class="acts">${Object.values(MODES).flatMap(m=>m.demos.map((p,i)=>`<button class="sm" data-act="demo:${m.id}:${i}">${m.text(p).replace(' = _','')}</button>`)).join('')}</div></div>
<div class="sec"><h2>${t('par.pin')}</h2><div class="acts"><button class="sm" data-act="newpin">${t(doc.pin?'par.pinChange':'par.pinSet')}</button>${doc.pin?`<button class="sm" data-act="nopin">${t('par.pinOff')}</button>`:''}</div></div>
<div class="sec"><h2>${t('par.data')}</h2><p class="mute">${t('par.dataNote')}</p><div class="acts"><button class="sm" data-act="backup">${t('par.backup')}</button><button class="sm" data-act="restore">${t('par.restore')}</button></div></div>
<div class="sec"><h2>${t('par.version',{v:esc(N.version())})}</h2><div class="opt"><span>${t('par.updates')}</span>${onoff('updates',set().updates,t('par.updates'))}</div><p class="mute">${t('par.updatesNote')}</p>${upd==='ask'||busy()?'':`<button class="sm" data-act="${update?'install':'check'}">${t(update?'par.get':'par.check')}</button>`}${!upd&&update?`<p class="mute">${t('par.new',{v:esc(update)})}</p>`:''}${updLine(1)}</div>`};
/* a new version: upd is '', ask, none, a percentage, or how the installation ended */
const busy=()=>/^\d/.test(upd);
const updLine=low=>!upd||!low&&!update?'':`<p class="${low?'mute':'msg'}" ${low?'':'role="status"'} data-upd>${busy()?t('upd.load',{n:upd}):t('upd.'+upd)}${/offline|error|denied/.test(upd)&&update?` <button class="sm" data-act="get">${t('upd.web')}</button>`:''}</p>`;
const updTell=x=>{const was=busy();upd=x;if(S.scr!=='parents')return;if(was&&busy())document.querySelectorAll('[data-upd]').forEach(e=>e.textContent=t('upd.load',{n:x}));else if(!S.edit)draw()};

/* ---- drawing ---- */
// copies of a figure get their own ids so that clip paths of two drawings do not clash
const own=p=>vars({...p.palettes[0].vars,...art(p)?.palettes[p.palettes[0].id]}); // a figure in its own colours outside its world
const figure=(p,x,a=art(p)||p)=>a.figure.replace(/(id="|url\(#|href="#)(\w+)/g,`$1${x}-${p.id}-$2`);
/* a small picture of look T or F in the current colours */
const thumb=l=>{const p=pack(),a=p.styles[STYLE[l]],c=a.palettes[palette().id],T=l==='T',line=w=>T?`stroke="#140f12" stroke-width="${w}"`:'',id=s=>s.replace(/(id="|url\(#)(\w+)/g,`$1t$2`);
 return`<svg viewBox="0 0 150 150" style="${vars(c)}" aria-hidden="true"><svg viewBox="0 0 390 320" width="150" height="104" preserveAspectRatio="xMidYMax slice">${id(a.back)}</svg><svg viewBox="${a.face}" y="6" width="150" height="98">${figure(p,'t',a)}</svg><path d="M0 100H150V150H0z" fill="${c.back}"/><rect x="10" y="84" width="130" height="38" rx="${T?3:9}" fill="${T?'#fff6e0':'#fff'}" ${line(4)}/><text x="75" y="112" text-anchor="middle" font-size="25" font-weight="800" fill="#17131a">17 + 25</text>${[0,1,2].map(i=>`<rect x="${10+i*45}" y="129" width="40" height="14" rx="${T?2:5}" fill="${i<2?'#fff6e0':c.btn}" ${line(2.5)}/>`).join('')}</svg>`};
// the drawing in a place for an item is what the figure has while it wears nothing there
const dress=()=>{const w=kid()?W():D.newWorld(),wear=S.fit?{...w.wear,[S.fit.k]:S.fit.i}:w.wear,a=art(),sky=a?$('map').querySelector('.a-sky'):$('sky');$('sky').innerHTML='';for(const k of pack().kinds){const d=a?a.kinds[k.id]:k,it=d.items[wear[k.id]],h=it?.svg||'',pos=it?.at||d.at,at=h&&pos?pos.map(x=>`<g transform="${x}">${h}</g>`).join(''):h;if(k.layer==='sky'){if(sky&&(a||h))sky.innerHTML=at}
 else for(const f of [$('actor'),$('fitting')]){const e=f?.querySelector('.a-'+k.id),id=k.id+(wear[k.id]??'');if(e&&e.dataset.v!==id){e.plain??=e.innerHTML;e.dataset.v=id;e.innerHTML=at||e.plain;e.classList.toggle('on',!!h);
  // an item with a place of its own, such as a bird on the shoulder
  e.classList.toggle('own',!!it?.at)}}}};
const dark=c=>{const n=parseInt(c.length<5?c.slice(1,4).replace(/./g,'$&$&'):c.slice(1,7),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11<140};
function look(){const p=pack(),v=palette().vars,root=document.documentElement,L=look1(),a=art(),key=p.id+(a?L:'');root.lang=lang;
 if(shown!==key){shown=key;$('actor').setAttribute('viewBox',(a||p).box);$('actor').innerHTML=figure(p,'m');$('actor').setAttribute('aria-label',pick2(p.name))}
 for(const o of [v,a?.palettes[palette().id]])for(const k in o)root.style.setProperty('--'+k,o[k]);root.style.colorScheme=palette().dark&&!a?'dark':'light';
 const nav=kid()?tabs():'';$('mods').innerHTML=nav;$('mods').setAttribute('aria-label',t('sec.label'));document.body.className=(a?'R ':'')+L+(p.tall?' tall':'')+' av-'+p.id+(onPath()?' home':'')+(nav?' tabbed':'');$('bubble').textContent=S.say;
 $('actor').setAttribute('class',['fig','fig-'+p.id,S.mood&&'m-'+S.mood,kid()&&W().cape&&'w-cape'].filter(Boolean).join(' '));dress();
 $('top').innerHTML=kid()&&kid().avatar?`<span id="stars" aria-label="${t('top.stars',{n:W().stars})}">${STAR}${W().stars}</span><button id="ba" data-act="who">${t('top.avatar')}</button><button data-act="menu">${t('top.menu')}</button>`:'';
 if(a){const c=a.palettes[palette().id];return N.bars(!nav&&dark(onPath()?c.zsky:c.back))}
 N.bars(dark(nav||L==='D'||PLAIN.includes(S.scr)&&L!=='B'?v.panel:onPath()?v.sky2:v.flat))}
function draw(top){if(paused&&S.scr!=='who'&&paused.av!==kid()?.avatar)paused=null;
 tick(S.scr==='play'&&!S.fb&&!S.tries&&!document.hidden);
 $('app').className=PLAIN.includes(S.scr)?'plain':S.scr==='home'&&!onPath()?'levels':S.scr;
 // dots above the keypad leave less room for the figure
 if(S.scr==='play'){const p=S.q[S.i];$('app').classList.toggle('helped',p.m==='w'&&(p.d||S.hint))}
 $('main').innerHTML=(S.scr==='home'||S.scr==='play'?SCR[S.scr]():`<div class="card">${SCR[S.scr]()}</div>`)+(S.ask?`<div id="ask" role="alertdialog" aria-modal="true"><div class="card"><p>${S.ask.text}</p><div class="row"><button class="big y" data-act="no">${t('cancel')}</button><button class="big" data-act="yes">${S.ask.yes}</button></div></div></div>`:'');
 $('actor').removeAttribute('style');$('bubble').removeAttribute('style');$('bubble').className='';if(onPath())map();else backdrop();look();bubble();
 if(top)scrollTo(0,0);if(S.scr==='explain')$('pri').focus({preventScroll:true})}
/* Off the path the bubble stands beside the mouth of the figure and its tail points there, whatever the height of the scene.
   It must not cover the buttons at the top, and a cut-off figure may have the mouth lower than the bubble can go: then the tail goes as low as it can. */
function bubble(){const s=$('scene'),b=$('bubble'),a=$('actor');if(!pack()||onPath()||!s.offsetHeight){b.classList.remove('beside');return}
 const r=s.getBoundingClientRect(),k=s.offsetHeight/r.height,f=a.getBoundingClientRect(),p=art()||pack(),[,y,,h]=p.box.split(' ').map(Number),mouth=(f.top-r.top+f.height*((p.mouth??y+h*.42)-y)/h)*k;
 const bar=$('ba')?.getBoundingClientRect(),low=look1()==='D'?30:16,room=s.offsetHeight-2-(bar?(bar.bottom-r.top)*k+2:2);
 // a line that does not fit between the buttons and the edge of the scene gets smaller letters
 b.style.fontSize='';for(let z=parseFloat(getComputedStyle(b).fontSize);b.offsetHeight>room&&z>11;)b.style.fontSize=--z+'px';
 const H=b.offsetHeight,edge=parseFloat(getComputedStyle(b).borderTopLeftRadius)+11,at=x=>Math.max(edge,Math.min(H-edge,x)),top=Math.min(s.offsetHeight-H-2,Math.max(bar?(bar.bottom-r.top)*k+8:12,Math.min(mouth-at(H*.6),s.offsetHeight-low-H)));
 b.classList.add('beside');b.style.top=top+'px';b.style.setProperty('--tail',at(mouth-top)+'px')}
{const o=new ResizeObserver(bubble);o.observe($('scene'));o.observe($('bubble'))}
// on a tablet the whole app is scaled up to use the height and width
function fit(){const w=innerWidth,cs=getComputedStyle(document.body),h=innerHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),z=Math.min(w,innerHeight)>=580?Math.min(1.8,Math.max(1,Math.min(w/520,h/880))):1,s=document.documentElement.style;s.setProperty('--z',z.toFixed(3));s.setProperty('--vh',h/z+'px');
 // smaller parts when there is little height left between the system bars
 const c=document.documentElement.classList;c.toggle('tiny',h<=600);c.toggle('low',h<=740);c.toggle('mid',h<=900)}
window.lemaInsets=(a,b,c,d)=>{[['t',a],['r',b],['b',c],['l',d]].forEach(([k,v])=>document.documentElement.style.setProperty('--i'+k,v+'px'));fit()};
addEventListener('resize',fit);

/* ---- round ---- */
function start(lv){paused=null;spent=since=0;const m=mid();showSec(m,lv);S.m=m;const q=X.buildRound(M(),mode(),lv,set().round);X.prepare(M(),mode(),q[0]);go('play',{m,lv,q});save();talk('start')}
function next(){clearTimeout(nextT);if(S.demo)return go('parents');
 if(S.i+1>=S.q.length){S.res=X.finish(M(),W(),done(),S.lv,S.q,kindOf(S.lv),itemOpen(kindOf(S.lv)));save();S.scr='end';S.fb='';draw(1);SND.win();return talk(S.res.up?'up':'end','happy')}
 spent=since=0;Object.assign(S,{scr:'play',i:S.i+1,typed:'',tries:0,fb:'',mood:'',tab:0,step:0,hint:false,bad:[]});X.prepare(M(),mode(),S.q[S.i]);draw(1);if(S.q[S.i].sim)talk('sim')}
function submit(){const p=S.q[S.i];if(S.fb==='ok'||!S.typed||mode().rest?.(p)&&S.typed.length<2)return;const right=+S.typed===mode().answer(p);
 if(!S.tries){tick(false);const ms=Math.min(spent,12e4);X.learn(M(),mode(),p,right,ms);D.count(kid(),doc.device,mid(),mode().type(p),right,ms);p.r=right?'ok':undefined;save()}
 if(right){p.r=S.tries?'bad':'ok';S.fb='ok';draw();SND.ok();talk(S.tries?'ok2':'ok','happy');nextT=setTimeout(next,S.q[S.i+1]?.sim?3500:mode().dots?2800:2000);return}
 SND.no();S.wrong=S.typed;S.bad=[...S.bad,+S.typed];S.typed='';S.tries++;
 if(S.tries<2){S.fb='no';draw();S.fb='';return talk('no','think')}
 p.r='bad';if(S.q.filter(q=>q.sim).length<3)S.q.splice(Math.min(S.i+3,S.q.length),0,mode().similar(p));
 Object.assign(S,{scr:'explain',tab:0,step:0});draw(1);talk('exp','think')}
const stop=()=>{clearTimeout(nextT);tick(false);if(/play|explain/.test(S.scr)&&!S.demo){paused=S;S.av=kid().avatar}};
const goOn=()=>{S=paused;paused=null;showSec(S.m,S.lv);draw(1);resume()};

/* ---- PIN ---- */
const hash=async(s,p)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s+p))),b=>b.toString(16).padStart(2,'0')).join('');
let bad=0,until=0;
async function pinDone(){const p=S.typed;S.typed='';
 if(S.scr==='pin'){const w=Math.ceil((until-Date.now())/1000);if(w>0){S.msg=t('pin.wait',{n:w});return draw()}
  if(await hash(doc.pin.s,p)===doc.pin.h){bad=0;adult=true;return go('parents')}
  SND.no();S.msg=t('pin.bad');if(++bad%5===0){until=Date.now()+30000;S.msg=t('pin.wait',{n:30})}return draw()}
 if(S.step===1){Object.assign(S,{step:2,first:p,msg:''});return draw()}
 if(S.first!==p){SND.no();Object.assign(S,{step:1,msg:t('hi.pinDiffer')});return draw()}
 const s=D.uid();doc.pin={s,h:await hash(s,p)};save();afterPin()}
const afterPin=()=>adult?go('parents'):go('who',{say:hello()});
function press(k){
 if(S.scr==='play'){const p=S.q[S.i];if(S.fb==='ok'||p.m==='c')return;if(k==='go')return submit();SND.key();
  S.typed=k==='del'?S.typed.slice(0,-1):(S.typed==='0'?'':S.typed).slice(0,mode().digits(p)-1)+k;const two=$('box2'),b=$('box');b.className='';b.textContent=(two?S.typed[0]:S.typed)||'?';if(two){two.className='';two.textContent=S.typed[1]||'?'}return}
 if(S.scr!=='pin'&&!(S.scr==='hi'&&S.step))return;
 if(k==='go'){if(S.typed.length===4)pinDone();return}
 S.typed=k==='del'?S.typed.slice(0,-1):(S.typed+k).slice(0,4);SND.key();document.querySelector('.pips').outerHTML=pips();if(S.typed.length===4)pinDone()}

/* ---- actions ---- */
const say=m=>{S.msg=m;S.ask=null;draw(1)};
const ask=(text,yes,act)=>{S.ask={text,yes,act};draw()};
const loadPacks=async()=>{const base=new URL('../avatars/',import.meta.url),ids=await(await fetch(new URL('index.json',base))).json(),b=[],own=[];
 for(const id of ids)b.push(parsePack(await(await fetch(new URL(id+'.lema',base))).text()));
 for(const x of N.importedPacks())try{own.push(parsePack(x))}catch(e){console.warn('package',e.message)}
 packs=mergePacks(b,own);let st=$('packcss');if(!st){st=document.createElement('style');st.id='packcss';document.head.append(st)}st.textContent=packs.map(p=>p.css||'').join('\n');shown=''};
async function restoreFrom(){const f=await N.openFile();if(!f.ok)return f.data==='cancel'?draw():say(t('par.fileBad'));
 try{const d=D.restore(doc,f.data);doc=d;setLang(set().lang);paused=null;save();return true}catch(e){say(t(e.message==='newer'?'par.newer':'par.restoreBad'))}}
const ACT={
 who:()=>{if(S.scr==='who')return;stop();go('who',{prev:S,was:kid().avatar,say:hello()})},
 menu:()=>{stop();go('menu')},
 back:()=>{let p=S.prev;if(S.scr==='who'&&S.was!==kid().avatar)p=paused=null;if(S.scr==='look')return go('menu');if(p&&p===paused)return goOn();if(/end|shop|look/.test(p?.scr)){S=p;return draw(1)}home()},
 quit:()=>{stop();home()},continue:()=>goOn(),next,
 hint:()=>{S.hint=true;SND.key();draw()},
 demo:x=>{const[m,i]=x.split(':');go('explain',{m,demo:true,q:[MODES[m].demos[i]]});talk('exp','think')},
 name:()=>{const n=$('name').value.trim();if(!n)return $('name').focus();const id=D.uid();doc.profiles[id]=D.newProfile(n);const first=!doc.current;if(first||!adult)doc.current=id;paused=null;save();if(!first)return adult?go('parents'):go('who',{say:hello()});go('hi',{step:1})},
 skippin:afterPin,
 forgot:async()=>{const r=await N.deviceLock();if(r.ok){doc.pin=null;bad=until=0;adult=true;save();go('parents',{msg:t('pin.reset')})}else if(r.data==='none'){S.msg=t('pin.noLock');draw()}},
 newpin:()=>go('hi',{step:1}),nopin:()=>{doc.pin=null;save();draw()},
 addkid:()=>go('hi',{step:0}),edit:id=>{S.edit=id;draw();$('name').focus()},
 rename:()=>{const n=$('name').value.trim();if(n){doc.profiles[S.edit].name=n;save()}S.edit=null;draw()},
 delete:id=>ask(t('par.deleteAsk',{n:esc(doc.profiles[id].name)}),t('par.deleteYes'),()=>{delete doc.profiles[id];paused=null;if(doc.current===id)doc.current=Object.keys(doc.profiles)[0]||'';save();if(!doc.current){adult=false;return go('hi')}say('')}),
 import:async()=>{const f=await N.openFile();if(!f.ok)return f.data==='cancel'?0:say(t('par.fileBad'));let p;try{p=parsePack(f.data)}catch(e){return say(t('par.importBad',{e:esc(e.message)}))}
  if(!N.savePack(p.id,f.data))return say(t('par.fileBad'));set().off=set().off.filter(x=>x!==p.id);save();await loadPacks();say(t('par.imported',{n:esc(pick2(p.name))}))},
 unpack:async id=>{N.removePack(id);await loadPacks();paused=null;say('')},
 backup:async()=>{const r=await N.saveFile(`lema-backup-${D.dayKey()}.json`,D.backupText(doc));if(r.ok)say(t('par.backupOk'));else if(r.data!=='cancel')say(t('par.fileBad'))},
 restore:()=>ask(t('par.restoreAsk'),t('par.restoreYes'),async()=>{S.ask=null;if(await restoreFrom())say(t('par.restoreOk'))}),
 restore0:async()=>{if(await restoreFrom())begin()},
 take,get:()=>N.openReleases(),install:()=>N.install(updTell),
 check:async()=>{updTell('ask');const r=await N.latest(true);if(r.ok)found(r.data);updTell(!r.ok?'offline':update?'':'none')},
yes:()=>S.ask?.act(),no:()=>{S.ask=null;draw()}};
function change(k,v){const s=set();
 if(k==='lang'){if(S.scr==='hi')S.name=$('name').value;s.lang=v;setLang(v);S.say=hello()}
 else if(k==='round')s.round=+v;
 else if(k==='updates'){s.updates=v==='1';if(!s.updates)update=''}
 else if(k==='snd'||k==='music')s[k]=v==='1';
 else if(k.startsWith('avatar-')){const id=k.slice(7),off=new Set(s.off);v==='1'?off.delete(id):off.add(id);if(packs.every(p=>off.has(p.id)))return say(t('par.lastAvatar'));s.off=[...off];paused=null}
 else if(/^(start|show|easy)-/.test(k)){const[w,id,m]=k.split('-'),p=doc.profiles[id],o=p.modes[m]??=D.newMode();
  if(w==='start')o.start=+v;if(w==='easy')o.easy=v==='1';
  if(w==='show'){if(v==='0'&&Object.keys(MODES).every(x=>x===m||hidden(x,p)))return say(t('par.lastMode'));o.hidden=v==='0';if(o.hidden&&paused?.m===m)paused=null}}
 save();noise();draw()}
/** A tap on an item: an owned one is put on or off, another one is only tried on. */
function buy(d){const[k,n]=d.split(':'),i=+n,w=W();S.paid=0;
 if(w.own[k]?.includes(i)){S.fit=null;const on=w.wear[k]===i;if(on)delete w.wear[k];else w.wear[k]=i;save();draw();if(!on){SND.ok();talk('wear','happy')}}
 else{S.fit=S.fit?.k===k&&S.fit.i===i?null:{k,i};SND.key();draw()}
 const e=document.querySelector(`[data-buy="${d}"]`);e.focus({preventScroll:true});e.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}
/** Takes the item being tried on, as a gift or for stars, and shows what it cost. */
function take(){const f=fitted(),w=W(),had=w.stars;if(!f||!X.take(w,f.k,f.i,itemOpen(f.k)))return;
 w.wear[f.k.id]=f.i;S.fit=null;S.paid=had-w.stars;save();draw();SND.ok();talk('wear','happy');document.querySelector(`[data-buy="${f.k.id}:${f.i}"]`).focus({preventScroll:true});
 if(S.paid)$('stars').insertAdjacentHTML('beforeend',`<em aria-hidden="true">−${S.paid}</em>`),$('stars').classList.add('spent'),setTimeout(()=>document.querySelector('#stars em')?.remove(),2200)}
// the child can look at more avatars: the chosen one runs in and the screen stays, a round ends only on leaving with another avatar
function who(id){if(id===kid().avatar)return;kid().avatar=id;save();S.say=hello();S.mood='';draw();noise();SND.key();
 document.querySelector(`[data-who="${id}"]`).focus({preventScroll:true});const c=$('app').classList;c.add('enter');clearTimeout(enterT);enterT=setTimeout(()=>c.remove('enter'),900)}
const goto=k=>{if(k!=='parents'&&k!=='pin')adult=false;
 if(k==='parents'&&!doc.pin)adult=true;
 if(k==='parents')return go(doc.pin&&!adult?'pin':'parents');
 if(k==='home')return home();
 if(k==='kids'&&!S.prev)return go('kids',{prev:{}});
 go(k,k==='look'||k==='shop'?{say:pack().lines[lang][k==='look'?'set':'shop'][0]}:{})};
document.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;
 if(d.k)press(d.k);
 else if(d.lv){if(S.scr==='home'&&!open(+d.lv)){SND.no();talk('lock','think')}else start(+d.lv)}
 else if(d.tab){S.tab=+d.tab;S.step=0;draw()}
 else if(d.step){S.step=+d.step;SND.key();draw()}
 else if(d.o){S.typed=d.o;submit()}
 else if(d.sec){kid().section=d.sec;save();S.say=open(sec().from)?hello():t('sec.closed');S.mood='';SND.key();draw(1)}
 else if(d.grp){Object.assign(S,{grp:d.grp,kind:0,mood:'',fit:null,paid:0});draw()}
 else if(d.kind){Object.assign(S,{kind:+d.kind,mood:'',fit:null,paid:0});draw()}
 else if(d.buy)buy(d.buy);
 else if(d.look||d.pal){if(d.look)kid().look=d.look;else W().pal=d.pal;save();draw()}
 else if(d.who)who(d.who);
 else if(d.kid){if(d.kid!==doc.current){paused=null;doc.current=d.kid;save()}kid().avatar?home():go('who',{say:hello()});noise()}
 else if(d.per){S.per=d.per;S.col=-1;draw()}
 else if(d.col){S.col=S.col===+d.col?-1:+d.col;draw()}
 else if(d.set){const i=d.set.lastIndexOf(':');change(d.set.slice(0,i),d.set.slice(i+1))}
 else if(d.act){const i=d.act.indexOf(':');i<0?ACT[d.act]():ACT[d.act.slice(0,i)](d.act.slice(i+1))}
 else if(d.go)goto(d.go)});
document.addEventListener('change',e=>{if(e.target.id==='vol'){set().vol=+e.target.value;save();noise();SND.ok()}});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.target.id==='name'){if(e.key==='Enter')document.querySelector('[data-act=name],[data-act=rename]').click();return}
 if(/^\d$/.test(e.key))press(e.key);else if(e.key==='Backspace')press('del');else if(e.key==='Enter'&&S.scr==='play'&&!e.target.closest?.('#top,.head')){e.preventDefault();if(!e.repeat)press('go')}});
/** The Android back button or gesture. */
window.lemaBack=()=>{if(S.ask)return ACT.no();
 if(S.scr==='home'||S.scr==='hi'&&!doc.current||S.scr==='kids'&&!S.prev||S.scr==='who'&&!kid().avatar)return N.exit();
 if(S.scr==='play'||S.scr==='explain')return S.demo?go('parents'):ACT.quit();
 if(S.scr==='hi')return adult?go('parents'):S.step?go('who',{say:hello()}):goto('menu');
 if(S.scr==='who')return ACT.back();
 goto(/stats|look|kids|pin|parents/.test(S.scr)?'menu':'home')};

/* ---- start ---- */
function begin(){const n=Object.keys(doc.profiles).length;if(!n)return go('hi');if(n>1)return go('kids');kid().avatar?home():go('who',{say:hello()})}
// remembers a version newer than this one; a test build counts as the version it is made from
const found=tag=>{const num=v=>/^v?\d+(\.\d+)*(-debug)?$/.test(v)?v.replace(/^v|-.*/g,'').split('.').map(Number):null,a=num(tag),b=num(N.version());if(!a||!b)return;
 for(let i=0;i<3;i++){const x=(a[i]||0)-(b[i]||0);if(x<0)return;if(x>0){update=tag.replace(/^v/,'');return}}};
async function checkUpdate(){if(!set().updates)return;const r=await N.latest();if(!r.ok)return;found(r.data);if(update&&S.scr==='menu')draw()}
const[now,prev]=N.load();
doc=null;let newer=false;
for(const x of [now,prev])if(!doc)try{doc=D.readDoc(x);if(now&&!(doc&&x===now))N.quarantine()}catch{newer=true;N.quarantine()}
doc??=D.newDoc();
setLang(set().lang);N.ready();await loadPacks();fit();noise();begin();if(newer)say(t('par.newer'));checkUpdate();
window.LEMA={bubble,get S(){return S},get doc(){return doc},get packs(){return packs},mode,save,draw,D};
