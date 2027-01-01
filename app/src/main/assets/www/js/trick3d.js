/* Tricks with solid figures: one canvas in the scene that takes the place of the drawing for two seconds. */
import {T,build,ball,limb,toon,Figure} from './fig3d.js';
const PI=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),sm=x=>(x=cl(x),x*x*(3-2*x)),seg=(t,a,b)=>sm((t-a)/(b-a)),hill=(t,a,b)=>{const u=cl((t-a)/(b-a));return Math.sin(u*PI)},hold=(t,a,b,c,d)=>seg(t,a,b)*(1-seg(t,c,d));
let R,scene,cam,sun,sky,raf,stop,canvas;
const TALL={punta:262,micka:276,orbit:426,vichra:544},cache=new Map();
function start(el){canvas=el;R=new T.WebGLRenderer({canvas,antialias:true,alpha:true});R.setClearColor(0,0);scene=new T.Scene;cam=new T.PerspectiveCamera(18,1,10,9000);sky=new T.HemisphereLight('#ffffff','#b8a8c8',1.9);sun=new T.DirectionalLight('#ffffff',2.2);sun.position.set(-300,600,700);scene.add(sky,sun)}
/** spec: {key,id,svg,vars,wear,cape}; the same look is built only once. */
export const prepare=spec=>{if(!cache.has(spec.key)){for(const[k,p]of [...cache].slice(0,Math.max(0,cache.size-9))){cache.delete(k);p.then(f=>{if(!f.root.parent)f.dispose()})}cache.set(spec.key,build(spec.id,spec.svg,spec.vars,spec.wear,spec.cape))}return cache.get(spec.key)};
/* turning round the middle of the body, not round the feet */
const turn=(f,h,x,y,z,up=0,side=0,fwd=0)=>{const a=f.j.all,c=new T.Vector3(0,h,0);a.rotation.set(x,y,z,'YXZ');a.position.copy(c).sub(c.clone().applyEuler(a.rotation)).add(new T.Vector3(side,up,fwd))};
const rest=f=>{for(const g of Object.values(f.j)){g.rotation.set(0,0,0);g.scale.set(1,1,1)}f.j.all.position.set(0,0,0)};
const squash=(f,q)=>f.j.all.scale.set(1+q*.5,1-q,1+q*.5);
const PET=id=>id==='punta'||id==='micka';
/* wave of the limbs in a dance or a jump */
const arms=(f,id,l,r)=>{if(PET(id)){f.j.legL.rotation.x=-l*1.5;f.j.legR.rotation.x=-r*1.5}else if(id==='orbit'){f.j.armL.rotation.z=-l*2.3;f.j.armR.rotation.z=r*.5}else{f.j.armL.rotation.z=-l*1.9;f.j.armR.rotation.z=r*.7}};
const flap=(f,q)=>{if(f.j.earL){f.j.earL.rotation.z=-q;f.j.earR.rotation.z=q}if(f.j.tail)f.j.tail.rotation.z=q*.5};
const HAND=()=>{const f=new Figure(0,0,1,1),skin=toon('#ffffff');f.add('all',ball(0,0,0,13,25,25),skin);for(const[i,z]of [-18,-6,6,18].entries())f.add('all',limb([[0,-16,z],[-2,-44-(i%3?7:0),z*1.25]],7.5,7),skin);f.add('all',limb([[0,4,20],[-4,-12,38]],8,7),skin);f.add('all',limb([[0,22,0],[6,78,0]],17,20),toon('#2f86e0'));return f};
const YARN=()=>{const f=new Figure(0,0,1,1);f.add('all',ball(0,-24,0,24,24,24),toon('#ff8fa8'));for(let i=0;i<4;i++){const g=new T.TorusGeometry(23.5,1.6,6,36);g.rotateX(i*.8);g.rotateY(i*1.3);g.translate(0,24,0);f.add('all',g,toon('#c9446e'),0)}return f};
const SPARKS=()=>{const g=new T.Group(),m=new T.MeshBasicMaterial({color:'#ffd23b'}),b=new T.BoxGeometry(5,22,5);for(let i=0;i<8;i++){const s=new T.Mesh(b,m),a=i*PI/4;s.position.set(Math.cos(a)*36,Math.sin(a)*36,0);s.rotation.z=a-PI/2;g.add(s)}return g};
const ARC=()=>{const g=new T.RingGeometry(150,262,60,1,0,PI*1.15);g.rotateX(-PI/2);return new T.Mesh(g,new T.MeshBasicMaterial({color:'#bffcf6',transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}))};

