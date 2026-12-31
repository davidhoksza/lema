/* Avatar packages: validation and loading. A package is one JSON file (extension .lema), see docs/avatar-package.md. */
export const FORMAT=1;
const LINES=['hello','lock','start','ok','ok2','no','exp','sim','end','up','set','shop','wear'];
const both=o=>o&&typeof o.cs==='string'&&typeof o.en==='string';
const BOX=/^-?[\d.]+( -?[\d.]+){3}$/,ROT=/^rotate\([-\d. ]+\)$/,AT=/^[a-z]+\([-\d. ]+\)( [a-z]+\([-\d. ]+\))*$/;
const mouth=p=>p.mouth===undefined||Number.isFinite(p.mouth);
const places=a=>a===undefined||Array.isArray(a)&&a.every(x=>AT.test(x)),colours=v=>v&&Object.entries(v).every(([k,c])=>/^[a-z0-9]+$/.test(k)&&/^#[0-9a-f]{3,8}$/i.test(c));
/* Drawings for the looks ink comic (ink) and anime film (film); a package may have both, one or none. */
export const STYLES=['ink','film'];
function checkStyle(s,p){if(!s||typeof s!=='object')return'not an object';
 for(const k of ['box','face'])if(!BOX.test(s[k]||''))return k;
 if(!mouth(s))return'mouth';
 for(const k of ['figure','land','back','goal'])if(typeof s[k]!=='string'||!s[k])return k;
 if(!p.palettes.every(q=>colours(s.palettes?.[q.id])))return'palettes';
 for(const k of p.kinds){const q=s.kinds?.[k.id];if(!q||!BOX.test(q.box)||(q.rot&&!ROT.test(q.rot))||!places(q.at)||q.items?.length!==k.items.length||!q.items.every(i=>typeof i.svg==='string'&&places(i.at)))return'kinds.'+k.id}
 return''}
/** Returns the first problem found, or '' for a valid package. */
export function checkPack(p){
 if(!p||typeof p!=='object')return'not an object';
 if(p.format!==FORMAT)return'format';
 if(!/^[a-z][a-z0-9-]{1,30}$/.test(p.id||''))return'id';
 if(!Number.isInteger(p.version)||p.version<1)return'version';
 if(!BOX.test(p.box||''))return'box';
 if(!mouth(p))return'mouth';
 if(!Number.isFinite(p.place?.up)||!Number.isFinite(p.place?.w))return'place';
 for(const k of ['name','about','trail'])if(!both(p[k]))return k;
 for(const k of ['figure','goal','deco'])if(typeof p[k]!=='string'||!p[k])return k;
 if(!Array.isArray(p.palettes)||!p.palettes.length||!p.palettes.every(q=>/^[a-z0-9-]+$/.test(q.id)&&both(q.name)&&colours(q.vars)))return'palettes';
 if(!Array.isArray(p.kinds)||p.kinds.filter(k=>!k.mode).length<5)return'kinds';
 for(const k of p.kinds)if(!/^[a-z]+$/.test(k.id)||!both(k.name)||!both(k.pick)||!BOX.test(k.box)||(k.rot&&!ROT.test(k.rot))||!places(k.at)||(k.mode&&!/^[A-Z]\w*$/.test(k.mode))||(k.rare!==undefined&&!Number.isInteger(k.rare))||!['figure','sky'].includes(k.layer)||!k.items?.length||!k.items.every(i=>both(i.name)&&typeof i.svg==='string'))return'kinds.'+k.id;
 for(const l of ['cs','en'])for(const k of LINES){const v=p.lines?.[l]?.[k];if(!Array.isArray(v)||!v.length||!v.every(s=>typeof s==='string'))return`lines.${l}.${k}`}
 if(p.music&&!(p.music.beat>=.1&&Array.isArray(p.music.notes)&&p.music.notes.every(Number.isFinite)))return'music';
 for(const k of Object.keys(p.styles||{})){const bad=STYLES.includes(k)?checkStyle(p.styles[k],p):'unknown';if(bad)return`styles.${k}: ${bad}`}
 return''}

const TAGS=new Set(['g','path','circle','ellipse','rect','line','polyline','polygon','text','tspan','defs','clippath','lineargradient','radialgradient','stop','use','mask']);
/** Keeps only shapes from a package drawing: no scripts, external links or foreign content. */
export function cleanSvg(s){
 const root=new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${s}</svg>`,'text/html').querySelector('svg');
 for(const e of [...root.querySelectorAll('*')]){
  if(!TAGS.has(e.tagName.toLowerCase())){e.remove();continue}
  for(const a of [...e.attributes]){const n=a.name.toLowerCase();
   if(n.startsWith('on')||(/href$/.test(n)&&!a.value.startsWith('#'))||/url\(\s*['"]?(?!#)/i.test(a.value.replace(/url\(#/g,'')))e.removeAttribute(a.name)}}
 return root.innerHTML}
const cleaned=p=>({...p,figure:cleanSvg(p.figure),goal:cleanSvg(p.goal),deco:cleanSvg(p.deco),kinds:p.kinds.map(k=>({...k,items:k.items.map(i=>({...i,svg:cleanSvg(i.svg)}))}))});
/* The styles are large and a child uses one of them, so a drawing of theirs is cleaned when it is first read. */
const lazy=(o,k)=>{const raw=o[k];Object.defineProperty(o,k,{configurable:true,enumerable:true,get(){const value=cleanSvg(raw);Object.defineProperty(o,k,{value,enumerable:true});return value}})};
const lazyStyle=s=>{for(const k of ['figure','land','back','goal'])lazy(s,k);for(const k of Object.values(s.kinds))for(const i of k.items)lazy(i,'svg')};
export function parsePack(text){let p;try{p=JSON.parse(text)}catch{throw Error('json')}const bad=checkPack(p);if(bad)throw Error(bad);for(const s of Object.values(p.styles||{}))lazyStyle(s);return cleaned(p)}
/** Merges built-in and imported packages; the higher version wins for the same id. */
export function mergePacks(builtin,imported){const m=new Map(builtin.map(p=>[p.id,{...p,builtin:true}]));
 for(const p of imported){const o=m.get(p.id);if(!o||p.version>o.version)m.set(p.id,{...p,builtin:false})}return[...m.values()]}
