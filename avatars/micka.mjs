import {P0,LN,at,cub,PET,star5,LIGHT,DARK} from './shared.mjs';
import {X,S,L,K,RB,cir,starP,spots,heart as heartP,things} from './things.mjs';
import * as C from './serious/cat.mjs';
import {pet,MF} from './serious/parts.mjs';

// Micka's bows, collars, socks, friends and sky
const bow=(a,b,x='')=>P0('M206 44Q170 14 164 36Q160 62 206 44zM206 44Q236 8 246 30Q254 58 206 44z',a)+P0('M196 36Q206 28 216 36Q220 48 210 54Q198 54 196 36z',b)+x;
const bD='M178 36h.1M186 46h.1M230 30h.1M236 42h.1',bS='M176 30l4 18M188 32l2 16M226 26l4 18M238 24l2 18';
const collar=(c,p,x='')=>P0('M103 164Q150 196 197 164L195 182Q150 212 105 182z',c)+x+p;
const bell='<circle cx="150" cy="206" r="13" fill="#ffd23b"/>'+LN('M140 205h20M150 209v6','#2a1c14',3);
const heart=c=>P0('M150 222Q126 206 134 194Q143 186 150 197Q157 186 166 194Q174 206 150 222z',c);
const gem=P0('M137 198L144 190H156L163 198L150 218z','#8fe0ff')+LN('M137 198H163','#2a1c14',3);
const cD='M116 182h.1M133 191h.1M168 191h.1M185 182h.1';
const socks=(c,t,x='')=>[0,1].map(m=>(m?'<g transform="translate(300) scale(-1 1)">':'<g>')+P0('M108 246Q124 238 144 246L143 270Q143 284 124 284Q104 284 105 268z',c)+P0('M106 240Q124 232 146 240L145 251Q124 244 107 251z',t)+x+'</g>').join('');
const kS='M108 261Q124 255 143 261M107 272Q124 266 143 272',kD='M116 258h.1M130 262h.1M118 273h.1M134 274h.1';
const animals={
mouse:cub('#b9bfcc','#ffe3ea','<circle cx="24" cy="18" r="15" fill="#b9bfcc"/><circle cx="76" cy="18" r="15" fill="#b9bfcc"/><g fill="#ffb3c4" stroke="none"><circle cx="24" cy="18" r="8"/><circle cx="76" cy="18" r="8"/></g>',LN('M72 92Q100 92 96 66','#b07a88',5),'@'),
chick:P0('M22 66Q4 64 8 50Q22 50 30 60zM78 66Q96 64 92 50Q78 50 70 60z','#ffc043')+P0('M50 8Q82 10 82 54Q82 96 50 96Q18 96 18 54Q18 10 50 8z','#ffe066')+LN('M50 8Q46-4 40-4M50 8Q54-6 60-4','#2a1c14',4)+'<g fill="#17121f" stroke="none"><circle cx="38" cy="38" r="5"/><circle cx="62" cy="38" r="5"/></g>'+P0('M41 48H59L50 59z','#ff9d2e','stroke-width="4"')+LN('M38 96v6M62 96v6','#ff9d2e',6),
frog:cub('#6cc24a','#e2f7c4','<circle cx="32" cy="14" r="13" fill="#6cc24a"/><circle cx="68" cy="14" r="13" fill="#6cc24a"/><g fill="#fff" stroke="none"><circle cx="32" cy="13" r="7"/><circle cx="68" cy="13" r="7"/></g><g fill="#17121f" stroke="none"><circle cx="33" cy="14" r="4"/><circle cx="67" cy="14" r="4"/></g>',P0('M24 98Q8 98 14 82Q22 74 32 84zM76 98Q92 98 86 82Q78 74 68 84z','#4c9c30'),'@'),
koala:cub('#a9b3c0','#eef1f5','<circle cx="20" cy="26" r="16" fill="#a9b3c0"/><circle cx="80" cy="26" r="16" fill="#a9b3c0"/>','','@<ellipse cx="50" cy="42" rx="7" ry="10" fill="#17121f" stroke="none"/>')};
const friend=(n,s)=>[n,`<g class="fr">${at(-14,196,.92,s)}</g>`];
const flake=(x,y,q)=>{let d='';for(let i=0;i<6;i++){const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a),f=n=>n.toFixed(1);d+=`M${x} ${y}L${f(x+c*q)} ${f(y+s*q)}M${f(x+c*q*.6-s*q*.25)} ${f(y+s*q*.6+c*q*.25)}L${f(x+c*q*.6)} ${f(y+s*q*.6)}L${f(x+c*q*.6+s*q*.25)} ${f(y+s*q*.6-c*q*.25)}`}return LN(d,'#2a1c14',11)+LN(d,'#fff',6)};

