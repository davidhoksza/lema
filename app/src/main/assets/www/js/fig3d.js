/* Solid figures for the tricks. Shapes are measured from the front drawing of the avatar (same units, y goes down there), the face and the clothes are taken from the drawing itself. */
import * as T from './three/three.js';
import {SVGLoader} from './three/SVGLoader.js';
import {TessellateModifier} from './three/TessellateModifier.js';
import {RoundedBoxGeometry} from './three/RoundedBoxGeometry.js';
import {mergeVertices} from './three/BufferGeometryUtils.js';
const INK='#2a1c14';
const ramp=(()=>{const t=new T.DataTexture(new Uint8Array([150,150,150,255,218,218,218,255,255,255,255,255]),3,1);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();
const solid=new Map(),toon=c=>{if(!solid.has(c))solid.set(c,new T.MeshToonMaterial({color:c,gradientMap:ramp}));return solid.get(c)};
/* the dark contour: the same shape a little larger, seen from inside */
const inks={};const ink=w=>inks[w]??=(()=>{const m=new T.MeshBasicMaterial({color:INK,side:T.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+normal*${w.toFixed(1)};`)};m.customProgramCacheKey=()=>'ink'+w;return m})();

/** Draws a piece of SVG to a texture over a background colour. */
const picture=(svg,w,h,bg)=>{const c=document.createElement('canvas'),k=2.5;c.width=w*k;c.height=h*k;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 const ready=new Promise(r=>{const i=new Image();i.onload=()=>{x.drawImage(i,0,0,c.width,c.height);t.needsUpdate=true;r()};i.onerror=()=>r();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w*k}" height="${h*k}" viewBox="0 0 ${w} ${h}">${svg}</svg>`)});
 return{map:t,ready}};

class Figure{
 constructor(cx,gy,w,h){Object.assign(this,{cx,gy,w,h,wait:[],own:[]});this.root=new T.Group();this.j={};this.joint('ground',cx,gy,0,this.root);this.joint('all',cx,gy,0,this.root)}
 joint(n,x,y,z,parent){const g=new T.Group();parent=typeof parent==='string'?this.j[parent]:parent;const p=parent.at||[this.cx,this.gy,0];g.at=[x,y,z];g.position.set(x-p[0],p[1]-y,z-p[2]);parent.add(g);this.j[n]=g;return g}
 /* g is in drawing coordinates with y up (0 at the top of the drawing); it is moved under its joint */
 add(j,g,mat,line=2.4){const p=this.j[j];g.translate(-p.at[0],p.at[1],-p.at[2]);const m=new T.Mesh(g,mat);this.own.push(g);
  if(line){const s=g.clone();for(const k of ['uv','color'])s.deleteAttribute(k);if(!g.userData.smooth)s.deleteAttribute('normal');const q=mergeVertices(s,.05);if(!g.userData.smooth)q.computeVertexNormals();this.own.push(q);p.add(new T.Mesh(q,ink(line)))}
  p.add(m);return m}
 /** The drawing projected from the front on a shape; the back keeps the plain colour. */
 print(j,g,svg,bg,line){const t=picture(svg,this.w,this.h,bg);this.wait.push(t.ready);this.own.push(t.map);const n=g.index?g.toNonIndexed():g,p=n.attributes.position,uv=new Float32Array(p.count*2),a=new T.Vector3,b=new T.Vector3,c=new T.Vector3;
  for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);const back=b.cross(c).z<=0;for(let k=i;k<i+3;k++){uv[k*2]=back?.002:p.getX(k)/this.w;uv[k*2+1]=back?.998:1+p.getY(k)/this.h}}
  n.setAttribute('uv',new T.BufferAttribute(uv,2));n.userData.smooth=true;const m=new T.MeshToonMaterial({map:t.map,gradientMap:ramp});this.own.push(m);return this.add(j,n,m,line)}
 dispose(){this.own.forEach(x=>x.dispose());this.root.removeFromParent()}}
