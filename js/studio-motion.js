/* Nihongo × Bangla — responsive live interaction engine */
(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fine=matchMedia('(pointer:fine)').matches;
 const canvas=document.createElement('canvas');canvas.id='liquid-ambient';canvas.setAttribute('aria-hidden','true');document.body.prepend(canvas);
 const ctx=canvas.getContext('2d',{alpha:true});
 let w=0,h=0,dpr=1,raf=0,last=0,visible=!document.hidden,scroll=0;
 const pointer={x:innerWidth*.5,y:innerHeight*.4,nx:.5,ny:.4};
 const blobs=[{x:.14,y:.22,r:210,vx:.00006,vy:.00004,c:[238,105,139]},{x:.82,y:.3,r:245,vx:-.00005,vy:.00005,c:[112,202,197]},{x:.5,y:.86,r:220,vx:.00004,vy:-.00005,c:[159,127,220]}];
 function size(){dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
 function frame(t){
  if(!visible||reduce){raf=0;return}
  const dt=Math.min((t-last||16),32);last=t;ctx.clearRect(0,0,w,h);
  blobs.forEach((b,i)=>{b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<-.12||b.x>1.12)b.vx*=-1;if(b.y<-.12||b.y>1.12)b.vy*=-1;
   const px=b.x*w+(pointer.nx-.5)*(i===1?44:25),py=b.y*h+(pointer.ny-.5)*32-scroll*(i+1)*.025;
   const g=ctx.createRadialGradient(px,py,0,px,py,b.r);g.addColorStop(0,'rgba('+b.c.join(',')+',.12)');g.addColorStop(.45,'rgba('+b.c.join(',')+',.045)');g.addColorStop(1,'rgba('+b.c.join(',')+',0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,b.r,0,Math.PI*2);ctx.fill()
  });raf=requestAnimationFrame(frame)
 }
 function start(){if(!raf&&visible&&!reduce)raf=requestAnimationFrame(frame)}
 function move(e){
  pointer.x=e.clientX;pointer.y=e.clientY;pointer.nx=e.clientX/w;pointer.ny=e.clientY/h;
  document.documentElement.style.setProperty('--pointer-x',e.clientX+'px');
  document.documentElement.style.setProperty('--pointer-y',e.clientY+'px');
  const card=e.target.closest('.feature');
  if(card&&fine&&!reduce){const r=card.getBoundingClientRect();card.style.setProperty('--tilt-x',(((e.clientX-r.left)/r.width)-.5)*7+'deg');card.style.setProperty('--tilt-y',(.5-(e.clientY-r.top)/r.height)*7+'deg');card.style.setProperty('--mx',(e.clientX-r.left)+'px');card.style.setProperty('--my',(e.clientY-r.top)+'px')}
  const mag=e.target.closest('.primary,.right button');
  if(mag&&fine&&!reduce){const r=mag.getBoundingClientRect();const dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);mag.style.setProperty('--mag-x',dx*.09+'px');mag.style.setProperty('--mag-y',dy*.09+'px')}
 }
 function leave(e){const card=e.target.closest('.feature');if(card){card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg')}const mag=e.target.closest('.primary,.right button');if(mag){mag.style.setProperty('--mag-x','0px');mag.style.setProperty('--mag-y','0px')}}
 function ripple(e){
  if(reduce||e.target.closest('input,textarea,select'))return;
  const el=document.createElement('i');el.className='motion-ripple';el.style.left=e.clientX+'px';el.style.top=e.clientY+'px';
  const s=e.target.closest('button,.feature')?42:25;el.style.width=s+'px';el.style.height=s+'px';document.body.append(el);setTimeout(()=>el.remove(),950);
 }
 addEventListener('resize',size,{passive:true});
 addEventListener('scroll',()=>{scroll=scrollY;document.documentElement.style.setProperty('--scroll-progress',Math.min(100,scroll/(document.documentElement.scrollHeight-innerHeight||1)*100)+'%');document.body.style.setProperty('--scroll-shift',(-scroll*.055)+'px')},{passive:true});
 document.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerout',leave,{passive:true});document.addEventListener('click',ripple,{passive:true});
 document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)start();else if(raf){cancelAnimationFrame(raf);raf=0}});
 size();start();
 // Reveal newly rendered content without delaying clicks or hiding content when motion is reduced.
 const root=document.querySelector('#app');
 if(root&&!reduce){
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -24px 0px'});
  const scan=()=>root.querySelectorAll('#view .stats>div,#view .feature,#view .panel,#view .goal,#view .pagehead').forEach((el,i)=>{if(!el.dataset.motionReady){el.dataset.motionReady='1';el.classList.add('reveal');el.style.transitionDelay=Math.min(i*35,210)+'ms';io.observe(el)}});
  new MutationObserver(scan).observe(root,{childList:true,subtree:true});scan();
 }
})();