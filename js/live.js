/* N5 Dojo: live background. A morphing colour field (half-res canvas) and a glowing depth-sorted mote layer.
   Time-driven, so it moves with no mouse and no scrolling. Pointer and scroll add pull. Paused when hidden. Static under reduced motion. */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer:fine)').matches;
const root=document.documentElement,body=document.body;
const mk=id=>{const c=document.createElement('canvas');c.id=id;c.setAttribute('aria-hidden','true');return c};
const field=mk('live'),motes=mk('motes'),veil=document.createElement('div');
veil.id='veil';veil.setAttribute('aria-hidden','true');
body.prepend(veil);body.prepend(motes);body.prepend(field);
const fx=field.getContext('2d'),mx_=motes.getContext('2d');
const small=innerWidth<700;
let W=0,H=0,FW=0,FH=0,dpr=Math.min(devicePixelRatio||1,1.5);
const size=()=>{W=innerWidth;H=innerHeight;FW=field.width=Math.ceil(W/4);FH=field.height=Math.ceil(H/4);motes.width=W*dpr;motes.height=H*dpr;mx_.setTransform(dpr,0,0,dpr,0,0)};
size();addEventListener('resize',size);
let tx=.5,ty=.5,px=.5,py=.5,sv=0,ly=scrollY,run=true,last=0,T=0;
if(fine&&!RM)addEventListener('pointermove',e=>{tx=e.clientX/W;ty=e.clientY/H},{passive:true});
addEventListener('scroll',()=>{const d=scrollY-ly;ly=scrollY;sv=Math.max(-60,Math.min(60,sv+d*.08))},{passive:true});
const rgb=h=>{h=(h||'').trim();if(h[0]==='#'){if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]}const m=h.match(/\d+/g);return m?m.slice(0,3).map(Number):[255,90,122]};
let cols=[[255,90,122],[122,92,255],[24,198,216],[255,179,71]];
const rd=()=>{const s=getComputedStyle(root);cols=['--a1','--a2','--a3','--a4'].map(k=>rgb(s.getPropertyValue(k)))};
rd();setInterval(rd,700);
const light=()=>root.dataset.theme==='light';
/* colour field: 6 blobs on Lissajous paths whose size breathes, so shapes visibly morph over a few seconds */
const B=[];for(let i=0;i<6;i++)B.push({a:.5+Math.random()*.5,b:.4+Math.random()*.5,p:Math.random()*6.28,q:Math.random()*6.28,r:.32+Math.random()*.22,c:i%4});
const drawField=t=>{
 const L=light();fx.globalCompositeOperation='source-over';fx.clearRect(0,0,FW,FH);
 fx.globalCompositeOperation=L?'multiply':'lighter';
 B.forEach((o,i)=>{
  const x=(.5+.42*Math.sin(t*.00022*o.a*3+o.p)+(px-.5)*.18*(i%2?1:-1))*FW;
  const y=(.5+.4*Math.cos(t*.00018*o.b*3+o.q)+(py-.5)*.14)*FH+sv*.2;
  const r=(o.r+.12*Math.sin(t*.0006*o.a+o.q))*Math.max(FW,FH)*(1+Math.abs(sv)*.004);
  const c=cols[o.c],g=fx.createRadialGradient(x,y,0,x,y,r),al=L?.5:.62;
  const cc=L?c.map(v=>Math.min(255,v+60)):c;
  g.addColorStop(0,'rgba('+cc+','+al+')');g.addColorStop(.55,'rgba('+cc+','+al*.35+')');g.addColorStop(1,'rgba('+cc+',0)');
  fx.fillStyle=g;fx.fillRect(0,0,FW,FH)});
};
/* motes: nearer = bigger, brighter, faster */
const N=small?36:80,P=[];
for(let i=0;i<N;i++)P.push({x:Math.random(),y:Math.random(),z:.15+Math.random()*.85,p:Math.random()*6.28,c:i%4});
const drawMotes=dt=>{
 const L=light();mx_.clearRect(0,0,W,H);mx_.globalCompositeOperation=L?'source-over':'lighter';
 for(const q of P){
  q.p+=dt*(.6+q.z);q.y-=dt*(.018+.05*q.z)+sv*.0004*q.z;q.x+=Math.sin(q.p)*.0006*q.z+(px-.5)*.0004*q.z;
  if(q.y<-.06){q.y=1.06;q.x=Math.random()}if(q.y>1.1)q.y=-.05;if(q.x<-.05)q.x=1.05;if(q.x>1.05)q.x=-.05;
  const x=q.x*W,y=q.y*H,r=(2+q.z*6)*(small?.9:1),tw=.65+.35*Math.sin(q.p*2.2);
  const c=cols[q.c],cc=L?c.map(v=>Math.max(0,v-70)):c,g=mx_.createRadialGradient(x,y,0,x,y,r*3.2);
  g.addColorStop(0,'rgba(255,255,255,'+(.95*tw)+')');g.addColorStop(.18,'rgba('+cc+','+(.9*tw)+')');g.addColorStop(1,'rgba('+cc+',0)');
  mx_.fillStyle=g;mx_.beginPath();mx_.arc(x,y,r*3.2,0,6.283);mx_.fill()}
};
const frame=t=>{
 if(!run)return;requestAnimationFrame(frame);
 if(t-last<30)return;const dt=Math.min(.06,(t-last)/1000||.03);last=t;T=t;
 px+=(tx-px)*.05;py+=(ty-py)*.05;sv*=.93;
 drawField(t);drawMotes(dt)};
document.addEventListener('visibilitychange',()=>{run=!document.hidden;if(run){last=0;requestAnimationFrame(frame)}});
if(RM){drawField(4000);drawMotes(0)}else requestAnimationFrame(frame);
window.__live=()=>T;
