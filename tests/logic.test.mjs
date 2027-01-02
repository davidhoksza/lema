import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const J='../app/src/main/assets/www/js/';
const [P,D,I,{default:S},K,{default:N},R,{PARTY}]=await Promise.all(['practice','data','i18n','s50','packs','n100','party','members'].map(f=>import(J+f+'.js')));

test('S50: no number exceeds 50 and a question belongs to its level',()=>{
 for(let lv=0;lv<5;lv++)for(let i=0;i<4000;i++){const p=S.gen(lv,i%2),v=S.val(p);
  for(const n of [p.a,p.b,v])assert.ok(Number.isInteger(n)&&n>=0&&n<=50,JSON.stringify(p));
  if(lv===0)assert.ok(p.a<=10&&v<=10);
  if(lv===1)assert.ok(p.op==='+'?v>10&&p.a<10&&p.b<10:v<10&&p.a>10);
  if(lv===2)assert.ok(p.a%10===0||p.b%10===0);
  if(lv===3)assert.ok(p.a>9&&p.b<10);if(lv===4)assert.ok(p.a>9&&p.b>9);
  const f=S.fill(p);assert.deepEqual({...S.parse(S.key(f)),lv},f);assert.deepEqual({...S.parse(S.key(p)),lv},p)}});

test('explanations: every way ends with the right answer, in both languages',()=>{
 for(const l of ['cs','en']){I.setLang(l);for(let lv=0;lv<5;lv++)for(let i=0;i<1500;i++){let p=S.gen(lv,i%2);if(i%3===0)p=S.fill(p);
  for(const w of S.ways(p)){const all=w.cap.join(' ');assert.ok(!/undefined|NaN|\{\w+\}|w\.\w/.test(w.name+all),all);
   assert.ok(new RegExp(`(^|\\D)${S.answer(p)}(\\D|$)`).test(w.cap.at(-1)),S.text(p)+' | '+w.cap.at(-1));
   for(const m of all.matchAll(/(\d+(?: [+−] \d+)+) = (\d+)/g)){const n=m[1].replaceAll('−','-').split(' ');let v=+n[0];for(let j=1;j<n.length;j+=2)v+=n[j]==='+'?+n[j+1]:-n[j+1];assert.equal(v,+m[2],all)}
   for(let s=0;s<w.cap.length;s++)assert.ok(!/undefined|NaN/.test(w.draw(s)))}}}I.setLang('cs')});

test('N100: every question belongs to its level, 10 × 10 is the largest',()=>{
 const rows=[[1,2,5,10],[3,4],[6,7],[8,9]];
 for(let lv=0;lv<12;lv++)for(let i=0;i<3000;i++){const p=N.gen(lv,i%5?i:undefined),a=N.answer(p),z=N.rest(p);
  assert.equal(p.op,lv<6?'×':':');assert.ok(p.a<=100&&p.b<=10&&p.b>0&&N.val(p)<=100,JSON.stringify(p));assert.equal(z,lv===11);assert.equal(!!p.f,lv===5);
  if(lv<4)assert.ok(rows[lv].includes(p.a)||rows[lv].includes(p.b));if(lv>5&&lv<10)assert.ok(rows[lv-6].includes(p.b));
  if(z){const q=Math.floor(a/10),r=a%10;assert.ok(q>1&&r>0&&r<p.b);assert.equal(q*p.b+r,p.a)}
  assert.deepEqual({...N.parse(N.key(p)),lv},p);assert.ok(String(a).length<=N.digits(p));
  const s=N.similar(p);assert.notEqual(N.base(s),N.base(p));assert.equal(s.lv,lv);assert.ok(N.skill(s)===N.skill(p)||s.a===p.a||s.b===p.b,N.key(p)+' '+N.key(s))}});

