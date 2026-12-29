import {P0,LN,at,PET,BOW,star5,fly,burst,LIGHT,DARK} from './shared.mjs';
import {X,things} from './things.mjs';
import {dog} from './serious/dog.mjs';
import {hat,glasses,scarfDog,pet,DF,skyItem} from './serious/parts.mjs';

// Punťa's caps, glasses and scarves
const capV=(a,b)=>CAP.replaceAll('#2f86e0',a).replaceAll('#ffd23b',b);
const CAP=`<path d="M94 64C92 14 206 12 206 62Q150 44 94 64z" fill="#2f86e0"/><path d="M150 25V52" stroke="#fff" stroke-width="7"/><path d="M178 53C216 38 250 50 256 70C230 66 212 68 200 72Q188 62 178 53z" fill="#ffd23b"/><circle cx="150" cy="24" r="6" fill="#ffd23b"/>`;
const lens=(d,c,f)=>`<g stroke="${f}">`+P0(d,c)+`<g transform="translate(300) scale(-1 1)">${P0(d,c)}</g>`+LN('M139 95q11-7 22 0',f,5)+'</g>',RND='M93 98a23 23 0 1 0 46 0a23 23 0 1 0-46 0z';
const scarfP=(c,t,x='')=>P0('M168 186L196 240L166 236L152 192z',t)+P0('M98 160Q150 196 202 160L200 184Q150 218 100 184z',c)+x;
const pS='M122 178v22M150 186v22M178 179v21',pD='M116 184h.1M138 194h.1M162 194h.1M184 184h.1M176 216h.1';
const friend=(n,k)=>[n,`<g class="fr">${at(-14,196,.92,PET[k])}</g>`];
const figure=`<defs><clipPath id="hc"><path d="M85 105C85 55 115 35 150 35S215 55 215 105C215 150 190 172 150 172S85 150 85 105z"/></clipPath><clipPath id="bc"><path d="M108 160C80 200 68 250 84 282H216C232 250 220 200 192 160z"/></clipPath></defs>
<ellipse cx="150" cy="286" rx="104" ry="11" fill="#0003"/>
<g class="all"><g class="breath" stroke="#2a1c14" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<g class="a-kr"></g>
<g class="tail"><path d="M206 266C246 268 268 238 256 202C252 190 238 194 239 206C241 226 230 240 208 240z" fill="#dc9140"/><path d="M256 202C252 190 238 194 239 206Q240 214 238 219Q250 222 258 216Q258 208 256 202z" fill="#fff1d8"/><g class="a-ms"></g></g>
<path class="acc a-cape" d="M112 166C66 196 44 244 34 284Q66 270 92 284H212Q240 270 268 284C256 240 232 194 188 166z" fill="#2f63d0"/>
<path d="M108 160C80 200 68 250 84 282H216C232 250 220 200 192 160z" fill="#dc9140"/>
<g clip-path="url(#bc)" stroke="none"><path d="M196 150C200 210 206 250 188 290H240V150z" fill="#b86d25"/><ellipse cx="148" cy="212" rx="34" ry="50" fill="#fff1d8"/></g>
<path d="M108 160C80 200 68 250 84 282H216C232 250 220 200 192 160z" fill="none"/>
<path d="M84 283c-24 0-26-40 0-46M216 283c24 0 26-40 0-46" fill="#dc9140"/>
<path d="M112 214C108 240 108 256 104 268Q104 284 124 284T143 270V226M188 214C192 240 192 256 196 268Q196 284 176 284T157 270V226" fill="#dc9140"/>
<path d="M107 263Q104 284 124 284T143 268Q124 256 107 263zM193 263Q196 284 176 284T157 268Q176 256 193 263z" fill="#fff1d8"/><path d="M119 275v7M130 275v7M170 275v7M181 275v7" stroke-width="3.5"/>
<g><path d="M103 164Q150 196 197 164L194 180Q150 210 106 180z" fill="#d8342b"/><circle cx="150" cy="201" r="12" fill="#ffd23b"/></g>
<g class="a-sc"></g><g class="a-bo"></g><g class="a-md"></g>
<g class="hd">
<path d="M85 105C85 55 115 35 150 35S215 55 215 105C215 150 190 172 150 172S85 150 85 105z" fill="#dc9140"/>
<g clip-path="url(#hc)" stroke="none"><path d="M194 40C206 90 200 140 160 176H230V40z" fill="#b86d25"/><path d="M142 30Q150 76 134 104C98 112 96 160 124 176H176C204 160 202 112 166 104Q150 76 160 30z" fill="#fff1d8"/><ellipse cx="184" cy="95" rx="24" ry="29" fill="#6a3516" transform="rotate(-12 184 95)"/></g>
<path d="M85 105C85 55 115 35 150 35S215 55 215 105C215 150 190 172 150 172S85 150 85 105z" fill="none"/>
<g class="ear"><path d="M104 50C62 38 34 76 38 124C41 152 68 154 80 130C90 108 92 82 104 50z" fill="#6a3516"/><path d="M58 76Q48 94 50 118" stroke="#9a5a30" fill="none"/></g>
<g transform="translate(300) scale(-1 1)"><g class="ear"><path d="M104 50C62 38 34 76 38 124C41 152 68 154 80 130C90 108 92 82 104 50z" fill="#6a3516"/></g></g>
<g class="eyes" stroke="none"><ellipse cx="117" cy="98" rx="11" ry="14" fill="#fff"/><ellipse cx="183" cy="98" rx="11" ry="14" fill="#fff"/><ellipse cx="119" cy="100" rx="8.500" ry="11" fill="#2a1c14"/><ellipse cx="181" cy="100" rx="8.500" ry="11" fill="#2a1c14"/><circle cx="116" cy="95" r="3.500" fill="#fff"/><circle cx="178" cy="95" r="3.500" fill="#fff"/></g>
<g class="happy" fill="none" stroke-width="6"><path d="M105 102Q117 84 129 102"/><path d="M171 102Q183 84 195 102" stroke="#fff"/></g>
<path class="brow" d="M103 78Q113 68 127 76M172 66Q186 58 198 70" fill="none"/>
<path class="shut" d="M150 128V138M128 137Q138 151 150 138Q162 151 172 137" fill="none"/>
<g class="open"><path d="M127 136Q150 146 173 136Q172 168 150 168T127 136z" fill="#7c1b1b"/><path d="M137 156Q150 146 163 156Q160 178 150 178T137 156z" fill="#ff8a8a" stroke-width="4"/></g>
<path d="M134 114Q150 106 166 114Q166 129 150 131Q134 129 134 114z" fill="#2a1c14"/><path d="M143 116q5-3 9-2" stroke="#fff" stroke-width="3.500" fill="none"/>
<g class="a-gl"></g>
<g class="a-cap"></g><g class="a-kv"></g>
</g></g></g><g class="a-fr" stroke="#2a1c14" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"></g><g class="a-hr"></g>`;