const smooth=g=>{g.userData.smooth=true;return g};
const ball=(x,y,z,rx,ry,rz,rot=0)=>{const g=new T.SphereGeometry(1,36,26);g.scale(rx,ry,rz??rx);if(rot)g.rotateZ(rot);g.translate(x,-y,z);return smooth(g)};
const box=(x,y,z,w,h,d,r)=>{const g=new RoundedBoxGeometry(w,h,d,5,r);g.translate(x,-y,z);return smooth(g)};
/* a body turned on a lathe: points [radius, y] from the top down */
const turned=(x,z,pts,flat=1)=>{const c=new T.SplineCurve(pts.map(([r,y])=>new T.Vector2(r,-y))).getPoints(40).map(v=>(v.x=Math.max(0,v.x),v)).reverse(),g=new T.LatheGeometry(c,40);g.scale(1,1,flat);g.translate(x,0,z);return smooth(g)};
/* a limb along points [x, y, z] that gets thicker or thinner from a to b */
const limb=(pts,a,b=a)=>{const c=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(x,-y,z))),n=18,g=new T.TubeGeometry(c,n,1,14),p=g.attributes.position,q=new T.Vector3,o=new T.Vector3;
 for(let i=0;i<=n;i++){c.getPointAt(i/n,o);const t=i/n,e=Math.min(1,Math.sqrt(Math.max(0,1-Math.pow(1-Math.min(t,1-t)*7,2)))||0),end=t<1/7||t>6/7?Math.max(.02,e):1,r=(a+(b-a)*t)*end;for(let k=0;k<=14;k++){const m=i*15+k;q.fromBufferAttribute(p,m).sub(o).multiplyScalar(r).add(o);p.setXYZ(m,q.x,q.y,q.z)}}return smooth(g)};
const ring=(x,y,z,r,t,flat=1,tilt=0)=>{const g=new T.TorusGeometry(r,t,10,40);g.rotateX(Math.PI/2+tilt);g.scale(1,1,flat);g.translate(x,-y,z);return smooth(g)};