test('N100: four different options, one of them right',()=>{
 for(let lv=0;lv<12;lv++)for(let i=0;i<2000;i++){const p=N.gen(lv),o=N.choices(p);assert.equal(new Set(o).size,4,N.key(p)+' '+o);assert.ok(o.includes(N.answer(p)));assert.ok(o.every(x=>x>0&&x<=100))}});

test('N100: every way of explaining ends with the right answer and all its sums are true, in both languages',()=>{
 const all=[];for(let a=1;a<=10;a++)for(let b=1;b<=10;b++)all.push({a,b,op:'×',f:'',lv:4},{a,b,op:'×',f:'a',lv:5},{a,b,op:'×',f:'b',lv:5},{a:a*b,b,op:':',f:'',lv:10});
 for(let b=2;b<10;b++)for(let q=2;q<10;q++)for(let z=1;z<b;z++)all.push({a:q*b+z,b,op:':',f:'',lv:11});
 const calc=s=>Function('return '+s.replaceAll('−','-').replaceAll('×','*'))();
 for(const l of ['cs','en']){I.setLang(l);for(const p of all){const v=N.answer(p),z=N.rest(p);assert.ok(!/undefined|NaN/.test(N.dots(p)+N.dots(p,true)+N.explain(p)));
  for(const w of N.ways(p)){const text=w.cap.join(' '),end=z?[Math.floor(v/10),v%10]:[v];assert.ok(!/undefined|NaN|\{\w+\}|\bn\.\w/.test(w.name+text),text);
   for(const x of end)assert.ok(new RegExp(`(^|\\D)${x}(\\D|$)`).test(w.cap.at(-1)),N.text(p)+' | '+w.cap.at(-1));
   for(const m of text.matchAll(/(\d+(?: [+−×] \d+)+) = (\d+)/g))assert.equal(calc(m[1]),+m[2],text);
   for(let s=0;s<w.cap.length;s++)assert.ok(!/undefined|NaN/.test(w.draw(s)))}}}I.setLang('cs')});

test('N100: rounds have no repeats and enough questions even for the narrowest levels',()=>{
 for(const size of [10,12,15])for(let lv=0;lv<12;lv++)for(let i=0;i<60;i++){const M=D.newMode();M.acc[lv]=.5;
  for(let j=0;j<i%10;j++)P.learn(M,N,N.gen(lv,0),false,3000,Date.now()-1000);
  const r=P.buildRound(M,N,lv,size);assert.equal(r.length,size);assert.equal(new Set(r.map(N.base)).size,size)}});

test('help: dots until two right answers, options until three, a mistake brings it back',()=>{
 const M=D.newMode(),p=()=>({a:7,b:8,op:'×',f:'',lv:3}),see=()=>{const q=P.prepare(M,N,p());return[q.d,q.m]},go=ok=>P.learn(M,N,p(),ok,3000);
 assert.deepEqual(see(),[true,'c']);go(true);go(true);assert.deepEqual(see(),[false,'c']);go(true);assert.deepEqual(see(),[false,'w']);go(false);assert.deepEqual(see(),[false,'c']);
 // even a well known row gets help again after a few mistakes
 for(let i=0;i<20;i++)go(true);for(let i=0;i<4;i++)go(false);assert.equal(see()[1],'c');for(let i=0;i<9;i++)go(true);assert.equal(see()[1],'w');M.easy=true;assert.equal(see()[1],'c');
 assert.equal(P.prepare(M,S,S.gen(0)).m,undefined)});

