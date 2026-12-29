/* Mode N100: multiplication table up to 10 × 10 and division, at the end with a remainder. Levels 1-6 multiply, 7-12 divide in the same order of rows. */
import {t} from './i18n.js';
import {ways,dots,explain} from './n100-ways.js';
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[rnd(0,a.length-1)],mix=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const ROWS=[[2,5,10,1],[3,4],[6,7],[8,9]],LAST=11;
const rest=p=>p.op===':'&&p.a%p.b>0;
/* An answer with a remainder is one number: 23 : 5 = 4, remainder 3 is 43. */
const val=p=>p.op==='×'?p.a*p.b:rest(p)?Math.floor(p.a/p.b)*10+p.a%p.b:p.a/p.b;
const answer=p=>p.f==='a'?p.a:p.f==='b'?p.b:val(p);
/** A question of a level. The number i takes turns between the rows of the level, without it the row is random. */
function gen(lv,i){
 if(lv===LAST)for(;;){const b=rnd(2,9),a=b*rnd(2,9)+rnd(1,b-1);if(a<100)return{a,b,op:':',f:'',lv}}
 const rows=ROWS[lv%6],r=rows?i===undefined?pick(rows):rows[i%rows.length]:rnd(2,10),m=rnd(lv%6?2:1,10);
 if(lv>5)return{a:r*m,b:r,op:':',f:'',lv};
 return{...(rnd(0,2)?{a:m,b:r}:{a:r,b:m}),op:'×',f:lv===5?pick(['a','b']):'',lv}}
const base=p=>p.a+p.op+p.b;
/* What a question teaches: a row of the table (the harder of the two), dividing by a number, missing numbers, remainders. */
const HARD=[1,10,2,5,3,4,6,7,8,9],harder=a=>a.reduce((x,y)=>HARD.indexOf(y)>HARD.indexOf(x)?y:x);
const skill=p=>{if(rest(p))return'z';if(p.f)return'f';if(p.op===':')return'd'+p.b;const own=[p.a,p.b].filter(n=>ROWS[p.lv]?.includes(n));return'm'+harder(own.length?own:[p.a,p.b])};
const similar=p=>{const row=ROWS[p.lv%6]?.indexOf(p.op===':'?p.b:+skill(p).slice(1));let q,n=0;do q=gen(p.lv,row>=0&&n<60?row:undefined);while(base(q)===base(p)||skill(q)!==skill(p)&&(n++<200||n<400&&q.a!==p.a&&q.b!==p.b));return{...q,sim:true}};
/** Four different answers with typical mistakes: a neighbouring row, swapped digits, adding instead of multiplying, a wrong remainder. */
function choices(p){const v=answer(p),s=new Set([v]),add=x=>{if(s.size<4&&Number.isInteger(x)&&x>0&&x<=100)s.add(x)};
 if(rest(p)){const q=Math.floor(p.a/p.b),r=p.a%p.b;mix([[q-1,r+p.b],[q,r+1],[q+1,r],[q,r-1],[q-1,r],[r,q],[q+1,r+1]]).forEach(([x,y])=>x>0&&x<10&&y>=0&&y<10&&add(x*10+y))}
 else{const{a,b}=p,mul=p.op==='×'&&!p.f,near=mix(mul?[a*(b+1),a*(b-1),(a+1)*b,(a-1)*b]:[v+1,v-1]);near.slice(0,2).forEach(add);
  mix(mul?[v>9?v%10*10+Math.floor(v/10):0,a+b,v+10,v-1,v+2]:[v+2,v-2]).concat(near,[v+3,v+4,v+1]).forEach(add)}
 return[...s].sort((x,y)=>x-y)}
const sign=op=>op===':'?t('op.div'):op;
export default {
 id:'N100',levels:['7 × 5','6 × 4','8 × 7','7 × 8','6 × 9','3 × _ = 21','35 : 5','24 : 4','42 : 6','72 : 8','54 : 9','23 : 5'],
 demos:[{a:7,b:8,op:'×',f:'',lv:3},{a:7,b:9,op:'×',f:'',lv:3},{a:42,b:6,op:':',f:'',lv:8},{a:23,b:5,op:':',f:'',lv:11}],
 sections:[{id:'mul',from:0,n:6},{id:'div',from:6,n:6}],
 gen,val,base,ways,answer,similar,skill,choices,dots,explain,rest,
 key:p=>base(p)+(p.f&&'?'+p.f),
 parse(k){const m=/^(\d+)([×:])(\d+)(?:\?([ab]))?$/.exec(k);return{a:+m[1],op:m[2],b:+m[3],f:m[4]||''}},
 type:p=>p.lv+p.op+(p.f&&'?'),
 cols:['st.times','st.divide','st.fill'],
 typeInfo:k=>({lv:parseInt(k),col:k.endsWith('?')?2:k.includes('×')?0:1}),
 text:p=>`${p.f==='a'?'_':p.a} ${sign(p.op)} ${p.f==='b'?'_':p.b} = ${p.f?val(p):'_'}`,
 /** null is the box for the answer, 'rest' the word and the box for the remainder. */
 cells:p=>[p.f==='a'?null:p.a,sign(p.op),p.f==='b'?null:p.b,'=',p.f?val(p):null,...rest(p)?['rest']:[]],
 /** An answer in words. */
 show:(p,v)=>rest(p)?t('n.withRest',{q:Math.floor(v/10),r:v%10}):String(v),
 digits:p=>p.op==='×'&&!p.f?3:2};
