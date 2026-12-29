/* Mode S50: adding and subtracting up to 50. No number or answer ever exceeds 50. */
import {ways} from './s50-ways.js';
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[rnd(0,a.length-1)];
const val=p=>p.op==='+'?p.a+p.b:p.a-p.b;
/** A question of a level; even i = adding, odd i = subtracting. */
function gen(lv,i=rnd(0,1)){const op=i&1?'−':'+';for(;;){let a,b,ok;
 if(lv===0){a=rnd(1,10);b=rnd(1,9);ok=op==='+'?a+b<=10:b<a}
 if(lv===1){a=op==='+'?rnd(3,9):rnd(11,18);b=rnd(2,9);ok=op==='+'?a+b>10:a%10<b}
 if(lv===2){a=rnd(3,49);b=rnd(1,4)*10;ok=a%10>0&&(op==='+'?a+b<=50:a>b);if(ok&&op==='+'&&rnd(0,1))[a,b]=[b,a]}
 if(lv===3){a=rnd(12,50);b=rnd(2,9);ok=op==='+'?a%10>0&&a+b<=50:a>20}
 if(lv===4){a=rnd(11,50);b=rnd(11,39);ok=b%10>0&&(op==='+'?a%10>0&&a+b<=50:a-b>1)}
 if(ok)return{a,b,op,f:'',lv}}}
const base=p=>p.a+p.op+p.b;
export default {
 id:'S50',levels:['4 + 3','8 + 5','13 + 20','27 + 5','17 + 25'],demos:[{a:17,b:25,op:'+',f:'',lv:4}],
 /** Tabs above the level selection: from which level and how many. */
 sections:[{id:'add',from:0,n:5}],
 gen,val,base,ways,
 answer:p=>p.f==='a'?p.a:p.f==='b'?p.b:val(p),
 /** Missing number: f says which one is missing. */
 fill:p=>({...p,f:p.op==='+'&&rnd(0,1)?'a':'b'}),
 similar(p){let q;do q=gen(p.lv,p.op==='−'?1:0);while(base(q)===base(p));return{...q,f:p.f,sim:true}},
 /** Key in saved data, e.g. "17+25", with a missing number "17+25?b". parse turns it back. */
 key:p=>base(p)+(p.f&&'?'+p.f),
 parse(k){const m=/^(\d+)([+−])(\d+)(?:\?([ab]))?$/.exec(k);return{a:+m[1],op:m[2],b:+m[3],f:m[4]||''}},
 /** Question type in statistics: level, sign, missing number. */
 type:p=>p.lv+p.op+(p.f&&'?'),
 /** Statistics columns and which one a question type belongs to. */
 cols:['st.plus','st.minus','st.fill'],
 typeInfo:k=>({lv:parseInt(k),col:k.endsWith('?')?2:k.includes('+')?0:1}),
 text:p=>`${p.f==='a'?'_':p.a} ${p.op} ${p.f==='b'?'_':p.b} = ${p.f?val(p):'_'}`,
 cells:p=>[p.f==='a'?null:p.a,p.op,p.f==='b'?null:p.b,'=',p.f?val(p):null],
 digits:()=>2};