test('items: a multiplication level opens a kind, the matching division level its rare items',()=>{
 const kinds=[{id:'a',items:[1,2,3],rare:2},{id:'b',items:[1,2,3],rare:2}],o=(done,j)=>[0,1,2].map(i=>P.itemOpen(kinds,j,done,i));
 assert.deepEqual(o([],0),[false,false,false]);assert.deepEqual(o([0],0),[true,true,false]);assert.deepEqual(o([0],1),[false,false,false]);assert.deepEqual(o([0,2],0),[true,true,true]);assert.deepEqual(o([3],1),[true,true,true]);
 // a gift never points to an item that is still closed
 const M=D.newMode(),W=D.newWorld(),done=[],open=i=>P.itemOpen(kinds,0,done,i),good=Array(10).fill({r:'ok'});
 for(let i=0;i<2;i++){assert.ok(!P.finish(M,W,done,0,good,kinds[0],open).full);assert.ok(!P.take(W,kinds[0],2,open));assert.ok(P.take(W,kinds[0],i,open))}
 assert.ok(P.finish(M,W,done,0,good,kinds[0],open).full);assert.equal(W.gifts.a,0);assert.ok(!P.finish(M,W,done,2,good,kinds[0],open).full);assert.ok(P.take(W,kinds[0],2,open));
 // a package without kinds for a mode lends its own
 assert.deepEqual(P.kindsOf({kinds},'N100'),kinds)});

test('data: progress saved by version 0.1.1 is kept',()=>{
 // the file was written by the released app: two avatars, items, a chosen colour, mistakes, a PIN and a second child
 const old=readFileSync(new URL('saved-0.1.1.json',import.meta.url),'utf8'),a=JSON.parse(old),d=D.readDoc(old);
 assert.equal(a.schema,1);assert.equal(d.schema,D.SCHEMA);for(const k of ['device','pin','current','settings'])assert.deepEqual(d[k],a[k]);
 assert.equal(Object.keys(d.profiles).length,2);
 for(const[id,p]of Object.entries(a.profiles)){const q=d.profiles[id],m=p.modes.S50,n=q.modes.S50;assert.equal(q.name,p.name);assert.equal(q.look,p.look);assert.equal(q.avatar,m.avatar);assert.deepEqual(q.stats,p.stats);
  for(const k of ['start','facts','acc','pace'])assert.deepEqual(n[k],m[k]);
  for(const[av,w]of Object.entries(m.worlds)){const{done,...rest}=w;assert.deepEqual(n.done[av],done);assert.deepEqual(q.worlds[av],{...rest,party:D.newParty()})}
  assert.ok(!('worlds'in n)&&!('avatar'in n))}
 assert.deepEqual(D.readDoc(JSON.stringify(d)),d);
 // a backup made by the old version can be restored too
 assert.deepEqual(D.restore(D.newDoc(),old).profiles,d.profiles)});

test('data: a world from before the party gets an empty one, a saved party stays',()=>{
 const d=D.newDoc(),p=d.profiles.x=D.newProfile('Ája');d.current='x';const{party,...old}=D.newWorld(),full={...D.newWorld(),stars:7,party:{pts:31,m:[{v:2,n:4,wear:{cap:1}}],on:1,tr:['flip'],turn:0,offer:[0,1,3]}};
 p.worlds={punta:{...old,stars:12,own:{cap:[1]},wear:{cap:1}},micka:full,vichra:{...old,party:{pts:3}}};const w=D.readDoc(JSON.stringify(d)).profiles.x.worlds;
 assert.deepEqual(w.punta,{...old,stars:12,own:{cap:[1]},wear:{cap:1},party:D.newParty()});assert.deepEqual(w.micka,full);assert.deepEqual(w.vichra.party,{...D.newParty(),pts:3})});

test('data: the sky the party shared before 0.6.2 stays with every member',()=>{
 const d=D.newDoc(),p=d.profiles.x=D.newProfile('Ája'),world=(wear,...m)=>({...D.newWorld(),wear,party:{...D.newParty(),m:m.map((wear,v)=>({v,n:v,wear}))}});d.schema=2;d.current='x';
 p.worlds={punta:world({cap:1,bal:3},{cap:2},{}),orbit:world({},{}),vichra:world({band:1},{})};const r=D.readDoc(JSON.stringify(d)),w=r.profiles.x.worlds,skies=a=>w[a].party.m.map(m=>m.wear);
 assert.equal(r.schema,3);assert.deepEqual(w.punta.wear,{cap:1,bal:3});assert.deepEqual(skies('punta'),[{cap:2,bal:3},{bal:3}]);assert.deepEqual(skies('orbit'),[{}]);assert.deepEqual(skies('vichra'),[{}]);
 for(const[a,k]of [['punta','bal'],['micka','sky'],['orbit','pl']])assert.equal(JSON.parse(readFileSync(new URL(`../app/src/main/assets/www/avatars/${a}.lema`,import.meta.url))).kinds.find(x=>x.layer==='sky').id,k);
 // a later choice of one member is not overwritten
 w.punta.party.m[0].wear.bal=5;assert.deepEqual(D.readDoc(JSON.stringify(r)).profiles.x.worlds.punta.party.m.map(m=>m.wear.bal),[5,3])});

