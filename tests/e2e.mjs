// Walks through the whole app in a browser: node tests/e2e.mjs [folder for screenshots] [part of a test name]
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
let pw;try{pw=createRequire(import.meta.url)('playwright')}catch{pw=createRequire('/opt/node-tools/')('playwright')}
// PORT lets several runs go at the same time
const URL0=`http://localhost:${process.env.PORT||8123}`,dir=process.argv[2],srv=spawn('node',[new URL('../tools/serve.mjs',import.meta.url).pathname],{stdio:'inherit'});await new Promise(r=>setTimeout(r,500));
const b=await pw.chromium.launch();let fails=0;
const open=async(o={})=>{const c=await b.newContext({viewport:{width:412,height:860},...o}),p=await c.newPage();p.setDefaultTimeout(8000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()==='error'&&p.errs.push(m.text()));await p.goto(URL0);await p.waitForSelector('#main *');return p};
const shot=async(p,n)=>{if(dir){await p.waitForTimeout(650);await p.screenshot({path:`${dir}/${n}.png`})}};
const click=(p,s)=>p.click(s),act=(p,a)=>p.click(`[data-act="${a}"]`),type=async(p,n)=>{for(const c of String(n))await p.click(`[data-k="${c}"]`)};
const scr=p=>p.evaluate(()=>LEMA.S.scr),ans=p=>p.evaluate(()=>LEMA.mode().answer(LEMA.S.q[LEMA.S.i]));
// a question is answered on the keypad or by picking one of four options, a remainder takes two digits
const answer=async(p,ok=true)=>{const a=await ans(p),i=await p.evaluate(()=>LEMA.S.i);if(await p.$('.opts')){await click(p,ok?`[data-o="${a}"]`:`[data-o]:not([data-o="${a}"]):not([disabled])`);return i}
 const two=await p.$('.task.two');await type(p,ok?a:two?(a===21?31:21):a===3?4:3);await click(p,'[data-k=go]');return i};
const round=async p=>{for(let n=0;n<20&&await scr(p)==='play';n++){const i=await answer(p);await p.waitForFunction(i=>LEMA.S.i!==i||LEMA.S.scr==='end',i,{timeout:6000})}};
const overflow=(p,n)=>p.evaluate(()=>{const w=document.documentElement;return w.scrollWidth-w.clientWidth}).then(x=>assert.ok(x<=1,`${n}: overflows horizontally by ${x}`));
const jobs=[],test=(n,f)=>n.includes(process.argv[3]||'')&&jobs.push(run(n,f)),run=async(n,f)=>{try{await f();console.log('ok  ',n)}catch(e){fails++;console.log('FAIL',n,e.message)}};
const setup=async(p,av='punta',pin)=>{await p.fill('#name','Ája');await act(p,'name');if(pin){await type(p,pin);await type(p,pin)}else await act(p,'skippin');await click(p,`[data-who=${av}]`);await act(p,'back');assert.equal(await scr(p),'home')};

