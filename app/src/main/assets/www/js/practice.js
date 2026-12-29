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
 if(mode.skill){const k=mode.skill(p);M.know[k]=Math.min(TOP,Math.max(0,(M.know[k]||0)+(ok?1:-1)))}
 if(ok&&ms<60000)M.pace[p.lv]=Math.round((M.pace[p.lv]||ms)*.85+ms*.15)}
/* How much help a skill gets, by its right answers minus mistakes: at first dots under the question, then only behind a button;
   first a choice of four answers, then typing. */
const DOTS=2,TYPE=3,TOP=6;
/** Prepares a question for the screen: d = dots shown at once, m = c for a choice or w for writing, o = the options. */
export function prepare(M,mode,p){if(mode.skill&&!p.m){const k=M.know[mode.skill(p)]||0;p.d=k<DOTS;p.m=M.easy||k<TYPE?'c':'w';if(p.m==='c')p.o=mode.choices(p)}return p}
/** Share of older material: normally 30%, more after a weaker round. */
export const share=acc=>acc===undefined||acc>=.75?.3:acc>=.6?.4:.5;
export function buildRound(M,mode,lv,size,now=Date.now()){
 const seen=new Set(),nOld=Math.round(size*share(M.acc[lv])),used=p=>{const k=mode.base(p);if(seen.has(k))return false;seen.add(k);return true};
 // first what is due today: mistakes from this level and earlier levels
 const due=Object.entries(M.facts).filter(([,f])=>f.d<=now&&(f.lv<lv||f.lv===lv&&f.b===1&&f.w)).sort((a,b)=>a[1].b-b[1].b||a[1].d-b[1].d);
 const olds=[];for(const[k,f]of due){if(olds.length>=nOld)break;const p={...mode.parse(k),lv:f.lv};if(used(p))olds.push({...p,back:f.b===1&&f.w>0})}
 for(let j=0;olds.length<nOld;j++){const p=mode.gen(lv?rnd(0,lv-1):lv,j<30?olds.length:undefined);if(used(p))olds.push(p)}
 const nNew=size-nOld,nFill=mode.fill?Math.round(size*.3):0,news=[];
 while(news.length<nNew){const i=news.length,fill=i>=nNew-nFill;let best,bs=9;
  // out of several random questions, the one the child knows least
  for(let j=0;j<6||!best;j++){let p=mode.gen(lv,j<30?i:undefined);if(seen.has(mode.base(p)))continue;if(fill)p=mode.fill(p);const b=M.facts[mode.key(p)]?.b||0;if(b<bs){bs=b;best=p}}
  used(best);news.push(best)}
 // older ones are spread evenly among the new, missing numbers stay at the end
 const out=[],at=new Set(olds.map((_,o)=>Math.min(size-1,Math.floor((o+1)*size/nOld))-1));
 for(let i=0;i<size;i++)out.push(at.has(i)?olds.shift():news.shift());
 return out}
/** Stars for a round: 2 for finishing and 2 more without a mistake. An item costs 5. */
export const bonus=a=>a===1?2:0;
/** Most common mistakes: questions with the most mistakes that are not mastered yet. */
export const mistakes=(M,mode,n=6)=>Object.entries(M.facts).filter(([,f])=>f.w&&f.b<4).sort((a,b)=>b[1].w-a[1].w||a[1].b-b[1].b).slice(0,n).map(([k,f])=>({p:{...mode.parse(k),lv:f.lv},w:f.w,n:f.n}));

/* ---- levels: done = numbers of the levels an avatar has completed in a mode ---- */
/** Highest open level: the first incomplete one from where the child starts. */
export const frontier=(done,start,n)=>{let i=start;while(i<n&&done.includes(i))i++;return Math.min(i,n-1)};
export const isOpen=(done,start,n,i)=>i<=frontier(done,start,n)||done.includes(i);

/* ---- items: levels take turns between the kinds of their mode, the second time round they open the rare items of a kind ---- */
/** Kinds of items for a mode. A package without its own kinds for the mode lends all it has. */
export const kindsOf=(pack,id)=>{const own=pack.kinds.filter(k=>(k.mode||'S50')===id);return own.length?own:pack.kinds};
/** Is item i of kind number j open, given the completed levels? */
export const itemOpen=(kinds,j,done,i)=>done.some(lv=>lv%kinds.length===j&&(!(i>=kinds[j].rare)||lv>=kinds.length));
const left=(W,kind,open)=>kind.items.filter((_,i)=>open(i)&&!W.own[kind.id]?.includes(i)).length;
/** Records the end of a round and returns what to show. kind = what the level gives, open(i) = is the item open, asked after the level is recorded. */
export function finish(M,W,done,lv,round,kind,open){
 const ok=round.filter(p=>p.r==='ok').length,acc=ok/round.length,up=acc>=PASS,b=bonus(acc),r={ok,bonus:b,st:2+b,up,full:false};
 M.acc[lv]=acc;W.stars+=r.st;
 if(up){if(!done.includes(lv))done.push(lv);const n=left(W,kind,open);
  if(n)W.gifts[kind.id]=Math.min((W.gifts[kind.id]||0)+1,n);else{r.full=true;W.stars+=2}
  W.cape=true}
 return r}
/** Takes an open item as a gift or buys it for 5 stars. Returns false when that is not possible. */
export function take(W,kind,i,open,canBuy){const own=W.own[kind.id]??=[];
 if(own.includes(i))return true;
 if(!open(i))return false;
 if(W.gifts[kind.id]>0)W.gifts[kind.id]--;else{if(!canBuy||W.stars<5)return false;W.stars-=5}
 own.push(i);W.gifts[kind.id]=Math.min(W.gifts[kind.id]||0,left(W,kind,open));return true}
