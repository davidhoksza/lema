/* Most do Androidu (MainActivity.kt, objekt LemaNative). V prohlížeči ho nahradí localStorage, aby šla aplikace zkoušet bez telefonu. */
const N=window.LemaNative,wait={};let seq=0;
window.lemaResult=(id,ok,data)=>{wait[id]?.({ok,data});delete wait[id]};
const ask=f=>new Promise(r=>{const id=String(++seq);wait[id]=r;f(id)});
const save=(name,text)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download=name;a.click();return{ok:true}};
const read=()=>new Promise(r=>{const i=document.createElement('input');i.type='file';i.onchange=async()=>r({ok:true,data:await i.files[0].text()});i.oncancel=()=>r({ok:false,data:'cancel'});i.click()});
const store='lema-packs',packs=()=>JSON.parse(localStorage.getItem(store)||'{}');
export const native=!!N;
/** Uložený text, předchozí verze jako náhrada při poškození. */
export const load=()=>N?[N.load(),N.loadPrevious()]:[localStorage.getItem('lema'),null];
export const persist=text=>{if(N)return N.save(text);try{localStorage.setItem('lema',text);return true}catch{return false}};
/** Uloží nečitelná data stranou, aby je nová nepřepsala. */
export const quarantine=()=>N?.quarantine();
export const saveFile=(name,text)=>N?ask(id=>N.saveFile(id,name,text)):Promise.resolve(save(name,text));
export const openFile=()=>N?ask(id=>N.openFile(id)):read();
export const importedPacks=()=>N?JSON.parse(N.packages()):Object.values(packs());
export const savePack=(id,text)=>{if(N)return N.savePackage(id,text);const p=packs();p[id]=text;localStorage.setItem(store,JSON.stringify(p));return true};
export const removePack=id=>{if(N)return N.removePackage(id);const p=packs();delete p[id];localStorage.setItem(store,JSON.stringify(p));return true};
/** Ověření zámkem obrazovky; data 'none' = zámek není nastavený. */
export const deviceLock=()=>N?ask(id=>N.deviceLock(id)):Promise.resolve({ok:false,data:'none'});
export const version=()=>N?N.version():'dev';
export const latest=()=>N?ask(id=>N.latestVersion(id)):Promise.resolve({ok:false});
export const openReleases=()=>N?N.openReleases():window.open('https://github.com/davidhoksza/lema/releases/latest');
export const bars=dark=>N?.bars(dark);
/** Stránka běží, Android může poslat okraje obrazovky. */
export const ready=()=>N?.ready();
export const exit=()=>N?.exit();