test('first launch, round, gift, statistics, saved after reload',async()=>{const p=await open();await shot(p,'01-start');await p.fill('#name','Ája');await act(p,'name');await shot(p,'02-pin');await type(p,'1234');await type(p,'1111');assert.match(await p.textContent('#main'),/liší/);await type(p,'1234');await type(p,'1234');await p.waitForFunction(()=>LEMA.S.scr==='who');await shot(p,'03-avatars');
 assert.equal(await p.$$eval('[data-act=back]',a=>a.length),0);await click(p,'[data-who=punta]');assert.equal(await scr(p),'who');await shot(p,'03-chosen');await act(p,'back');assert.equal(await scr(p),'home');await shot(p,'04-path');await p.click('[data-lv="2"]',{force:true});assert.equal(await scr(p),'home');
 await click(p,'[data-lv="0"]');await shot(p,'05-question');
 await answer(p,false);await shot(p,'06-second-try');await answer(p,false);assert.equal(await scr(p),'explain');await shot(p,'07-explanation');for(let i=0;i<9&&await p.$('[data-step]:not([data-step="0"])');i++)await p.click('#pri');await act(p,'next');
 // an interrupted round can be finished
 await act(p,'quit');await act(p,'continue');assert.equal(await scr(p),'play');
 await round(p);assert.equal(await scr(p),'end');await shot(p,'08-end');assert.ok(await p.evaluate(()=>LEMA.S.res.up));
 // trying on changes nothing until the button takes the gift
 const world=()=>p.evaluate(()=>{const w=Object.values(LEMA.doc.profiles)[0].worlds.punta;return{own:w.own.cap||[],wear:w.wear.cap,stars:w.stars}}),before0=await world();
 await click(p,'[data-buy="cap:2"]');await click(p,'[data-buy="cap:3"]');assert.deepEqual(await world(),before0);for(const f of ['#actor','#fitting'])assert.ok(await p.$(f+' .a-cap.on'));await shot(p,'09-try');
 await act(p,'take');assert.deepEqual(await world(),{own:[3],wear:3,stars:before0.stars});await shot(p,'09-gift');
 // the other items stay in sight and can be bought right here
 await p.evaluate(()=>{LEMA.doc.profiles[LEMA.doc.current].worlds.punta.stars=15});await click(p,'[data-buy="cap:0"]');assert.match(await p.textContent('.fit'),/Máš 15 hvězdiček\. Zbude ti 10\./);await act(p,'take');assert.equal(await p.$$eval('.wares button:not([disabled])',a=>a.length),6);assert.match(await p.textContent('.paid'),/Zaplaceno: 5 hvězd.*Zbývá ti 10 hvězdiček/);assert.match(await p.textContent('#stars'),/10.*−5/);await shot(p,'09-paid');
 await click(p,'[data-buy="cap:0"]');assert.equal((await world()).wear,undefined);await click(p,'[data-buy="cap:3"]');assert.deepEqual(await world(),{own:[3,0],wear:3,stars:10});
 await click(p,'[data-go=home]');await shot(p,'10-path2');await act(p,'menu');await shot(p,'11-menu');await click(p,'[data-go=stats]');assert.match(await p.textContent('.tiles'),/11/);await shot(p,'12-statistics');for(const k of ['week','month','year'])await click(p,`[data-per=${k}]`);
 await click(p,'[data-go=menu]');await click(p,'[data-go=parents]');assert.equal(await scr(p),'pin');await type(p,'9999');await p.waitForFunction(()=>LEMA.S.msg);await type(p,'1234');await p.waitForFunction(()=>LEMA.S.scr==='parents');if(dir)await p.screenshot({path:dir+'/13-parents.png',fullPage:true});await overflow(p,'parents');
 const before=await p.evaluate(()=>JSON.stringify(LEMA.doc));await p.reload();await p.waitForSelector('#map button');assert.equal(await p.evaluate(()=>JSON.stringify(LEMA.doc)),before);assert.deepEqual(p.errs,[])});

// the bars of Android lie over the page: at the end of every screen all buttons are above the bottom bar, a button to play or dress is there without scrolling
for(const[w,h,bar]of [[800,1280,56],[753,1205,104],[1280,800,56],[412,860,48],[360,640,48]])test(`system bars: ${w}x${h}`,async()=>{const p=await open({viewport:{width:w,height:h}});await p.evaluate(x=>lemaInsets(24,0,x,0),bar);
 const clear=async(n,all=true)=>{await p.waitForTimeout(50);const r=await p.evaluate(x=>{const hid=()=>[...document.querySelectorAll('button,input')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().bottom>innerHeight-x+1).map(e=>e.textContent.trim()||e.type);scrollTo(0,0);const top=hid();const fit=document.querySelector('.fit')?.getBoundingClientRect().bottom>innerHeight-x;scrollTo(0,1e6);const end=hid();scrollTo(0,0);return{top,end,fit}},bar);
  assert.deepEqual(r.end,[],n+' scrolled to the end');assert.ok(!r.fit,n+': the bar for buying');if(!all)assert.deepEqual(r.top,[],n+' without scrolling')};
 const go=async(s,n,all)=>{await click(p,s);await clear(n,all)};await clear('name');await p.fill('#name','Ája');await go('[data-act=name]','PIN');await go('[data-act=skippin]','who');await go('[data-who=vichra]','who, chosen');await act(p,'back');
 await p.evaluate(()=>{const k=Object.values(LEMA.doc.profiles)[0];k.worlds.vichra.stars=50;k.modes.S50.done.vichra=[0,1]});
 for(const L of ['B','D','T','F']){await go('[data-act=menu]',L+' menu');await go('[data-go=look]',L+' look');await click(p,`[data-look=${L}]`);await clear(L+' look');await act(p,'back');await go('[data-go=home]',L+' levels',h<700);await go('[data-go=shop]',L+' wardrobe');await go('.wares button:nth-child(2)',L+' trying on');await click(p,'[data-go=home]');
  await go('[data-lv="2"]',L+' question',false);await act(p,'quit');await act(p,'menu');await go('[data-go=stats]',L+' statistics');await click(p,'[data-go=menu]');await go('[data-go=parents]',L+' parents');await go('[data-act="demo:S50:0"]',L+' explanation');await p.evaluate(()=>{lemaBack();lemaBack();lemaBack()})}
 assert.deepEqual(p.errs,[])});

