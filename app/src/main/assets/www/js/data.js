/* Uložená data. Jeden dokument JSON pro celé zařízení, popis a pravidla pro změny jsou v docs/data.md.
   Počítadla statistik jsou zvlášť pro každé zařízení, aby je šlo při budoucí synchronizaci jen sečíst. */
export const SCHEMA=1;
export const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
const settings=()=>({lang:'cs',snd:true,music:false,vol:.7,round:10,updates:true,off:[]});
export const newDoc=()=>({schema:SCHEMA,device:uid(),settings:settings(),pin:null,current:'',profiles:{}});
export const newProfile=(name,t=Date.now())=>({name,created:t,updated:t,look:'B',avatar:'',modes:{},stats:{}});
export const newWorld=()=>({stars:10,own:{},wear:{},gifts:{},cape:false,done:[],pal:''});
export const newMode=()=>({avatar:'',start:0,facts:{},acc:{},pace:{},worlds:{}});

/* Převody starších verzí: STEPS[n] změní dokument z verze n na n+1. Nikdy nemazat, jen přidávat. */
const STEPS={};
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
/** Načte uložený text. Vrátí null, když nejde o data LEMA; novější verzi odmítne, aby ji nepoškodil. */
export function readDoc(text){
 let d;try{d=JSON.parse(text)}catch{return null}
 if(!obj(d)||!Number.isInteger(d.schema)||d.schema<1||!obj(d.profiles))return null;
 if(d.schema>SCHEMA)throw Error('newer');
 while(d.schema<SCHEMA){STEPS[d.schema]?.(d);d.schema++}
 d.settings={...settings(),...(obj(d.settings)?d.settings:{})};d.device||=uid();d.pin??=null;
 if(!Array.isArray(d.settings.off))d.settings.off=[];
 for(const[id,p]of Object.entries(d.profiles)){if(!obj(p)){delete d.profiles[id];continue}
  d.profiles[id]=Object.assign(newProfile(''),p);const q=d.profiles[id];q.name=String(q.name);
  if(!obj(q.modes))q.modes={};if(!obj(q.stats))q.stats={};
  for(const[k,m]of Object.entries(q.modes)){q.modes[k]=Object.assign(newMode(),m);const w=q.modes[k].worlds;for(const a in w)w[a]=Object.assign(newWorld(),w[a])}}
 if(!d.profiles[d.current])d.current=Object.keys(d.profiles)[0]||'';
 return d}
/** Záloha je celý dokument bez rodičovského PINu. */
export const backupText=d=>JSON.stringify({...d,pin:null});
/** Obnova převezme profily a nastavení ze zálohy, ale PIN a označení zařízení nechá místní. */
export function restore(d,text){const b=readDoc(text);if(!b||!Object.keys(b.profiles).length)throw Error('bad');return{...b,device:d.device,pin:d.pin}}

/* ---- statistiky: den → mód → druh příkladu → [počet, napoprvé správně, čas v ms] ---- */
export const dayKey=(t=Date.now())=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export function count(profile,device,mode,type,ok,ms,t){const c=(((profile.stats[device]??={})[dayKey(t)]??={})[mode]??={})[type]??=[0,0,0];c[0]++;if(ok)c[1]++;c[2]+=Math.round(ms)}
const day=k=>new Date(+k.slice(0,4),k.slice(5,7)-1,+k.slice(8));
/** Začátek období (den, týden od pondělí, měsíc, rok), posunutý o n období. */
export function periodStart(kind,t,n=0){const d=new Date(t);d.setHours(0,0,0,0);
 if(kind==='day')d.setDate(d.getDate()+n);
 if(kind==='week')d.setDate(d.getDate()-(d.getDay()+6)%7+7*n);
 if(kind==='month')d.setMonth(d.getMonth()+n,1);
 if(kind==='year')d.setFullYear(d.getFullYear()+n,0,1);
 return d}
const add=(a,b)=>{for(let i=0;i<3;i++)a[i]+=b[i];return a};
/** Souhrn za posledních n období: sloupce a rozpad podle módu a druhu příkladu. */
export function summary(profile,kind,n,now=Date.now()){
 const cols=Array.from({length:n},(_,i)=>({from:periodStart(kind,now,i-n+1),sum:[0,0,0],modes:{}}));
 for(const days of Object.values(profile.stats))for(const[k,modes]of Object.entries(days)){const t=day(k);
  let i=n-1;while(i>=0&&t<cols[i].from)i--;if(i<0)continue;const c=cols[i];
  for(const[m,types]of Object.entries(modes))for(const[ty,v]of Object.entries(types)){add(c.sum,v);add((c.modes[m]??={})[ty]??=[0,0,0],v)}}
 return cols}
export const merge=cols=>{const r={sum:[0,0,0],modes:{}};for(const c of cols){add(r.sum,c.sum);for(const m in c.modes)for(const t in c.modes[m])add((r.modes[m]??={})[t]??=[0,0,0],c.modes[m][t])}return r};