/* ---- flat drawings given thickness: clothes, wings, hair, a sword ---- */
const loader=new SVGLoader;
const scaleOf=n=>{let k=1;for(;n?.getAttribute;n=n.parentNode){const m=/scale\((-?[\d.]+)/.exec(n.getAttribute('transform')||'');if(m)k*=Math.abs(m[1])}return k};
const area=subs=>{const b=new T.Box2;for(const s of subs)for(const p of s.getPoints(6))b.expandByPoint(p);return b};
/** opt: z middle, d thickness, wrap [x,y,z,rx,ry,rz] = bent over an egg, pick(x) = joint by position. */
function cut(fig,j,svg,{z=0,d=8,wrap,pick,line=0}={}){
 // soft shading is the light's work here; clip shapes are not drawn, colours with transparency are split
 const clips={};for(const[,id,inner]of svg.matchAll(/<clipPath id="(\w+)">([^]*?)<\/clipPath>/g))clips[id]=area(loader.parse(`<svg xmlns="http://www.w3.org/2000/svg">${inner}</svg>`).paths[0].subPaths);
 svg=svg.replace(/<clipPath[^]*?<\/clipPath>/g,'').replace(/<path[^>]*fill="#(1e0e3229|ffffff73)"[^>]*>(<\/path>)?/g,'').replace(/(fill|stroke)="#([0-9a-f]{6})([0-9a-f]{2})"/gi,(m,a,c,o)=>`${a}="#${c}" ${a}-opacity="${(parseInt(o,16)/255).toFixed(2)}"`).replace(/(fill|stroke)="#([0-9a-f])([0-9a-f])([0-9a-f])([0-9a-f])"/gi,(m,a,x,y,z,o)=>`${a}="#${x}${y}${z}" ${a}-opacity="${(parseInt(o,16)/15).toFixed(2)}"`);
 const data=loader.parse(`<svg xmlns="http://www.w3.org/2000/svg">${svg}</svg>`);let n=0;
 const bend=g=>{if(!wrap){g.translate(0,0,z);return g}const[x0,y0,z0,rx,ry,rz]=wrap;g=new TessellateModifier(9,5).modify(g);const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=(p.getX(i)-x0)/rx,v=(-p.getY(i)-y0)/ry,q=1-u*u-v*v;p.setZ(i,p.getZ(i)+z0+(q>0?rz*Math.sqrt(q):-rz*.5*(Math.sqrt(1-q)-1)))}g.computeVertexNormals();return g};
 const flip=g=>{g.scale(1,-1,1);const i=g.index;if(i){for(let k=0;k<i.count;k+=3){const a=i.getX(k);i.setX(k,i.getX(k+2));i.setX(k+2,a)}}else for(const a of Object.values(g.attributes)){const s=a.itemSize;for(let k=0;k<a.count;k+=3)for(let e=0;e<s;e++){const o=a.array[k*s+e];a.array[k*s+e]=a.array[(k+2)*s+e];a.array[(k+2)*s+e]=o}}return g};
 const put=(g,c,o,side)=>{g.computeBoundingBox();const where=pick?pick((g.boundingBox.min.x+g.boundingBox.max.x)/2):j,m=o<1||side?new T.MeshToonMaterial({color:c,gradientMap:ramp,transparent:o<1,opacity:o,side:T.DoubleSide}):toon(c);if(o<1||side)fig.own.push(m);return fig.add(where,g,m,0)};
 for(const path of data.paths){const st=path.userData.style,lift=n*.5,node=path.userData.node,clip=node?.closest?.('[clip-path]')?.getAttribute('clip-path');n++;
  // a pattern cut by its shape: what reaches far out of it would show as a patch
  const c=clip&&clips[/#(\w+)/.exec(clip)[1]];if(c){const a=area(path.subPaths),k=scaleOf(node);if((a.max.x-a.min.x)/k>(c.max.x-c.min.x)*1.15||(a.max.y-a.min.y)/k>(c.max.y-c.min.y)*1.15)continue}
  if(st.fill&&st.fill!=='none'){const c=st.fill,o=(st.fillOpacity??1)*(st.opacity??1);for(const s of SVGLoader.createShapes(path)){const g=new T.ExtrudeGeometry(s,{depth:d+lift*2,bevelEnabled:false,curveSegments:10});g.translate(0,0,-d/2-lift);put(bend(flip(g)),c,o)}}
  if(st.stroke&&st.stroke!=='none'&&st.strokeWidth>0)for(const sub of path.subPaths){const s=SVGLoader.pointsToStroke(sub.getPoints(),{...st,strokeWidth:Math.max(1.5,st.strokeWidth)});if(!s)continue;const c=st.stroke,o=(st.strokeOpacity??1)*(st.opacity??1);for(const f of [1,-1]){if(wrap&&f<0)continue;const g=flip(s.clone());g.translate(0,0,f*(d/2+lift+.6));put(bend(g),c,o,true)}}}}

/* ---- the four avatars ---- */
const q=(doc,s)=>[...doc.querySelectorAll(s)].map(e=>e.outerHTML).join('');
const fillOf=(doc,s)=>doc.querySelector(s)?.getAttribute('fill');
/* the clip path shapes and the patches of fur without the contour */
function pet(doc,cat){const f=new Figure(150,284,300,300),hd=doc.querySelector('.hd'),clip=doc.querySelectorAll('g[clip-path]'),defs=q(doc,'defs');
 const body=fillOf(doc,'.breath > path:not(.acc)'),paw=fillOf(doc,cat?'.tail path:nth-of-type(2)':'.tail path:nth-of-type(2)'),ear=fillOf(doc,'.ear path'),st='stroke="#2a1c14" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
 f.joint('body',150,262,0,'all');f.joint('head',150,160,4,'body');f.joint('tail',212,262,-26,'body');f.joint('legL',122,212,30,'body');f.joint('legR',178,212,30,'body');
 f.print('body',turned(150,0,[[0,156],[28,160],[42,176],[54,205],[64,238],[68,262],[60,281],[0,285]],.86),defs+clip[0].outerHTML.replace(/<path d="M196 150[^>]*>/,''),body);
 for(const s of [-1,1]){const x=150+s*60,leg=s<0?'legL':'legR',lx=150+s*28;f.add('body',ball(x,258,12,24,25,34),toon(body));f.add('body',ball(x+s*2,276,40,17,9,20),toon(paw));
  f.add(leg,limb([[lx,206,26],[lx,240,42],[lx,270,48]],17,18),toon(body));f.add(leg,ball(lx,274,54,20,11,23),toon(paw));for(const t of [-6,6])f.add(leg,limb([[lx+t,272,75],[lx+t,279,75]],1.6),toon(INK),0)}
 const egg=cat?[150,108,8,70,64,58]:[150,104,8,65,68,57],face=q(hd,'.happy').replace('class="happy"','')+q(hd,'.open').replace('class="open"','');
 f.egg=egg;f.neck=[150,182,0,54,42,48];
 f.print('head',ball(...egg),defs+clip[1].outerHTML.replace(/<path d="M19[48] 40[^>]*>/,'')+`<g ${st}>${face}</g>`,fillOf(hd,cat?':scope > path':':scope > path'));
 const light=cat?paw:'#fff';
 f.print('head',cat?ball(150,139,50,30,19,22):ball(150,138,50,35,24,26),`<path d="M0 0H300V300H0z" fill="${paw}"/><g ${st}>${q(hd,'.open').replace('class="open"','')}</g>`,paw,0);
 f.add('head',cat?ball(150,127,71,10,7,7):ball(150,121,74,16,9,10),toon(cat?'#ff8fa8':INK),cat?1.6:0);if(!cat)f.add('head',ball(146,116,82,4,2,2),toon('#fff'),0);
 for(const s of [-1,1])if(cat){const e=new T.ConeGeometry(25,58,4,6);e.scale(1,1,.5);e.rotateY(0);e.rotateZ(-s*.32);e.translate(150+s*48,-44,0);f.add('head',e,toon(ear),2.4);const i=new T.ConeGeometry(14,36,4,4);i.scale(1,1,.5);i.rotateZ(-s*.32);i.translate(150+s*47,-46,8);f.add('head',i,toon('#ffb3c4'),0);for(const w of [0,12])f.add('head',limb([[150+s*40,130+w*.8,48],[150+s*94,122+w*1.8,44]],1.3),toon(INK),0)}
  else{f.joint(s<0?'earL':'earR',150+s*48,52,0,'head');f.add(s<0?'earL':'earR',ball(150+s*80,98,0,23,46,15,s*.16),toon(ear))}
 if(cat){f.add('tail',limb([[206,266,-24],[248,262,-34],[262,222,-36],[252,184,-36],[262,160,-36]],14,13),toon(body));f.add('tail',limb([[251,182,-36],[256,160,-36],[278,148,-36],[284,162,-36]],14,11),toon(paw))}
 else{f.add('tail',limb([[204,262,-24],[238,258,-32],[252,228,-34],[249,204,-34]],13,11),toon(body));f.add('tail',ball(249,203,-34,11,15,11),toon(paw))}
 if(!cat){const c=fillOf(doc,'.breath > g:not([class]):not([clip-path]) > path');f.add('body',ring(150,176,2,46,8,.95,.12),toon(c));f.add('body',ball(150,199,48,11,11,6),toon('#ffd23b'))}
 return f}
/* without the contour, which the solid shape has of its own */
const inside=(x,y,w,h,s)=>`<clipPath id="in"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="27"/></clipPath><g clip-path="url(#in)">${s}</g>`;
function robot(doc){const f=new Figure(200,440,400,460),hd=doc.querySelector('.hd'),all=doc.querySelector('.breath'),kids=[...all.children],grey='#8a97a8',body=kids.filter(e=>e.tagName==='path').map(e=>e.getAttribute('fill')).find(c=>!['#8a97a8','#2a1c14'].includes(c));
 // the arms and the body are found by where their shapes begin
 const acc=fillOf(hd,':scope > path'),d=e=>e.getAttribute('d')||'',bodyAt=kids.findIndex(e=>/^M240 222/.test(d(e))),end=kids.findIndex(e=>e.classList.contains('a-vl')),base=kids[bodyAt].getAttribute('fill');
 f.joint('body',200,400,0,'all');f.joint('head',200,205,0,'body');f.joint('armL',128,256,0,'body');f.joint('armR',272,256,0,'body');f.joint('legL',164,350,0,'body');f.joint('legR',236,350,0,'body');
 f.print('body',box(200,284,0,148,124,92,34),inside(134,230,132,108,kids.slice(bodyAt,end).map(e=>e.outerHTML).join('')),base);
 const face=hd.cloneNode(true);face.querySelectorAll('.a-an,.eyes,.shut,.brow').forEach(e=>e.remove());[...face.children].filter(e=>/^M(108|300) 112/.test(d(e))).forEach(e=>{e.nextElementSibling?.remove();e.remove()});
 f.print('head',box(200,125,0,184,122,112,34),inside(116,72,168,106,face.outerHTML),base);
 f.add('head',limb([[200,74,0],[200,40,0]],4),toon(grey));if(!f.bare)f.antenna=f.add('head',ball(200,32,0,12,12,12),toon(acc));
 for(const s of [-1,1]){f.add('head',box(200+s*98,133,0,22,44,42,8),toon(acc));const x=200+s*36,l=s<0?'legL':'legR';f.add(l,limb([[x,336,0],[x,412,0]],14),toon(grey));for(const y of [368,386])f.add(l,ring(x,y,0,14,2),toon(INK),0);
  const g=new T.SphereGeometry(1,32,16,0,Math.PI*2,0,Math.PI/2);g.scale(32,42,40);g.translate(x,-440,8);f.add(l,g,toon(base))}
 f.add('body',limb([[200,182,0],[200,232,0]],28),toon(grey));
 const claw=(j,x,y,a)=>{f.add(j,ball(x,y,0,17,15,15),toon(acc));for(const s of [-1,1])f.add(j,limb([[x+Math.cos(a+s*.9)*10,y+Math.sin(a+s*.9)*10,0],[x+Math.cos(a+s*.75)*25,y+Math.sin(a+s*.75)*25,0],[x+Math.cos(a+s*.28)*34,y+Math.sin(a+s*.28)*34,0]],8,5),toon(acc))};
 f.add('armL',limb([[134,256,0],[110,276,2],[100,318,4]],15,13),toon(grey));claw('armL',100,334,1.57);f.add('armR',limb([[266,256,0],[300,272,2],[320,244,4]],15,13),toon(grey));claw('armR',325,228,-1.3);
 f.egg=null;return f}
function girl(doc,v){const f=new Figure(200,552,400,570),c=k=>v[k],head=doc.querySelector('.head'),defs=q(doc,'defs'),skin=[...head.children].find(e=>/^M130 150/.test(e.getAttribute('d')||'')).getAttribute('fill'),st='stroke="#17121f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
 const p=s=>[...doc.querySelectorAll('path')].filter(e=>(e.getAttribute('d')||'').startsWith(s)),h=p('M122 150')[0].getAttribute('fill'),coat=p('M158 282')[0].getAttribute('fill'),coat2=p('M152 462')[0].getAttribute('fill'),lin=p('M146 372')[0].getAttribute('fill'),bl=p('M188 368')[0].getAttribute('fill');
 f.joint('body',200,380,0,'all');f.joint('head',200,262,0,'body');f.joint('tail',160,96,-50,'head');f.joint('armL',158,290,0,'body');f.joint('armR',242,290,0,'body');f.joint('legL',176,380,0,'all');f.joint('legR',224,380,0,'all');
 for(const s of [-1,1]){const x=200+s*27,l=s<0?'legL':'legR';f.add(l,limb([[x,368,0],[x,480,0]],20,19),toon('#4a4258'));f.add(l,limb([[x,458,0],[x,545,0]],23,22),toon(coat2));f.add(l,ball(x+s*3,541,14,25,13,34),toon(coat2));for(const y of [474,496])f.add(l,ring(x,y,0,23,3),toon(lin),0)}
 f.add('body',turned(200,0,[[0,266],[26,268],[44,282],[48,310],[47,350],[50,388],[0,392]],.72),toon(coat));
 f.print('body',turned(200,0,[[0,266],[26,268],[45,282],[49,310],[48,350],[51,386],[0,390]],.74),`<g ${st}>${p('M156 276')[0].outerHTML+p('M176 272')[0].outerHTML+p('M156 276L180')[0].outerHTML}</g>`,coat,0);
 f.add('body',ring(200,382,0,50,9,.76),toon(lin));f.add('body',box(200,382,42,26,28,10,3),toon(bl));
 const sk=new T.LatheGeometry([[46,372],[62,410],[80,452],[98,496],[92,498],[74,452],[56,410],[42,372]].map(([r,y])=>new T.Vector2(r,-y)).reverse(),40,.5,Math.PI*2-1);sk.scale(1,1,.8);sk.translate(200,0,0);const cm=new T.MeshToonMaterial({color:coat,gradientMap:ramp,side:T.DoubleSide});f.own.push(cm);f.add('body',smooth(sk),cm);
 f.add('body',limb([[200,232,0],[200,284,0]],15),toon(p('M186 238')[0].getAttribute('fill')));for(const s of [-1,1])f.add('body',ball(200+s*22,278,18,26,12,20,s*.7),toon(lin));
 f.add('armL',limb([[160,292,0],[112,340,6],[104,360,10]],22,17),toon(coat));f.add('armL',limb([[104,360,10],[130,372,26],[154,380,36]],17,15),toon(coat));f.add('armL',ball(162,381,40,14,13,13),toon(skin));
 f.add('armR',limb([[240,292,0],[276,322,10],[300,352,24]],22,17),toon(coat));f.add('armR',ball(298,340,32,17,15,15),toon(skin));
 const sword=doc.querySelector('.sword').cloneNode(true);sword.querySelectorAll('.bolt,.a-sw').forEach(e=>e.remove());cut(f,'armR',`<g ${st}>${sword.innerHTML}</g>`,{z:32,d:8});
 const egg=[200,172,10,72,90,64];f.egg=egg;const win=head.querySelector('.win').cloneNode(true);win.removeAttribute('class');const rest=[...head.children].filter(e=>/^M199 207/.test(e.getAttribute('d')||'')).map(e=>e.outerHTML).join('');
 f.print('head',ball(...egg),`${defs}<g ${st}>${win.outerHTML}${rest}</g>`,skin);
 f.add('head',ball(200,146,-16,90,100,76),toon(h));
 const over=[200,160,0,92,104,88];for(const s of ['M120 172','M130 138'])cut(f,'head',`<g ${st}>${p(s)[0].outerHTML}</g>`,{wrap:over,d:9});cut(f,'head',`<g ${st}>${p('M208 178L198')[0].outerHTML+p('M150 82')[0].outerHTML+p('M142 92')[0].outerHTML}</g>`,{wrap:[200,160,6,92,104,88],d:5});
 cut(f,'tail',`<g ${st}>${doc.querySelector('.vtail').innerHTML}</g>`,{z:-58,d:26});
 f.hat=over;return f}
const BUILD={punta:d=>pet(d,false),micka:d=>pet(d,true),orbit:robot,vichra:girl};
/* where the clothes go: joint and the way they are cut */
const leg=x=>x<150?'legL':'legR',leg2=x=>x<200?'legL':'legR';
const WEAR={
punta:f=>({cap:['head',{z:6,d:84}],gl:['head',{wrap:f.egg,d:7}],sc:['body',{wrap:f.neck,d:9}],fr:['ground',{z:0,d:30}],bo:['body',{z:56,d:38,pick:leg}],md:['body',{z:58,d:8}],hr:['ground',{z:30,d:26}],kv:['head',{z:40,d:10}],ms:['tail',{z:-34,d:12}],kr:['body',{z:-54,d:7}]}),
micka:f=>({bow:['head',{z:24,d:22}],col:['body',{wrap:f.neck,d:9}],sock:['body',{z:50,d:44,pick:leg}],fr:['ground',{z:0,d:30}],ku:['ground',{z:0,d:130}],gl:['head',{wrap:f.egg,d:7}],to:['ground',{z:30,d:26}],kv:['head',{z:40,d:10}],um:['body',{z:-44,d:7}],kr:['body',{z:-54,d:7}]}),
vichra:f=>({hb:['head',{wrap:[200,160,8,92,104,88],d:8}],sc:['body',{z:14,d:74}],gv:['armR',{z:34,d:34}],fal:['body',{z:-4,d:26}],sw:['armR',{z:32,d:12}],op:['body',{z:42,d:12}],bt:['body',{z:8,d:54,pick:leg2}],am:['body',{z:48,d:8}],ct:['armL',{z:52,d:10}],pr:['body',{z:-44,d:7}],kr:['body',{z:-54,d:8}]}),
orbit:()=>({an:['head',{z:0,d:20}],vz:['head',{z:58,d:4}],em:['body',{z:48,d:5}],mi:['ground',{z:0,d:30}],tr:['body',{z:4,d:62,pick:leg2}],nr:['armR',{z:26,d:14}],sv:['body',{z:0,d:28}],ks:['ground',{z:20,d:30}],vl:['armL',{z:22,d:7}],so:['body',{z:-52,d:8}]})};
/** svg = the painted front drawing, vars = values of the colours it names, wear = [kind, markup], cape = markup or ''. */
export async function build(id,svg,vars,wear,cape){const val=s=>s.replace(/var\(--(\w+)\)/g,(m,k)=>vars(k)),doc=new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${val(svg)}</svg>`,'image/svg+xml').documentElement,f=BUILD[id](doc),W=WEAR[id](f);
 const cp=cape&&doc.querySelector('.a-cape');
 if(cp)cut(f,'body',`<g stroke="${INK}" stroke-width="5">${cp.tagName==='path'?cp.outerHTML.replace(/class="[^"]*"/,''):cp.innerHTML}</g>`,{z:id==='vichra'?30:-50,d:id==='vichra'?60:5});
 for(const[k,m]of wear)if(W[k]){if(k==='an')f.antenna.visible=false;cut(f,W[k][0],`<g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${val(m)}</g>`,W[k][1]);if(k==='sc'&&id==='punta'||k==='col'){const c=/fill="(#[0-9a-f]{6})/.exec(m);f.add('body',ring(150,178,0,47,10,.95,.1),toon(c?c[1]:INK))}}
 await Promise.all(f.wait);return f}
export {T,ball,limb,toon,cut,Figure};