test('party: every member has its texts in both languages and colours that change every look',()=>{
 assert.deepEqual([0,1,2,3].map(R.total),[5,10,15,20]);
 for(const id of ['punta','micka','vichra','orbit']){const p=JSON.parse(readFileSync(new URL(`../app/src/main/assets/www/avatars/${id}.lema`,import.meta.url))),G=PARTY[id];
  for(const l of ['cs','en']){const T=G.text[l];assert.equal(T.v.length,G.v.length);assert.equal(new Set(T.names.map(n=>n.n)).size,10);assert.ok(T.names.every(n=>n.n&&n.acc&&n.ins));assert.ok(T.title&&T.first&&T.up);
   for(const m of T.v){assert.ok(m.n&&m.d);for(const[k,c]of Object.entries({hello:1,ok:2,no:1,wear:1})){assert.equal(m.say[k].length,c,`${id} ${l} ${m.n} ${k}`);assert.ok(m.say[k].every(s=>s&&s.length<=Math.max(...Object.values(p.lines[l]).flat().map(x=>x.length))),`${id} ${l} ${m.n} ${k}: longer than any line of the avatar`)}}}
  for(const[i,svg]of [p.figure,p.styles.ink.figure,p.styles.film.figure].entries())assert.equal(new Set([svg,...G.v.map((_,v)=>R.paint(svg,id,v,i))]).size,G.v.length+1,`${id} style ${i}`);
  for(const x of R.tricks(id))for(const l of ['cs','en'])assert.ok(I.TEXTS[l]['trick.'+x.id],x.id)}});

test('round: size, no repeats, 70/30, missing numbers at the end',()=>{
 for(const size of [10,12,15])for(let lv=0;lv<5;lv++)for(let i=0;i<150;i++){const r=P.buildRound(D.newMode(),S,lv,size);
  assert.equal(r.length,size);assert.ok(r.every(Boolean));assert.equal(new Set(r.map(S.base)).size,size);
  if(lv)assert.equal(r.filter(p=>p.lv<lv).length,Math.round(size*.3));
  assert.equal(r.filter(p=>p.f).length,Math.round(size*.3));assert.ok(r.at(-1).f);assert.ok(r.slice(0,Math.floor(size/2)).every(p=>!p.f))}});

test('more older material after a weak round',()=>{const M=D.newMode();M.acc[3]=.5;assert.equal(P.buildRound(M,S,3,10).filter(p=>p.lv<3).length,5)});

test('boxes: a mistake returns at once, a slow answer does not advance, mastered ones are put off',()=>{
 const M=D.newMode(),p=S.parse('17+25');p.lv=4;const now=Date.now(),f=()=>M.facts['17+25'];
 P.learn(M,S,p,true,3000,now);P.learn(M,S,p,true,3000,now);assert.equal(f().b,2);assert.ok(f().d>now);
 P.learn(M,S,p,true,30000,now);assert.equal(f().b,2);
 P.learn(M,S,p,false,3000,now);assert.equal(f().b,1);
 const back=P.buildRound(M,S,4,10,now+1).find(q=>S.key(q)==='17+25');assert.ok(back?.back);
 for(let i=0;i<9;i++)P.learn(M,S,p,true,3000,now);assert.equal(f().b,5)});