/* every trick moves the joints for a time t from 0 to 1 */
const DO={
flip({f,id,h},t){const u=seg(t,.18,.74),air=hill(t,.18,.74);turn(f,h*.45,-2*PI*u,.75*hold(t,0,.15,.82,1),0,air*h*.42);squash(f,.16*hill(t,.05,.2)+.2*hill(t,.73,.88));arms(f,id,air*.8,air*.8);flap(f,air*.9);f.j.head.rotation.x=-air*.3},
dance({f,id,h},t){const e=hold(t,0,.08,.92,1),w=t*2*PI*2.5,s=Math.sin(w),j=Math.abs(Math.sin(w));turn(f,0,0,s*.75*e,-s*.13*e,j*h*.1*e);squash(f,.1*(1-j)*e);arms(f,id,Math.max(0,s)*e,Math.max(0,-s)*e);f.j.head.rotation.z=s*.22*e;flap(f,j*.5*e);if(f.j.tail)f.j.tail.rotation.y=s*.5*e;if(!PET(id)){f.j.legL.rotation.x=-Math.max(0,s)*.6*e;f.j.legR.rotation.x=-Math.max(0,-s)*.6*e}},
five(o,t){const{f,id,h,hand,sparks}=o,girl=id==='vichra',side=girl?-1:1,up=hold(t,.1,.38,.66,.9),hit=hill(t,.4,.52);turn(f,0,0,side*.85*hold(t,.02,.22,.84,1),-side*.06*up,hill(t,.34,.56)*h*.05);
 const limbJ=PET(id)?f.j.legR:girl?f.j.armL:f.j.armR;if(PET(id)){limbJ.rotation.x=-2.15*up;limbJ.rotation.z=.12*up;f.j.legL.rotation.x=-.1*up}else if(girl)limbJ.rotation.set(-2.1*up,0,-.35*up);else limbJ.rotation.set(-.5*up,0,(.35-.5*hill(t,.1,.4))*up);f.j.head.rotation.z=-side*.12*up;f.j.head.rotation.x=-.12*up;flap(f,hit*.8);
 o.root.updateWorldMatrix(true,true);const tip=new T.Vector3(...(PET(id)?[0,-62,22]:girl?[4,-92,40]:[58,34,0]));limbJ.localToWorld(tip);o.root.worldToLocal(tip);if(t<.5)o.tip=tip;const at=o.tip,far=1-hold(t,.2,.42,.58,.86),q=h/262;hand.root.scale.set(side*q*.8,q*.8,q*.8);hand.root.position.set(at.x+side*(far*h*.9+16*q-hit*6),at.y+far*h*.35-4*q,at.z+4);hand.root.rotation.set(0,0,side*-(.15+far*.5));
 sparks.visible=t>.42&&t<.62;sparks.position.set(at.x+side*6,at.y+6,at.z+40*q);sparks.scale.setScalar(q*(.6+seg(t,.42,.6)*.9))},
'own-punta'({f,h},t){const e=hold(t,0,.1,.86,1),a=seg(t,.06,.92)*PI*6;turn(f,0,0,a,-.16*e,Math.abs(Math.sin(a*2))*6*e,Math.sin(a)*34*e,(Math.cos(a)-1)*20*e);f.j.head.rotation.y=.75*e;f.j.head.rotation.z=-.15*e;f.j.tail.rotation.y=.5*e;flap(f,.8*e);f.j.legL.rotation.x=Math.sin(a*4)*.35*e;f.j.legR.rotation.x=-Math.sin(a*4)*.35*e},
'own-micka'({f,h,yarn},t){const go=seg(t,.34,.56),back=seg(t,.84,1),air=hill(t,.34,.56),wig=hold(t,.14,.18,.3,.34);turn(f,0,-.5*hill(t,.3,.48)+.35*hill(t,.44,.6),1.15*hold(t,.05,.2,.84,1),0,air*h*.42,(go-back)*h*.62);squash(f,.22*hold(t,.1,.2,.3,.36)+.12*hill(t,.55,.64));f.j.body.rotation.z=Math.sin(t*90)*.05*wig;const pat=hold(t,.58,.62,.78,.84);f.j.legR.rotation.x=(-1.2+Math.sin(t*55)*.5)*pat-air*1.2;f.j.legL.rotation.x=-air*1.2;f.j.head.rotation.x=.3*pat+.15*wig;f.j.tail.rotation.z=Math.sin(t*28)*.25;
 const inn=seg(t,0,.3),out=seg(t,.82,1),x=h*(1.9-inn*.72+out*1.2)+Math.sin(t*55)*5*pat;yarn.root.position.set(x,0,40);yarn.root.scale.setScalar(h/262);yarn.j.all.rotation.z=0;yarn.spin=-(x/24);yarn.j.all.position.y=0;yarn.j.all.rotation.y=yarn.spin},
'own-vichra'({f,h,arc},t){const wind=hold(t,.04,.24,.26,.34),sp=seg(t,.28,.6),out=hold(t,.2,.32,.72,.94);turn(f,0,0,.9*wind-2*PI*sp,0,hill(t,.3,.56)*h*.1);squash(f,.1*hill(t,.1,.28)+.08*hill(t,.56,.7));f.j.armR.rotation.set(0,0,-1.45*out);f.j.armL.rotation.z=-.7*out;f.j.legL.rotation.z=-.3*out;f.j.legR.rotation.z=.3*out;f.j.tail.rotation.z=-.5*hold(t,.3,.4,.6,.8);arc.visible=t>.3&&t<.78;arc.position.set(0,h*.45,0);arc.rotation.set(.14,-2*PI*sp+.2,.1);arc.material.opacity=.75*hold(t,.3,.4,.56,.76)},
'own-orbit'({f,id,h},t){const e=hold(t,0,.1,.9,1),b=Math.sin(t*2*PI*4);turn(f,0,0,Math.sin(t*2*PI)*.5*e,0,Math.abs(b)*h*.03*e);f.j.head.rotation.y=seg(t,.15,.85)*PI*4;f.j.head.position.y=f.j.head.home+hold(t,.1,.2,.8,.9)*22;f.j.armL.rotation.z=-(1.7+b*.5)*e;f.j.armR.rotation.z=(-.3+b*.5)*e;f.j.legL.rotation.x=-Math.max(0,b)*.4*e;f.j.legR.rotation.x=-Math.max(0,-b)*.4*e;sun.color.setHSL(t*3%1,.95*e,1-.38*e)},
stars({f,id,h},t){const air=hill(t,.16,.5)+hill(t,.56,.86)*.7;turn(f,0,0,seg(t,.16,.5)*2*PI+.4*hill(t,.56,.86),0,air*h*.3);squash(f,.14*(hill(t,.04,.17)+hill(t,.49,.57)+hill(t,.85,.96)));arms(f,id,cl(air),cl(air));flap(f,air*.8);if(!PET(id)){f.j.legL.rotation.z=-air*.3;f.j.legR.rotation.z=air*.3}f.j.head.rotation.x=-.25*cl(air)},
team({f,id,h,mates},t){const e=hold(t,.1,.2,.9,1),j=Math.abs(Math.sin(t*2*PI*2));turn(f,0,0,.5*e,0,j*h*.1*e);arms(f,id,j*e,j*e);flap(f,j*.6*e);
 mates.forEach((m,i)=>{const d=i*.05,inn=seg(t,d,.3+d),out=seg(t,.78+d*.5,.97),p=t*2*PI*3+i*1.3,hop=Math.abs(Math.sin(p));m.root.position.x=m.x+(1-inn+out)*m.far;turn(m.f,0,0,-1.25*(1-inn)+1.25*out+Math.sin(p)*.25*inn*(1-out),0,hop*h*.16);squash(m.f,.1*(1-hop));arms(m.f,id,hop,hop);flap(m.f,hop*.7)})}};