const kinds=[
{k:'cap',en:{"n": "Caps", "a": "a cap", "v": ["Blue cap", "Red cap", "Green cap", "Crown", "Wizard hat", "Cowboy hat"]},n:'Čepice',a:'čepici',b:'78 -14 184 98',v:[['Modrá kšiltovka',capV('#2f86e0','#ffd23b')],['Červená kšiltovka',capV('#d8342b','#fff')],['Zelená kšiltovka',capV('#3da35a','#ff9d2e')],
 ['Koruna',P0('M100 66L92 14L124 36L150 2L176 36L208 14L200 66Q150 48 100 66z','#ffd23b')+LN('M124 50h.1M150 44h.1M176 50h.1','#d8342b',11)],
 ['Kouzelnický klobouk',P0('M108 58Q136 20 146-14Q176 16 194 58z','#6b3fb5')+P0('M78 66Q150 34 222 66Q150 84 78 66z','#6b3fb5')+star5(148,34,13)],
 ['Kovbojský klobouk',P0('M108 56Q108 6 132 14Q150 24 168 14Q192 6 194 56z','#a86a35')+P0('M70 46Q92 66 150 58Q208 66 232 46Q224 82 150 76Q78 82 70 46z','#a86a35')+LN('M110 50Q150 58 192 50','#ffd23b',7)]]},
{k:'gl',en:{"n": "Glasses", "a": "a pair of glasses", "v": ["Round", "Sunglasses", "Gold", "Hearts", "Stars", "Green square"]},n:'Brýle',a:'brýle',b:'82 62 136 72',v:[['Kulaté',lens(RND,'#8fe0ff66','#2a1c14')],['Sluneční',lens(RND,'#2a1c14dd','#2a1c14')],['Zlaté',lens(RND,'#fff6cf66','#d79a00')],
 ['Srdíčka',lens('M116 124Q86 104 92 86Q102 70 116 84Q130 70 140 86Q146 104 116 124z','#ff8fb399','#c92f5b')],['Hvězdy',lens('M116 70l8 17 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2z','#ffe06699','#b87400')],['Hranaté zelené',lens('M92 80h46v36h-46z','#b9f2a866','#23762a')]]},
{k:'sc',en:{"n": "Scarves", "a": "a scarf", "v": ["Teal", "Red with dots", "Blue", "Purple with dots", "Green", "Rainbow"]},n:'Šátky',a:'šátek',b:'92 150 116 96',v:[['Tyrkysový',scarfP('#38c2b6','#2ba39a',LN(pS,'#fff'))],['Červený s puntíky',scarfP('#d8342b','#a8241d',LN(pD,'#fff',9))],['Modrý',scarfP('#2f86e0','#1f62ad',LN(pS,'#ffd23b'))],['Fialový s puntíky',scarfP('#8a4fc4','#673699',LN(pD,'#ffd23b',9))],['Zelený',scarfP('#48b56a','#2c8a4a',LN(pS,'#d8f3a8'))],
 ['Duhový',scarfP('#8a4fc4','#e23c3c',BOW(i=>`M103 ${167+i*6}Q150 ${199+i*6} 197 ${167+i*6}`,6))]]},
{k:'fr',en:{"n": "Friends", "a": "a friend", "v": ["Hedgehog", "Rabbit", "Parrot", "Panda", "Fox", "Little dragon"]},n:'Kamarádi',a:'kamaráda',b:'-28 166 118 128',v:[friend('Ježek','hedge'),friend('Králík','rabbit'),friend('Papoušek','parrot'),friend('Panda','panda'),friend('Liška','fox'),['Dráček',`<g class="fr">${at(0,208,.8,PET.dragon)}</g>`]]},
{k:'bal',en:{"n": "Sky", "a": "something for the sky", "v": ["Balloons", "Kite", "Rainbow", "Butterflies", "Fireworks", "Flying saucer"]},n:'Obloha',a:'ozdobu na oblohu',b:'195 225 240 200',v:[['Balónky',`<path d="M300 560Q270 420 252 342M300 560Q310 420 318 322M300 560Q350 440 382 352" fill="none" stroke-width="3"/><ellipse cx="250" cy="304" rx="31" ry="38" fill="#ffd23b"/><ellipse cx="319" cy="282" rx="33" ry="40" fill="#d8342b"/><ellipse cx="385" cy="314" rx="31" ry="38" fill="#2f86e0"/><path d="M236 288q4-12 12-14M304 264q4-12 12-14M371 298q4-12 12-14" stroke="#fff" fill="none" stroke-linecap="round"/>`],
 ['Papírový drak',LN('M300 560Q330 470 306 400','#2a1c14',3)+P0('M306 400l-14 22h28zM318 440l-16 18 30 4z','#ffd23b')+P0('M306 236L372 310L306 400L240 310z','#d8342b')+P0('M306 236L372 310H306zM306 400L240 310H306z','#2f86e0')],
 ['Duha',['#e23c3c','#ff9d2e','#ffd23b','#48b56a','#2f86e0','#8a4fc4'].map((c,i)=>`<path d="M${190+i*15} 480V400A${120-i*15} ${120-i*15} 0 0 1 ${430-i*15} 400V480" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="butt"/>`).join('')],
 ['Motýlci',fly(250,310,'#ff8fb3')+fly(330,270,'#ffd23b')+fly(392,340,'#8fd0ff')],
 ['Ohňostroj',burst(256,320,48,'#ffd23b')+burst(340,278,52,'#ff6b8f')+burst(400,350,36,'#d9fffb')],
 ['Létající talíř',P0('M262 330L226 420H398L362 330z','#fff6a8','stroke="none" opacity=".6"')+P0('M264 290Q268 240 312 240Q356 240 360 290z','#a5e5ee')+P0('M204 306Q230 276 312 276Q394 276 420 306Q394 338 312 338Q230 338 204 306z','#9a8fd0')+LN('M250 310h.1M292 316h.1M334 316h.1M376 310h.1','#ffd23b',14)]]}];