test('levels cannot be skipped, a parent can move the start',()=>{
 assert.equal(P.frontier([],0,5),0);assert.ok(!P.isOpen([],0,5,1));
 assert.equal(P.frontier([0,1],0,5),2);assert.ok(P.isOpen([0,1],0,5,0));assert.ok(!P.isOpen([0,1],0,5,3));
 assert.equal(P.frontier([],3,5),3);assert.equal(P.frontier([0,1,2,3,4],0,5),4)});

test('rewards: a gift for every completion, a full collection gives stars, buying costs 5 stars',()=>{
 const M=D.newMode(),W=D.newWorld(),kind={id:'cap',items:[1,2]},done=[],all=()=>true,good=Array(10).fill({r:'ok'}),bad=[...Array(7).fill({r:'ok'}),...Array(3).fill({r:'bad'})];
 let r=P.finish(M,W,done,0,bad,kind,all);assert.ok(!r.up);assert.equal(W.stars,2);assert.equal(W.gifts.cap,undefined);
 r=P.finish(M,W,done,0,good,kind,all);assert.ok(r.up);assert.equal(W.stars,6);assert.equal(W.gifts.cap,1);assert.deepEqual(done,[0]);
 assert.ok(P.take(W,kind,1,all));assert.equal(W.stars,6);assert.equal(W.gifts.cap,0);W.stars=4;
 assert.ok(!P.take(W,kind,0,all));W.stars=6;assert.ok(P.take(W,kind,0,all));assert.equal(W.stars,1);
 r=P.finish(M,W,done,0,good,kind,all);assert.ok(r.full);assert.equal(W.stars,7);
 // 9 out of 10 is enough, 8 is not
 assert.ok(P.finish(M,W,done,1,[...good.slice(1),{r:'bad'}],kind,all).up);assert.ok(!P.finish(M,W,done,1,[...good.slice(2),{r:'bad'},{r:'bad'}],kind,all).up)});

test('data: saving and loading, damaged, newer, and a backup without the PIN',()=>{
 const d=D.newDoc(),p=D.newProfile('Ája');d.profiles.x=p;d.current='x';d.pin={s:'1',h:'2'};p.modes.S50=D.newMode();
 assert.deepEqual(D.readDoc(JSON.stringify(d)),d);
 for(const t of [null,'','{','[]','{"schema":1}','null'])assert.equal(D.readDoc(t),null);
 assert.throws(()=>D.readDoc(JSON.stringify({...d,schema:D.SCHEMA+1})),/newer/);
 const b=D.backupText(d);assert.equal(JSON.parse(b).pin,null);
 const other=D.newDoc();other.pin={s:'a',h:'b'};const r=D.restore(other,b);assert.equal(r.profiles.x.name,'Ája');assert.deepEqual(r.pin,other.pin);assert.equal(r.device,other.device);
 assert.throws(()=>D.restore(other,'{}'));
 // older data without new fields is completed
 const old=JSON.parse(JSON.stringify(d));delete old.settings.round;old.current='zzz';const o=D.readDoc(JSON.stringify(old));assert.equal(o.settings.round,10);assert.equal(o.current,'x')});

test('statistics: days, weeks, months and years, several devices add up',()=>{
 const p=D.newProfile('A'),now=new Date(2027,0,2,12).getTime(),D1=864e5; // Saturday 2 January 2027
 D.count(p,'t1','S50','0+',true,2000,now);D.count(p,'t2','S50','0+',false,4000,now);D.count(p,'t1','S50','1−?',true,1000,now-3*D1); // 30 December 2026
 const s=(k,n)=>D.summary(p,k,n,now);
 assert.deepEqual(s('day',7).map(c=>c.sum[0]),[0,0,0,1,0,0,2]);
 assert.deepEqual(s('week',2).map(c=>c.sum[0]),[0,3]);assert.deepEqual(s('month',2).map(c=>c.sum[0]),[1,2]);assert.deepEqual(s('year',2).map(c=>c.sum[0]),[1,2]);
 assert.deepEqual(D.merge(s('week',1)).modes.S50,{'0+':[2,1,6000],'1−?':[1,1,1000]})});

