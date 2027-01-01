/* Sounds are synthesised on the device, the app has no recordings. */
let ac,out,timer,song,pos=0;
let opt={snd:true,music:false,vol:.7};
const ready=()=>{if(!ac){ac=new AudioContext();out=ac.createGain();out.connect(ac.destination)}out.gain.value=opt.vol;ac.resume();return ac};
const note=(f,at,d,type,g0)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(g0,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)};
const beep=(...n)=>{if(!opt.snd)return;try{ready();n.forEach(([f,at,d=.16,ty='triangle'])=>note(f,at,d,ty,.28))}catch{}};
/* a soft distant bang: noise that gets darker */
let hiss;
const boom=()=>{if(!opt.snd)return;try{ready();if(!hiss){hiss=ac.createBuffer(1,ac.sampleRate*.9|0,ac.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3}const b=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;b.buffer=hiss;f.type='lowpass';f.frequency.setValueAtTime(1400,t);f.frequency.exponentialRampToValueAtTime(160,t+.5);g.gain.value=.22;b.connect(f).connect(g).connect(out);b.start()}catch{}};
export const SND={boom,ok:()=>beep([523,0],[659,.1],[784,.2,.3]),no:()=>beep([294,0,.2,'sine'],[247,.16,.3,'sine']),key:()=>beep([440,0,.06,'sine']),win:()=>beep([523,0],[659,.12],[784,.24],[1047,.36,.5])};
const step=()=>{const f=song.notes[pos++%song.notes.length];if(f){note(f/2,0,song.beat*2.4,'sine',.05);note(f,0,song.beat*1.6,song.wave==='sine'?'sine':'triangle',.045)}};
/** Sets the sounds and the world music. Called after every change of settings or avatar. */
export function sound(o,music){opt=o;if(out)out.gain.value=o.vol;const want=o.music&&music&&!document.hidden?music:null;
 if(want===song)return;clearInterval(timer);song=want;pos=0;
 if(want)try{ready();timer=setInterval(step,want.beat*1000)}catch{}}
