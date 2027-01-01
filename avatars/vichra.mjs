import {P0,LN,at,PET,BOW,star5,LIGHT,DARK} from './shared.mjs';
import {X,things} from './things.mjs';
import {girl} from './serious/girl.mjs';
import * as R from './serious/parts.mjs';

// Vichra's headbands, scarves, gloves and blades
const band=(c,p,x='')=>P0('M122 126Q200 92 280 126L278 148Q200 112 124 148z',c)+(p?P0('M180 104h40v20h-40z',p):'')+x;
const scarfV=(c,t,x='')=>P0('M160 292L128 368L144 362L156 374L186 300z',t)+P0('M146 262Q200 296 254 262L260 288Q200 326 140 288z',c)+x;
const vS='M166 278l-3 24M200 286v24M234 278l3 24M147 326l26 10M138 346l26 10',vD='M160 285h.1M186 296h.1M214 296h.1M240 285h.1M158 322h.1M146 346h.1';
const glove=(c,x)=>P0('M276 326Q294 314 314 324Q324 338 314 352Q296 358 278 350Q270 338 276 326z',c)+LN('M280 337h32M282 345h29','#17121f',3)+x;
const G1='M286 328h.1M298 326h.1M309 329h.1';
const B0='M286 300L306 80Q318 38 350 12Q354 60 340 100L312 302z',B1='M302 300L322 90Q330 50 350 12Q354 60 340 100L312 302z';
const blade=(a,b,gd,x='',d=B0)=>P0(d,a)+P0(B1,b,'stroke="none"')+`<path d="${B0}" fill="none"/>`+x+P0('M258 296Q296 318 340 302Q344 286 330 280Q300 300 270 280Q254 282 258 296z',gd)+`<circle cx="290" cy="382" r="10" fill="${a}"/>`;
const FL='M286 300L280 262L294 250L284 214L299 200L290 162L304 146L298 112L308 80Q318 38 350 12Q362 62 346 100L356 128L340 146L346 180L333 196L336 232L324 246L326 280L312 302z';
const pet=(n,k)=>[n,at(38,256,.95,PET[k])];
const figure=`<defs><clipPath id="el"><path d="M146 176Q164 158 190 178Q188 204 170 205Q151 203 146 176z"/></clipPath><clipPath id="fc"><path d="M130 150C128 208 162 244 200 260C238 244 272 208 270 150C270 100 240 80 200 80S130 100 130 150z"/></clipPath>
<g id="eye"><path d="M146 176Q164 158 190 178Q188 204 170 205Q151 203 146 176z" fill="#fff"/><g clip-path="url(#el)" stroke="none"><ellipse cx="171" cy="184" rx="13" ry="19" fill="var(--eye)"/><ellipse cx="171" cy="176" rx="13" ry="10" fill="#0005"/><ellipse cx="171" cy="185" rx="5" ry="9" fill="#17121f"/></g><path d="M140 172Q164 152 192 180" fill="none" stroke-width="7"/><path d="M142 172L133 166" stroke-width="5"/></g></defs>
<ellipse cx="200" cy="550" rx="120" ry="12" fill="#0005"/>
<g stroke="#17121f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">

<g class="a-kr"></g><g class="a-pr"></g>
<g class="vtail"><path d="M160 84C110 40 62 74 50 138C38 200 62 232 30 300C58 296 70 282 78 262C80 300 66 326 50 350C92 338 112 300 112 256C122 276 122 290 116 312C146 276 140 214 134 176C130 140 140 112 166 104z" fill="var(--h)"/><path d="M30 300C58 296 70 282 78 262Q62 268 46 258Q42 280 30 300zM50 350C92 338 112 300 112 256Q96 280 78 278Q78 322 50 350z" fill="var(--tip)" stroke-width="3"/><path d="M118 86C84 92 74 130 76 170M128 118C108 140 106 180 110 214" fill="none" stroke="var(--h2)" stroke-width="7"/></g>

<path d="M160 380L156 470H192L200 400L210 470H246L240 380z" fill="#4a4258"/>
<path d="M152 462H195V526Q198 548 192 552H132Q130 532 152 522z" fill="var(--coat2)"/><path d="M207 462H250V522Q272 532 270 552H210Q204 548 207 526z" fill="var(--coat2)"/><path d="M152 476H195M207 476H250M152 496H195M207 496H250" stroke="var(--lin)" stroke-width="6"/>

<g class="a-bt"></g>
<g class="skirt"><path d="M150 360C130 410 104 450 84 494L118 486L126 508L160 470Q178 420 180 372z" fill="var(--coat)"/><path d="M250 360C270 410 296 446 322 484L288 482L282 508L244 470Q224 420 220 372z" fill="var(--coat)"/><path d="M160 470Q178 420 180 372L170 372Q160 430 126 508zM244 470Q224 420 220 372L230 372Q242 430 282 508z" fill="var(--lin)" stroke-width="3"/></g>
<g class="up"><g class="a-fal"></g>

<path d="M158 282C126 292 100 326 92 354Q92 368 104 372L156 392L166 370L132 350Q146 330 166 322z" fill="var(--coat)"/><path d="M146 366L168 372Q176 384 166 394L144 390z" fill="#f6cfae"/>

<path d="M156 276Q200 262 244 276L250 380H150z" fill="#f3ede2"/><path d="M176 272L224 330M224 272L172 340M166 352L234 312" stroke="#b9ad9d" stroke-width="4"/>
<path d="M156 276L180 270Q172 330 178 384H146Q152 330 146 292zM244 276L220 270Q228 330 222 384H254Q248 330 254 292z" fill="var(--coat)"/>
<path d="M146 372H254V392H146z" fill="var(--lin)"/><path d="M188 368h24v28h-24z" fill="var(--bl)"/>

<path d="M186 238H214V276Q200 290 186 276z" fill="#dfa684"/><path d="M150 282L176 244L198 286L168 304zM250 282L224 244L202 286L232 304z" fill="var(--lin)"/>
<g class="a-op"></g><g class="a-am"></g><g class="a-sc"></g><g class="acc a-cape"><path d="M146 282Q118 286 112 316L140 326Q150 306 166 300zM252 282Q280 288 288 316L262 328Q252 308 236 300z" fill="#ffd23b"/></g>
<g class="a-ct"></g>
<g class="sword"><g class="bolt" fill="none" stroke="var(--bl2)" stroke-width="5"><path d="M352 250l22-22-14-6 24-30M290 190l-16-18 12-8-18-24M366 130l18-10-6-12 16-16"/></g>
<path d="M286 300L306 80Q318 38 350 12Q354 60 340 100L312 302z" fill="var(--bl)"/><path d="M302 300L322 90Q330 50 350 12Q354 60 340 100L312 302z" fill="var(--bl2)" stroke="none"/><path d="M286 300L306 80Q318 38 350 12Q354 60 340 100L312 302z" fill="none"/>
<path d="M258 296Q296 318 340 302Q344 286 330 280Q300 300 270 280Q254 282 258 296z" fill="var(--tip)"/><path d="M286 308L280 372L302 374L308 310z" fill="var(--coat2)"/><path d="M285 324l22 8M283 342l22 8M281 358l22 8" stroke="var(--lin)" stroke-width="4"/><circle cx="290" cy="382" r="10" fill="var(--bl)"/><g class="a-sw"></g></g>
<path d="M242 282C272 290 290 326 306 344L318 330Q332 336 332 350L316 378Q304 388 292 380C266 368 248 346 236 320z" fill="var(--coat)"/><path d="M276 326Q294 314 314 324Q324 338 314 352Q296 358 278 350Q270 338 276 326z" fill="#f6cfae"/><path d="M280 336h32M281 344h30" stroke-width="3"/>
<g class="a-gv"></g>
<g class="head">
<path d="M122 150C112 84 156 46 204 48C262 50 296 92 282 160L290 230L262 214L246 236H154L138 214L112 234z" fill="var(--h)"/>
<path d="M130 150C128 208 162 244 200 260C238 244 272 208 270 150C270 100 240 80 200 80S130 100 130 150z" fill="#f6cfae"/>
<g clip-path="url(#fc)" stroke="none"><path d="M120 80H280V158L252 150L232 170L206 192L190 160L166 180L150 160L120 186z" fill="#dfa684"/></g>
<g class="calm"><g class="eo"><use href="#eye"/><use href="#eye" transform="translate(400) scale(-1 1)"/><g fill="#fff" stroke="none"><circle cx="166" cy="177" r="4.500"/><circle cx="224" cy="177" r="4.500"/></g></g><path d="M144 153L186 164M256 153L214 164" stroke-width="6"/><path d="M184 228Q204 238 220 222" fill="none"/></g>
<g class="win"><path d="M144 186Q166 160 190 184" fill="none" stroke-width="7"/><use href="#eye" transform="translate(400) scale(-1 1)"/><circle cx="224" cy="177" r="4.500" fill="#fff" stroke="none"/><path d="M144 154Q164 142 186 156M256 146L214 160" fill="none" stroke-width="6"/><path d="M178 220Q202 228 226 216Q222 246 200 246T178 220z" fill="#7c1b2b"/><path d="M182 222Q202 229 222 219L219 227Q202 235 185 230z" fill="#fff" stroke="none"/></g>
<g class="dare"><use href="#eye" transform="translate(0 38) scale(1 .8)"/><use href="#eye" transform="translate(400 38) scale(-1 .8)"/><g fill="#fff" stroke="none"><circle cx="166" cy="181" r="4"/><circle cx="224" cy="181" r="4"/></g><path d="M144 158L188 174M256 158L212 174" stroke-width="7"/><path d="M186 230H214" stroke-width="5"/></g>
<path d="M199 207l4 5" stroke-width="4"/>
<g transform="rotate(-22 238 218)"><path d="M224 212h28v11h-28z" fill="#fff" stroke-width="3"/><path d="M234 212v11M242 212v11" stroke-width="2"/></g>

<path d="M120 172C104 86 150 38 208 40C268 42 304 96 280 178L264 136L254 166L236 122L208 178L198 118L170 170L160 126L140 176L134 142z" fill="var(--h)"/>
<path d="M208 178L198 118Q206 140 219 156zM254 166L236 122Q246 138 259 151z" fill="var(--tip)" stroke-width="3"/>
<path d="M150 82Q172 58 206 58M228 62Q250 70 262 92" fill="none" stroke="var(--h2)" stroke-width="8"/>
<path d="M130 138C116 170 118 212 104 250C128 240 142 206 142 172zM272 138C286 170 282 206 298 240C272 232 260 200 260 168z" fill="var(--h)"/>
<path d="M142 92L166 68L178 84L154 108z" fill="var(--lin)"/>
<g class="a-hb"></g></g></g></g>`;

