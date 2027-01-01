/* Fireworks for a finished level, drawn on a plain canvas so that they also run without WebGL. */
const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),COL=['#ffd23b','#ff6b8b','#5fe0ff','#9dff7a','#ffa04d','#c79bff','#ffffff'];
/** Starts at once. boom is called with every burst. Returns {finale, stop}. */
export function fireworks(el,boom){
 const c=el.getContext('2d'),W=el.clientWidth,H=el.clientHeight,q=Math.min(1.5,devicePixelRatio,Math.sqrt(2.2e6/(W*H))),size=Math.min(W,H*.75);
 el.width=W*q;el.height=H*q;c.scale(q,q);let rockets=[],sparks=[],raf,last=performance.now(),next=0,side=0,t0=last;
 const launch=(x,y,wait=0)=>rockets.push({x:x+rnd(-20,20),y:H*.78,tx:x,ty:y,t:-wait,d:rnd(.55,.75),col:COL[Math.random()*COL.length|0]});
 const burst=r=>{boom?.();const kind=Math.random()*4|0,n=kind===3?40:54,two=COL[Math.random()*COL.length|0],v0=size*rnd(.75,1.05),a0=Math.random()*TAU;
  for(let i=0;i<n&&sparks.length<520;i++){const a=a0+i/n*TAU*(kind===1?1:5),v=kind===1?v0:kind===2?v0*(.62+.38*Math.cos(a*5-a0*5)):v0*Math.sqrt(Math.random())*(kind===3?.8:1);
   sparks.push({x:r.tx,y:r.ty,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,d:kind===3?rnd(1.5,2):rnd(.9,1.4),col:i%3?r.col:two,g:kind===3?size*.3:size*.16,w:size*(kind===3?.007:.0095)})}};
 const frame=now=>{raf=requestAnimationFrame(frame);const dt=Math.min(.05,Math.max(0,now-last)/1000);last=now;
  if((next-=dt)<0){next=rnd(.45,.7);side=(side+1)%3;launch(W*[.24,.76,.5][side]+rnd(-.08,.08)*W,H*rnd(.14,.4))}
  c.clearRect(0,0,W,H);c.globalCompositeOperation='lighter';c.lineCap='round';
  rockets=rockets.filter(r=>{r.t+=dt;if(r.t<0)return true;const u=r.t/r.d;if(u>=1){burst(r);return false}const at=k=>{const e=1-(1-k)**2;return[r.x+(r.tx-r.x)*e,r.y+(r.ty-r.y)*e]},[x,y]=at(u),[a,b]=at(Math.max(0,u-.12));c.globalAlpha=.9;c.strokeStyle='#ffe9b0';c.lineWidth=3;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();return true});
  sparks=sparks.filter(s=>{s.t+=dt;if(s.t>=s.d)return false;const drag=Math.exp(-2.3*dt);s.vx*=drag;s.vy=s.vy*drag+s.g*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;const u=s.t/s.d;c.globalAlpha=Math.min(1,2*(1-u));c.strokeStyle=s.col;c.lineWidth=s.w*(1.25-u*.6);c.beginPath();c.moveTo(s.x-s.vx*.075,s.y-s.vy*.075);c.lineTo(s.x,s.y);c.stroke();return true});c.globalAlpha=1;c.globalCompositeOperation='source-over'};
 launch(W*.5,H*.24);raf=requestAnimationFrame(frame);
 return{finale(){for(let i=0;i<6;i++)launch(W*(.14+i*.145),H*(.16+(i%2)*.14),i*.11);next=1.3},stop(){cancelAnimationFrame(raf);c.clearRect(0,0,W,H)}}}
