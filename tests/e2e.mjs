// Průchod celou aplikací v prohlížeči: node tests/e2e.mjs [složka pro obrázky]
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
let pw;try{pw=createRequire(import.meta.url)('playwright')}catch{pw=createRequire('/opt/node-tools/')('playwright')}
const dir=process.argv[2],srv=spawn('node',[new URL('../tools/serve.mjs',import.meta.url).pathname],{stdio:'inherit'});await new Promise(r=>setTimeout(r,500));
const b=await pw.chromium.launch();let fails=0;
const open=async(o={})=>{const c=await b.newContext({viewport:{width:412,height:860},...o}),p=await c.newPage();p.setDefaultTimeout(8000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()==='error'&&p.errs.push(m.text()));await p.goto('http://localhost:8123');await p.waitForSelector('#main *');return p};
const shot=async(p,n)=>{if(dir){await p.waitForTimeout(650);await p.screenshot({path:`${dir}/${n}.png`})}};
const click=(p,s)=>p.click(s),act=(p,a)=>p.click(`[data-act="${a}"]`),type=async(p,n)=>{for(const c of String(n))await p.click(`[data-k="${c}"]`)};
const scr=p=>p.evaluate(()=>LEMA.S.scr),ans=p=>p.evaluate(()=>LEMA.mode().answer(LEMA.S.q[LEMA.S.i]));
const answer=async(p,ok=true)=>{const a=await ans(p),i=await p.evaluate(()=>LEMA.S.i);await type(p,ok?a:a===3?4:3);await click(p,'[data-k=go]');return i};
const round=async p=>{for(let n=0;n<20&&await scr(p)==='play';n++){const i=await answer(p);await p.waitForFunction(i=>LEMA.S.i!==i||LEMA.S.scr==='end',i,{timeout:6000})}};
const overflow=(p,n)=>p.evaluate(()=>{const w=document.documentElement;return w.scrollWidth-w.clientWidth}).then(x=>assert.ok(x<=1,`${n}: přetéká do šířky o ${x}`));
const jobs=[],test=(n,f)=>jobs.push(run(n,f)),run=async(n,f)=>{try{await f();console.log('ok  ',n)}catch(e){fails++;console.log('CHYBA',n,e.message)}};
const setup=async(p,av='punta',pin)=>{await p.fill('#name','Ája');await act(p,'name');if(pin){await type(p,pin);await type(p,pin)}else await act(p,'skippin');await click(p,`[data-who=${av}]`);await p.waitForFunction(()=>LEMA.S.scr==='home')};

test('první spuštění, kolo, dárek, statistiky, uložení po znovunačtení',async()=>{const p=await open();await shot(p,'01-start');await p.fill('#name','Ája');await act(p,'name');await shot(p,'02-pin');await type(p,'1234');await type(p,'1111');assert.match(await p.textContent('#main'),/liší/);await type(p,'1234');await type(p,'1234');await p.waitForFunction(()=>LEMA.S.scr==='who');await shot(p,'03-avatari');
 await click(p,'[data-who=punta]');await p.waitForFunction(()=>LEMA.S.scr==='home');await shot(p,'04-cesta');await p.click('[data-lv="2"]',{force:true});assert.equal(await scr(p),'home');
 await click(p,'[data-lv="0"]');await shot(p,'05-priklad');
 await answer(p,false);await shot(p,'06-druhy-pokus');await answer(p,false);assert.equal(await scr(p),'explain');await shot(p,'07-vysvetleni');for(let i=0;i<9&&await p.$('[data-step]:not([data-step="0"])');i++)await p.click('#pri');await act(p,'next');
 // přerušené kolo jde dokončit
 await act(p,'quit');await act(p,'continue');assert.equal(await scr(p),'play');
 await round(p);assert.equal(await scr(p),'end');await shot(p,'08-konec');assert.ok(await p.evaluate(()=>LEMA.S.res.up));
 await click(p,'[data-buy="cap:3"]');assert.equal(await p.evaluate(()=>Object.values(LEMA.doc.profiles)[0].modes.S50.worlds.punta.wear.cap),3);await shot(p,'09-darek');
 await click(p,'[data-go=home]');await shot(p,'10-cesta2');await act(p,'menu');await shot(p,'11-menu');await click(p,'[data-go=stats]');assert.match(await p.textContent('.tiles'),/11/);await shot(p,'12-statistiky');for(const k of ['week','month','year'])await click(p,`[data-per=${k}]`);
 await click(p,'[data-go=menu]');await click(p,'[data-go=parents]');assert.equal(await scr(p),'pin');await type(p,'9999');await p.waitForFunction(()=>LEMA.S.msg);await type(p,'1234');await p.waitForFunction(()=>LEMA.S.scr==='parents');if(dir)await p.screenshot({path:dir+'/13-rodice.png',fullPage:true});await overflow(p,'rodiče');
 const before=await p.evaluate(()=>JSON.stringify(LEMA.doc));await p.reload();await p.waitForSelector('#map button');assert.equal(await p.evaluate(()=>JSON.stringify(LEMA.doc)),before);assert.deepEqual(p.errs,[])});

