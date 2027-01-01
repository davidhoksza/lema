/* Bridge to Android (Bridge.kt, the LemaNative object). In a browser localStorage stands in for it, so the app can be tried without a phone. */
const N=window.LemaNative,wait={};let seq=0;
window.lemaResult=(id,ok,data)=>{wait[id]?.({ok,data});delete wait[id]};
const ask=f=>new Promise(r=>{const id=String(++seq);wait[id]=r;f(id)});
const save=(name,text)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download=name;a.click();return{ok:true}};
const read=()=>new Promise(r=>{const i=document.createElement('input');i.type='file';i.onchange=async()=>r({ok:true,data:await i.files[0].text()});i.oncancel=()=>r({ok:false,data:'cancel'});i.click()});
const store='lema-packs',packs=()=>JSON.parse(localStorage.getItem(store)||'{}');
export const native=!!N;
/** Saved text, with the previous version as a fallback if it is damaged. */
export const load=()=>N?[N.load(),N.loadPrevious()]:[localStorage.getItem('lema'),null];
export const persist=text=>{if(N)return N.save(text);try{localStorage.setItem('lema',text);return true}catch{return false}};
/** Moves unreadable data aside so that new data does not overwrite it. */
export const quarantine=()=>N?.quarantine();
export const saveFile=(name,text)=>N?ask(id=>N.saveFile(id,name,text)):Promise.resolve(save(name,text));
export const openFile=()=>N?ask(id=>N.openFile(id)):read();
export const importedPacks=()=>N?JSON.parse(N.packages()):Object.values(packs());
export const savePack=(id,text)=>{if(N)return N.savePackage(id,text);const p=packs();p[id]=text;localStorage.setItem(store,JSON.stringify(p));return true};
export const removePack=id=>{if(N)return N.removePackage(id);const p=packs();delete p[id];localStorage.setItem(store,JSON.stringify(p));return true};
/** Asks for the screen lock; data 'none' = no lock is set. */
export const deviceLock=()=>N?ask(id=>N.deviceLock(id)):Promise.resolve({ok:false,data:'none'});
export const version=()=>N?N.version():'dev';
/** The latest version on GitHub; without a connection the one found last, with now only a fresh answer. */
export const latest=now=>N?ask(id=>N.latestVersion(id,!!now)):Promise.resolve({ok:false});
/** Downloads and installs the latest version; tell gets the percentage, then confirm, cancel, offline or error. */
export const install=async tell=>{if(!N)return tell('error');if(!N.mayInstall()&&!(await ask(id=>N.allowInstall(id))).ok)return tell('denied');window.lemaUpdate=tell;tell('0');N.update()};
export const openReleases=()=>N?N.openReleases():window.open('https://github.com/davidhoksza/lema/releases/latest');
export const bars=dark=>N?.bars(dark);
/** The page is running, Android may send the screen insets. */
export const ready=()=>N?.ready();
export const exit=()=>N?.exit();
