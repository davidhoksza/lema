/* Screens and game flow. Teaching rules are in practice.js, modes in s50.js, saved data in data.js. */
import * as D from './data.js';
import * as X from './practice.js';
import * as N from './platform.js';
import S50 from './s50.js';
import {t,tn,pick2,setLang,lang} from './i18n.js';
import {parsePack,mergePacks} from './packs.js';
import {SND,sound} from './sound.js';

/* A new mode is a new entry here. See s50.js for the interface of a mode. */
const MODES={S50};
const $=i=>document.getElementById(i),pick=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const STAR='<svg class="st" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.600 7.200.8-5.400 4.900 1.500 7.100L12 17.800l-6.300 3.600 1.500-7.100L1.800 9.400 9 8.600z" fill="#fff" stroke="#2a1c14" stroke-width="2" stroke-linejoin="round"/></svg>';
const LOCK='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#2a1c14" stroke-width="3"/><rect x="4" y="10" width="16" height="12" rx="3" fill="#2a1c14"/></svg>';
const BACK='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M15 4L7 12l8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---- state ---- */
let doc,packs=[],update='',adult=false,paused=null,modeId='S50',nextT,talkT,last='',shown='';
const S0={scr:'home',lv:0,q:[],i:0,typed:'',tries:0,fb:'',wrong:'',tab:0,step:0,demo:false,mood:'',say:'',res:null,kind:0,prev:null,msg:'',ask:null};
let S={...S0};
const mode=()=>MODES[modeId],kid=()=>doc.profiles[doc.current],set=()=>doc.settings;
const M=()=>kid().modes[modeId]??=D.newMode();
const enabled=()=>{const on=packs.filter(p=>!set().off.includes(p.id));return on.length?on:packs};
const pack=()=>enabled().find(p=>p.id===(kid()&&M().avatar))||enabled()[0];
/* every avatar has its own progress, stars, items and colours */
const W=()=>M().worlds[pack().id]??=D.newWorld();
const form=(p,k)=>esc(p.forms?.[lang]?.[k]??pick2(p.name));
const palette=()=>pack().palettes.find(p=>p.id===(kid()&&W().pal))||pack().palettes[0];
const levels=()=>mode().levels.length,front=()=>X.frontier(W(),M().start,levels()),open=i=>X.isOpen(W(),M().start,levels(),i);
const kinds=()=>pack().kinds,kindOf=lv=>kinds()[lv%kinds().length],lvOf=k=>kinds().indexOf(k);
const avail=k=>W().done.some(lv=>kindOf(lv)===k);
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