for(const[vn,vp]of [['maly',{width:360,height:640}],['telefon',{width:412,height:860}],['tablet',{width:800,height:1280}],['tablet-sirka',{width:1280,height:800}]])for(const av of ['punta','micka','vichra'])test(`obrazovky: ${vn}, ${av}`,async()=>{const p=await open({viewport:vp});if(av==='micka')await click(p,'[data-set="lang:en"]');await setup(p,av);
  await p.evaluate(()=>{const w=Object.values(LEMA.doc.profiles)[0].modes.S50.worlds;for(const k in w)Object.assign(w[k],{stars:500,done:[0,1],cape:true})});
  for(const L of ['B','D']){await act(p,'menu');await click(p,'[data-go=look]');await overflow(p,'vzhled');await click(p,`[data-look=${L}]`);const n=await p.$$eval('[data-pal]',a=>a.map(x=>x.dataset.pal));await click(p,`[data-pal=${n[L==='B'?0:2]}]`);await act(p,'back');await click(p,'[data-go=home]');await overflow(p,'levely');await shot(p,`${vn}-${av}-${L}-levely`);
   await click(p,'[data-go=shop]');for(const k of [0,1]){await click(p,`[data-kind="${k}"]`);await click(p,`.wares button:nth-child(${L==='B'?2:6})`)}await overflow(p,'šatník');await shot(p,`${vn}-${av}-${L}-satnik`);await click(p,'[data-go=home]');
   await click(p,'[data-lv="2"]');await overflow(p,'příklad');const g=await p.$eval('.keys',e=>e.getBoundingClientRect().bottom-innerHeight);assert.ok(g<=0,`${vn} ${av} ${L}: klávesnice je o ${g} pod okrajem`);await shot(p,`${vn}-${av}-${L}-priklad`);await act(p,'quit');await act(p,'demo');await click(p,'#pri');await overflow(p,'vysvětlení');await shot(p,`${vn}-${av}-${L}-vysvetleni`);await p.evaluate(()=>lemaBack())}
  assert.deepEqual(p.errs,[]);await p.context().close()});

test('nákup za 5 hvězd, výměna avatara a vlastní postup',async()=>{const p=await open();await setup(p);await p.evaluate(()=>{const w=Object.values(LEMA.doc.profiles)[0].modes.S50.worlds.punta;w.done=[0]});await click(p,'[data-go=shop]');await click(p,'[data-buy="cap:0"]');assert.match(await p.textContent('#stars'),/5/);await click(p,'[data-buy="cap:1"]');assert.match(await p.textContent('#stars'),/0/);assert.ok(await p.$eval('[data-buy="cap:2"]',e=>e.disabled));
 await act(p,'who');await click(p,'[data-who=vichra]');await p.waitForFunction(()=>LEMA.S.scr==='home');assert.match(await p.textContent('#stars'),/10/);await act(p,'who');await click(p,'[data-who=punta]');await p.waitForFunction(()=>LEMA.S.scr==='home'&&document.body.className.includes('punta'));assert.match(await p.textContent('#stars'),/0/);assert.deepEqual(p.errs,[])});

test('balíček: nahrání, škodlivý obsah se odstraní, vypnutí; záloha a obnova; druhé dítě',async()=>{const p=await open();await setup(p);await act(p,'menu');await click(p,'[data-go=parents]');
 const load=async text=>{const[f]=await Promise.all([p.waitForEvent('filechooser'),0]);await f.setFiles({name:'x.lema',mimeType:'application/json',buffer:Buffer.from(text)})};const via=async(a,text)=>{const w=load(text);await act(p,a);await w;await p.waitForFunction(()=>LEMA.S.msg)};
 const pk=JSON.parse(readFileSync(new URL('../app/src/main/assets/www/avatars/punta.lema',import.meta.url)));pk.id='rex';pk.name={cs:'Rex',en:'Rex'};pk.figure+='<script>window.HACK=1</script><image href="https://example.com/x.png" onerror="window.HACK=1"/><g onclick="window.HACK=1"></g>';
 await via('import','{"a":1}');assert.match(await p.textContent('.msg'),/není platný/);await p.evaluate(()=>LEMA.S.msg='');await via('import',JSON.stringify(pk));assert.match(await p.textContent('.msg'),/Rex/);
 await click(p,'[data-set="avatar-micka:0"]');await act(p,'addkid');await p.fill('#name','<b>Bob</b>');await act(p,'name');assert.equal(await scr(p),'parents');assert.match(await p.textContent('#main'),/<b>Bob<\/b>/);
 const[d]=await Promise.all([p.waitForEvent('download'),act(p,'backup')]);const back=readFileSync(await d.path(),'utf8');await p.waitForFunction(()=>LEMA.S.msg);
 await act(p,'delete:'+await p.evaluate(()=>LEMA.doc.current));await act(p,'yes');assert.equal(await p.evaluate(()=>Object.keys(LEMA.doc.profiles).length),1);
 await act(p,'restore');const w=load(back);await act(p,'yes');await w;await p.waitForFunction(()=>Object.keys(LEMA.doc.profiles).length===2);
 await p.reload();await p.waitForSelector('[data-kid]');await click(p,'[data-kid]:first-child');await p.waitForSelector('#ba');await act(p,'who');assert.deepEqual(await p.$$eval('[data-who]',a=>a.map(x=>x.dataset.who)),['punta','vichra','rex']);await click(p,'[data-who=rex]');await p.waitForFunction(()=>LEMA.S.scr==='home');assert.equal(await p.evaluate(()=>window.HACK),undefined);assert.equal(await p.$('#actor script,#actor image,#actor [onclick]'),null);assert.deepEqual(p.errs,[])});

test('rodič posune počáteční level',async()=>{const p=await open();await setup(p);await act(p,'menu');await click(p,'[data-go=parents]');await p.click('[data-set^="start-"][data-set$=":3"]');await p.evaluate(()=>{lemaBack();lemaBack()});await click(p,'[data-lv="3"]');assert.equal(await scr(p),'play');assert.deepEqual(p.errs,[])});
await Promise.all(jobs);await b.close();srv.kill();process.exit(fails?1:0);