const kinds=[
{k:'hb',en:{"n": "Headbands", "a": "a headband", "v": ["Red", "Blue", "Gold", "Black with a star", "Cat ears", "Rainbow"]},n:'Čelenky',a:'čelenku',b:'112 60 176 96',v:[['Červená',band('#d23a50','#7ff0e6')],['Modrá',band('#2f6fd6','#ffd23b')],['Zlatá',band('#ffc043','#d23a50')],['Černá s hvězdou',band('#2a2630','',star5(200,112,17))],
 ['Kočičí ouška',P0('M132 116L126 66L170 98zM268 116L274 66L230 98z','#2a2630')+P0('M140 104L137 82L156 96zM260 104L263 82L244 96z','#ff8fb3','stroke="none"')+band('#2a2630','')],['Duhová',band('#8a4fc4','',BOW(i=>`M125 ${130+i*4}Q200 ${96+i*4} 277 ${130+i*4}`,4.5))]]},
{k:'sc',en:{"n": "Scarves", "a": "a scarf", "v": ["Red", "Blue striped", "Green with dots", "Purple", "Gold", "Rainbow"]},n:'Šály',a:'šálu',b:'122 254 144 126',v:[['Červená',scarfV('#d23a50','#a8243a')],['Modrá s pruhy',scarfV('#2f6fd6','#1f4c9c',LN(vS,'#fff'))],['Zelená s puntíky',scarfV('#3da35a','#28783f',LN(vD,'#ffd23b',9))],['Fialová',scarfV('#8a4fc4','#673699',LN(vS,'#ff9d2e'))],['Zlatá',scarfV('#ffc043','#d79a00',LN(vD,'#d23a50',9))],
 ['Duhová',scarfV('#8a4fc4','#e23c3c',BOW(i=>`M146 ${270+i*6}Q200 ${303+i*6} 254 ${270+i*6}`,6))]]},
{k:'gv',en:{"n": "Gloves", "a": "gloves", "v": ["Red", "Blue", "Green", "Purple", "Gold", "Silver"]},n:'Rukavice',a:'rukavice',b:'264 308 68 56',v:[['Červené',glove('#a8243a',LN(G1,'#ffd23b'))],['Modré',glove('#2f6fd6',LN(G1,'#fff'))],['Zelené',glove('#3da35a',LN(G1,'#ffd23b'))],['Fialové',glove('#8a4fc4',LN(G1,'#7ff0e6'))],['Zlaté',glove('#ffc043',LN(G1,'#d23a50'))],['Stříbrné',glove('#cdd6e2',LN('M284 330l7-7 7 7 7-7 6 6','#5a6a80',4))]]},
{k:'fal',en:{"n": "Animals", "a": "an animal", "v": ["Falcon", "Parrot", "Tiger", "Fox", "Owl", "Little dragon"]},n:'Zvířata',a:'zvířátko',b:'26 226 118 134',v:[['Sokol',`<path d="M70 344Q50 316 62 290Q74 268 96 276Q116 284 118 310Q120 336 104 352L84 380L82 354z" fill="#8a5a36"/><path d="M84 300Q104 300 104 322Q102 342 88 350Q76 330 84 300z" fill="#f3e4cc" stroke-width="3"/><path d="M62 290Q48 290 46 302L62 304z" fill="#ffc043" stroke-width="4"/><circle cx="76" cy="290" r="4" fill="#17121f" stroke="none"/>`],pet('Papoušek','parrot'),pet('Tygr','tiger'),pet('Liška','fox'),pet('Sova','owl'),pet('Dráček','dragon')]},
{k:'sw',en:{"n": "Swords", "a": "a sword", "v": ["Fire", "Ice", "Pink crystal", "Forest", "Gold", "Rainbow"]},n:'Meče',a:'meč',b:'140 85 330 150',rot:'rotate(62 305 160)',v:[['Ohnivý',blade('#ff7a2e','#ffd23b','#a8243a','',FL)],['Ledový',blade('#8fd6ff','#fff','#2f6fd6',LN('M318 120l12 12M312 170l12 12M308 220l12 12','#2f6fd6',4))],['Růžový krystal',blade('#ff8fc4','#ffd9ec','#8a4fc4',LN('M308 110l26 20M304 160l26 20M299 210l26 20','#c94f94',3))],['Lesní',blade('#48b56a','#c9f2a8','#8a5a36',LN('M306 300Q330 240 312 180Q306 130 334 70','#28783f',4))],['Zlatý',blade('#ffc043','#fff3b8','#2f6fd6',star5(320,130,13))],
 ['Duhový',blade('#8a4fc4','#8a4fc4','#ffd23b',['#e23c3c','#ffb52e','#48b56a','#2f86e0'].map((c,i)=>P0(`M${(286+(i+.0)*5.5+2).toFixed(1)} 298L${(307+i*6).toFixed(1)} 96L${(313+i*6).toFixed(1)} 90L${(293+i*5).toFixed(1)} 298z`,c,'stroke="none"')).join(''))]]}];
