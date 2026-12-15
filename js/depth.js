/* 3D scene, live background field and per-screen mood. Pointer and scroll drive depth. Pauses when hidden, off under reduced motion. */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer:fine)').matches;
const root=document.documentElement,body=document.body;
const mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;e.setAttribute('aria-hidden','true');return e};
/* screen mood: colours cross-fade through registered properties */
const setScreen=()=>{root.dataset.screen=(location.hash.replace(/^#\/?/,'')||'home').split('/')[0]};
addEventListener('hashchange',setScreen);setScreen();
/* layered parallax scene */
const small=innerWidth<700;
const G=[['道',8,'8vw','12vh',-420,28,'f'],['日',14,'80vw','20vh',-300,22,''],['本',10,'66vw','62vh',-520,34,'f'],['語',12,'6vw','58vh',-200,18,'n'],['学',9,'44vw','8vh',-600,40,'f'],['夢',11,'88vw','72vh',-160,14,'n'],['桜',13,'28vw','74vh',-360,26,'']];
const sc=mk('div',null);sc.id='scene';
sc.appendChild(mk('div','floor'));
G.slice(0,small?4:7).forEach(g=>{const e=mk('div','gl '+g[6],'<i>'+g[0]+'</i>');e.style.cssText='font-size:'+(g[1]*1.1)+'vmax;left:'+g[2]+';top:'+g[3]+';--z:'+g[4]+';--s:'+g[5]+';--v:'+(-g[5]*3)+';--t:'+(7+g[1]/2)+'s';sc.appendChild(e)});
[[90,'10vw','30vh',-240,26,'-8deg',15],[60,'84vw','46vh',-120,40,'12deg',11],[130,'72vw','8vh',-480,18,'20deg',19],[70,'20vw','80vh',-80,44,'-14deg',13],[50,'52vw','52vh',-60,52,'30deg',10]].slice(0,small?3:5).forEach(c=>{const e=mk('div','cr');e.style.cssText='--w:'+c[0]+'px;left:'+c[1]+';top:'+c[2]+';--z:'+c[3]+';--s:'+c[4]+';--rz:'+c[5]+';--t:'+c[6]+'s';sc.appendChild(e)});
body.prepend(sc);
/* pointer glides: fx.js sets --px/--py in steps; depth.js smooths them when it can, and never runs without pointer movement or scroll */
/* fireflies: depth-sorted light motes, capped, throttled to ~40fps, paused when hidden */
if(!RM && fine && !small){
 const cv=mk('canvas');cv.id='fly';body.insertBefore(cv,sc.nextSibling);const cx=cv.getContext('2d');
 let W=0,H=0,dpr=Math.min(devicePixelRatio||1,1.5),mx=.5,my=.5,sv=0,ly=scrollY,run=true,last=0;
 const N=small?14:34,P=[];
 const size=()=>{W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)};size();addEventListener('resize',size);
 for(let i=0;i<N;i++)P.push({x:Math.random(),y:Math.random(),z:.2+Math.random()*.8,p:Math.random()*6.28,s:.4+Math.random()*.6,h:Math.random()<.5});
 if(fine)addEventListener('pointermove',e=>{mx=e.clientX/W;my=e.clientY/H},{passive:true});
 addEventListener('scroll',()=>{const d=scrollY-ly;ly=scrollY;sv=Math.max(-40,Math.min(40,sv+d*.05))},{passive:true});
 const col=()=>{const s=getComputedStyle(root);return[s.getPropertyValue('--a1').trim()||'#ff5a7a',s.getPropertyValue('--a3').trim()||'#18c6d8',s.getPropertyValue('--a4').trim()||'#ffb347']};
 let cols=col();setInterval(()=>{cols=col()},1500);
 const light=()=>root.dataset.theme==='light';
 const frame=t=>{if(!run)return;requestAnimationFrame(frame);if(t-last<24)return;const dt=Math.min(.05,(t-last)/1000||.02);last=t;
  cx.clearRect(0,0,W,H);sv*=.92;cx.globalCompositeOperation=light()?'source-over':'lighter';
  for(const q of P){q.p+=dt*q.s;q.y-=dt*.012*q.z+sv*.0006*q.z;q.x+=Math.sin(q.p)*.0004;if(q.y<-.05){q.y=1.05;q.x=Math.random()}if(q.y>1.1)q.y=-.04;
   const x=(q.x+(mx-.5)*.05*q.z)*W,y=q.y*H,r=(1.2+q.z*3.6),a=(.25+.5*(Math.sin(q.p*2)*.5+.5))*q.z;
   const g=cx.createRadialGradient(x,y,0,x,y,r*5);const c=q.h?cols[0]:cols[1];cx.globalAlpha=light()?a*.7:a;g.addColorStop(0,c);g.addColorStop(1,'transparent');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r*5,0,6.283);cx.fill()}
  cx.globalAlpha=1};
 document.addEventListener('visibilitychange',()=>{run=!document.hidden;if(run){last=0;requestAnimationFrame(frame)}});
 requestAnimationFrame(frame);
}
/* keep depth readable on pointer devices only; parallax of the scene is CSS-driven through --px/--py/--sp */