kinds.push(
things('bo',X.bo,'-56 -44 108 80',['translate(122 262) scale(.68)','translate(172 262) scale(.68)'],['Botičky','botičky','Červené holínky','Modré tenisky','Žluté holínky','S puntíky','Kosmické boty','Okřídlené boty'],['Boots','boots','Red wellies','Blue trainers','Yellow wellies','With dots','Space boots','Winged boots']),
things('md',X.md,'-44 -54 88 98',['translate(150 216) scale(.68)'],['Medaile','medaili','Hvězda','Tlapka','Srdce','Rozeta s bleskem','Diamant','Duhová rozeta'],['Medals','a medal','Star','Paw','Heart','Lightning rosette','Diamond','Rainbow rosette']),
things('hr',X.hr,'-56 -56 112 112',['translate(264 262) scale(.6)'],['Hračky','hračku','Míček','Kostička','Létající talíř','Kachnička','Autíčko','Raketa'],['Toys','a toy','Ball','Bone','Frisbee','Rubber duck','Toy car','Rocket']),
things('kv',X.kv,'-50 -50 100 100',['translate(96 56) scale(.56)'],['Květiny','květinu','Kopretina','Růže','Slunečnice','Čtyřlístek','Ledová vločka','Zlatá hvězda'],['Flowers','a flower','Daisy','Rose','Sunflower','Four-leaf clover','Snowflake','Gold star']),
things('ms',X.ms,'-54 -34 108 88',['translate(247 204) rotate(20) scale(.42)'],['Mašle','mašli','Červená','Modrá','Žlutá','Fialová','Zlatá s rolničkou','Duhová'],['Bows','a bow','Red','Blue','Yellow','Purple','Gold with a bell','Rainbow']),
things('kr',X.kr,'-116 -98 232 160',['translate(150 214) scale(1.22)'],['Křídla','křídla','Motýlí','Andělská','Netopýří','Dračí','Ohnivá','Duhová'],['Wings','wings','Butterfly','Angel','Bat','Dragon','Fire','Rainbow']));

