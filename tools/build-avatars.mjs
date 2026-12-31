// Builds .lema packages (one JSON file per avatar) from the sources in avatars/.
// Usage: node tools/build-avatars.mjs   (--check only verifies that the packages are up to date)
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {checkPack} from '../app/src/main/assets/www/js/packs.js';
import {styled,named,STYLES} from '../avatars/things.mjs';
import * as SCENES from '../avatars/serious/scenes.mjs';
const out=new URL('../app/src/main/assets/www/avatars/',import.meta.url),ids=['punta','micka','vichra','orbit'];
let stale=0;
const put=(f,text)=>{const u=new URL(f,out);if(existsSync(u)&&readFileSync(u,'utf8')===text)return;
 if(process.argv.includes('--check')){console.error('Out of date: '+f);stale=1}else{writeFileSync(u,text);console.log('Written: '+f)}};
/* The drawings of one avatar for the ink comic or the anime film. Ids start with the first letter of the style. */
const looks=(a,style)=>{const s=a.serious,x=style[0];return styled(style,s.vars,()=>({
 box:s.box,mouth:s.mouth,face:s.face,figure:named(x+'f',s.figure),land:named(x+'l',()=>SCENES.land(s.world,x+'l')),back:named(x+'b',()=>SCENES.back(s.world,x+'b')),goal:named(x+'g',()=>SCENES.goal(s.world)),
 palettes:Object.fromEntries(a.palettes.map(p=>[p.id,SCENES.colours(p.id,style,s.vars,STYLES[style].c)])),
 kinds:Object.fromEntries(a.kinds.map(k=>{const q=s.kinds[k.k]||{},draw=q.draw||k.draw,own=typeof q.at==='function';
  return[k.k,{box:q.b||k.b,rot:q.rot,at:own?undefined:q.at||k.at,items:k.v.map((_,i)=>({svg:named(x+k.k+i,()=>draw(i)),at:own?q.at(i):undefined}))}]}))}))};
for(const id of ids){
 const{serious,...a}=(await import(`../avatars/${id}.mjs`)).default;
 const pack={format:1,...a,tall:serious.tall,kinds:a.kinds.map(({k,n,a,b,rot,at,mode,rare,bg,en,v})=>({id:k,mode,layer:bg||k==='bal'?'sky':'figure',box:b,rot,at,rare,name:{cs:n,en:en.n},pick:{cs:a,en:en.a},items:v.map(([cs,svg],i)=>({name:{cs,en:en.v[i]},svg}))})),
  styles:{ink:looks({...a,serious},'ink'),film:looks({...a,serious},'film')}};
 const bad=checkPack(pack);if(bad)throw Error(`${id}: ${bad}`);
 put(id+'.lema',JSON.stringify(pack)+'\n')}
put('index.json',JSON.stringify(ids)+'\n');
process.exit(stale);