const figure=`<defs><clipPath id="hc"><path d="M80 108C80 62 112 44 150 44S220 62 220 108C220 152 190 172 150 172S80 152 80 108z"/></clipPath><clipPath id="bc"><path d="M108 160C80 200 68 250 84 282H216C232 250 220 200 192 160z"/></clipPath></defs>
<ellipse cx="150" cy="286" rx="104" ry="11" fill="#0003"/>
<g class="all"><g class="breath" stroke="#2a1c14" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<g class="a-ku"></g><g class="a-kr"></g><g class="a-um"></g>
<g class="tail"><path d="M206 278C262 284 286 236 262 194C250 172 268 156 276 166C284 176 296 164 288 150C272 126 232 146 238 190C244 226 236 246 204 250z" fill="#8c97ab"/><path d="M262 194C250 172 268 156 276 166C284 176 296 164 288 150C276 132 250 140 241 164Q254 166 250 178z" fill="#fff6ea"/><path d="M246 214l22-4M240 236l24 6" fill="none" stroke="#626d82"/></g>
<path class="acc a-cape" d="M112 166C66 196 44 244 34 284Q66 270 92 284H212Q240 270 268 284C256 240 232 194 188 166z" fill="#c9447e"/>
<path d="M108 160C80 200 68 250 84 282H216C232 250 220 200 192 160z" fill="#8c97ab"/>
<g clip-path="url(#bc)" stroke="none"><path d="M196 150C200 210 206 250 188 290H240V150z" fill="#707b91"/><ellipse cx="150" cy="212" rx="32" ry="50" fill="#fff6ea"/><path d="M74 214l26 6M72 236l26 4M226 214l-26 6M228 236l-26 4" stroke="#626d82" stroke-width="7" stroke-linecap="round"/></g>
<path d="M108 160C80 200 68 250 84 282H216C232 250 220 200 192 160z" fill="none"/>
<path d="M84 283c-24 0-26-40 0-46M216 283c24 0 26-40 0-46" fill="#8c97ab"/>
<path d="M112 214C108 240 108 256 104 268Q104 284 124 284T143 270V226M188 214C192 240 192 256 196 268Q196 284 176 284T157 270V226" fill="#8c97ab"/>
<path d="M107 263Q104 284 124 284T143 268Q124 256 107 263zM193 263Q196 284 176 284T157 268Q176 256 193 263z" fill="#fff6ea"/><path d="M119 275v7M130 275v7M170 275v7M181 275v7" stroke-width="3.5"/>
<g class="a-sock"></g><g class="a-col"></g>
<g class="hd">
<g class="ear"><path d="M84 92C74 60 74 32 82 14Q108 24 130 52z" fill="#8c97ab"/><path d="M92 72C87 54 87 42 90 32Q104 40 114 54z" fill="#ffb3c4" stroke-width="3"/></g>
<g transform="translate(300) scale(-1 1)"><g class="ear"><path d="M84 92C74 60 74 32 82 14Q108 24 130 52z" fill="#707b91"/><path d="M92 72C87 54 87 42 90 32Q104 40 114 54z" fill="#ffb3c4" stroke-width="3"/></g></g>
<path d="M80 108C80 62 112 44 150 44S220 62 220 108C220 152 190 172 150 172S80 152 80 108z" fill="#8c97ab"/>
<g clip-path="url(#hc)" stroke="none"><path d="M198 40C212 90 204 140 164 176H234V40z" fill="#707b91"/><path d="M150 96C132 108 98 122 108 152Q124 176 150 176T192 152C202 122 168 108 150 96z" fill="#fff6ea"/><path d="M150 40V72M133 42L137 66M167 42L163 66M76 118l22 4M78 136l20 0M224 118l-22 4M222 136l-20 0" stroke="#626d82" stroke-width="7" stroke-linecap="round"/></g>
<path d="M80 108C80 62 112 44 150 44S220 62 220 108C220 152 190 172 150 172S80 152 80 108z" fill="none"/>
<path d="M88 126L58 120M88 138L58 142M212 126L242 120M212 138L242 142" fill="none" stroke-width="3"/>
<g class="eyes" stroke-width="4"><ellipse cx="117" cy="104" rx="15" ry="17" fill="#c5ea6a"/><ellipse cx="183" cy="104" rx="15" ry="17" fill="#c5ea6a"/><g stroke="none"><ellipse cx="119" cy="105" rx="7" ry="13" fill="#2a1c14"/><ellipse cx="181" cy="105" rx="7" ry="13" fill="#2a1c14"/><circle cx="115" cy="98" r="4" fill="#fff"/><circle cx="177" cy="98" r="4" fill="#fff"/></g></g>
<g class="happy" fill="none" stroke-width="6"><path d="M103 108Q117 90 131 108"/><path d="M169 108Q183 90 197 108"/></g>
<path class="brow" d="M102 80Q114 72 128 80M172 70Q186 62 198 74" fill="none"/>
<path class="shut" d="M150 134V141M130 140Q139 153 150 141Q161 153 170 140" fill="none"/>
<g class="open"><path d="M130 140Q150 149 170 140Q169 166 150 166T130 140z" fill="#7c1b1b"/><path d="M139 156Q150 148 161 156Q158 166 150 166T139 156z" fill="#ff8a8a" stroke="none"/></g>
<path d="M140 124Q150 119 160 124Q158 133 150 135Q142 133 140 124z" fill="#ff8fa8" stroke-width="4"/>
<g class="a-gl"></g><g class="a-kv"></g><g class="a-bow"></g>
</g></g></g><g class="a-fr" stroke="#2a1c14" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"></g><g class="a-to"></g>`;

