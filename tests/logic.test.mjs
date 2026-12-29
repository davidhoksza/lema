import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const J='../app/src/main/assets/www/js/';
const [P,D,I,{default:S},K]=await Promise.all(['practice','data','i18n','s50','packs'].map(f=>import(J+f+'.js')));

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
 const W=D.newWorld();assert.equal(P.frontier(W,0,5),0);assert.ok(!P.isOpen(W,0,5,1));
 W.done=[0,1];assert.equal(P.frontier(W,0,5),2);assert.ok(P.isOpen(W,0,5,0));assert.ok(!P.isOpen(W,0,5,3));
 assert.equal(P.frontier(D.newWorld(),3,5),3);W.done=[0,1,2,3,4];assert.equal(P.frontier(W,0,5),4)});

test('rewards: a gift for every completion, a full collection gives stars, buying costs 5 stars',()=>{
 const M=D.newMode(),W=D.newWorld(),kind={id:'cap',items:[1,2]},good=Array(10).fill({r:'ok'}),bad=[...Array(7).fill({r:'ok'}),...Array(3).fill({r:'bad'})];
 let r=P.finish(M,W,0,bad,kind);assert.ok(!r.up);assert.equal(W.stars,2);assert.equal(W.gifts.cap,undefined);
 r=P.finish(M,W,0,good,kind);assert.ok(r.up);assert.equal(W.stars,6);assert.equal(W.gifts.cap,1);assert.deepEqual(W.done,[0]);
 assert.ok(P.take(W,kind,1,true));assert.equal(W.stars,6);assert.equal(W.gifts.cap,0);W.stars=4;
 assert.ok(!P.take(W,kind,0,true));W.stars=6;assert.ok(!P.take(W,kind,0,false));assert.ok(P.take(W,kind,0,true));assert.equal(W.stars,1);
 r=P.finish(M,W,0,good,kind);assert.ok(r.full);assert.equal(W.stars,7);
 // 9 out of 10 is enough, 8 is not
 assert.ok(P.finish(M,W,1,[...good.slice(1),{r:'bad'}],kind).up);assert.ok(!P.finish(M,W,1,[...good.slice(2),{r:'bad'},{r:'bad'}],kind).up)});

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
 for(const f of ['app.js','s50-ways.js'])for(const m of readFileSync(new URL(J+f,import.meta.url),'utf8').matchAll(/\bt\(\s*'([\w.]+)'\s*[,)]/g))assert.ok(I.TEXTS.cs[m[1]],m[1])});

test('avatar packages are valid and a broken one is rejected',()=>{
 for(const id of ['punta','micka','vichra']){const p=JSON.parse(readFileSync(new URL(`../app/src/main/assets/www/avatars/${id}.lema`,import.meta.url)));
  assert.equal(K.checkPack(p),'');for(const k of p.kinds)assert.ok(k.layer==='sky'||p.figure.includes(`a-${k.id}"`),id+' '+k.id);
  const vars=Object.keys(p.palettes[0].vars).sort();for(const q of p.palettes)assert.deepEqual(Object.keys(q.vars).sort(),vars);
  assert.equal(K.checkPack({...p,id:'../x'}),'id');assert.equal(K.checkPack({...p,format:9}),'format');assert.ok(K.checkPack({...p,lines:{cs:p.lines.cs}}))}
 assert.deepEqual(K.mergePacks([{id:'a',version:2}],[{id:'a',version:1},{id:'b',version:1}]).map(p=>[p.id,p.builtin]),[['a',true],['b',false]]);
 assert.equal(K.mergePacks([{id:'a',version:2}],[{id:'a',version:3}])[0].version,3)});