/* the joy jump of the celebration, needs no trick */
const cheer=({f,id,h},t)=>{const air=hill(t,.15,.85);turn(f,0,0,0,0,air*h*.3);squash(f,.14*(hill(t,0,.2)+hill(t,.82,1)));arms(f,id,cl(air*1.3),cl(air*1.3));flap(f,air*.8);f.j.head.rotation.x=-.2*air;if(!PET(id)){f.j.legL.rotation.z=-air*.25;f.j.legR.rotation.z=air*.25}};
/* places side by side: [across, 1 = back row] */
const ROWS=[[[0,0]],[[-.5,0],[.5,0]],[[0,0],[-1,0],[1,0]],[[0,0],[-1,0],[1,0],[-.5,1]],[[0,0],[-1,0],[1,0],[-.5,1],[.5,1]]];
/** The whole party celebrates until the returned function is called: it runs in, dances, does a wave and ends with jumps.
    tricks = what the party has learnt; only those appear in the wave, otherwise everybody just jumps. */
export async function party(el,specs,at,tricks,ended){
 if(!R)start(el);const figs=[];for(const s of specs)figs.push(await prepare(s));if(stop)stop();const id=specs[0].id,h=TALL[id],wide=id==='vichra'?235:id==='orbit'?265:225,W=at.w,H=at.h,n=figs.length,line=W/H>1.1;
 R.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2.6e6/(W*H))));R.setSize(W,H,false);const D=H/2/Math.tan(9*PI/180);cam.aspect=W/H;cam.near=D/8;cam.far=D*4;cam.position.set(W/2,H/2,D);cam.lookAt(W/2,H/2,0);cam.updateProjectionMatrix();
 const rows=line?figs.map((_,i)=>[(i%2?-1:1)*Math.ceil(i/2)+(n%2?0:.5),0]):ROWS[n-1],across=Math.max(1,...rows.map(r=>Math.abs(r[0])*2+1)),k=Math.min(W*.96/across/wide,H*(rows.some(r=>r[1])?.235:.29)/h),solo=tricks.filter(x=>/^(flip|dance|stars)$/.test(x));
 const all=new T.Group();scene.add(all);const crew=figs.map((f,i)=>{const[x,b]=rows[i],r=new T.Group();r.add(f.root);f.root.position.set(0,0,0);f.root.rotation.set(0,0,0);f.root.scale.setScalar(1);rest(f);f.j.head.home??=f.j.head.position.y;f.j.head.position.y=f.j.head.home;r.scale.setScalar(k*(b?.84:1));all.add(r);return{f,id,h,r,x:W/2+x*wide*k,y:Math.max(H*.13,at.foot||0)+(b?h*k*.62:0),z:b?-250*k:0,from:x<0||!x&&i%2?-1:1,i}});
 const t0=performance.now();let over=false;const finish=()=>{if(over)return;over=true;cancelAnimationFrame(raf);stop=null;for(const c of crew)c.f.root.removeFromParent();all.removeFromParent();R.clear();canvas.style.visibility='hidden';ended?.()};
 const frame=now=>{const s=Math.max(0,now-t0)/1000;for(const c of crew){const{f,i}=c;rest(f);const come=seg(s,i*.12,.8+i*.12);c.r.position.set(c.x+(1-come)*c.from*W*.75,c.y,c.z);
   if(come<1){const p=s*PI*4;turn(f,0,0,-c.from*1.15*(1-seg(s,.55+i*.12,.8+i*.12)),0,Math.abs(Math.sin(p))*h*.13);arms(f,id,Math.max(0,Math.sin(p)),Math.max(0,-Math.sin(p)));flap(f,Math.abs(Math.sin(p))*.6)}
   else if(s<3.9){if(s>1.4)DO.dance(c,(s-1.4)/2.5)}
   else if(s<5.9){const u=(s-3.9-i*.13)/1.4;if(u>0&&u<1)(solo.length?DO[solo[i%solo.length]]:cheer)(c,u)}
   else cheer(c,(s-5.9)%1.15/1.15)}
  R.render(scene,cam);raf=requestAnimationFrame(frame)};
 canvas.style.visibility='visible';stop=finish;frame(t0);return finish}