const kinds=[
{k:'bow',n:'Mašle',a:'mašli',b:'150 0 108 72',en:{n:'Bows',a:'a bow',v:['Red','Blue striped','Yellow with dots','Purple with a star','Green','Pink with a heart']},v:[['Červená',bow('#e23c3c','#a8241d')],['Modrá s pruhy',bow('#2f86e0','#1f62ad',LN(bS,'#fff'))],['Žlutá s puntíky',bow('#ffd23b','#d79a00',LN(bD,'#d8342b',8))],['Fialová s hvězdou',bow('#8a4fc4','#673699',star5(206,44,14))],['Zelená',bow('#48b56a','#2c8a4a',LN(bS,'#d8f3a8'))],['Růžová se srdíčkem',bow('#ff8fb3','#c92f5b',P0('M206 60Q186 46 192 36Q200 28 206 38Q212 28 220 36Q226 46 206 60z','#e23c3c','stroke-width="3"'))]]},
{k:'col',n:'Obojky',a:'obojek',b:'92 150 116 84',en:{n:'Collars',a:'a collar',v:['Red with a bell','Blue with a heart','Green with a star','Purple with a gem','Gold with a bell','Black with a heart']},v:[['Červený s rolničkou',collar('#d8342b',bell)],['Modrý se srdíčkem',collar('#2f86e0',heart('#e23c3c'),LN(cD,'#fff',7))],['Zelený s hvězdou',collar('#48b56a',star5(150,206,17))],['Fialový s drahokamem',collar('#8a4fc4',gem,LN(cD,'#ffd23b',7))],['Zlatý s rolničkou',collar('#ffc043',bell,LN(cD,'#d8342b',7))],['Černý se srdíčkem',collar('#2a2630',heart('#ff8fb3'),LN(cD,'#fff',7))]]},
{k:'sock',n:'Ponožky',a:'ponožky',b:'90 226 120 64',en:{n:'Socks',a:'socks',v:['Red striped','Blue with dots','Green striped','Yellow with dots','Purple striped','Pink with dots']},v:[['Červené s pruhy',socks('#d8342b','#fff',LN(kS,'#fff',5))],['Modré s puntíky',socks('#2f86e0','#ffd23b',LN(kD,'#ffd23b',7))],['Zelené s pruhy',socks('#48b56a','#fff',LN(kS,'#d8f3a8',5))],['Žluté s puntíky',socks('#ffd23b','#d8342b',LN(kD,'#d8342b',7))],['Fialové s pruhy',socks('#8a4fc4','#ff9d2e',LN(kS,'#ff9d2e',5))],['Růžové s puntíky',socks('#ff8fb3','#fff',LN(kD,'#fff',7))]]},
{k:'fr',n:'Kamarádi',a:'kamaráda',b:'-28 166 118 128',en:{n:'Friends',a:'a friend',v:['Mouse','Chick','Frog','Koala','Owl','Tiger']},v:[friend('Myška',animals.mouse),friend('Kuřátko',animals.chick),friend('Žabka',animals.frog),friend('Koala',animals.koala),friend('Sova',PET.owl),friend('Tygřík',PET.tiger)]},
{k:'sky',bg:1,n:'Obloha',a:'ozdobu na oblohu',b:'195 225 240 200',en:{n:'Sky',a:'something for the sky',v:['Moon','Stars','Comet','Rocket','Snowflakes','Airship']},v:[
 ['Měsíc',P0('M340 246Q262 252 262 326Q266 400 348 396Q300 376 300 322Q302 274 340 246z','#ffe89a')+star5(376,292,20)+star5(392,362,14)],
 ['Hvězdy',star5(250,300,36)+star5(332,270,28)+star5(390,330,38)+star5(312,366,26)],
 ['Kometa',P0('M356 286Q270 292 208 382Q280 344 372 344z','#ff9d2e')+P0('M356 298Q290 306 244 356Q300 334 368 334z','#ffe066','stroke="none"')+star5(372,314,46)],
 ['Raketa','<g transform="rotate(28 314 325)">'+P0('M294 380Q314 424 334 380z','#ff9d2e')+P0('M282 340L254 382L288 376zM346 340L374 382L340 376z','#d8342b')+P0('M314 230Q354 280 340 382H288Q274 280 314 230z','#fff')+P0('M314 230Q336 256 341 290H287Q292 256 314 230z','#d8342b')+'<circle cx="314" cy="322" r="16" fill="#8fe0ff"/></g>'],
 ['Vločky',flake(252,304,40)+flake(338,276,32)+flake(384,356,38)],
 ['Vzducholoď',P0('M286 366H350L340 396H296z','#a86a35')+LN('M290 366L280 344M346 366L356 344','#2a1c14',4)+P0('M392 312L430 282V342z','#6b3fb5')+'<ellipse cx="312" cy="306" rx="100" ry="46" fill="#ff8fb3"/>'+LN('M218 292Q312 268 406 292M218 320Q312 344 406 320','#fff',7)]]}];

