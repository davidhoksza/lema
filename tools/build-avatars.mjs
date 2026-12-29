// Builds .lema packages (one JSON file per avatar) from the sources in avatars/.
// Usage: node tools/build-avatars.mjs   (--check only verifies that the packages are up to date)
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {checkPack} from '../app/src/main/assets/www/js/packs.js';
const out=new URL('../app/src/main/assets/www/avatars/',import.meta.url),ids=['punta','micka','vichra','orbit'];
let stale=0;
const put=(f,text)=>{const u=new URL(f,out);if(existsSync(u)&&readFileSync(u,'utf8')===text)return;
 if(process.argv.includes('--check')){console.error('Out of date: '+f);stale=1}else{writeFileSync(u,text);console.log('Written: '+f)}};
for(const id of ids){
 const a=(await import(`../avatars/${id}.mjs`)).default;
 const pack={format:1,...a,kinds:a.kinds.map(({k,n,a,b,rot,at,mode,rare,bg,en,v})=>({id:k,mode,layer:bg||k==='bal'?'sky':'figure',box:b,rot,at,rare,name:{cs:n,en:en.n},pick:{cs:a,en:en.a},items:v.map(([cs,svg],i)=>({name:{cs,en:en.v[i]},svg}))}))};
 const bad=checkPack(pack);if(bad)throw Error(`${id}: ${bad}`);
 put(id+'.lema',JSON.stringify(pack)+'\n')}
put('index.json',JSON.stringify(ids)+'\n');
process.exit(stale);