kinds.push(
things('op',X.op,'-64 -30 128 66',['translate(200 380) scale(1.03)'],['Opasky','opasek','Rudý','Modrý','Zelený','Kožený','S krystalem','Duhový'],['Belts','a belt','Crimson','Blue','Green','Leather','With a crystal','Rainbow']),
things('bt',X.bo,'-56 -44 108 80',['translate(166 520) scale(-.98 .98)','translate(232 520) scale(.98)'],['Boty','boty','Rudé','Modré','Zlaté','Lesní','Z hvězdné oceli','Okřídlené'],['Boots','boots','Crimson','Blue','Gold','Forest','Star steel','Winged']),
things('am',X.am,'-44 -54 88 104',['translate(200 318) scale(.6)'],['Amulety','amulet','Kapka','Půlměsíc','List','Srdce','Dračí oko','Sluneční kámen'],['Amulets','an amulet','Drop','Crescent','Leaf','Heart','Dragon eye','Sunstone']),
things('ct',X.ct,'-54 -60 108 120',['translate(108 364) rotate(-8) scale(.98)'],['Štíty','štít','Dřevěný','Modrý s hvězdou','Lesní','S bleskem','Ledový','Zlatý'],['Shields','a shield','Wooden','Blue with a star','Forest','With lightning','Ice','Gold']),
things('pr',X.pr,'-14 -108 112 100',['translate(322 268) rotate(9) scale(1.2)'],['Prapory','prapor','Hvězda','Srdce','Kruh','Blesk','Zlatý','Duhový'],['Banners','a banner','Star','Heart','Circle','Lightning','Gold','Rainbow']),
things('kr',X.kr,'-116 -98 232 160',['translate(200 330) scale(1.5)'],['Křídla','křídla','Motýlí','Bílá','Netopýří','Dračí','Ohnivá','Duhová'],['Wings','wings','Butterfly','White','Bat','Dragon','Fire','Rainbow']));