// for multiplication and division: cushions, glasses, cat toys and parasols
const cushion=v=>{const[c,b]=[['#d23a50','#f2c230'],['#2f6fc0','#ffffff'],['#3b8a4c','#f6ead2'],['#ef7fb4','#fff0f6'],['#7a48b0','#f2c230'],['#7a48b0','#f2c230']][v],tassel=x=>[0,1].map(i=>S(cir(x,i*18-9,7),b,{w:3.5})).join('');
 return tassel(-112)+tassel(112)+S([[-108,-14,1],[-50,-22],[0,-24],[50,-22],[108,-14,1],[114,2],[108,18,1],[50,24],[0,25],[-50,24],[-108,18,1],[-114,2]],c,{in:v===2?spots([[-80,0],[-40,8],[0,14],[40,8],[80,0]],b,6):v===3?[-70,0,70].map(x=>[heartP(x,10,9),b]):v===4?[-76,-26,26,76].map(x=>[starP(x,10,10),b]):[],
 ln:v===1?[-90,-60,-30,0,30,60,90].map(x=>[[[x,-26],[x,28]],8,2,b]):v===5?RB.map((k,i)=>[[[-116,-18+i*8],[0,-22+i*9],[116,-18+i*8]],9,2,k]):v===0?[[[[-110,8],[0,14],[110,8]],4,2,b]]:[],sh:[[[-116,10],[0,17],[116,10],[116,30],[-116,30]]],w:5})};
