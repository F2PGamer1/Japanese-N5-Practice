const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer:fine)').matches;
const bg=document.getElementById('bg'),top=document.getElementById('top');
const bx=bg.getContext('2d'),tx=top.getContext('2d');
let W,H,dpr,petals=[],bits=[],mx=-999,my=-999,raf;
function size(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;for(const c of[bg,top]){c.width=W*dpr;c.height=H*dpr;c.style.width=W+'px';c.style.height=H+'px'}bx.setTransform(dpr,0,0,dpr,0,0);tx.setTransform(dpr,0,0,dpr,0,0)}
const mk=init=>({x:Math.random()*W,y:init?Math.random()*H:-20,s:5+Math.random()*8,r:Math.random()*6.28,vr:(Math.random()-.5)*.03,vx:.3+Math.random()*.6,vy:.5+Math.random()*.9,ph:Math.random()*6.28,hue:Math.random()});
function petal(c,p){c.save();c.translate(p.x,p.y);c.rotate(p.r);c.scale(1,Math.abs(Math.sin(p.ph))*.6+.4);c.beginPath();c.moveTo(0,-p.s);c.bezierCurveTo(p.s*.9,-p.s*.6,p.s*.8,p.s*.6,0,p.s);c.bezierCurveTo(-p.s*.8,p.s*.6,-p.s*.9,-p.s*.6,0,-p.s);c.fill();c.restore()}
function draw(still){
 bx.clearRect(0,0,W,H);tx.clearRect(0,0,W,H);
 const light=document.documentElement.dataset.theme==='light';
 for(const p of petals){
  if(!still){const dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy)||1;if(d<150){const f=(150-d)/150;p.x+=dx/d*f*3.4;p.y+=dy/d*f*3.4;p.vr+=f*.004*(dx>0?1:-1)}
  p.x+=p.vx+Math.sin(p.ph)*.4;p.y+=p.vy;p.r+=p.vr;p.ph+=.03;
  if(p.y>H+20||p.x>W+30){Object.assign(p,mk(false));p.x=Math.random()*W*1.1-W*.1}}
  bx.fillStyle=light?'rgba(214,90,130,.5)':'rgba(247,168,192,'+(.3+.4*p.hue)+')';petal(bx,p)}
 for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.vy+=.12;b.x+=b.vx;b.y+=b.vy;b.r+=b.vr;b.ph+=.1;b.life--;if(b.life<=0){bits.splice(i,1);continue}tx.globalAlpha=Math.min(1,b.life/30);tx.fillStyle=b.c;petal(tx,b)}
 tx.globalAlpha=1}
function loop(){if(!document.hidden)draw(false);raf=requestAnimationFrame(loop)}
export function burst(x=innerWidth/2,y=innerHeight/2,n=50){if(RM||matchMedia('(pointer:coarse)').matches)return;const cols=['#f6a6bf','#ef4b33','#e0b861','#fff3d6','#5fd39a'];for(let i=0;i<n;i++){const a=Math.random()*6.28,v=3+Math.random()*7;bits.push({x,y,s:3+Math.random()*5,r:Math.random()*6,vr:(Math.random()-.5)*.3,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,ph:Math.random()*6,c:cols[i%cols.length],life:60+Math.random()*50})}}
export function countUp(el,to,ms=1200){if(RM){el.textContent=to;return}const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/ms);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
export function reveal(root){const els=[...root.querySelectorAll('.rv')];if(!('IntersectionObserver'in window)||RM){els.forEach(e=>e.classList.add('in'));return}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});els.forEach(e=>io.observe(e))}
export function bind(root){root.querySelectorAll('[data-par]').forEach(e=>e.style.setProperty('--k',e.dataset.par));reveal(root)}
size();addEventListener('resize',size);
const coarse=matchMedia('(pointer:coarse)').matches;const N=coarse?7:Math.round(Math.min(46,Math.max(18,innerWidth/28)));
for(let i=0;i<N;i++)petals.push(mk(true));
if(RM||coarse)draw(true);else raf=requestAnimationFrame(loop);
if(!RM&&!coarse){
 addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(fine){const r=document.documentElement.style;r.setProperty('--px',(e.clientX/innerWidth-.5)*2);r.setProperty('--py',(e.clientY/innerHeight-.5)*2)}},{passive:true});
 addEventListener('pointerdown',e=>burst(e.clientX,e.clientY,10),{passive:true});
 let last=null;
 document.addEventListener('pointermove',e=>{const el=e.target.closest&&e.target.closest('[data-tilt]');if(last&&last!==el){last.style.setProperty('--rx','0deg');last.style.setProperty('--ry','0deg')}last=el;if(el&&fine){const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--rx',(-y*9)+'deg');el.style.setProperty('--ry',(x*11)+'deg');el.style.setProperty('--gx',(x+.5)*100+'%');el.style.setProperty('--gy',(y+.5)*100+'%')}},{passive:true});
 if(fine){const cur=document.getElementById('cursor');let cx=0,cy=0,tx_=0,ty_=0;addEventListener('pointermove',e=>{tx_=e.clientX-20;ty_=e.clientY-20;cur.style.opacity=1;cur.classList.toggle('hot',!!e.target.closest('a,button,[data-tilt],select,input'))},{passive:true});const f=()=>{cx+=(tx_-cx)*.2;cy+=(ty_-cy)*.2;cur.style.transform='translate('+cx+'px,'+cy+'px)';requestAnimationFrame(f)};f()}
}
