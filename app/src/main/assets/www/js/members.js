/* The party: who can join each avatar. Saved data holds the positions of members, names and tricks, so only add to the ends of these lists. */
const nm=(n,acc,ins)=>({n,acc:acc||(n.endsWith('a')?n.slice(0,-1)+'u':n.endsWith('ek')?n.slice(0,-2)+'ka':n+'a'),ins:ins||(n.endsWith('a')?n.slice(0,-1)+'ou':n.endsWith('ek')?n.slice(0,-2)+'kem':n+'em')});
/* Czech names with their cases, English names stay the same */
const cz=(...a)=>a.map(x=>Array.isArray(x)?nm(...x):nm(x)),names=(...a)=>a.map(n=>({n,acc:n,ins:n}));
/* nature, what the child reads, then what the member says: hello, two right answers, a mistake, putting an item on */
const lines=a=>a.map(([n,d,hello,ok,ok2,no,wear])=>({n,d,say:{hello:[hello],ok:[ok,ok2],no:[no],wear:[wear]}}));
export const mix=(c,d,q)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-q)+parseInt(d.slice(i,i+2),16)*q).toString(16).padStart(2,'0')).join('');
const robe=(h,h2,tip,coat,coat2,lin,eye,k,k2)=>({h,h2,tip,coat,coat2,lin,eye,k,k2,pant:mix(coat,'#ffffff',.18)});
/** v: size k and colours c of a member, see ROLE in party.js; text: names and lines by language. */
export const PARTY={
punta:{v:[
 {k:1,c:{m:'#f0cf8a',s:'#d3a85c',e:'#c08a45',l:'#fff8e6',c:'#2f86e0'}},
 {k:0.92,c:{m:'#9aa3ad',s:'#76808c',e:'#565f6b',l:'#f4f6f8',c:'#ff9d2e'}},
 {k:1.06,c:{m:'#7a4a2c',s:'#5a3219',e:'#3d2012',l:'#e9c9a0',c:'#48b56a'}},
 {k:0.96,c:{m:'#4a4955',s:'#32313b',e:'#26252d',l:'#f0b878',c:'#ffd23b'}},
 {k:0.94,c:{m:'#d65a2e',s:'#a83e1a',e:'#7c2a10',l:'#ffffff',c:'#8a4fc4'}},
 {k:0.86,c:{m:'#f3f0ea',s:'#d6d0c6',e:'#33313a',l:'#ffffff',c:'#e23c3c'}}],
 text:{cs:{title:'Punťova parta',first:'Založil partu.',up:'Level je splněný! Celá parta štěká radostí!',
  names:cz('Flíček','Bublina','Rafík','Knedlík','Ťapka','Šmudla','Ferda','Kulička','Bobík',['Kvído','Kvída','Kvídem']),v:lines([
  ['Ospalec','Nejradši spí, ale na příklady se vzbudí.','Uááá… Je čas počítat?','Chrr… správně! Ani spánek nás nezastaví.','Přesně. Za to si dáme šlofíka.','Mně se ještě klíží oči. Mrkni na to znovu.','Je to měkké jako pelíšek!'],
  ['Popleta','Plete si čepici s ponožkou. Čísla ne.','Ahoj! Nebo nashle? Ne, ahoj!','Správně! A kde mám vlastně ocas?','Přesně! Tentokrát se nic nepopletlo!','Ups. To se mi taky stává. Zkusíme to znovu?','Nosí se to na hlavě, nebo na tlapce?'],
  ['Mlsoun','Za správný výsledek by chtěl piškot.','Necítíš tu piškoty? Já ano!','Mňam, to je výsledek k nakousnutí!','Správně! Jeden piškot pro tebe, dva pro mě.','Tohle ještě není upečené. Zkus to znovu.','Hezké! Ale k snědku to asi není.'],
  ['Závodník','Všude je první. Na příklady si ale čas nechá.','Připravit, pozor… počítáme!','Cíl! Zlatá medaile!','Trefa! Jedno kolečko kolem boudy!','Falešný start. Ještě jednou, v klidu.','V tom poběžím jako vítr!'],
  ['Vtipálek','Má vtip na každé číslo.','Znáš vtip o nule? Nic moc!','Hahaf! Správně!','Přesně! A teď se zasměj i ty.','Tohle byl vtip, že? Zkus to ještě jednou.','Vypadám vtipně? Výborně!'],
  ['Strašpytel','Bojí se bouřky, ale s partou je odvážný.','Jsi tady? Uf, už se nebojím.','Správně! S tebou se nebojím ničeho.','Uf, zvládli jsme to! Přesně!','Neboj. Já se taky nebojím. Skoro. Ještě jednou.','V tom se cítím o kousek odvážněji.']])},
 en:{title:"Punťa's party",first:'Started the party.',up:'Level complete! The whole party is barking with joy!',
  names:names('Spotty','Bubbles','Rusty','Dumpling','Paws','Scruffy','Freddie','Pompom','Bobby','Barkley'),v:lines([
  ['Sleepyhead','Loves sleeping most, but wakes up for sums.','Yaaawn… Time to count?','Zzz… correct! Not even sleep can stop us.','Exactly. We have earned a nap.','My eyes are still half shut. Look at it again.','It is as soft as my bed!'],
  ['Muddler','Mixes up a hat and a sock. Never the numbers.','Hello! Or goodbye? No, hello!','Correct! And where did my tail go?','Exactly! No mix-up this time!','Oops. That happens to me too. Shall we try again?','Does it go on the head or on a paw?'],
  ['Sweet tooth','Would like a biscuit for every right answer.','Can you smell biscuits? I can!','Yum, what a tasty answer!','Correct! One biscuit for you, two for me.','This one is not baked yet. Try again.','Nice! But probably not for eating.'],
  ['Racer','Always first. But takes time over sums.','Ready, steady… count!','Finish line! A gold medal!','Bullseye! One lap around the kennel!','False start. Once more, nice and calm.','I will run like the wind in this!'],
  ['Joker','Has a joke for every number.','Know the joke about zero? Nothing to it!','Ha-ha-woof! Correct!','Exactly! And now you laugh too.','That was a joke, right? Try once more.','Do I look funny? Excellent!'],
  ['Scaredy-dog','Afraid of storms, but brave with the party.','Are you here? Phew, I feel safe now.','Correct! With you I fear nothing.','Phew, we did it! Exactly!',"Don't worry, I'm not scared either. Almost.",'I feel a little braver in this.']])}}},
micka:{v:[
 {k:1.05,c:{m:'#f0a04b',s:'#cc7426',l:'#fff3dc',e:'#8fd06a'}},
 {k:1,c:{m:'#4a4759',s:'#302e3c',l:'#e8e4f0',e:'#ffd23b'}},
 {k:0.96,c:{m:'#ead9bd',s:'#9a7856',l:'#fffaf0',e:'#6fc3f2'}},
 {k:1.08,c:{m:'#a8764a',s:'#6f4526',l:'#fbe9cf',e:'#c5ea6a'}},
 {k:0.9,c:{m:'#fbf6ee',s:'#e58a3c',l:'#ffffff',e:'#7fd0c0'}},
 {k:1,c:{m:'#6f86b8',s:'#46598c',l:'#e6eefc',e:'#ffb347'}}],
 text:{cs:{title:'Miččina parta',first:'Založila partu.',up:'Level je splněný! Celá parta přede!',
  names:cz('Mourek','Packa','Sušenka','Vločka','Fousek','Mína','Tygřík','Ponožka','Macek','Čičinka'),v:lines([
  ['Spáč','Spí osmnáct hodin denně. Zbytek počítá.','Mňááá. Ještě pět minut…','Správně. To se mi snad jen zdá!','Přesně. Můžu zase zavřít oči?','Asi ještě spíme oba. Zkus to znovu.','Hřeje to. Hned usnu.'],
  ['Lovec','V noci loví stíny, ve dne příklady.','Pst. Slyším šustit příklady.','Chycený! Ani necekl.','Přesný skok. Přesný výsledek.','Utekl o kousek. Připlížíme se znovu.','V tom mě nikdo neuslyší.'],
  ['Parádník','Než vyrazí, třikrát se učeše.','Ještě kožíšek. Tak, můžeme.','Krásně! Skoro jako já.','Správně, a s jakou elegancí!','Jeden chloupek vedle. Uhlaď to.','No konečně něco na úrovni!'],
  ['Mlsoun','Počítá hlavně rybičky.','Kolik rybiček spočítáme?','Mňam, správně! Rybička pro každého!','Přesně! Výsledek na talíři.','Tahle rybka vyklouzla. Zkus to znovu.','Má to kapsu na pamlsky?'],
  ['Popleta','Honí vlastní ocas a diví se, kdo to je.','Mňau! Nebo haf? Ne, mňau!','Správně! A klubíčko je kde?','Přesně! To mám z toho radost!','Zamotalo se to. Rozmotáme to znovu?','Kudy se do toho leze?'],
  ['Mudrc','Přečte každou knihu, na které si lehne.','Dobrý den na přemýšlení.','Správně. Přesně tak se to píše v knihách.','Moudrá odpověď.','Zajímavá myšlenka. Zkus ještě jednu.','Slušivé a praktické.']])},
 en:{title:"Micka's party",first:'Started the party.',up:'Level complete! The whole party is purring!',
  names:names('Stripes','Mittens','Cookie','Snowflake','Whiskers','Minnie','Tiger','Socks','Tom','Kitty'),v:lines([
  ['Dozer','Sleeps eighteen hours a day. Counts the rest.','Meeow. Five more minutes…','Correct. I must be dreaming!','Exactly. May I close my eyes again?','We must both be asleep. Try again.','So warm. I will be asleep in a second.'],
  ['Hunter','Hunts shadows at night and sums by day.','Shh. I can hear sums rustling.','Caught! It never made a sound.','A perfect leap. A perfect answer.','It slipped away a little. Let us creep up again.','Nobody will hear me in this.'],
  ['Dandy','Combs three times before going out.','Just my fur. There, we can go.','Beautiful! Almost like me.','Correct, and so elegant!','One hair out of place. Smooth it down.','Finally something with style!'],
  ['Sweet tooth','Mostly counts fish.','How many fish shall we count?','Yum, correct! A fish for everyone!','Exactly! The answer is on the plate.','That fish slipped away. Try again.','Does it have a pocket for treats?'],
  ['Muddler','Chases its own tail and wonders who it is.','Meow! Or woof? No, meow!','Correct! And where is the yarn?','Exactly! That makes me happy!','It got tangled. Shall we untangle it again?','Which way do I climb into this?'],
  ['Scholar','Reads every book it lies down on.','A good day for thinking.','Correct. That is just how the books say it.','A wise answer.','An interesting idea. Try one more.','Smart and practical.']])}}},
vichra:{v:[
 {k:1,c:robe('#5a2f8a','#8d5cc4','#ff6fa8','#2f284a','#1f1a34','#ff6fa8','#c05cff','#f6cfae','#dfa684')},
 {k:1.02,c:robe('#aebfd6','#e6eefa','#5a7fe0','#22386e','#152550','#b9dcff','#3f8cff','#fbe0cc','#e0b49c')},
 {k:0.95,c:robe('#d8503c','#f28a5c','#ffd23b','#6a2434','#481522','#ffd23b','#48a35a','#f8d4b8','#e0a888')},
 {k:0.97,c:robe('#26232e','#4a4658','#9be27a','#1f4a3a','#143228','#9be27a','#6fbf4a','#b97a50','#955a36')},
 {k:1.05,c:robe('#d9a93c','#f6dc86','#fff1c0','#e9e2d4','#c4b9a4','#b8322e','#8a5a20','#f6cfae','#dfa684')},
 {k:0.93,c:robe('#e07aa8','#f8b4d0','#7fd8e8','#4a5a8c','#344070','#f8d0e0','#5aa0d8','#8a5638','#6b3f28')}],
 text:{cs:{title:'Vichřina parta',first:'Založila partu.',up:'Level splněn. Celá parta zvedá meče!',
  names:cz('Bouřka',['Jiskřice','Jiskřici','Jiskřicí'],'Mlha','Havrana','Zora','Ledna','Luna','Vlna','Runa','Hvězdana'),v:lines([
  ['Bouřlivá','Nejdřív skočí, potom se rozhlédne.','Na co čekáme? Jdeme!','Bum! Přímý zásah!','Ano! Další! Kde je další?','Moc zbrkle. To znám. Ještě jednou.','V tom prorazím i mraky!'],
  ['Tichá','Mluví málo. Vidí všechno.','…Začneme?','Správně.','Hm. Hezky.','Podívej se pozorněji.','Dobré. Nešustí to.'],
  ['Veselá','Směje se i uprostřed bouřky.','Ahoj! Dneska to bude zábava!','Hahá! Ten příklad se ani nebránil!','Paráda! Plácneme si!','Ále, to nic. Ještě jednou a s úsměvem!','Podívej, jak se to točí!'],
  ['Zvědavá','Ptá se proč, dokud to nezjistí.','Co se dneska dozvíme?','Správně! A víš, že to jde i pozpátku?','Přesně. Zapisuju si to.','Zajímavé. Kde se to rozešlo? Zkus to znovu.','Z čeho je to asi vyrobené?'],
  ['Přísná','Trénuje každý den a na partu dá pozor.','Postoj rovný. Začínáme.','Výborně. Čistá technika.','Tak se to dělá.','Zpátky do postoje. Ještě jednou.','Sedí přesně. Tak to má být.'],
  ['Zasněná','Hledá v mracích tvary a v číslech příběhy.','Ten mrak vypadá jako osmička.','Správně. Jako ve snu.','Krásné číslo. A přesné!','Číslo se schovalo za mrak. Zkus to znovu.','Připadám si jako z pohádky.']])},
 en:{title:"Vichra's party",first:'Started the party.',up:'Level complete. The whole party raises its swords!',
  names:names('Tempest','Sparkle','Misty','Raven','Dawn','Frost','Luna','Wave','Rune','Stella'),v:lines([
  ['Stormy','Jumps first and looks around later.','What are we waiting for? Let us go!','Boom! A direct hit!','Yes! Next! Where is the next one?','Too hasty. I know that feeling. Once more.','In this I can break through clouds!'],
  ['Quiet','Says little. Sees everything.','…Shall we begin?','Correct.','Hm. Nice.','Look more closely.','Good. It makes no noise.'],
  ['Cheerful','Laughs even in the middle of a storm.','Hi! Today is going to be fun!','Ha! That sum did not even fight back!','Great! High five!','Oh, never mind. Once more, with a smile!','Look how it spins!'],
  ['Curious','Keeps asking why until the answer comes.','What shall we find out today?','Correct! Did you know it works backwards too?','Exactly. I am writing that down.','Interesting. Where did it go apart? Try again.','What could it be made of?'],
  ['Strict','Trains every day and looks after the party.','Stand straight. We begin.','Excellent. Clean technique.','That is how it is done.','Back to your stance. Once more.','A perfect fit. As it should be.'],
  ['Dreamy','Sees shapes in clouds and stories in numbers.','That cloud looks like an eight.','Correct. Like in a dream.','A beautiful number. And the right one!','The number hid behind a cloud. Try again.','I feel like in a fairy tale.']])}}},
orbit:{v:[
 {k:0.94,c:{b:'#ffe08a',a:'#2f86e0',g:'#7dffb0'}},
 {k:0.98,c:{b:'#c9b3ff',a:'#ff6fb5',g:'#ffd9f5'}},
 {k:1.03,c:{b:'#9fd8a8',a:'#8a5a2c',g:'#fff27a'}},
 {k:1.07,c:{b:'#65708a',a:'#ffd23b',g:'#ff8a70'}},
 {k:1,c:{b:'#ffc4b0',a:'#c8342c',g:'#aef3ff'}},
 {k:0.96,c:{b:'#4a58a0',a:'#e8c24a',g:'#fff6b0'}}],
 text:{cs:{title:'Orbitova parta',first:'Založil partu.',up:'Level splněn! Celá posádka bliká radostí!',
  names:cz('Šroubek','Pixel','Jiskra','Cvak','Kometa','Matička','Bajt','Vrtulka','Bublík','Laser'),v:lines([
  ['Popleta','Občas si splete pravou a levou anténu.','Bop bip! Tedy bip bop!','Správně! Chyba nenalezena!','Přesně! Kde mám levou ruku?','Zkrat! To nic. Zkus to znovu.','Patří to dopředu, nebo dozadu?'],
  ['Zpěvák','Každý výsledek zazpívá.','Bip-bí-bip! Ladím na příklady.','Tadá! Správný tón!','Bip-bí-bip! Přesně!','Trochu falešně. Zazpíváme to znovu.','V tom budu na pódiu zářit!'],
  ['Opravář','Opraví všechno kromě vlastního kolena.','Nářadí připravené. Co spravíme?','Sedí! Ani šroubek nechybí.','Dotaženo. Správně!','Něco tu drhne. Dotáhni to ještě jednou.','Přišroubováno. Drží to!'],
  ['Hlídač','Hlídá raketu a občas i svačinu.','Stůj! Kdo tam? Aha, to jsi ty.','Kontrola v pořádku. Správně!','Povoleno. Další příklad může projít.','Kontrola neprošla. Zkus to znovu.','Nový díl zapsán do služební knihy.'],
  ['Kuchař','Míchá čísla jako polévku.','Dnes vaříme příklady!','Výborná chuť! Správně!','Přesně podle receptu!','Chybí tomu špetka. Ochutnej znovu.','Hodí se mi to k zástěře.'],
  ['Hvězdář','Zná jména všech hvězd. Skoro všech.','Hvězdy dnes přejí počítání.','Nová hvězda objevena! Správně!','Přesně. Zakresluji do mapy.','Mrak před dalekohledem. Zkus to znovu.','Blýská se to jako Večernice.']])},
 en:{title:"Orbit's party",first:'Started the party.',up:'Level complete! The whole crew is blinking with joy!',
  names:names('Screw','Pixel','Spark','Click','Comet','Bolt','Byte','Rotor','Bubble','Laser'),v:lines([
  ['Muddler','Sometimes mixes up the left and right antenna.','Bop beep! I mean beep bop!','Correct! No error found!','Exactly! Where is my left hand?','Short circuit! Never mind. Try again.','Does it go at the front or at the back?'],
  ['Singer','Sings every answer.','Beep-bee-beep! Tuning in to sums.','Ta-da! The right note!','Beep-bee-beep! Exactly!','A little off key. Let us sing it again.','I will shine on stage in this!'],
  ['Mechanic','Fixes everything except its own knee.','Tools ready. What shall we fix?','It fits! Not a screw missing.','Tightened. Correct!','Something is grinding here. Tighten it once more.','Screwed on. It holds!'],
  ['Guard','Guards the rocket and sometimes the snacks.','Halt! Who goes there? Oh, it is you.','Check complete. Correct!','Approved. The next question may pass.','The check failed. Try again.','New part entered in the logbook.'],
  ['Cook','Stirs numbers like soup.','Today we are cooking sums!','Delicious! Correct!','Exactly by the recipe!','It needs a pinch of something. Taste it again.','It goes well with my apron.'],
  ['Stargazer','Knows the names of all the stars. Nearly all.','The stars are good for counting today.','A new star discovered! Correct!','Exactly. I am drawing it on the map.','A cloud in front of the telescope. Try again.','It twinkles like the evening star.']])}}}};
