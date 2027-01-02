/* Saved data. One JSON document for the whole device, docs/data.md describes it and the rules for changes.
   Statistics counters are kept per device so that a future sync can simply add them up. */
export const SCHEMA=3;
export const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
const settings=()=>({lang:'cs',snd:true,music:false,vol:.7,round:10,updates:true,off:[]});
export const newDoc=()=>({schema:SCHEMA,device:uid(),settings:settings(),pin:null,current:'',profiles:{}});
export const newProfile=(name,t=Date.now())=>({name,created:t,updated:t,look:'B',avatar:'',section:'',worlds:{},modes:{},stats:{}});
/** What an avatar of a child has, shared by all modes. */
export const newWorld=()=>({stars:0,own:{},wear:{},gifts:{},cape:false,pal:'',party:newParty()});
/** The avatar and its friends: pts rounds towards new members, m members {v who, n name, wear}, on who is playing (0 = the avatar itself),
    tr learnt tricks, turn the last one shown, offer who can be chosen now. */
export const newParty=()=>({pts:0,m:[],on:0,tr:[],turn:-1,offer:null});
/** Progress in a mode; done = completed levels by avatar. */
export const newMode=()=>({hidden:false,start:0,easy:false,facts:{},know:{},acc:{},pace:{},done:{}});

/* Migrations: STEPS[n] turns a document of version n into n+1. Never remove one, only add. */
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
const STEPS={
 // 0.2.0: the avatar and its stars and items belong to the child and are shared by all modes, a mode keeps only the completed levels
 1(d){for(const p of Object.values(d.profiles)){if(!obj(p))continue;p.worlds=obj(p.worlds)?p.worlds:{};
  for(const m of Object.values(obj(p.modes)?p.modes:{})){if(!obj(m))continue;p.avatar||=m.avatar||'';m.done={};
   for(const[a,w]of Object.entries(obj(m.worlds)?m.worlds:{})){if(!obj(w))continue;const{done,...rest}=w;m.done[a]=Array.isArray(done)?done:[];p.worlds[a]??=rest}
   delete m.avatar;delete m.worlds}}},
 // 0.6.2: every member has its own thing in the sky, until then the whole party shared the one of the avatar
 2(d){const SKY={punta:'bal',micka:'sky',orbit:'pl'};for(const p of Object.values(d.profiles))for(const[a,k]of Object.entries(SKY)){
  const w=obj(p)&&obj(p.worlds)?p.worlds[a]:null,i=obj(w)&&obj(w.wear)?w.wear[k]:undefined,m=obj(w)&&obj(w.party)?w.party.m:null;
  if(i!==undefined&&Array.isArray(m))for(const x of m)if(obj(x))(x.wear=obj(x.wear)?x.wear:{})[k]=i}}};
/** Reads saved text. Returns null if it is not LEMA data; rejects a newer version so as not to damage it. */
export function readDoc(text){
 let d;try{d=JSON.parse(text)}catch{return null}
 if(!obj(d)||!Number.isInteger(d.schema)||d.schema<1||!obj(d.profiles))return null;
 if(d.schema>SCHEMA)throw Error('newer');
 while(d.schema<SCHEMA){STEPS[d.schema]?.(d);d.schema++}
 d.settings={...settings(),...(obj(d.settings)?d.settings:{})};d.device||=uid();d.pin??=null;
 if(!Array.isArray(d.settings.off))d.settings.off=[];
 for(const[id,p]of Object.entries(d.profiles)){if(!obj(p)){delete d.profiles[id];continue}
  d.profiles[id]=Object.assign(newProfile(''),p);const q=d.profiles[id];q.name=String(q.name);
  for(const k of ['modes','stats','worlds'])if(!obj(q[k]))q[k]={};
  for(const a in q.worlds){const w=q.worlds[a]=Object.assign(newWorld(),q.worlds[a]);w.party=Object.assign(newParty(),obj(w.party)?w.party:{})}
  for(const k in q.modes)q.modes[k]=Object.assign(newMode(),q.modes[k])}
 if(!d.profiles[d.current])d.current=Object.keys(d.profiles)[0]||'';
 return d}
/** A backup is the whole document without the parent PIN. */
export const backupText=d=>JSON.stringify({...d,pin:null});
/** Restoring takes profiles and settings from the backup but keeps the local PIN and device id. */
export function restore(d,text){const b=readDoc(text);if(!b||!Object.keys(b.profiles).length)throw Error('bad');return{...b,device:d.device,pin:d.pin}}

/* ---- statistics: day → mode → question type → [count, right first time, time in ms] ---- */
export const dayKey=(t=Date.now())=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export function count(profile,device,mode,type,ok,ms,t){const c=(((profile.stats[device]??={})[dayKey(t)]??={})[mode]??={})[type]??=[0,0,0];c[0]++;if(ok)c[1]++;c[2]+=Math.round(ms)}
const day=k=>new Date(+k.slice(0,4),k.slice(5,7)-1,+k.slice(8));
/** Start of a period (day, week from Monday, month, year), shifted by n periods. */
export function periodStart(kind,t,n=0){const d=new Date(t);d.setHours(0,0,0,0);
 if(kind==='day')d.setDate(d.getDate()+n);
 if(kind==='week')d.setDate(d.getDate()-(d.getDay()+6)%7+7*n);
 if(kind==='month')d.setMonth(d.getMonth()+n,1);
 if(kind==='year')d.setFullYear(d.getFullYear()+n,0,1);
 return d}
const add=(a,b)=>{for(let i=0;i<3;i++)a[i]+=b[i];return a};
/** Summary of the last n periods: columns with a breakdown by mode and question type. */
export function summary(profile,kind,n,now=Date.now()){
 const cols=Array.from({length:n},(_,i)=>({from:periodStart(kind,now,i-n+1),sum:[0,0,0],modes:{}}));
 for(const days of Object.values(profile.stats))for(const[k,modes]of Object.entries(days)){const t=day(k);
  let i=n-1;while(i>=0&&t<cols[i].from)i--;if(i<0)continue;const c=cols[i];
  for(const[m,types]of Object.entries(modes))for(const[ty,v]of Object.entries(types)){add(c.sum,v);add((c.modes[m]??={})[ty]??=[0,0,0],v)}}
 return cols}
export const merge=cols=>{const r={sum:[0,0,0],modes:{}};for(const c of cols){add(r.sum,c.sum);for(const m in c.modes)for(const t in c.modes[m])add((r.modes[m]??={})[t]??=[0,0,0],c.modes[m][t])}return r};