const storm={h:'#14606a',h2:'#2f9aa0',tip:'#f58b3c',coat:'#2d2838',coat2:'#1d1926',lin:'#f58b3c',eye:'#ff9d2e',bl:'#7ff0e6',bl2:'#d9fffb'};
export default {
id:'vichra',version:4,box:'0 0 400 570',mouth:230,place:{up:104,w:98},figure,kinds,
serious:{world:'girl',tall:true,box:'0 0 400 620',mouth:122,face:'70 10 230 170',vars:['hair','tip','coat','trim','eye','clip','boot','pant'],figure:girl,kinds:{
hb:{b:'150 -8 114 98',draw:R.band},sc:{b:'56 134 210 86',draw:R.scarfGirl},gv:{b:'264 236 60 74',draw:R.gloves},fal:{b:'-20 -20 124 130',at:v=>[R.BIRD[R.VF[v]]?'translate(96 98) scale(.68)':'translate(-46 478) scale(1.22)'],draw:v=>R.pet(R.VF[v])},sw:{b:'220 380 230 90',rot:'rotate(-72 330 410)',draw:R.sword},
pr:{at:['translate(266 206) rotate(6) scale(1.25)']},kr:{at:['translate(208 236) scale(1.55)']},ct:{at:['translate(118 262) rotate(-6) scale(1.02)']},op:{at:['translate(207 270) scale(.84)']},bt:{at:['translate(176 562) scale(-1.02 1.02)','translate(260 558) scale(1.02)']},am:{at:['translate(208 214) scale(.62)']}}},
name:{cs:'Vichra',en:'Vichra'},
forms:{cs:{acc:'Vichru',ins:'Vichrou'}},
about:{cs:'Drsná šermířka, cesta ke strážní věži',en:'A tough swordswoman on the way to the watchtower'},
trail:{cs:'Cesta ke strážní věži',en:'The way to the watchtower'},
goal:`<g transform="translate(-355 -124) scale(.72)" stroke="#2a1c14" stroke-width="6" stroke-linejoin="round"><path d="M572 428L584 262H636L648 428z" fill="#efe6d8"/><path d="M618 262H636L648 428H622z" fill="#c9bba8" stroke="none"/><path d="M572 428L584 262H636L648 428z" fill="none"/><path d="M580 318h60M576 372h68" stroke="var(--lin)" stroke-width="14"/><path d="M570 262h80v-14h-80z" fill="var(--coat)"/><path d="M588 248v-38h44v38z" fill="var(--bl2)"/><path d="M576 210L610 172L644 210z" fill="var(--lin)"/></g>`,
deco:'<path d="M-40 0L-26-44L-8-28L8-70L26-30L42 0z" fill="var(--lawn2)" stroke="#2a1c14" stroke-width="4" stroke-linejoin="round"/>',
palettes:[
{id:'storm',name:{cs:'Bouře',en:'Storm'},dark:true,vars:{...DARK,panel:'#1f1b33',ink:'#fff6ea',soft:'#38325a',mute:'#c9c3dd',sky1:'#232c63',sky2:'#5d5f9a',hill:'#22497a',lawn:'#3a3557',lawn2:'#262140',flat:'#2f3a7a',path:'#8d86ad',btn:'#f58b3c',btnd:'#a8561a',at:'#17121f',...storm}},
{id:'ice',name:{cs:'Led',en:'Ice'},vars:{...LIGHT,ink:'#12224a',soft:'#dcebf8',mute:'#4a5d80',sky1:'#2f7fa8',sky2:'#b9dcee',hill:'#6fb0cf',lawn:'#9db9d4',lawn2:'#6484a8',flat:'#7fb6d8',path:'#f1f8fe',btn:'#2a52c0',btnd:'#18348a',h:'#aebfd6',h2:'#e6eefa',tip:'#5a7fe0',coat:'#22386e',coat2:'#152550',lin:'#b9dcff',eye:'#3f8cff',bl:'#a5dcff',bl2:'#fff'}},
{id:'fire',name:{cs:'Oheň',en:'Fire'},dark:true,vars:{...DARK,panel:'#2e1622',ink:'#fff1e0',soft:'#552a3c',mute:'#e2bfae',sky1:'#5a1f3c',sky2:'#d9694a',hill:'#7a2f4a',lawn:'#5a2c3d',lawn2:'#3f1c2e',flat:'#9c3236',path:'#d9a86a',btn:'#ffc043',btnd:'#a87410',at:'#17121f',h:'#571b2c',h2:'#93324a',tip:'#ffc043',coat:'#c79a62',coat2:'#99703f',lin:'#8f2430',eye:'#e8a200',bl:'#ffd35c',bl2:'#fff6cf'}}],
css:`.R .fig-vichra .vtail{transform-origin:185px 60px}.R .fig-vichra .breath{transform-origin:200px 600px}.R .fig-vichra .hd{transform-origin:206px 145px}.R .fig-vichra .eyes{transform-origin:214px 92px}.R .fig-vichra .open{transform-origin:214px 120px}.R .m-think.fig-vichra .hd{transform:rotate(-4deg)}.R .m-happy.fig-vichra .sword{transform-origin:300px 288px}
.fig-vichra .vtail{animation:vsway 3.2s ease-in-out infinite alternate;transform-origin:150px 92px}.fig-vichra .up{animation:breath 3.4s ease-in-out infinite;transform-origin:200px 400px}
.fig-vichra .eo{animation:blink 5s infinite;transform-origin:200px 182px}.fig-vichra .head{transition:transform .3s;transform-origin:200px 262px}
.fig-vichra :is(.win,.dare,.bolt){display:none}.m-happy.fig-vichra :is(.win,.bolt),.m-think.fig-vichra .dare{display:inline}.m-happy.fig-vichra .calm,.m-think.fig-vichra .calm{display:none}
.m-happy.fig-vichra .sword{animation:vslash .5s ease-out;transform-origin:296px 330px}.m-think.fig-vichra .head{transform:rotate(-4deg)}
@keyframes vsway{from{transform:rotate(-3deg)}to{transform:rotate(6deg)}}
@keyframes vslash{0%{transform:rotate(-38deg)}60%{transform:rotate(8deg)}}
.av-vichra.B #actor{height:360px;bottom:-165px;left:-9%}.av-vichra.D #actor{height:min(86%,300px);bottom:22px}
.av-vichra.B .explain #actor{height:270px;bottom:-128px;left:-4%}.av-vichra.D .explain #actor{height:134px;bottom:14px}
@media(max-height:700px){.av-vichra.B #actor{height:290px;bottom:-140px}}
.av-vichra.home #actor{height:22%;bottom:auto}`,
music:{beat:.42,wave:'sine',notes:[220,0,330,294,262,0,294,330,220,0,392,330,294,262,247,0]},
lines:{
cs:{hello:['Vítr sílí. Vyrážíme?'],lock:['Tam nás bouře ještě nepustí.','Nejdřív předchozí level.'],
start:['Meč je připravený. A tvoje hlava?','Dobrá chvíle na trénink. Začínáme.','Neslibuju, že to bude lehké. Bude to stát za to.'],
ok:['Čistý zásah.','Přesně. Ani bouře by to nedala rychleji.','Tohle číslo už si na nás netroufne.','Dobrá práce. A to já jen tak neříkám.','Rovnou do středu terče.','Další příklad leží. Jdeme dál.'],
ok2:['Druhý sek a je hotovo.','Vidíš? Kdo to nevzdá, vyhraje.','Správně. Takhle se bojuje.'],
no:['Mimo. Nadechni se a zkus to znovu.','Klid. I já jsem si meč párkrát upustila na nohu.','Vzdát se? To slovo neznám. Ještě jednou.'],
exp:['Ukážu ti slabinu toho příkladu. Dívej se.','Tenhle je tuhý. Rozsekneme ho na kousky.','Každý mistr se učil. Pojď na to se mnou.'],
sim:['Podobný soupeř jako před chvílí. Teď už ho znáš.'],
end:['Trénink skončil. Dobrá práce.','Hotovo. Takový parťák se mi hodí.'],
up:['Level splněn. Podívej na moji novou zbroj!'],
wear:['Tohle mi sedne.','S tímhle mě bouře nezastaví.'],set:['Jak to tu má vypadat?'],shop:['Co si vezmu na další výpravu?']},
en:{hello:['The wind is rising. Shall we go?'],lock:['The storm won\'t let us through yet.','The previous level comes first.'],
start:['My sword is ready. Is your head?','A good time to train. Let\'s begin.','I don\'t promise it will be easy. It will be worth it.'],
ok:['A clean hit.','Exactly. Not even a storm is that fast.','That number won\'t dare to face us again.','Good work. And I don\'t say that lightly.','Right in the bullseye.','Another one down. Onwards.'],
ok2:['Second strike and it\'s done.','See? Those who don\'t give up win.','Correct. That\'s how you fight.'],
no:['Missed. Take a breath and try again.','Easy. I\'ve dropped my sword on my foot a few times too.','Give up? I don\'t know those words. Once more.'],
exp:['I\'ll show you its weak spot. Watch.','This one is tough. Let\'s cut it into pieces.','Every master had to learn. Come with me.'],
sim:['An opponent like the one before. Now you know it.'],
end:['Training is over. Good work.','Done. I could use a partner like you.'],
up:['Level complete. Look at my new armour!'],
wear:['This fits me well.','No storm can stop me in this.'],set:['How should it look here?'],shop:['What do I take on the next quest?']}}};