const lens=v=>{const[f,c]=[['#2a1c14','#8fe0ff66'],['#c92f5b','#ff8fb399'],['#1f6f8f','#2a1c14cc'],['#4c9e46','#d8f3a899'],['#c98a12','#ffe06699'],['#7a48b0','']][v],
 one=x=>{const P=v===1?heartP(x,106,25):v===3?K([[x-23,86],[x+23,86],[x+23,124],[x-23,124]]):v===4?starP(x,106,31):cir(x,104,24),d=S(P,v===5?(x<150?'#ff8fb388':'#7fd0ff88'):c,{w:0})+L([...P,P[0],P[1]],5.5,2,f);return d+L([[x-12,94],[x-4,88]],4,1,'#ffffff')};
 return one(117)+one(183)+L([[140,102],[150,97],[160,102]],5.5,2,f)};
const toy=v=>{if(v===0||v===5){const c=v?'#f2c230':'#d23a50',d=v?'#c98a12':'#96201a';return L([[18,34],[40,46],[60,38],[72,48]],6,1,d)+S(cir(0,12,34),c,{ln:[[[[-30,0],[0,-10],[32,8]],4,2,d],[[[-34,14],[0,4],[30,24]],4,2,d],[[[-26,34],[-8,8],[0,-26]],4,2,d],[[[-6,48],[12,16],[14,-18]],4,2,d]],sh:[[[-38,16],[-8,38],[30,34],[0,56],[-36,44]]],w:5})+(v?S(starP(-22,-24,12),'#fff6e0',{w:3}):'')}
 if(v===1)return L([[34,30],[54,26],[66,36]],5,1,'#b07a88')+S([[-44,28,1],[-22,4],[8,-4],[36,14],[38,38],[0,44],[-32,42]],'#b9bfcc',{sh:[[[-44,34],[0,34],[40,28],[40,50],[-40,50]]],w:5})+S(cir(-8,2,12),'#ffb3c4',{w:4})+S(cir(-28,22,3.5),'#17121f',{w:0})+S(cir(-44,28,4.5),'#ff8fa8',{w:3});
 if(v===2||v===4){const c=v===2?'#4aa8e8':'#f2b42c';return S(K([[22,14],[52,-10],[46,16],[52,42]]),c,{w:5})+S([[-50,16,1],[-26,-8],[6,-10],[32,14],[6,38],[-26,38]],c,{ln:[[[[-22,-4],[-14,16],[-22,34]],3,2],[[[2,-6],[10,14],[2,34]],3,2]],hi:[[[-20,-4],[0,-6],[8,2],[-14,4]]],w:5})+S(cir(-34,10,4),'#17121f',{w:0})+(v===4?S(starP(14,-28,10),'#fff6a8',{w:3}):'')}
 return L([[-40,46],[8,-8]],7,2)+L([[-39,45],[7,-7]],3.5,2,'#a86d3a')+S([[4,-4],[2,-30],[24,-52],[46,-54,1],[44,-30],[24,-8]],'#48c0b4',{ln:[[[[4,-4],[40,-48]],3,2]],w:4.5})+S([[4,-4],[24,-6],[46,8],[52,28,1],[28,24],[8,10]],'#ef7fb4',{ln:[[[[4,-4],[46,24]],3,2]],w:4.5})};