export const LONG={five:2100,'own-micka':2700,'own-punta':2000,team:2600,'own-orbit':2300,'own-vichra':1800};

/** Plays a trick. at: {w,h} of the scene and the drawing it replaces {x,y,k} = ground point and scale; full = the figure is already whole. Returns a function that ends it. */
export async function play(el,trick,specs,at,ended){
 if(!R)start(el);const figs=await Promise.all(specs.map(prepare));if(stop)stop();const[f,...others]=figs,id=specs[0].id,h=TALL[id],W=at.w,H=at.h;
 R.setPixelRatio(Math.min(2,devicePixelRatio));R.setSize(W,H,false);const D=H/2/Math.tan(9*PI/180);cam.aspect=W/H;cam.near=D/8;cam.far=D*4;cam.position.set(W/2,H/2,D);cam.lookAt(W/2,H/2,0);cam.updateProjectionMatrix();
 // room above for a jump and at the sides for a turn
 const k=at.full?Math.min(at.k,H*.7/h):Math.min(H*.66/h,W*.3/(id==='orbit'?270:id==='vichra'?300:210)),goal={x:Math.max(k*130,Math.min(at.x,W*(at.full?.3:.25))),y:at.full?at.y:Math.max(10,H*.05),k};
 const o={f,id,h,root:new T.Group()},extra=[];scene.add(o.root);o.root.add(f.root);f.root.position.set(0,0,0);f.root.scale.setScalar(1);f.root.rotation.set(0,0,0);for(const x of figs){rest(x);x.j.head.home??=x.j.head.position.y;x.j.head.position.y=x.j.head.home}
 if(trick==='five'){o.hand=HAND();o.sparks=SPARKS();o.root.add(o.hand.root,o.sparks);extra.push(o.hand)}
 if(trick==='own-micka'){o.yarn=YARN();o.root.add(o.yarn.root);extra.push(o.yarn)}
 if(trick==='own-vichra'){o.arc=ARC();o.root.add(o.arc)}
 if(trick==='team'){const n=others.length,mk=Math.min(.72,(W*.64/k)/(n*(id==='vichra'?215:id==='orbit'?235:175)));o.mates=others.map((g,i)=>{const r=new T.Group();r.add(g.root);g.root.position.set(0,0,0);g.root.scale.setScalar(1);r.scale.setScalar(mk);const x=(W*.36-goal.x+(W*.64)*(i+.5)/n)/k;r.position.set(x,0,-40+i%2*50);o.root.add(r);return{f:g,root:r,x,far:W/k}})}
 const ms=LONG[trick]||1700,from={x:at.x,y:at.y,k:at.k},t0=performance.now();let over=false;
 const finish=()=>{if(over)return;over=true;cancelAnimationFrame(raf);stop=null;for(const x of figs)x.root.removeFromParent();extra.forEach(x=>x.dispose());o.root.removeFromParent();sun.color.set('#ffffff');R.clear();canvas.style.visibility='hidden';ended()};
 const frame=now=>{const t=Math.max(0,now-t0)/ms;if(t>=1)return finish();const g=at.full&&goal.k===from.k&&goal.x===from.x?0:hold(t,0,.14,.88,1),m=(a,b)=>a+(b-a)*g;o.root.position.set(m(from.x,goal.x),m(from.y,goal.y),0);o.root.scale.setScalar(m(from.k,goal.k));for(const x of figs)rest(x);DO[trick](o,t);R.render(scene,cam);raf=requestAnimationFrame(frame)};
 canvas.style.visibility='visible';stop=finish;frame(t0);return finish}