for(const[vn,vp]of [['small',{width:360,height:640}],['phone',{width:412,height:860}],['tablet',{width:800,height:1280}],['tablet-wide',{width:1280,height:800}]])for(const av of ['punta','micka','vichra','orbit'])test(`screens: ${vn}, ${av}`,async()=>{const p=await open({viewport:vp});if(av==='micka')await click(p,'[data-set="lang:en"]');await setup(p,av);
  await p.evaluate(()=>{const k=Object.values(LEMA.doc.profiles)[0],av=k.avatar;Object.assign(k.worlds[av],{stars:500,cape:true});k.modes.S50.done[av]=[0,1];k.modes.N100={...LEMA.D.newMode(),done:{[av]:[0,1,2,3,4,5,6,7,8,9,10]}}});
  // the tail of the bubble needs a straight side even next to the shortest line; above the figure it is at the bottom
  const tail=n=>p.evaluate(()=>{const b=document.getElementById('bubble'),o=b.textContent;if(b.classList.contains('up'))return 99;b.textContent='A.';const c=getComputedStyle(b),x=b.offsetHeight-2*parseFloat(c.borderTopLeftRadius);b.textContent=o;return x}).then(x=>assert.ok(x>=16,`${n}: only ${x} for the tail`));
  const fits=(sel,n)=>p.$eval(sel,e=>e.getBoundingClientRect().bottom-innerHeight).then(g=>assert.ok(g<=0,`${vn} ${av} ${n}: ${sel} is ${g} below the edge`));
  // off the path the tail points to the mouth, unless the figure is cut off there; the bubble keeps clear of the buttons and stays in the scene
  // with every line the avatar can say and also with slightly wider letters, as other devices draw them, so that the result does not depend on which one was drawn
  const beside=n=>p.waitForTimeout(350).then(()=>p.evaluate(()=>{const $=i=>document.getElementById(i),b=$('bubble'),text=b.textContent,k=LEMA.packs.find(x=>document.body.classList.contains('av-'+x.id)),L=document.body.classList,o=L.contains('T')?k.styles.ink:L.contains('F')?k.styles.film:k,bad=[];
   for(const wide of ['','.3px'])for(const l of new Set(Object.values(k.lines).flatMap(x=>Object.values(x).flat()))){b.style.letterSpacing=wide;b.textContent=l;LEMA.bubble();
    const q=b.getBoundingClientRect(),z=q.height/b.offsetHeight,s=$('scene').getBoundingClientRect(),f=$('actor').getBoundingClientRect(),bar=$('ba').getBoundingClientRect().bottom,m=f.top+f.height*o.mouth/+o.box.split(' ')[3],t=q.top+parseFloat(b.style.getPropertyValue('--tail'))*z,off=(m-t)/z,stuck=m>t?(s.bottom-q.bottom)/z<32:(q.top-bar)/z<10;
    if(bar>q.top||q.bottom>s.bottom||Math.abs(off)>(stuck?70:3))bad.push(`${l} (tail ${Math.round(off)}, under the buttons ${Math.round(q.top-bar)}, above the edge ${Math.round(s.bottom-q.bottom)})`)}
   b.style.letterSpacing='';b.textContent=text;LEMA.bubble();return bad})).then(x=>assert.ok(!x.length,`${n}: bubble ${x.length}x, ${x.slice(0,3).join('; ')}`));
  for(const L of ['B','D','T','F']){await click(p,'[data-sec=add]');await act(p,'menu');await click(p,'[data-go=look]');await overflow(p,'look');await click(p,`[data-look=${L}]`);const n=await p.$$eval('[data-pal]',a=>a.map(x=>x.dataset.pal));await click(p,`[data-pal=${n['BDTF'.indexOf(L)*2%3]}]`);await act(p,'back');await click(p,'[data-go=home]');await overflow(p,'levels');await tail('levels');await shot(p,`${vn}-${av}-${L}-levels`);
   await click(p,'[data-go=shop]');for(const k of [0,1]){await click(p,`[data-kind="${k}"]`);await click(p,`.wares button:nth-child(${L==='B'?2:6})`)}await overflow(p,'wardrobe');await shot(p,`${vn}-${av}-${L}-wardrobe`);await click(p,'[data-go=home]');
   await click(p,'[data-lv="2"]');await overflow(p,'question');await tail('question');await beside(L+' question');await fits('.keys',L+' question');await shot(p,`${vn}-${av}-${L}-question`);await act(p,'quit');assert.equal(await p.$$eval('[data-act^=demo]',a=>a.length),0);
   // multiplying and dividing: the largest picture, options, typing with a hint, a remainder
   for(const[id,lv]of [['mul',3],['div',11]]){await click(p,`[data-sec=${id}]`);await overflow(p,id);await tail(id);await shot(p,`${vn}-${av}-${L}-${id}`);await click(p,`[data-lv="${lv}"]`);
    for(const m of ['c','w']){await p.evaluate(([lv,m])=>{const N=LEMA.mode(),p=lv===3?{a:9,b:9,op:'×',f:'',lv}:{a:79,b:8,op:':',f:'',lv},S=LEMA.S;S.i=0;S.fb='';S.typed='';S.q[0]={...p,m,d:m==='c',o:N.choices(p)};LEMA.draw()},[lv,m]);
     if(m==='w'){await shot(p,`${vn}-${av}-${L}-${id}-typing`);await act(p,'hint')}await overflow(p,id);await tail(id);await beside(`${L} ${id} ${m}`);await fits(m==='c'?'.opts':'.keys',`${L} ${id} ${m}`);await shot(p,`${vn}-${av}-${L}-${id}-${m}`)}
    await answer(p);await fits('#main',`${L} ${id} answer`);await shot(p,`${vn}-${av}-${L}-${id}-right`);await act(p,'quit')}
   await click(p,'[data-sec=add]');
   await act(p,'menu');await click(p,'[data-go=parents]');await act(p,L==='B'?'demo:N100:0':'demo:S50:0');await click(p,'#pri');await overflow(p,'explanation');await shot(p,`${vn}-${av}-${L}-explanation`);
   if(L==='B')await p.evaluate(()=>lemaBack());else{for(let i=0;i<9&&await p.$('[data-step]:not([data-step="0"])');i++)await p.click('#pri');await act(p,'next')}assert.equal(await scr(p),'parents');await p.evaluate(()=>{lemaBack();lemaBack()});await act(p,'continue');await act(p,'quit')}
  assert.deepEqual(p.errs,[]);await p.context().close()});