const parasol=v=>{const[c,b]=[['#d23a50','#fff6e0'],['#2f6fc0','#a9dcf6'],['#f2c230','#ef7f2d'],['#48a85a','#f2c230'],['#24305c','#f2c230'],['#7a48b0','']][v],T=[[-72,-20,1],[-62,-58],[-30,-88],[0,-96],[30,-88],[62,-58],[72,-20,1],[48,-30],[24,-20,1],[0,-30],[-24,-20,1],[-48,-30]];
 return L([[0,-96],[0,84]],8,2)+L([[0,-94],[0,82]],4,2,'#a86d3a')+S(T,c,{in:v===5?[]:v===4?[[starP(-34,-54,11),b],[starP(2,-66,12),b],[starP(38,-50,11),b]]:v===3?spots([[-46,-46],[-18,-66],[6,-42],[34,-66],[50,-42],[-22,-38]],b,7):[[[[-24,-18,1],[-20,-60],[0,-98,1],[20,-60],[24,-18,1]],b]],ln:(v===5?RB.map((k,i)=>[[[-60+i*24,-14],[0,-98]],20,1,k]):[]).concat([[[[-24,-20],[-18,-62],[0,-96]],3,2],[[[24,-20],[18,-62],[0,-96]],3,2]]),sh:[[[-76,-14],[-50,-40],[0,-36],[60,-40],[76,-14]]],w:5.5})+S(cir(0,-100,5),'#f2c230',{w:3})};
kinds.push(
things('ku',cushion,'-126 -34 252 66',['translate(150 282)'],['Polštářky','polštářek','Červený','Modrý s pruhy','Zelený s puntíky','Růžový se srdíčky','Hvězdný','Duhový'],['Cushions','a cushion','Red','Blue striped','Green with dots','Pink with hearts','Starry','Rainbow']),
things('gl',lens,'82 66 136 76',undefined,['Brýle','brýle','Kulaté','Srdíčka','Sluneční','Hranaté','Zlaté hvězdy','Dvoubarevné'],['Glasses','a pair of glasses','Round','Hearts','Sunglasses','Square','Gold stars','Two colours']),
things('to',toy,'-58 -60 134 116',['translate(262 262) scale(.62)'],['Hračky','hračku','Klubíčko','Myška','Rybka','Pírka na tyčce','Zlatá rybka','Zlaté klubíčko'],['Toys','a toy','Ball of yarn','Mouse','Fish','Feathers on a stick','Goldfish','Golden yarn']),
things('kv',X.kv,'-50 -50 100 100',['translate(92 52) scale(.52)'],['Květiny','květinu','Kopretina','Růže','Slunečnice','Čtyřlístek','Ledová vločka','Zlatá hvězda'],['Flowers','a flower','Daisy','Rose','Sunflower','Four-leaf clover','Snowflake','Gold star']),
things('um',parasol,'-80 -110 160 200',['translate(232 128) rotate(24) scale(1.05)'],['Slunečníky','slunečník','Červený','Modrý','Žlutý','Zelený s puntíky','Noční obloha','Duhový'],['Parasols','a parasol','Red','Blue','Yellow','Green with dots','Night sky','Rainbow']),
things('kr',X.kr,'-116 -98 232 160',['translate(150 214) scale(1.22)'],['Křídla','křídla','Motýlí','Andělská','Netopýří','Dračí','Ohnivá','Duhová'],['Wings','wings','Butterfly','Angel','Bat','Dragon','Fire','Rainbow']));

