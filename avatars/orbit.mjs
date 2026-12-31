import {X,S,L,K,cir,rr,rocket,named,things,G,slot,strength} from './things.mjs';
import {DARK} from './shared.mjs';

// Orbit the robot, 400 × 460
const BODY='rbody',TRIM='racc',GREY='#8a97a8',HAND='#ccd6e2';
/* The whole face is one slot, the item changes the colour of its lights. */
const EYES=['#63f0e4','#8df06a','#ff9ccb','#ffd55c','#c9a2ff',['#ff8a5c','#7fd0ff']];
const face=v=>{const[a,b]=[EYES[v]].flat(),e=[a,b||a];
 return S(rr(130,90,140,92,26),'#17213a',{w:5})+G('eyes',S(cir(172,130,13,18),e[0],{w:0})+S(cir(228,130,13,18),e[1],{w:0}))
 +G('happy',[172,228].map((x,i)=>L([[x-16,138],[x,118],[x+16,138]],10/strength(),2,e[i])).join(''))+G('brow',L([[154,106],[186,114]],7/strength(),2,e[0])+L([[214,104],[246,98]],7/strength(),2,e[1]))
 +G('shut',L([[182,162],[200,168],[218,162]],6/strength(),2,e[0]))+G('open',S([[176,156],[224,156],[214,174],[200,177],[186,174]],e[0],{w:0}))};
const claw=(P)=>S(P,TRIM,{w:5});
const robot=()=>G('all',G('breath',slot('so')
 +G('acc a-cape',S([[150,226],[104,300],[78,392],[66,424,1],[130,414],[200,426,1],[270,414],[334,424,1],[322,392],[296,300],[250,226]],TRIM,{sh:[[[150,226],[250,226],[270,420],[130,420]]],w:6}))
 +[164,236].map(x=>S(rr(x-14,350,28,54,6),GREY,{ln:[[[[x-14,368],[x+14,368]],3,2],[[[x-14,384],[x+14,384]],3,2]],w:5})).join('')
 +slot('tr',[164,236].map(x=>S([[x-32,440,1],[x-28,412],[x,398],[x+28,412],[x+32,440,1]],BODY,{sh:[[[x-36,430],[x+36,430],[x+36,446],[x-36,446]]],w:5.5})).join(''))
 +S([[134,244],[112,252],[92,290],[90,322],[108,326],[114,298],[136,274]],GREY,{ln:[[[[98,280],[116,290]],3,2],[[[92,300],[112,306]],3,2]],w:5})
 +claw([[84,320],[116,322],[122,346],[110,366,1],[104,348],[94,348],[86,366,1],[76,344]])
 +S(rr(168,196,64,36,8),GREY,{ln:[[[[168,214],[232,214]],3,2]],w:5})
 +S(rr(126,222,148,140,34),BODY,{sh:[[[120,240],[150,300],[190,350],[280,340],[280,380],[110,380]]],hi:[[[232,232],[260,246],[264,276],[250,254]]],w:6.5})
 +S(rr(152,252,96,78,16),'#e8eef6',{sh:[[[150,300],[250,316],[250,340],[150,340]]],w:4.5})
 +slot('em',[0,1,2].map(i=>S(cir(174+i*26,276,8),['#e2392e','#f2b42c','#48b56a'][i],{w:3})).join('')+L([[168,306],[186,306],[192,296],[202,316],[210,306],[232,306]],3.5,2,'#2f8ae0'))
 +slot('vl')+G('hold',claw(rr(84,322,34,26,11)))
 +G('hd',slot('an',L([[200,74],[200,40]],8,2)+S(cir(200,32,12),TRIM,{w:4.5}))+[104,296].map(x=>S(rr(x-14,112,28,48,10),TRIM,{w:5})).join('')
  +S(rr(108,64,184,142,40),BODY,{sh:[[[104,120],[130,176],[190,200],[290,190],[290,220],[100,220]]],hi:[[[236,74],[272,88],[280,114],[262,92]]],w:6.5})+slot('vz',face(0)))
 +slot('sv')+slot('nr')
 +S([[266,244],[290,254],[312,268],[318,280],[302,296],[282,288],[262,276]],GREY,{ln:[[[[284,254],[278,280]],3,2],[[[302,262],[294,288]],3,2]],w:5})
 +G('free',claw([[304,262],[330,268],[348,250,1],[338,246],[334,234],[348,226,1],[326,222],[306,236]]))+G('hold',claw(rr(300,236,40,38,14))))
 +G('fr',slot('mi'))+slot('ks'));