/* ---- level selection: a path (look B) or comic panels (look D) ---- */
const TRAIL='M80 600C200 600 305 590 295 520S85 500 95 430S305 410 295 340S100 320 110 250S220 200 262 205',STOPS=[[80,600],[295,520],[95,430],[295,340],[110,250]];
const goalIcon=()=>`<svg class="goal" viewBox="-4 -4 176 192" aria-hidden="true">${pack().goal}</svg>`;
const onPath=()=>S.scr==='home'&&kid().look==='B';
const lvName=i=>t(`${modeId}.${i}`),state=i=>W().done.includes(i)?'done':i===front()?'now':open(i)?'open':'locked',CLS={done:'ok',now:'now',open:'',locked:'lock'};
const title=()=>`<h1>${esc(pick2(pack().trail))}<small>${t('home.playing',{ins:form(pack(),'ins')})}</small></h1>`;
function map(){const p=pack(),cur=front();
 $('map').innerHTML=`<svg viewBox="0 0 390 660" aria-hidden="true"><path d="M-2000-400H2400V300H-2000z" fill="var(--sky2)"/><path d="M-2000 190H0Q90 150 200 172T390 160H2400V400H-2000z" fill="var(--hill)"/><path d="M-2000 320H0Q190 270 390 320H2400V662H-2000z" fill="var(--lawn)"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${TRAIL}" stroke="#2a1c14" stroke-width="50"/><path d="${TRAIL}" stroke="var(--path)" stroke-width="42"/></g><g transform="translate(226 100) scale(.62)">${p.goal}</g>${[[28,400,.8],[362,250,.8],[352,452,.75],[26,540,.7],[350,640,.8]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})">${p.deco}</g>`).join('')}</svg>${title()}`+STOPS.map(([x,y],i)=>{const s=state(i);return`<p style="left:${(i%2?300:84)/3.9}%;top:calc(${y/6.6}% + 36px)">${lvName(i)}</p><button data-lv="${i}" class="${CLS[s]}" aria-disabled="${s==='locked'}" style="left:${x/3.9}%;top:${y/6.6}%" aria-label="${t('lv.title',{n:i+1,t:lvName(i)})}, ${t('lv.'+s)}">${i+1}${s==='locked'?LOCK:''}</button>`}).join('');
 // the figure stands at the current level with the bubble right next to it
 const[x,y]=STOPS[cur],R=cur%2,b=$('bubble').style,w=p.place.w,dx=R?x-33-w:x+30;
 Object.assign($('actor').style,{top:(y-p.place.up)/6.6+'%',left:dx/3.9+'%'});
 Object.assign(b,{top:(R?y-26:y-4)/6.6+'%',left:(R?8:dx+w)/3.9+'%',width:(R?dx-8:382-w-dx)/3.9+'%'});$('bubble').className=R?'flip':''}
const strips=()=>`${title()}<div class="strips">${mode().levels.map((e,i)=>{const s=state(i);return`<button data-lv="${i}" class="${CLS[s]}" aria-disabled="${s==='locked'}"><span><b>${t('lv',{n:i+1})}</b>${lvName(i)}</span><i>${s==='locked'?LOCK:e}</i>${i===levels()-1?goalIcon():''}<small>${s==='open'?'':t('lv.'+s)}</small></button>`}).join('')}</div>`;

/* ---- items ---- */
/* items cost stars only in the wardrobe, the end of a round offers just the gift; what the child cannot take now stays a secret */
const canBuy=k=>S.scr==='shop'&&avail(k);
const wares=k=>{const w=W(),own=w.own[k.id]||[],gift=w.gifts[k.id]>0;return`<div class="wares">${k.items.map((it,i)=>{const has=own.includes(i),on=w.wear[k.id]===i,no=!has&&!gift&&(!canBuy(k)||w.stars<5);
return`<button data-buy="${k.id}:${i}" class="${!has&&gift?'gift':''}" aria-pressed="${on}" ${no?'disabled':''}>${no?`<i aria-hidden="true">?</i><b>${t('shop.secret')}</b>`:`<svg viewBox="${k.box}" aria-hidden="true" stroke="#2a1c14" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><g${k.rot?` transform="${k.rot}"`:''}>${it.svg}</g></svg><b>${esc(pick2(it.name))}</b>`}${has?t(on?'shop.on':'shop.use'):gift?t('shop.pick'):canBuy(k)?t('shop.buy'):t('lv.locked')}</button>`}).join('')}</div>`};
const closet=()=>{const k=kinds()[S.kind],g=W().gifts[k.id],n=lvOf(k)+1;return`<div class="tabs kinds" role="group" aria-label="${t('shop.kinds')}">${kinds().map((x,j)=>`<button data-kind="${j}" aria-pressed="${j===S.kind}" class="${avail(x)?'':'shut'}">${esc(pick2(x.name))}${W().gifts[x.id]?' <u>'+W().gifts[x.id]+'</u>':''}</button>`).join('')}</div><p class="mute">${g?t('shop.gift',{x:esc(pick2(k.pick))}):t(avail(k)?'shop.how':'shop.unlock',{n})}</p>${wares(k)}`};

/* ---- screen parts ---- */
const bar=(h,to='menu')=>`<div class="bar"><button data-go="${to}" aria-label="${t('back')}">${BACK}</button><h1>${h}</h1></div>`;
const seg=(act,opts,cur,label)=>`<div class="seg" role="group" aria-label="${label}">${opts.map(([v,n])=>`<button data-set="${act}:${v}" aria-pressed="${String(v)===String(cur)}">${n}</button>`).join('')}</div>`;
const onoff=(act,on,label)=>seg(act,[[1,t('on')],[0,t('off')]],on?1:0,label);
const keypad=()=>`<div class="keys">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join('')}<button class="del" data-k="del">${t('del')}</button><button data-k="0">0</button><button class="go" data-k="go">${t('done')}</button></div>`;
const pips=()=>`<div class="pips" role="img" aria-label="${S.typed.length} / 4">${[0,1,2,3].map(i=>`<i class="${i<S.typed.length?'on':''}"></i>`).join('')}</div>`;
const langs=()=>seg('lang',[['cs','Čeština'],['en','English']],lang,t('par.lang'));
const cell=(v,i,p)=>v===null?`<span id="box" class="${S.fb}" aria-label="${t('play.answer')}">${S.fb==='ok'?mode().answer(p):S.typed||'?'}</span>`:`<span>${v}</span>`;
const msg=()=>`${S.msg?`<p class="msg" role="status">${S.msg}</p>`:''}${saveBad?`<p class="msg">${t('par.saveBad')}</p>`:''}`;
const spanOf={day:7,week:8,month:12,year:5};
function stats(){const kind=S.per||'day',cols=D.summary(kid(),kind,spanOf[kind]),sel=S.col??-1,r=sel<0?D.merge(cols):cols[sel],max=Math.max(1,...cols.map(c=>c.sum[0])),loc=lang==='cs'?'cs-CZ':'en-GB',fmt=(d,o)=>d.toLocaleDateString(loc,o);
 const short=d=>kind==='day'?fmt(d,{weekday:'short'}):kind==='week'?fmt(d,{day:'numeric',month:'numeric'}):kind==='month'?fmt(d,{month:'numeric'}):d.getFullYear();
 const long=d=>kind==='day'?fmt(d,{weekday:'long',day:'numeric',month:'long'}):kind==='week'?t('st.week.of',{d:fmt(d,{day:'numeric',month:'long'})}):kind==='month'?fmt(d,{month:'long',year:'numeric'}):d.getFullYear();
 const[n,ok,ms]=r.sum,pc=(a,b)=>b?Math.round(a/b*100)+' %':'–',best=cols.findIndex(c=>c.sum[0]===max),hard=X.mistakes(M(),mode());
 return`${bar(t('st.title'))}<p class="mute">${esc(kid().name)}</p><div class="tabs" role="group">${Object.keys(spanOf).map(k=>`<button data-per="${k}" aria-pressed="${k===kind}">${t('st.'+k)}</button>`).join('')}</div>
