/* Choosing and repeating questions, shared by all modes.
   A question (fact) is in one of five boxes. Right and quick = next box, slow = stays, wrong = back to the first. */
export const DAY=864e5,WAIT=[0,1,3,7,21],PASS=.85;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
/** Is the answer slow? Compared with the child's own average for the level. */
export const slow=(M,lv,ms)=>ms>Math.max(6000,2*(M.pace[lv]||4000));
export function learn(M,mode,p,ok,ms,t=Date.now()){
 const f=M.facts[mode.key(p)]??={lv:p.lv,b:0,n:0,w:0,d:0},s=slow(M,p.lv,ms);
 f.n++;if(ok){f.b=s?Math.max(1,f.b):Math.min(5,f.b+1)}else{f.b=1;f.w++}
 f.d=t+WAIT[f.b-1]*DAY;
 if(ok&&ms<60000)M.pace[p.lv]=Math.round((M.pace[p.lv]||ms)*.85+ms*.15)}
/** Share of older material: normally 30%, more after a weaker round. */
export const share=acc=>acc===undefined||acc>=.75?.3:acc>=.6?.4:.5;
export function buildRound(M,mode,lv,size,now=Date.now()){
 const seen=new Set(),nOld=Math.round(size*share(M.acc[lv])),used=p=>{const k=mode.base(p);if(seen.has(k))return false;seen.add(k);return true};
 // first what is due today: mistakes from this level and earlier levels
 const due=Object.entries(M.facts).filter(([,f])=>f.d<=now&&(f.lv<lv||f.lv===lv&&f.b===1&&f.w)).sort((a,b)=>a[1].b-b[1].b||a[1].d-b[1].d);
 const olds=[];for(const[k,f]of due){if(olds.length>=nOld)break;const p={...mode.parse(k),lv:f.lv};if(used(p))olds.push({...p,back:f.b===1&&f.w>0})}
 while(olds.length<nOld){const p=mode.gen(lv?rnd(0,lv-1):lv,olds.length%2);if(used(p))olds.push(p)}
 const nNew=size-nOld,nFill=mode.fill?Math.round(size*.3):0,news=[];
 while(news.length<nNew){const i=news.length,fill=i>=nNew-nFill;let best,bs=9;
  // out of several random questions, the one the child knows least
  for(let j=0;j<6||!best;j++){let p=mode.gen(lv,i%2);if(seen.has(mode.base(p)))continue;if(fill)p=mode.fill(p);const b=M.facts[mode.key(p)]?.b||0;if(b<bs){bs=b;best=p}}
  used(best);news.push(best)}
 // older ones are spread evenly among the new, missing numbers stay at the end
 const out=[],at=new Set(olds.map((_,o)=>Math.min(size-1,Math.floor((o+1)*size/nOld))-1));
 for(let i=0;i<size;i++)out.push(at.has(i)?olds.shift():news.shift());
 return out}
/** Stars for a round: 2 for finishing and 2 more without a mistake. An item costs 5. */
export const bonus=a=>a===1?2:0;
/** Most common mistakes: questions with the most mistakes that are not mastered yet. */
export const mistakes=(M,mode,n=6)=>Object.entries(M.facts).filter(([,f])=>f.w&&f.b<4).sort((a,b)=>b[1].w-a[1].w||a[1].b-b[1].b).slice(0,n).map(([k,f])=>({p:{...mode.parse(k),lv:f.lv},w:f.w,n:f.n}));

/* ---- levels ---- */
/** Highest open level: the first incomplete one from where the child starts. */
export const frontier=(W,start,n)=>{let i=start;while(i<n&&W.done.includes(i))i++;return Math.min(i,n-1)};
export const isOpen=(W,start,n,i)=>i<=frontier(W,start,n)||W.done.includes(i);
/** Records the end of a round and returns what to show. kind = the kind of items for the level from the avatar package. */
export function finish(M,W,lv,round,kind){
 const ok=round.filter(p=>p.r==='ok').length,acc=ok/round.length,up=acc>=PASS,b=bonus(acc),r={ok,bonus:b,st:2+b,up,full:false};
 M.acc[lv]=acc;W.stars+=r.st;
 if(up){const own=(W.own[kind.id]||[]).length,all=kind.items.length;
  if(own>=all){r.full=true;W.stars+=2}else W.gifts[kind.id]=Math.min((W.gifts[kind.id]||0)+1,all-own);
  W.cape=true;if(!W.done.includes(lv))W.done.push(lv)}
 return r}
/** Takes an item as a gift or buys it for 5 stars. Returns false when that is not possible. */
export function take(W,kind,i,canBuy){const own=W.own[kind.id]??=[];
 if(own.includes(i))return true;
 if(W.gifts[kind.id]>0)W.gifts[kind.id]--;else{if(!canBuy||W.stars<5)return false;W.stars-=5}
 own.push(i);if(own.length>=kind.items.length)W.gifts[kind.id]=0;return true}