export default {
id:'punta',version:3,box:'0 0 300 300',place:{up:72,w:104},figure,kinds,
serious:{world:'dog',box:'0 0 400 460',face:'86 30 300 230',vars:[],figure:dog,kinds:{
cap:{b:'136 -40 200 142',draw:hat},gl:{b:'176 80 134 74',draw:glasses},sc:{b:'136 176 192 174',draw:scarfDog},fr:{b:'-20 -40 124 148',at:['translate(-24 322) scale(1.18)'],draw:v=>pet(DF[v])},bal:{b:'-78 -70 156 168',draw:skyItem},
kr:{at:['translate(176 252) scale(1.35)']},ms:{at:['translate(34 346) rotate(-60) scale(.72)']},md:{at:['translate(270 286) scale(.92)']},bo:{at:['translate(258 414) scale(.92)','translate(322 412) scale(.8)']},kv:{at:['translate(186 70) scale(.72)']},hr:{at:['translate(366 408) scale(.62)']}}},
name:{cs:'Punťa',en:'Punťa'},
forms:{cs:{acc:'Punťu',ins:'Punťou'}},
about:{cs:'Roztomilý pes, cesta k boudě',en:'A cute dog on the way to his kennel'},
trail:{cs:'Cesta k boudě',en:'The way to the kennel'},
goal:'<g stroke="#2a1c14" stroke-width="5" stroke-linejoin="round"><path d="M20 72h128v112H20z" fill="#f2b25c"/><path d="M0 78L84 0L168 78z" fill="#d8342b"/><path d="M50 184v-46a34 34 0 0 1 68 0v46z" fill="#43210f"/></g>',
deco:'<g stroke="#2a1c14" stroke-width="4" stroke-linejoin="round"><path d="M-7 0V-30H7V0z" fill="#8a5529"/><path d="M0-96C34-96 44-66 34-50C46-30 22-16 0-22C-22-16-46-30-34-50C-44-66-34-96 0-96z" fill="var(--lawn2)"/></g>',
palettes:[
{id:'garden',name:{cs:'Zahrada',en:'Garden'},vars:LIGHT},
{id:'raspberry',name:{cs:'Malina',en:'Raspberry'},vars:{...LIGHT,panel:'#fff8fa',ink:'#3a1338',soft:'#ffe1ea',mute:'#74486c',sky1:'#f06d9b',sky2:'#ffd3dd',hill:'#a9e2cd',lawn:'#5fc7a8',lawn2:'#3fa98b',flat:'#f58bb0',path:'#fff0c9',btn:'#6b2a94',btnd:'#421560'}},
{id:'evening',name:{cs:'Večer',en:'Evening'},dark:true,vars:DARK}],
css:`.av-punta #app.shop #actor,.av-punta #app.end #actor{height:min(calc(100% - 84px),205px);left:2%}.av-punta #app.shop #bubble{bottom:80px}`,
music:{beat:.36,wave:'triangle',notes:[392,494,587,494,440,523,659,523,392,494,587,784,659,587,494,0]},
lines:{
cs:{
hello:['Haf! Co si spočítáme?'],
lock:['Sem ještě nemůžeme.','Tam nás cesta zatím nepustí.'],
start:['Čmuchám, čmuchám příklady! Jdeme na ně.','Tlapky připravené? Tak začínáme!','Ocas mi vrtí, můžeme vyrazit!'],
ok:['Haf haf! Přesně tak!','To je správně! Vrtím ocasem!','Výborně! Za to si zasloužíš drbání.','Trefa! Rovnou do misky!','Jupí! Další kostička na hromádku!','Paráda, tohle nám jde!','Správně! Vyskočil jsem radostí!'],
ok2:['A je to! Druhý pokus se počítá!','Vidíš? Stačilo to zkusit znovu!','Správně! Dobrý čmuchal se nevzdává.'],
no:['Hm, tady mi to nevoní. Zkus to ještě jednou.','Skoro! Mrkni na příklad znovu, máme čas.','Nevadí, mně taky někdy uteče míček. Ještě jednou!'],
exp:['Nic se neděje. Vyčmucháme to spolu!','Pojď, ukážu ti cestičku k výsledku.','Tohle je oříšek. Rozlouskneme ho po kouskách.'],
sim:['Tenhle je podobný jako ten před chvílí. Zkusíme ho?'],
end:['Kolo je hotové! Dáme si piškot?','Hotovo! S tebou se počítá moc hezky.'],
up:['Level splněn! Podívej, mám hrdinský plášť!'],
set:['Jak to tu má vypadat?'],shop:['Co si dneska vezmu na sebe?'],
wear:['No páni, to mi sluší!','Haf! V tom se budu procházet celý den!']},
en:{
hello:['Woof! What shall we work out?'],
lock:['We can\'t go there yet.','The path won\'t let us through yet.'],
start:['Sniff, sniff, I smell sums! Let\'s go.','Paws ready? Here we go!','My tail is wagging. Let\'s set off!'],
ok:['Woof woof! Exactly!','That\'s right! My tail is wagging!','Great! You deserve a belly rub.','Bullseye! Straight into the bowl!','Yippee! One more bone for the pile!','Super, we are good at this!','Correct! I jumped for joy!'],
ok2:['There it is! A second try counts!','See? You just had to try again!','Correct! A good sniffer never gives up.'],
no:['Hmm, this smells funny. Try once more.','Almost! Look at it again, we have time.','Never mind, I lose my ball sometimes too. Once more!'],
exp:['No worries. We\'ll sniff it out together!','Come on, I\'ll show you the path to the answer.','This is a tough nut. Let\'s crack it bit by bit.'],
sim:['This one is like the one from before. Shall we try?'],
end:['Round finished! Time for a biscuit?','Done! It\'s fun to count with you.'],
up:['Level complete! Look, I have a hero\'s cape!'],
set:['How should it look here?'],shop:['What shall I wear today?'],
wear:['Wow, this suits me!','Woof! I\'ll walk around in this all day!']}}};