test('texts: Czech and English have the same keys and variables',()=>{
 const{cs,en}=I.TEXTS,vars=s=>[...s.matchAll(/\{\w+\}/g)].map(m=>m[0]).sort().join();
 assert.deepEqual(Object.keys(cs).sort(),Object.keys(en).sort());for(const k in cs)assert.equal(vars(cs[k]),vars(en[k]),k)});

test('texts: every key in use exists',()=>{
 for(const f of ['app.js','party.js','s50-ways.js','n100.js','n100-ways.js','draw.js'])for(const m of readFileSync(new URL(J+f,import.meta.url),'utf8').matchAll(/\bt\(\s*'([\w.]+)'\s*[,)]/g))assert.ok(I.TEXTS.cs[m[1]],m[1])});

test('avatar packages are valid and a broken one is rejected',()=>{
 for(const id of ['punta','micka','vichra','orbit']){const p=JSON.parse(readFileSync(new URL(`../app/src/main/assets/www/avatars/${id}.lema`,import.meta.url)));
  assert.equal(K.checkPack(p),'');assert.equal(P.kindsOf(p,'S50').length,5);assert.equal(P.kindsOf(p,'N100').length,6);assert.ok(P.kindsOf(p,'N100').every(k=>k.rare===4&&k.items.length===6));for(const k of p.kinds)assert.ok(k.layer==='sky'||p.figure.includes(`a-${k.id}"`),id+' '+k.id);
  const vars=Object.keys(p.palettes[0].vars).sort();for(const q of p.palettes)assert.deepEqual(Object.keys(q.vars).sort(),vars);
  // both styles have a place for every item and colours of enough contrast for each palette
  for(const n of K.STYLES){const s=p.styles[n];for(const k of p.kinds){if(k.layer==='sky')for(const f of ['land','back'])assert.ok(s[f].includes('"a-sky"'),`${id} ${n} ${f}`);else assert.match(s.figure,new RegExp(`class="[^"]*a-${k.id}\\b`),`${id} ${n} ${k.id}`);assert.ok(s.kinds[k.id].items.every(i=>i.svg.includes('<path')))}
   const lum=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0),ratio=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((a,b)=>b-a);return(x+.05)/(y+.05)};
   const used=new Set(JSON.stringify(s).match(/var\(--\w+/g).map(v=>v.slice(6)));for(const[q,c]of Object.entries(s.palettes)){for(const v of used)assert.ok(c[v],`${id} ${n} ${q}: --${v}`);assert.ok(ratio(c.btn,c.at)>=4.5,`${id} ${n} ${q}: button ${ratio(c.btn,c.at)}`);assert.ok(ratio(c.near,c.onnear)>=4.5,`${id} ${n} ${q}: text on the ground ${ratio(c.near,c.onnear)}`)}
   assert.match(K.checkPack({...p,styles:{[n]:{...s,land:''}}}),/land/);assert.match(K.checkPack({...p,styles:{[n]:{...s,palettes:{}}}}),/palettes/)}
  assert.equal(K.checkPack({...p,styles:undefined}),'');assert.match(K.checkPack({...p,styles:{other:{}}}),/unknown/);
  assert.equal(K.checkPack({...p,id:'../x'}),'id');assert.equal(K.checkPack({...p,format:9}),'format');assert.ok(K.checkPack({...p,lines:{cs:p.lines.cs}}))}
 assert.deepEqual(K.mergePacks([{id:'a',version:2}],[{id:'a',version:1},{id:'b',version:1}]).map(p=>[p.id,p.builtin]),[['a',true],['b',false]]);
 assert.equal(K.mergePacks([{id:'a',version:2}],[{id:'a',version:3}])[0].version,3)});
