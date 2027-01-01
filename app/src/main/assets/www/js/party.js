/* Rules, colours and tricks of the party. Its members and their lines are in members.js. */
import {PARTY,mix} from './members.js';
export {PARTY};
export const NEED=[15,15,15,15],TRICK=8;
/** Rounds needed in total before member number i+1 joins. */
export const total=i=>NEED.slice(0,i+1).reduce((a,b)=>a+b,0);
/* ---- colours: which colours of a drawing belong together, in the order calm card and comic, ink comic, anime film ---- */
const ROLE={
punta:{m:['#dc9140','#c4702c','#d08a4e'],s:['#b86d25','#8a4d17','#94602c'],e:['#6a3516','#8a431c','#97572f'],l:['#fff1d8','#fbf3e4','#fff6ea'],c:['#d8342b','#b8261f','#cf463c']},
micka:{m:['#8c97ab','#7d8aa3','#98a5bd'],s:['#626d82 #707b91','#525e78','#6d7a96'],l:['#fff6ea','#fbf3e4','#fff6ea'],e:['#c5ea6a','#c9dd3f','#cfe36a']},
vichra:{h:['var(--h)','var(--zhair)','var(--zhair)'],h2:['var(--h2)','',''],tip:['var(--tip)','var(--ztip) var(--zclip)','var(--ztip) var(--zclip)'],coat:['var(--coat)','var(--zcoat)','var(--zcoat)'],coat2:['var(--coat2)','var(--zboot)','var(--zboot)'],pant:['','var(--zpant)','var(--zpant)'],lin:['var(--lin)','var(--ztrim)','var(--ztrim)'],eye:['var(--eye)','var(--zeye)','var(--zeye)'],k:['#f6cfae','#f3c49d','#fbd6b8'],k2:['#dfa684','','']},
orbit:{b:['#e9eef6','var(--zrbody)','var(--zrbody)'],a:['#f07a2a','var(--zracc)','var(--zracc)'],g:['#63f0e4','#63f0e4','#63f0e4']}};
/** Repaints the drawing of an avatar for a member; style 0 calm card and comic, 1 ink comic, 2 anime film. */
export function paint(svg,pack,v,style){const c=PARTY[pack].v[v].c,map={};
 for(const[r,l]of Object.entries(ROLE[pack]))for(const from of l[style].split(' '))if(from&&c[r])map[from]=style===2?mix(c[r],'#ffffff',.14):c[r];
 return svg.replace(/#[0-9a-f]{6}\b|var\(--\w+\)/g,x=>map[x]??x)}

/* ---- tricks, done after a correct answer; the fourth one differs by avatar ---- */
const I=(d,x='')=>`<svg viewBox="0 0 60 60" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${d}</g>${x}</svg>`;
const OWN={punta:I('<path d="M12 34A18 18 0 1 1 30 50M30 50l9-8M30 50l9 7"/>'),
micka:I('<circle cx="28" cy="32" r="18"/><path d="M14 24Q30 22 42 40M18 44Q22 26 38 18M44 42Q54 46 54 56"/>'),
vichra:I('<path d="M50 8L24 36M18 30l12 12M14 46l8-8M10 20Q30 4 34 8M34 52Q54 46 54 30"/>'),
orbit:I('<circle cx="30" cy="34" r="9"/><path d="M30 8v10M8 18l9 7M52 18l-9 7M10 48l8-5M50 48l-8-5"/>')};
export const tricks=id=>[
{id:'flip',i:I('<path d="M10 42A20 20 0 0 1 50 42M50 42l-11-4M50 42l4-11"/><circle cx="30" cy="42" r="3"/>')},
{id:'dance',i:I('<path d="M22 46V14L48 8V40"/><circle cx="15" cy="46" r="7"/><circle cx="41" cy="40" r="7"/>')},
{id:'five',i:I('<path d="M18 34V18a4 4 0 0 1 8 0V12a4 4 0 0 1 8 0v4a4 4 0 0 1 8 0v20Q42 54 28 54 20 54 10 40q0-8 8-2z"/>')},
{id:'own-'+id,i:OWN[id]},
{id:'stars',i:I('<path d="M30 8l6 14 15 1-12 10 4 15-13-8-13 8 4-15-12-10 15-1z"/>')},
{id:'team',team:true,i:I('<circle cx="30" cy="20" r="9"/><circle cx="11" cy="28" r="6"/><circle cx="49" cy="28" r="6"/><path d="M14 54Q14 36 30 36T46 54M3 48q0-8 8-8M57 48q0-8-8-8"/>')}];
const STAR='<path d="M12 2l3 6.600 7.200.8-5.400 4.900 1.500 7.100L12 17.800l-6.300 3.600 1.500-7.100L1.800 9.400 9 8.600z" fill="#ffd23b" stroke="#2a1c14" stroke-width="1.500" stroke-linejoin="round"/>';
const star=(i,n)=>`<svg class="fs" viewBox="0 0 24 24" style="left:${4+i*92/n}%;animation-delay:${(i*5%n)/n*.9}s;width:${24+i*13%18}px">${STAR}</svg>`;
/** What flies through the scene during a trick. */
export const effect=id=>({
'own-orbit':'<i class="fl" style="--c:#ff5fa8;--a:-28deg"></i><i class="fl" style="--c:#5fe0ff;--a:0deg;animation-delay:.12s"></i><i class="fl" style="--c:#ffe45f;--a:28deg;animation-delay:.24s"></i>',
stars:Array.from({length:12},(_,i)=>star(i,12)).join('')})[id]||'';