const figure='<ellipse cx="200" cy="442" rx="112" ry="11" fill="#0003"/>'+named('orbit',robot);

const own=(...a)=>({...things(...a),mode:undefined,rare:undefined});
const kinds=[
own('an',X.an,'-54 -54 108 100',['translate(200 34)'],['Antény','anténu','Červená kulička','Pružinka','Satelit','Vrtulka','Hvězda','Blesk'],['Antennas','an antenna','Red ball','Spring','Satellite dish','Propeller','Star','Lightning']),
own('vz',face,'124 84 152 104',undefined,['Oči','oči','Tyrkysové','Zelené','Růžové','Zlaté','Fialové','Dvoubarevné'],['Eyes','eyes','Turquoise','Green','Pink','Gold','Purple','Two colours']),
own('em',X.em,'-40 -36 80 72',['translate(200 291) scale(1.05)'],['Znaky','znak','Hvězda','Srdce','Blesk','Planeta','Úsměv','Plus'],['Badges','a badge','Star','Heart','Lightning','Planet','Smile','Plus']),
own('mi',X.mi,'-46 -58 92 108',['translate(52 404) scale(1.05)'],['Kamarádi','kamaráda','Zelený kyklop','Růžový mimoň','Modrý tříočko','Oranžový mimoň','Fialový kyklop','Tyrkysový tříočko'],['Friends','a friend','Green cyclops','Pink alien','Blue three-eyes','Orange alien','Purple cyclops','Turquoise three-eyes']),
{...own('pl',X.pl,'-72 -50 144 100',['translate(312 320) scale(1.4)'],['Planety','planetu','S prstencem','Modrá s měsícem','Rudá s prstencem','Fialová s měsícem','Zlatá s prstencem','Ledová s měsícem'],['Planets','a planet','With a ring','Blue with a moon','Red with a ring','Purple with a moon','Gold with a ring','Icy with a moon']),bg:1},
things('tr',X.tr,'-46 -24 92 84',['translate(164 412) scale(-1 1)','translate(236 412)'],['Pohon','pohon','Kolečka','Pásy','Pružiny','Tenisky','Vznášedlo','Raketové trysky'],['Drives','a drive','Wheels','Tracks','Springs','Trainers','Hoverboard','Rocket jets']),
things('nr',X.nr,'-44 -66 88 122',['translate(322 226) rotate(14) scale(1.15)'],['Nářadí','nářadí','Klíč','Lupa','Lopatka','Baterka','Zlaté kladivo','Krystalová hůlka'],['Tools','a tool','Wrench','Magnifying glass','Shovel','Torch','Gold hammer','Crystal wand']),
things('sv',X.sv,'-50 -62 100 92',['translate(108 238) rotate(-22) scale(.72)'],['Majáky','maják','Červený','Oranžový','Zelený','Modrý','Hvězdný','Fialová záře'],['Beacons','a beacon','Red','Orange','Green','Blue','Starry','Purple glow']),
things('ks',X.ks,'-54 -58 108 108',['translate(366 414) scale(.72)'],['Nálezy','nález','Modrý krystal','Růžový krystal','Meteorit','Zkamenělina','Duhový krystal','Spadlá hvězda'],['Finds','a find','Blue crystal','Pink crystal','Meteorite','Fossil','Rainbow crystal','Fallen star']),
things('vl',X.pr,'-14 -108 112 100',['translate(100 338) scale(-1 1)'],['Vlajky','vlajku','Hvězda','Srdce','Kruh','Blesk','Zlatá','Duhová'],['Flags','a flag','Star','Heart','Circle','Lightning','Gold','Rainbow']),
things('so',X.so,'-120 -64 240 108',['translate(200 280) scale(1.35)'],['Panely','panely','Modré','Zelené','Červené','Fialové','Zlaté','Duhové'],['Panels','panels','Blue','Green','Red','Purple','Gold','Rainbow'])];

