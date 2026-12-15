/* Premium motion layer: liquid ambient field, click ripples, magnetic hover and route transitions. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const canvas=document.createElement('canvas');canvas.id='liquid-ambient';document.body.prepend(canvas);
 const ctx=canvas.getContext('2d',{alpha:true});let w=0,h=0,dpr=1,raf=0,last=0,visible=!document.hidden;
 const blobs=[{x:.15,y:.25,r:190,vx:.00007,vy:.00005,c:[238,105,139]},{x:.78,y:.28,r:230,vx:-.00005,vy:.00006,c:[112,202,197]},{x:.52,y:.82,r:210,vx:.00004,vy:-.00005,c:[159,127,220]}];
 let pointer={x:.5,y:.5},scroll=0;
 function size(){dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
 function frame(t){if(!visible||reduced){raf=0;return}let dt=Math.min((t-last||16),32);last=t;ctx.clearRect(0,0,w,h);
 blobs.forEach((b,i)=>{b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<-.1||b.x>1.1)b.vx*=-1;if(b.y<-.1||b.y>1.1)b.vy*=-1;
 const px=b.x*w+(pointer.x-.5)*(i===1?32:18),py=b.y*h+(pointer.y-.5)*24-scroll*(i+1)*.035;
 const g=ctx.createRadialGradient(px,py,0,px,py,b.r);g.addColorStop(0,'rgba('+b.c.join(',')+',.105)');g.addColorStop(.48,'rgba('+b.c.join(',')+',.035)');g.addColorStop(1,'rgba('+b.c.join(',')+',0)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,b.r,0,Math.PI*2);ctx.fill()});
 raf=requestAnimationFrame(frame)}
 function start(){if(!raf&&visible&&!reduced)raf=requestAnimationFrame(frame)}
 addEventListener('resize',size,{passive:true});addEventListener('scroll',()=>{scroll=scrollY;document.documentElement.style.setProperty('--scroll-progress',Math.min(100,scroll/(document.documentElement.scrollHeight-innerHeight||1)*100)+'%');document.body.style.setProperty('--scroll-shift',(-scroll*.07)+'px')},{passive:true});
 document.addEventListener('pointermove',e=>{pointer.x=e.clientX/w;pointer.y=e.clientY/h;const el=e.target.closest('.feature');if(el){const r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px')}},{passive:true});
 document.addEventListener('click',e=>{if(reduced)return;const size= e.target.closest('button,.feature')?44:24;const r=document.createElement('span');r.className='motion-ripple';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';r.style.width=size+'px';r.style.height=size+'px';document.body.append(r);setTimeout(()=>r.remove(),900)});
 document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)start();else if(raf){cancelAnimationFrame(raf);raf=0}});
 size();start();
 const root=document.querySelector('#app');
 if(root){let lastView=null;const reveal=()=>{const view=root.querySelector('#view');if(!view)return;if(view!==lastView){lastView=view;view.style.animation='none';void view.offsetWidth;view.style.animation='';}view.querySelectorAll('.stats>div,.feature,.panel,.goal,.pagehead').forEach((el,i)=>{if(!el.classList.contains('reveal')){el.classList.add('reveal');el.style.transitionDelay=Math.min(i*45,260)+'ms';requestAnimationFrame(()=>el.classList.add('in-view'))}})};
 const observer=new MutationObserver(reveal);observer.observe(root,{childList:true,subtree:true});requestAnimationFrame(reveal);}
 document.addEventListener('pointerover',e=>{const b=e.target.closest('.primary,.feature,#nav button,.kanagrid button,.kanjigrid button');if(!b||reduced)return;b.style.setProperty('--hovered','1')},{passive:true});
})();