export default {
id:'micka',version:3,box:'0 0 300 300',place:{up:72,w:104},figure,kinds,
serious:{world:'cat',box:'0 0 400 460',face:'96 -14 292 224',vars:[],figure:C.cat,kinds:{
bow:{b:'-62 -44 124 80',at:['translate(174 66) rotate(-24) scale(.92)'],draw:C.bow},col:{b:'152 172 168 104',draw:C.collar},sock:{b:'-40 -56 96 98',at:['translate(306 409) scale(.82)','translate(252 407) scale(.98)'],draw:C.sock},fr:{b:'-20 -40 124 148',at:['translate(-24 322) scale(1.18)'],draw:v=>pet(MF[v])},sky:{b:'-90 -90 180 180',draw:C.catSky},
ku:{at:['translate(192 434) scale(1.3)']},gl:{b:'140 80 190 80',draw:C.lens},to:{at:['translate(362 412) scale(.74)']},kv:{at:['translate(302 82) scale(.62)']},um:{at:['translate(318 176) rotate(20) scale(1.45)']},kr:{at:['translate(196 262) scale(1.4)']}}},
name:{cs:'Micka',en:'Micka'},
forms:{cs:{acc:'Micku',ins:'Mickou'}},
about:{cs:'Mazaná kočka, cesta k pelíšku',en:'A clever cat on the way to her basket'},
trail:{cs:'Cesta k pelíšku',en:'The way to the basket'},
goal:'<g stroke="#2a1c14" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M10 112Q20 60 84 60T158 112z" fill="#c9447e"/><path d="M4 112H164Q164 184 120 184H48Q4 184 4 112z" fill="#d9a05b"/><path d="M10 134H158M20 158H148M44 114V182M84 114V184M124 114V182" fill="none" stroke="#a86a35" stroke-width="6"/><path d="M4 112H164Q164 184 120 184H48Q4 184 4 112z" fill="none"/><path d="M84 52Q46 26 56 10Q70-4 84 14Q98-4 112 10Q122 26 84 52z" fill="#ff8fb3"/></g>',
deco:'<g stroke="#2a1c14" stroke-width="4" stroke-linejoin="round"><path d="M-34 0Q-48-34-22-40Q-14-64 8-52Q36-58 34-32Q48-14 34 0z" fill="var(--lawn2)"/><g fill="#fff6ea" stroke-width="3"><circle cx="-16" cy="-24" r="6"/><circle cx="8" cy="-36" r="6"/><circle cx="20" cy="-14" r="6"/></g></g>',
palettes:[
{id:'peach',name:{cs:'Broskev',en:'Peach'},vars:{...LIGHT,panel:'#fffaf4',ink:'#33203a',soft:'#ffe9d6',mute:'#73566e',sky1:'#ff9f7a',sky2:'#ffdcc2',hill:'#f4c58a',lawn:'#8cc98f',lawn2:'#5fa56b',flat:'#ffb08a',path:'#fff3d9',btn:'#a8326a',btnd:'#6f1c44'}},
{id:'mint',name:{cs:'Máta',en:'Mint'},vars:{...LIGHT,panel:'#fbfffd',ink:'#143236',soft:'#dcf3ec',mute:'#476468',sky1:'#4fc0b0',sky2:'#c5efe4',hill:'#9fdcb0',lawn:'#6fc6a0',lawn2:'#43997a',flat:'#7fd3c2',path:'#fdf2cf',btn:'#1f6f8f',btnd:'#0f4860'}},
{id:'midnight',name:{cs:'Půlnoc',en:'Midnight'},dark:true,vars:{...DARK,panel:'#221a38',ink:'#fdf1ff',soft:'#3a2f5c',mute:'#cfc2e0',sky1:'#1c1440',sky2:'#5b3f8a',hill:'#3a3a78',lawn:'#2b3564',lawn2:'#1c2348',flat:'#3b2a6b',path:'#a493c9',btn:'#ff8fb3',btnd:'#b0506f',at:'#2a1430'}}],
css:`.av-micka #app.shop #actor,.av-micka #app.end #actor{height:min(calc(100% - 84px),205px);left:2%}.av-micka #app.shop #bubble{bottom:80px}`,
music:{beat:.46,wave:'sine',notes:[330,392,494,0,440,392,330,0,294,349,440,0,392,349,294,0]},
lines:{
cs:{
hello:['Mňau. Zrovna jsem se protáhla. Počítáme?'],
lock:['Tam se ještě neprotáhnu.','Tudy cesta zatím nevede.'],
start:['Vousky nastražené. Jdeme na lov příkladů!','Tiše, tiše. Už je vidím!','Drápky schované, hlavu zapnout. Začínáme!'],
ok:['Mňam, správně!','Přesně! Skoro jako skok na parapet.','Přesně tak. Předu blahem.','Chyceno! Tenhle příklad nám neutekl.','Mňau, to bylo elegantní!','Správně. Dostaneš půlku mé ryby.'],
ok2:['A máme ho! Kočka má taky víc pokusů.','Správně! Napodruhé chutná nejlíp.','Vidíš? Vždycky dopadneme na tlapky.'],
no:['Hm, tenhle ještě utíká. Zkus ho chytit znovu.','Skoro. Mrkni na něj ještě jednou, nespěcháme.','Nevadí. Já jednou skočila vedle gauče.'],
exp:['Klubíčko se zamotalo. Rozmotáme ho spolu.','Pojď blíž, ukážu ti, kudy na to.','Pomalu a potichu, krok za krokem.'],
sim:['Tenhle je podobný jako ten před chvílí. Chytíme ho?'],
end:['Kolo je hotové. Zasloužíme si šlofíka.','Hotovo! S tebou se loví příjemně.'],
up:['Level splněn! Podívej, mám plášť. Sluší mi, viď?'],
set:['Kde se mi bude nejlíp vrnět?'],shop:['Tak co si dnes obléknu?'],
wear:['No ovšem, to jsem celá já.','Mňau! V tom mě musí vidět celá ulice.']},
en:{
hello:['Meow. I just had a good stretch. Shall we count?'],
lock:['I can\'t squeeze through there yet.','The path doesn\'t go there yet.'],
start:['Whiskers up. Let\'s hunt some sums!','Hush, hush. I can see them!','Claws in, brain on. Let\'s begin!'],
ok:['Yum, correct!','Exactly! Like a jump to the windowsill.','Just right. I\'m purring.','Got it! This one didn\'t get away.','Meow, that was elegant!','Correct. You can have half of my fish.'],
ok2:['We got it! Cats have more than one try too.','Correct! It tastes best the second time.','See? We always land on our feet.'],
no:['Hmm, this one is still running. Try to catch it again.','Almost. Look at it once more, there\'s no rush.','Never mind. I once missed the sofa.'],
exp:['The yarn got tangled. Let\'s untangle it together.','Come closer, I\'ll show you the way.','Slowly and quietly, step by step.'],
sim:['This one is like the one from before. Shall we catch it?'],
end:['Round finished. We deserve a nap.','Done! It\'s nice to hunt with you.'],
up:['Level complete! Look, I have a cape. It suits me, right?'],
set:['Where will I purr best?'],shop:['What shall I wear today?'],
wear:['Of course, this is so me.','Meow! The whole street must see me in this.']}}};
