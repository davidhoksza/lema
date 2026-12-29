/* Avatar packages: validation and loading. A package is one JSON file (extension .lema), see docs/avatar-package.md. */
export const FORMAT=1;
const LINES=['hello','lock','start','ok','ok2','no','exp','sim','end','up','set','shop','wear'];
const both=o=>o&&typeof o.cs==='string'&&typeof o.en==='string';
/** Returns the first problem found, or '' for a valid package. */
export function checkPack(p){
 if(!p||typeof p!=='object')return'not an object';
 if(p.format!==FORMAT)return'format';
 if(!/^[a-z][a-z0-9-]{1,30}$/.test(p.id||''))return'id';
 if(!Number.isInteger(p.version)||p.version<1)return'version';
 if(!/^-?[\d.]+( -?[\d.]+){3}$/.test(p.box||''))return'box';
 if(!Number.isFinite(p.place?.up)||!Number.isFinite(p.place?.w))return'place';
 for(const k of ['name','about','trail'])if(!both(p[k]))return k;
 for(const k of ['figure','goal','deco'])if(typeof p[k]!=='string'||!p[k])return k;
 if(!Array.isArray(p.palettes)||!p.palettes.length||!p.palettes.every(q=>/^[a-z0-9-]+$/.test(q.id)&&both(q.name)&&q.vars&&Object.entries(q.vars).every(([k,v])=>/^[a-z0-9]+$/.test(k)&&/^#[0-9a-f]{3,8}$/i.test(v))))return'palettes';
 if(!Array.isArray(p.kinds)||p.kinds.filter(k=>!k.mode).length<5)return'kinds';
 for(const k of p.kinds)if(!/^[a-z]+$/.test(k.id)||!both(k.name)||!both(k.pick)||!/^-?[\d.]+( -?[\d.]+){3}$/.test(k.box)||(k.rot&&!/^rotate\([-\d. ]+\)$/.test(k.rot))||(k.at&&!(Array.isArray(k.at)&&k.at.every(a=>/^[a-z]+\([-\d. ]+\)( [a-z]+\([-\d. ]+\))*$/.test(a))))||(k.mode&&!/^[A-Z]\w*$/.test(k.mode))||(k.rare!==undefined&&!Number.isInteger(k.rare))||!['figure','sky'].includes(k.layer)||!k.items?.length||!k.items.every(i=>both(i.name)&&typeof i.svg==='string'))return'kinds.'+k.id;
 for(const l of ['cs','en'])for(const k of LINES){const v=p.lines?.[l]?.[k];if(!Array.isArray(v)||!v.length||!v.every(s=>typeof s==='string'))return`lines.${l}.${k}`}
 if(p.music&&!(p.music.beat>=.1&&Array.isArray(p.music.notes)&&p.music.notes.every(Number.isFinite)))return'music';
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
export function parsePack(text){let p;try{p=JSON.parse(text)}catch{throw Error('json')}const bad=checkPack(p);if(bad)throw Error(bad);return cleaned(p)}
/** Merges built-in and imported packages; the higher version wins for the same id. */
export function mergePacks(builtin,imported){const m=new Map(builtin.map(p=>[p.id,{...p,builtin:true}]));
 for(const p of imported){const o=m.get(p.id);if(!o||p.version>o.version)m.set(p.id,{...p,builtin:false})}return[...m.values()]}