<div class="chart" role="group" aria-label="${t('st.chart')}">${cols.map((c,i)=>`<button data-col="${i}" aria-pressed="${i===sel}" aria-label="${long(c.from)}: ${c.sum[0]}">${i===sel||sel<0&&i===best?c.sum[0]:''}<i style="height:${c.sum[0]/max*82}%"></i></button>`).join('')}</div><div class="axis" aria-hidden="true">${cols.map(c=>`<span>${short(c.from)}</span>`).join('')}</div>
<p><b>${sel<0?t('st.last.'+kind):long(cols[sel].from)}</b></p>
${n||sel>=0?`<div class="tiles"><div><strong>${n}</strong>${t('st.count')}</div><div><strong>${pc(ok,n)}</strong>${t('st.ok')}</div><div><strong>${n?t('s',{n:Math.round(ms/n/1000)}):'–'}</strong>${t('st.time')}</div></div>`:`<p class="mute">${t('st.none')}</p>`}
${Object.entries(r.modes).map(([id,types])=>{const m=MODES[id];if(!m)return'';const rows={};for(const[k,v]of Object.entries(types)){const f=m.typeInfo(k),o=rows[f.lv]??={c:m.cols.map(()=>0),n:0,ok:0};o.c[f.col]+=v[0];o.n+=v[0];o.ok+=v[1]}
return`<div class="sec"><h2>${t('mode.'+id)}</h2><table><tr><th>${t('st.level')}</th>${m.cols.map(c=>`<th>${t(c)}</th>`).join('')}<th>${t('st.ok')}</th></tr>${Object.entries(rows).map(([lv,o])=>`<tr><td>${+lv+1}. ${t(id+'.'+lv)}</td>${o.c.map(x=>`<td>${x}</td>`).join('')}<td>${pc(o.ok,o.n)}</td></tr>`).join('')}</table></div>`}).join('')}
${hard.length?`<div class="sec"><h2>${t('st.hard')}</h2><div class="hard">${hard.map(h=>`<span>${mode().text(h.p)}<small>${tn('st.wrong',h.w)}</small></span>`).join('')}</div></div>`:''}`}

const PLAIN=['hi','kids','menu','stats','pin','parents'];
const SCR={
hi:()=>S.step===0?`<div class="trio" aria-hidden="true">${enabled().slice(0,3).map(p=>`<svg viewBox="${p.box}" style="${own(p)}" class="fig fig-${p.id}">${figure(p,'h')}</svg>`).join('')}</div><h1>${t('hi.title')}</h1><p>${t('hi.text')}</p>${msg()}<div class="opt sec"><span>${t('hi.lang')}</span>${langs()}</div><div class="sec"><label for="name"><h2>${t('hi.name')}</h2></label><input id="name" maxlength="20" autocomplete="off" value="${esc(S.name||'')}"><p class="mute">${t('hi.nameHint')}</p></div><button class="big" data-act="name">${t('next')}</button>${doc.current?`<button class="lnk" data-act="skippin">${t('cancel')}</button>`:`<button class="lnk" data-act="restore0">${t('hi.restore')}</button>`}`
 :`<h1>${t(S.step===1?'hi.pin':'hi.pinAgain')}</h1><p class="mute">${S.msg||t('hi.pinText')}</p>${pips()}${keypad()}<button class="lnk" data-act="skippin">${t(adult?'cancel':'hi.skip')}</button>`,
pin:()=>`${bar(t('menu.parents'))}<p>${S.msg||t('pin.enter')}</p>${pips()}${keypad()}<button class="lnk" data-act="forgot">${t('pin.forgot')}</button>`,
kids:()=>`${Object.keys(doc.profiles).length>1&&!S.prev?`<h1 style="margin-bottom:14px">${t('kids.title')}</h1>`:bar(t('kids.title'))}<div class="list">${Object.entries(doc.profiles).map(([id,p])=>`<button class="big ${id===doc.current?'':'y'}" data-kid="${id}">${esc(p.name)}</button>`).join('')}</div>`,
menu:()=>`${bar(t('menu.title'),'home')}<div class="list">${[['stats'],['look'],['kids'],['parents']].map(([k])=>`<button class="big y" data-go="${k}">${t('menu.'+k)}${k==='parents'&&update?` <u>${t('menu.update')}</u>`:''}</button>`).join('')}</div>`,
stats,
home:()=>`${kid().look==='D'?strips():''}${paused?`<button class="big" data-act="continue" style="margin-bottom:14px">${t('home.resume')}</button>`:''}<button class="big y" data-go="shop">${t('home.dress',{acc:form(pack(),'acc')})}${Object.values(W().gifts).some(Boolean)?` <u>${t('home.gift')}</u>`:''}</button>`,
who:()=>`<h1>${t('who.title')}</h1><p class="mute">${t('who.note')}${paused?' '+t('who.ends'):''}</p><div class="pickers who ${enabled().length>2?'c3':''}">${enabled().map(p=>`<button data-who="${p.id}" aria-pressed="${p.id===M().avatar}"><svg viewBox="${p.box}" style="${own(p)}" class="fig fig-${p.id}" aria-hidden="true">${figure(p,'w')}</svg><b>${esc(pick2(p.name))}</b><span class="mute">${esc(pick2(p.about))}</span></button>`).join('')}</div>${M().avatar?`<button class="big" data-act="back">${t('back')}</button>`:''}`,
look:()=>{const q='<text x="50" y="54" text-anchor="middle" font-size="17" font-weight="800" fill="',k=(c,y)=>[0,1,2,3,4,5].map(i=>`<rect x="${14+i%3*25}" y="${y+(i>2?14:0)}" width="22" height="11" rx="4" fill="${c}"/>`).join(''),L=kid().look;
return`<h1>${t('look.title')}</h1><h2 style="margin-top:12px">${t('look.style')}</h2><div class="pickers">
<button data-look="B" aria-pressed="${L==='B'}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0h100v100H0z" fill="var(--flat)"/><circle cx="34" cy="26" r="13" fill="#dc9140" stroke="#2a1c14" stroke-width="2"/><rect x="10" y="34" width="80" height="30" rx="9" fill="var(--panel)"/>${q}var(--ink)">17 + 25</text>${k('var(--panel)',70)}</svg>${t('look.B')}</button>
<button data-look="D" aria-pressed="${L==='D'}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0h100v100H0z" fill="var(--panel)"/><g stroke="#2a1c14" stroke-width="2.500"><path d="M6 6H94V32L6 38z" fill="var(--sky1)"/><path d="M6 43L94 37V62L6 65z" fill="#ffd23b"/><circle cx="30" cy="23" r="10" fill="#dc9140"/></g>${q}#2a1c14">17 + 25</text>${k('var(--btn)',71)}</svg>${t('look.D')}</button></div>
<h2>${t('look.colors')}</h2><div class="pickers c3">${pack().palettes.map(p=>`<button data-pal="${p.id}" aria-pressed="${palette()===p}"><svg viewBox="0 0 60 30" aria-hidden="true">${['flat','lawn','btn'].map((x,j)=>`<path d="M${j*20} 0h20v30h-20z" fill="${p.vars[x]}"/>`).join('')}</svg>${esc(pick2(p.name))}</button>`).join('')}</div>
<h2>${t('look.sound')}</h2><div class="sound"><div class="opt"><span>${t('look.answers')}</span>${onoff('snd',set().snd,t('look.answers'))}</div><div class="opt"><span>${t('look.music')}</span>${onoff('music',set().music,t('look.music'))}</div><label class="opt"><span>${t('look.vol')}</span><input class="vol" id="vol" type="range" min="0.1" max="1" step="0.1" value="${set().vol}"></label></div>
<button class="big" data-act="back" style="margin-top:10px">${t('done')}</button>`},
shop:()=>`<h1>${t('home.dress',{acc:form(pack(),'acc')})}</h1>${closet()}<div style="margin-top:14px"><button class="big" data-go="home">${t('shop.back')}</button></div>`,
play:()=>{const p=S.q[S.i];return`<div class="card"><div class="head"><span>${t('lv.title',{n:S.lv+1,t:lvName(S.lv)})}</span><button data-act="quit">${t('play.quit')}</button></div>
<div class="prog" role="img" aria-label="${t('play.pos',{i:S.i+1,n:S.q.length})}">${S.q.map((q,i)=>`<i class="${i===S.i&&!q.r?'now':q.r||''}"></i>`).join('')}${goalIcon()}</div>
<div class="task">${mode().cells(p).map((v,i)=>cell(v,i,p)).join('')}</div>
<p class="hint">${S.fb==='ok'?t('play.right'):S.tries?t('play.wrong',{n:S.wrong}):p.sim?t('play.similar'):p.back?t('play.back'):p.lv<S.lv?t('play.older'):p.f?t('play.fill'):''}</p></div>${keypad()}`},
explain:()=>{const p=S.q[S.i],ws=mode().ways(p),w=ws[S.tab],end=S.step>=w.cap.length-1;return`<h2>${t('exp.title',{p:p.f?mode().text(p):`${p.a} ${p.op} ${p.b}`})}</h2>
<div class="tabs" role="group" aria-label="${t('exp.ways')}">${ws.map((x,i)=>`<button data-tab="${i}" aria-pressed="${i===S.tab}">${x.name}</button>`).join('')}</div>${w.draw(S.step)}<p class="cap" aria-live="polite">${w.cap[S.step]}</p>
${end?`<div class="row" style="margin:0"><button class="big y" data-step="0">${t('exp.again')}</button><button class="big" id="pri" data-act="next">${t(S.demo?'back':'exp.next')}</button></div>`:`<button class="big" id="pri" data-step="${S.step+1}">${t('exp.step')}</button>`}`},
end:()=>{const r=S.res,hard=S.q.filter(p=>p.r==='bad'),k=kindOf(S.lv),more=r.up&&S.lv<levels()-1;return`<h1>${r.up?t('end.up',{n:S.lv+1}):t('end.done')}</h1>
<div class="score">${STAR}<div><strong>${tn('end.stars',r.st)}</strong>${t('end.for',{n:r.st-r.bonus})}${r.bonus?t('end.bonus',{n:r.bonus}):''}</div></div>
<p>${t('end.first',{a:r.ok,b:S.q.length})} ${r.up?'':t('end.need')}</p>${hard.length?`<p class="mute">${t('end.return')} ${hard.map(p=>`<span style="white-space:nowrap">${mode().text(p)}</span>`).join(', ')}</p>`:''}
${r.up?`<h2 style="margin-top:14px">${W().gifts[k.id]?t('end.gift',{x:esc(pick2(k.pick))}):t(r.full?'end.full':'end.taken')}</h2>${wares(k)}`:`<p style="margin-top:12px">${t('end.later',{x:esc(pick2(k.pick))})}</p>`}
<div class="row"><button class="big y" data-go="home">${t('end.levels')}</button><button class="big" data-lv="${more?S.lv+1:S.lv}">${t(more?'end.nextLv':'end.more')}</button></div>`},
parents:()=>`${bar(t('par.title'))}${msg()}${update?`<p class="msg">${t('par.new',{v:esc(update)})} <button class="sm" data-act="get" style="background:var(--btn);color:var(--at)">${t('par.get')}</button></p>`:''}
<div class="opt"><span>${t('par.lang')}</span>${langs()}</div><div class="opt"><span>${t('par.round')}</span>${seg('round',[10,12,15].map(n=>[n,n]),set().round,t('par.round'))}</div>
<div class="sec"><h2>${t('par.kids')}</h2>${Object.entries(doc.profiles).map(([id,p])=>`<div class="kid">${S.edit===id?`<label for="name">${t('hi.name')}</label><input id="name" maxlength="20" autocomplete="off" value="${esc(p.name)}"><div class="acts" style="margin-top:8px"><button class="sm" data-act="rename">${t('done')}</button></div>`:`<b style="font-size:20px">${esc(p.name)}</b>${Object.keys(MODES).map(m=>`<div class="opt"><span>${t('par.start')}</span>${seg('start-'+id+'-'+m,MODES[m].levels.map((_,i)=>[i,i+1]),p.modes[m]?.start||0,t('par.start'))}</div>`).join('')}<div class="acts"><button class="sm" data-act="edit:${id}">${t('par.rename')}</button><button class="sm" data-act="delete:${id}">${t('par.delete')}</button></div>`}</div>`).join('')}<button class="sm" data-act="addkid">${t('kids.add')}</button></div>
<div class="sec"><h2>${t('par.avatars')}</h2><p class="mute">${t('par.avatarsNote')}</p>${packs.map(p=>`<div class="opt"><span>${esc(pick2(p.name))}${p.builtin?'':` <button class="sm" data-act="unpack:${p.id}">${t('par.remove')}</button>`}</span>${onoff('avatar-'+p.id,!set().off.includes(p.id),esc(pick2(p.name)))}</div>`).join('')}<button class="sm" data-act="import">${t('par.import')}</button></div>
<div class="sec"><h2>${t('par.exp')}</h2><p class="mute">${t('par.expNote')}</p><button class="sm" data-act="demo">${t('par.demo')}</button></div>
<div class="sec"><h2>${t('par.pin')}</h2><div class="acts"><button class="sm" data-act="newpin">${t(doc.pin?'par.pinChange':'par.pinSet')}</button>${doc.pin?`<button class="sm" data-act="nopin">${t('par.pinOff')}</button>`:''}</div></div>
<div class="sec"><h2>${t('par.data')}</h2><p class="mute">${t('par.dataNote')}</p><div class="acts"><button class="sm" data-act="backup">${t('par.backup')}</button><button class="sm" data-act="restore">${t('par.restore')}</button></div></div>
<div class="sec"><h2>${t('par.version',{v:esc(N.version())})}</h2><div class="opt"><span>${t('par.updates')}</span>${onoff('updates',set().updates,t('par.updates'))}</div><p class="mute">${t('par.updatesNote')}</p></div>`};

/* ---- drawing ---- */
// copies of a figure get their own ids so that clip paths of two drawings do not clash
const own=p=>Object.entries(p.palettes[0].vars).map(([k,v])=>`--${k}:${v}`).join(';'); // a figure in its own colours outside its world
const figure=(p,x)=>p.figure.replace(/(id="|url\(#|href="#)(\w+)/g,`$1${x}-${p.id}-$2`);
const dress=()=>{const w=kid()?W():D.newWorld();$('sky').innerHTML='';for(const k of kinds()){const h=k.items[w.wear[k.id]]?.svg||'';if(k.layer==='sky'){if(h)$('sky').innerHTML=h}else{const e=$('actor').querySelector('.a-'+k.id),id=k.id+(w.wear[k.id]??'');if(e&&e.dataset.v!==id){e.dataset.v=id;e.innerHTML=h}}}};
const dark=c=>{const n=parseInt(c.length<5?c.slice(1,4).replace(/./g,'$&$&'):c.slice(1,7),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11<140};
function look(){const p=pack(),v=palette().vars,root=document.documentElement,L=kid()?.look||'B';root.lang=lang;
 if(shown!==p.id){shown=p.id;$('actor').setAttribute('viewBox',p.box);$('actor').innerHTML=figure(p,'m');$('actor').setAttribute('aria-label',pick2(p.name))}
 for(const k in v)root.style.setProperty('--'+k,v[k]);root.style.colorScheme=palette().dark?'dark':'light';
 document.body.className=L+' av-'+p.id+(onPath()?' home':'');$('bubble').textContent=S.say;
 $('actor').setAttribute('class',['fig','fig-'+p.id,S.mood&&'m-'+S.mood,kid()&&W().cape&&'w-cape'].filter(Boolean).join(' '));dress();
 $('top').innerHTML=kid()&&M().avatar?`<span id="stars" aria-label="${t('top.stars',{n:W().stars})}">${STAR}${W().stars}</span><button id="ba" data-act="who">${t('top.avatar')}</button><button data-act="menu">${t('top.menu')}</button>`:'';
 N.bars(dark(L==='D'||PLAIN.includes(S.scr)&&L!=='B'?v.panel:onPath()?v.sky2:v.flat))}
function draw(top){tick(S.scr==='play'&&!S.fb&&!S.tries&&!document.hidden);
 $('app').className=PLAIN.includes(S.scr)?'plain':S.scr==='home'&&!onPath()?'levels':S.scr;
 $('main').innerHTML=(S.scr==='home'||S.scr==='play'?SCR[S.scr]():`<div class="card">${SCR[S.scr]()}</div>`)+(S.ask?`<div id="ask" role="alertdialog" aria-modal="true"><div class="card"><p>${S.ask.text}</p><div class="row"><button class="big y" data-act="no">${t('cancel')}</button><button class="big" data-act="yes">${S.ask.yes}</button></div></div></div>`:'');
 $('actor').style.top=$('actor').style.left='';$('bubble').removeAttribute('style');$('bubble').className='';if(onPath())map();else $('map').innerHTML='';look();
 if(top)scrollTo(0,0);if(S.scr==='explain')$('pri').focus({preventScroll:true})}
// on a tablet the whole app is scaled up to use the height and width
function fit(){const w=innerWidth,cs=getComputedStyle(document.body),h=innerHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),z=Math.min(w,innerHeight)>=580?Math.min(1.8,Math.max(1,Math.min(w/520,h/880))):1,s=document.documentElement.style;s.setProperty('--z',z.toFixed(3));s.setProperty('--vh',h/z+'px')}
window.lemaInsets=(a,b,c,d)=>{[['t',a],['r',b],['b',c],['l',d]].forEach(([k,v])=>document.documentElement.style.setProperty('--i'+k,v+'px'));fit()};
addEventListener('resize',fit);

/* ---- round ---- */
function start(lv){paused=null;spent=since=0;go('play',{lv,q:X.buildRound(M(),mode(),lv,set().round)});talk('start')}
function next(){clearTimeout(nextT);if(S.demo)return go('parents');
 if(S.i+1>=S.q.length){S.res=X.finish(M(),W(),S.lv,S.q,kindOf(S.lv));save();S.scr='end';S.fb='';draw(1);SND.win();return talk(S.res.up?'up':'end','happy')}
 spent=since=0;Object.assign(S,{scr:'play',i:S.i+1,typed:'',tries:0,fb:'',mood:'',tab:0,step:0});draw(1);if(S.q[S.i].sim)talk('sim')}
function submit(){const p=S.q[S.i];if(S.fb==='ok'||!S.typed)return;const right=+S.typed===mode().answer(p);
 if(!S.tries){tick(false);const ms=Math.min(spent,12e4);X.learn(M(),mode(),p,right,ms);D.count(kid(),doc.device,modeId,mode().type(p),right,ms);p.r=right?'ok':undefined;save()}
 if(right){p.r=S.tries?'bad':'ok';S.fb='ok';draw();SND.ok();talk(S.tries?'ok2':'ok','happy');nextT=setTimeout(next,S.q[S.i+1]?.sim?3500:2000);return}
 SND.no();S.wrong=S.typed;S.typed='';S.tries++;
 if(S.tries<2){S.fb='no';draw();S.fb='';return talk('no','think')}
 p.r='bad';if(S.q.filter(q=>q.sim).length<3)S.q.splice(Math.min(S.i+3,S.q.length),0,mode().similar(p));
 Object.assign(S,{scr:'explain',tab:0,step:0});draw(1);talk('exp','think')}
const stop=()=>{clearTimeout(nextT);tick(false);if(/play|explain/.test(S.scr)&&!S.demo)paused=S};
const goOn=()=>{S=paused;paused=null;draw(1);resume()};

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
 if(S.scr==='play'){if(S.fb==='ok')return;if(k==='go')return submit();SND.key();
  S.typed=k==='del'?S.typed.slice(0,-1):(S.typed==='0'?'':S.typed).slice(0,mode().maxDigits-1)+k;const b=$('box');b.className='';b.textContent=S.typed||'?';return}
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
 who:()=>{if(S.scr==='who')return;stop();go('who',{prev:S,say:hello()})},
 menu:()=>{stop();go('menu')},
 back:()=>{const p=S.prev;if(S.scr==='look')return go('menu');if(p&&p===paused)return goOn();if(/end|shop|look/.test(p?.scr)){S=p;return draw(1)}home()},
 quit:()=>{stop();home()},continue:()=>goOn(),next,
 demo:()=>{go('explain',{demo:true,q:[mode().demo]});talk('exp','think')},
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
 get:()=>N.openReleases(),yes:()=>S.ask?.act(),no:()=>{S.ask=null;draw()}};
function change(k,v){const s=set();
 if(k==='lang'){if(S.scr==='hi')S.name=$('name').value;s.lang=v;setLang(v);S.say=hello()}
 else if(k==='round')s.round=+v;
 else if(k==='updates'){s.updates=v==='1';if(!s.updates)update=''}
 else if(k==='snd'||k==='music')s[k]=v==='1';
 else if(k.startsWith('avatar-')){const id=k.slice(7),off=new Set(s.off);v==='1'?off.delete(id):off.add(id);if(packs.every(p=>off.has(p.id)))return say(t('par.lastAvatar'));s.off=[...off];paused=null}
 else if(k.startsWith('start-')){const[,id,m]=k.split('-');(doc.profiles[id].modes[m]??=D.newMode()).start=+v}
 save();noise();draw()}
function buy(d){const[k,n]=d.split(':'),i=+n,kind=kinds().find(x=>x.id===k),w=W();if(!X.take(w,kind,i,canBuy(kind)))return;
 const on=w.wear[k]===i;if(on)delete w.wear[k];else w.wear[k]=i;save();draw();document.querySelector(`[data-buy="${d}"]`).focus({preventScroll:true});if(!on){SND.ok();talk('wear','happy')}}
function who(id){if(id===M().avatar)return ACT.back();const first=!M().avatar;
 // the old avatar runs off, the new one runs into its own world
 if(!first)$('actor').classList.add('leave');paused=null;clearTimeout(nextT);
 nextT=setTimeout(()=>{M().avatar=id;save();home();noise();const c=$('app').classList;c.add('enter');setTimeout(()=>c.remove('enter'),900);SND.win()},calm||first?0:420)}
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
 else if(d.kind){S.kind=+d.kind;S.mood='';draw()}
 else if(d.buy)buy(d.buy);
 else if(d.look||d.pal){if(d.look)kid().look=d.look;else W().pal=d.pal;save();draw()}
 else if(d.who)who(d.who);
 else if(d.kid){if(d.kid!==doc.current){paused=null;doc.current=d.kid;save()}M().avatar?home():go('who',{say:hello()});noise()}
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
 if(S.scr==='home'||S.scr==='hi'&&!doc.current||S.scr==='kids'&&!S.prev||S.scr==='who'&&!M().avatar)return N.exit();
 if(S.scr==='play'||S.scr==='explain')return S.demo?go('parents'):ACT.quit();
 if(S.scr==='hi')return adult?go('parents'):S.step?go('who',{say:hello()}):goto('menu');
 if(S.scr==='who')return ACT.back();
 goto(/stats|look|kids|pin|parents/.test(S.scr)?'menu':'home')};

/* ---- start ---- */
function begin(){const n=Object.keys(doc.profiles).length;if(!n)return go('hi');if(n>1)return go('kids');M().avatar?home():go('who',{say:hello()})}
async function checkUpdate(){if(!set().updates)return;const r=await N.latest();if(!r.ok)return;const num=v=>/^v?\d+(\.\d+)*$/.test(v)?v.replace(/^v/,'').split('.').map(Number):null,a=num(r.data),b=num(N.version());if(!a||!b)return;
 for(let i=0;i<3;i++){const x=(a[i]||0)-(b[i]||0);if(x<0)return;if(x>0){update=r.data.replace(/^v/,'');if(S.scr==='menu')draw();return}}}
const[now,prev]=N.load();
doc=null;let newer=false;
for(const x of [now,prev])if(!doc)try{doc=D.readDoc(x);if(now&&!(doc&&x===now))N.quarantine()}catch{newer=true;N.quarantine()}
doc??=D.newDoc();
setLang(set().lang);N.ready();await loadPacks();fit();noise();begin();if(newer)say(t('par.newer'));checkUpdate();
window.LEMA={get S(){return S},get doc(){return doc},mode,save,D};