export default {
id:'orbit',version:3,box:'0 0 400 460',mouth:165,place:{up:92,w:92},figure,kinds,
serious:{world:'robot',box:'0 0 400 460',mouth:165,face:'56 10 288 220',vars:['rbody','racc'],figure:robot,kinds:{}},
name:{cs:'Orbit',en:'Orbit'},
forms:{cs:{acc:'Orbita',ins:'Orbitem'}},
about:{cs:'Robot průzkumník, cesta k raketě',en:'A robot explorer on the way to the rocket'},
trail:{cs:'Cesta k raketě',en:'The way to the rocket'},
goal:`<g transform="translate(84 184) scale(1.1)">${named('rocket',rocket)}</g>`,
deco:'<g stroke="#2a1c14" stroke-width="4"><ellipse cx="0" cy="-10" rx="40" ry="14" fill="var(--lawn2)"/><path d="M-30-12Q0-24 30-12" fill="none"/></g>',
palettes:[
{id:'moon',name:{cs:'Měsíc',en:'Moon'},dark:true,vars:{...DARK,panel:'#1b2340',ink:'#f2f6ff',soft:'#303c66',mute:'#b9c4e6',sky1:'#0d1433',sky2:'#2b3a78',hill:'#3c4876',lawn:'#56628c',lawn2:'#3d4870',onlawn:'#f2f6ff',flat:'#25326e',path:'#d5dbef',btn:'#3fd0c0',btnd:'#1f8f86',at:'#10182e'}},
{id:'mars',name:{cs:'Mars',en:'Mars'},dark:true,vars:{...DARK,panel:'#3a1d18',ink:'#fff1e2',soft:'#63352a',mute:'#e8c2ae',sky1:'#4a1f2c',sky2:'#b05a42',hill:'#7a3428',lawn:'#8c3f28',lawn2:'#6b2d1c',onlawn:'#fff1e2',flat:'#8a3a30',path:'#f0bd8c',btn:'#ffcb47',btnd:'#b37f14',at:'#2a120c'}},
{id:'nebula',name:{cs:'Mlhovina',en:'Nebula'},dark:true,vars:{...DARK,panel:'#2a1b47',ink:'#fbf0ff',soft:'#4a3578',mute:'#d2c0ec',sky1:'#251255',sky2:'#7a42a4',hill:'#4c3080',lawn:'#5a3d90',lawn2:'#442c72',onlawn:'#fbf0ff',flat:'#4e2c8c',path:'#dcc8f4',btn:'#ff8ad0',btnd:'#b84a8c',at:'#2a0f2c'}}],
css:`.R .fig-orbit .hd{transform-origin:200px 205px}.R .fig-orbit .eyes{transform-origin:200px 130px}.R .fig-orbit .open{transform-origin:200px 164px}.R .m-think.fig-orbit .hd{transform:rotate(-6deg)}
.R.av-orbit #app:is(.play,.who,.look) #actor{height:400px;bottom:-172px;left:-58px}.R.av-orbit #app.explain #actor{height:290px;bottom:-124px;left:-34px}.R.av-orbit #app:is(.play,.explain,.who,.look) .fr{transform:translate(276px,-190px)}.R.av-orbit #app:is(.shop,.end) #actor{left:4%}
@media(max-height:700px){.R.av-orbit #app:is(.play,.who,.look) #actor{height:290px;bottom:-124px;left:-34px}}
.fig-orbit .breath{transform-origin:200px 440px}.fig-orbit .hd{transform-origin:200px 205px}.av-orbit .eyes,.fig-orbit .eyes{transform-origin:200px 130px}.m-think.fig-orbit .hd{transform:rotate(-6deg)}
.m-happy.fig-orbit .all{transform-origin:200px 440px}.talk.fig-orbit .open{transform-origin:200px 164px}
.fig-orbit .hold,.fig-orbit .a-nr.on~.free{display:none}.fig-orbit .a-nr.on~.hold,.fig-orbit .a-vl.on+.hold{display:inline}
.av-orbit.B #actor{height:318px;bottom:-128px;left:-7%}.av-orbit.D #actor{height:min(72%,250px);bottom:22px;left:2%}
.av-orbit.B .explain #actor{height:232px;bottom:-96px;left:-3%}.av-orbit.D .explain #actor{height:130px;bottom:14px}
@media(max-height:700px){.av-orbit.B #actor{height:250px;bottom:-102px}}
.av-orbit.home #actor{height:17.5%;bottom:auto}.av-orbit.B :is(.play,.explain) .fr{transform:translate(276px,-190px)}`,
music:{beat:.34,wave:'triangle',notes:[262,330,392,523,0,494,392,330,294,349,440,587,0,523,440,392]},
lines:{
cs:{hello:['Bip! Kam letíme dnes?'],lock:['Tahle dráha je zatím zavřená.','Nejdřív předchozí level.'],
start:['Motory běží. Startujeme!','Senzory zapnuté. Jdeme zkoumat čísla.','Tři, dva, jedna… a počítáme!'],
ok:['Bip bip! Přesný zásah.','Souhlasí na sto procent.','Zapisuji do palubního deníku: správně!','Výpočet potvrzen. Letíme dál!','Skvělé! Moje obvody jásají.','Další hvězda na mapě!'],
ok2:['Oprava dráhy se povedla!','Druhý pokus, čisté přistání.','Vidíš? Stačilo přepočítat kurz.'],
no:['Bip? To mi nevychází. Zkus to znovu.','Drobná odchylka od kurzu. Ještě jednou.','Nevadí. I rakety občas startují na dvakrát.'],
exp:['Zapínám promítačku. Podívej se se mnou.','Rozložíme to na součástky.','Prozkoumáme to krok za krokem.'],
sim:['Podobný signál jako před chvílí. Zachytíš ho?'],end:['Mise splněna! Dobrá spolupráce.','Přistáli jsme. Kolo je hotové.'],
up:['Level splněn! Koukej na můj nový plášť.'],wear:['Nový díl sedí jako ulitý!','Bip! S tímhle doletím ještě dál.'],set:['Jak to tu má vypadat?'],shop:['Který díl si přidělám?']},
en:{hello:['Beep! Where shall we fly today?'],lock:['This orbit is still closed.','The previous level comes first.'],
start:['Engines running. Lift-off!','Sensors on. Let\'s explore some numbers.','Three, two, one… and we count!'],
ok:['Beep beep! A perfect hit.','One hundred percent correct.','Writing in the ship\'s log: correct!','Calculation confirmed. We fly on!','Great! My circuits are cheering.','Another star on the map!'],
ok2:['Course corrected!','Second try, a smooth landing.','See? We just had to recalculate the course.'],
no:['Beep? That doesn\'t add up for me. Try again.','A tiny bit off course. Once more.','Never mind. Rockets sometimes need two starts too.'],
exp:['Turning on the projector. Watch with me.','Let\'s take it apart.','We\'ll explore it step by step.'],
sim:['A signal like the one before. Can you catch it?'],end:['Mission complete! Good teamwork.','We have landed. The round is done.'],
up:['Level complete! Look at my new cape.'],wear:['The new part fits perfectly!','Beep! This will take me even further.'],set:['How should it look here?'],shop:['Which part shall I add?']}}};