test('new version in the parents section',async()=>{const c=await b.newContext({viewport:{width:360,height:640}}),p=await c.newPage();p.setDefaultTimeout(8000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 // stands in for Android: what the page asked for is in window.calls
 await p.addInitScript(()=>{const L=window;L.calls=[];L.may=false;L.tag='v0.3.0';const say=(id,ok,d)=>setTimeout(()=>L.lemaResult(id,ok,d),0);
  L.LemaNative={load:()=>localStorage.x||null,loadPrevious:()=>null,save:x=>{localStorage.x=x;return true},quarantine(){},packages:()=>'[]',version:()=>'0.3.0',latestVersion:(id,now)=>{L.calls.push('latest '+now);say(id,!!L.tag,L.tag)},mayInstall:()=>L.may,allowInstall:id=>{L.calls.push('allow');say(id,L.may=L.yes,null)},update:()=>L.calls.push('update'),openReleases:()=>L.calls.push('web'),bars(){},ready(){},exit(){}}});
 await p.goto(URL0);await p.waitForSelector('#name');await setup(p);await act(p,'menu');await click(p,'[data-go=parents]');const line=()=>p.textContent('.sec [data-upd]'),has=x=>p.waitForFunction(x=>document.querySelector('[data-upd]')?.textContent.includes(x),x);
 await act(p,'check');await has('nejnovější');await p.evaluate(()=>{tag=null});await act(p,'check');await has('spojit');
 await p.evaluate(()=>{tag='v0.10.0'});await act(p,'check');await p.waitForSelector('[data-act=install]');assert.match(await p.textContent('.msg'),/0\.10\.0/);await shot(p,'20-new-version');
 // without the permission it explains why, with it the download starts
 await act(p,'install');await has('povolení');await p.evaluate(()=>{yes=true});await act(p,'install');await has('0 %');assert.equal(await p.$$eval('[data-act=install]',a=>a.length),0);await p.evaluate(()=>lemaUpdate('45'));await has('45 %');await shot(p,'21-downloading');
 await p.evaluate(()=>lemaUpdate('confirm'));await has('Potvrďte');await shot(p,'22-confirm');await p.evaluate(()=>lemaUpdate('error'));await has('nepovedla');await act(p,'get');await overflow(p,'new version');assert.deepEqual(await p.evaluate(()=>calls),['latest false','latest true','latest true','latest true','allow','allow','update','web']);assert.deepEqual(p.errs,[])});
test('buying for 5 stars, changing the avatar and its own progress',async()=>{const p=await open();await setup(p);await p.evaluate(()=>{const k=Object.values(LEMA.doc.profiles)[0];k.modes.S50.done.punta=[0];k.worlds.punta.stars=10});await click(p,'[data-go=shop]');assert.equal(await p.$$eval('.wares svg',a=>a.length),6);for(const[i,left]of [[0,5],[1,0]]){await click(p,`[data-buy="cap:${i}"]`);await act(p,'take');assert.match(await p.textContent('#stars'),new RegExp('^'+left))}
 // without enough stars an item can still be tried on, the bar says how many are missing; leaving puts it off
 await click(p,'[data-buy="cap:2"]');assert.match(await p.textContent('.fit'),/chybí 5 hvězdiček/);assert.ok(await p.$eval('[data-act=take]',e=>e.disabled));await shot(p,'14-missing');
 // what no completed level has opened is a question mark without its picture or name
 await click(p,'[data-kind="1"]');assert.equal(await p.$$eval('.fit',a=>a.length),0);assert.equal(await p.evaluate(()=>Object.values(LEMA.doc.profiles)[0].worlds.punta.wear.cap),1);assert.equal(await p.$eval('[data-buy] b',e=>e.textContent),'Překvapení');assert.match(await p.textContent('#main'),/Nejdřív splň level 2 ve sčítání/);await click(p,'[data-grp=N100]');assert.match(await p.textContent('[data-grp=N100]'),/dělení/);assert.match(await p.textContent('.rare'),/Dělení, level 7/);await click(p,'[data-grp=S50]');await click(p,'[data-kind="1"]');assert.equal(await p.$$eval('.wares svg',a=>a.length),0);await shot(p,'14-secret');await click(p,'[data-kind="0"]');await shot(p,'15-secret-some');
 await act(p,'who');for(const w of ['vichra','micka','vichra']){await click(p,`[data-who=${w}]`);assert.equal(await scr(p),'who');assert.equal(await p.getAttribute(`[data-who=${w}]`,'aria-pressed'),'true')}assert.match(await p.textContent('#main [data-act=back]'),/Hrát s Vichrou/);await act(p,'back');assert.equal(await scr(p),'home');assert.equal(await p.textContent('#stars'),'0');
 // looking at another avatar and returning keeps the round, leaving with another one ends it
 await click(p,'[data-lv="0"]');await act(p,'who');await click(p,'[data-who=punta]');await click(p,'[data-who=vichra]');await act(p,'back');assert.equal(await scr(p),'play');await act(p,'who');await click(p,'[data-who=punta]');await act(p,'menu');await click(p,'[data-go=home]');assert.equal(await p.$$eval('[data-act=continue]',a=>a.length),0);assert.ok(await p.evaluate(()=>document.body.className.includes('punta')));assert.match(await p.textContent('#stars'),/0/);assert.deepEqual(p.errs,[])});

test('package: import, harmful content removed, switching off; backup and restore; second child',async()=>{const p=await open();await setup(p);await act(p,'menu');await click(p,'[data-go=parents]');
 const load=async text=>{const[f]=await Promise.all([p.waitForEvent('filechooser'),0]);await f.setFiles({name:'x.lema',mimeType:'application/json',buffer:Buffer.from(text)})};const via=async(a,text)=>{const w=load(text);await act(p,a);await w;await p.waitForFunction(()=>LEMA.S.msg)};
 const pk=JSON.parse(readFileSync(new URL('../app/src/main/assets/www/avatars/punta.lema',import.meta.url)));pk.id='rex';pk.name={cs:'Rex',en:'Rex'};pk.figure+='<script>window.HACK=1</script><image href="https://example.com/x.png" onerror="window.HACK=1"/><g onclick="window.HACK=1"></g>';for(const s of Object.values(pk.styles))for(const o of [s,s.kinds.cap.items[0]])o[o===s?'figure':'svg']+='<script>window.HACK=1</script><image href="https://example.com/x.png" onerror="window.HACK=1"/><g onclick="window.HACK=1"></g>';
 await via('import','{"a":1}');assert.match(await p.textContent('.msg'),/není platný/);await p.evaluate(()=>LEMA.S.msg='');await via('import',JSON.stringify(pk));assert.match(await p.textContent('.msg'),/Rex/);
 await click(p,'[data-set="avatar-micka:0"]');await act(p,'addkid');await p.fill('#name','<b>Bob</b>');await act(p,'name');assert.equal(await scr(p),'parents');assert.match(await p.textContent('#main'),/<b>Bob<\/b>/);
 const[d]=await Promise.all([p.waitForEvent('download'),act(p,'backup')]);const back=readFileSync(await d.path(),'utf8');await p.waitForFunction(()=>LEMA.S.msg);
 await act(p,'delete:'+await p.evaluate(()=>LEMA.doc.current));await act(p,'yes');assert.equal(await p.evaluate(()=>Object.keys(LEMA.doc.profiles).length),1);
 await act(p,'restore');const w=load(back);await act(p,'yes');await w;await p.waitForFunction(()=>Object.keys(LEMA.doc.profiles).length===2);
 await p.reload();await p.waitForSelector('[data-kid]');await click(p,'[data-kid]:first-child');await p.waitForSelector('#ba');await act(p,'who');assert.deepEqual(await p.$$eval('[data-who]',a=>a.map(x=>x.dataset.who)),['punta','vichra','orbit','rex']);await click(p,'[data-who=rex]');await act(p,'back');// the drawings of the other looks are cleaned too, and a package without them is shown in the calm look
 await p.evaluate(()=>{const k=LEMA.doc.profiles[LEMA.doc.current];k.look='T';k.worlds.rex.wear={cap:0};LEMA.draw()});assert.ok(await p.$('body.R.T #actor .a-cap.on'));assert.equal(await p.$$eval('#actor script,#actor image,#actor [onclick]',a=>a.length),0);
 await p.evaluate(()=>{delete LEMA.packs.find(x=>x.id==='rex').styles;LEMA.draw()});assert.ok(await p.$('body.B.home:not(.R) #map svg'));await act(p,'menu');await click(p,'[data-go=look]');assert.equal(await p.$$eval('[data-look=T]',a=>a.length),0);await p.evaluate(()=>{lemaBack();lemaBack()});
 assert.equal(await p.evaluate(()=>window.HACK),undefined);assert.equal(await p.$$eval('#actor script,#actor image,#actor [onclick]',a=>a.length),0);assert.deepEqual(p.errs,[])});

test('a parent moves the starting level and hides a module',async()=>{const p=await open();await setup(p);const par=async()=>{await act(p,'menu');await click(p,'[data-go=parents]')},back=()=>p.evaluate(()=>{lemaBack();lemaBack()}),set=(k,m,v)=>click(p,`[data-set^="${k}-"][data-set$="-${m}:${v}"]`),secs=()=>p.$$eval('[data-sec]',a=>a.map(x=>x.dataset.sec));
 assert.deepEqual(await secs(),['add','mul','div']);await par();await set('start','S50',3);await set('start','N100',7);await back();await click(p,'[data-lv="3"]');assert.equal(await scr(p),'play');await act(p,'quit');
 await click(p,'[data-sec=div]');await click(p,'[data-lv="7"]');assert.equal(await scr(p),'play');assert.equal(await p.evaluate(()=>LEMA.S.q[0].op),':');await act(p,'quit');
 // a round of a module that was hidden meanwhile cannot be resumed, its progress stays
 await par();await set('show','N100',0);await back();assert.deepEqual(await secs(),[]);assert.equal(await p.$$eval('[data-act=continue]',a=>a.length),0);assert.equal(await p.$$eval('#map [data-lv]',a=>a.length),5);await click(p,'[data-go=shop]');assert.equal(await p.$$eval('[data-grp]',a=>a.length),0);await click(p,'[data-go=home]');
 // at least one module always stays
 await par();await set('show','S50',0);await back();assert.ok(await p.$('#map [data-lv]'));await par();await set('show','N100',1);await back();assert.ok((await secs()).includes('div')||await p.$('[data-lv="7"]'));assert.equal(await p.evaluate(()=>Object.values(LEMA.doc.profiles)[0].modes.N100.start),7);assert.deepEqual(p.errs,[])});

test('multiplying: options, then typing, a gift from the module, statistics',async()=>{const p=await open();await setup(p,'orbit');await click(p,'[data-sec=mul]');await click(p,'[data-lv="0"]');assert.equal(await p.$$eval('.opts button',a=>a.length),4);assert.ok(await p.$('.dots'));
 await answer(p,false);assert.equal(await p.$$eval('.opts [disabled]',a=>a.length),1);await round(p);assert.equal(await scr(p),'end');assert.equal(await p.$eval('.wares .gift',e=>e.dataset.buy.split(':')[0]),await p.evaluate(()=>LEMA.packs.find(x=>x.id==='orbit').kinds.find(k=>k.mode==='N100').id));assert.equal(await p.$$eval('.wares .rare',a=>a.length),2);assert.ok(await p.$$eval('.wares .rare',a=>a.every(x=>x.disabled)));
 await click(p,'.wares .gift');await act(p,'take');await click(p,'[data-go=home]');assert.equal(await p.$eval('[data-sec=mul]',e=>e.getAttribute('aria-pressed')),'true');assert.equal(await p.$eval('[data-lv="6"],[data-lv="1"]',e=>e.getAttribute('aria-disabled')),'false');
 // the second round of the same rows asks the child to type
 let typed=0;for(let n=0;n<3&&!typed;n++){await click(p,'[data-lv="0"]');typed+=await p.evaluate(()=>LEMA.S.q.length&&LEMA.S.q[0].m==='w'?1:0);await round(p);await click(p,'[data-go=home]')}assert.ok(typed);
 await act(p,'menu');await click(p,'[data-go=stats]');assert.match(await p.textContent('#main'),/Násobení/);await shot(p,'16-statistics-n100');assert.deepEqual(p.errs,[])});

test('progress of version 0.1.1 opens in the new one',async()=>{const old=readFileSync(new URL('saved-0.1.1.json',import.meta.url),'utf8'),c=await b.newContext({viewport:{width:412,height:860}});await c.addInitScript(o=>{localStorage.lema??=o},old);const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(URL0);await p.waitForSelector('[data-kid]');await click(p,'[data-kid]:first-child');await p.waitForSelector('#ba');
 assert.equal(await p.textContent('#stars'),'2');await act(p,'who');await click(p,'[data-who=punta]');await act(p,'back');assert.equal(await p.textContent('#stars'),'10');assert.equal(await p.$$eval('.ok[data-lv]',a=>a.length),2);assert.ok(await p.$('#actor .a-cap.on'));await shot(p,'17-update');assert.deepEqual(p.errs,[])});
await Promise.all(jobs);await b.close();srv.kill();process.exit(fails?1:0);
