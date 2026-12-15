/* Liquid glass motion layer: pointer light, magnetic buttons, ripples, stagger, theme switch. No dependencies. */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer:fine)').matches;
const root=document.documentElement,body=document.body;
const mk=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html)e.innerHTML=html;return e};

/* aurora + spotlight */
body.prepend(mk('div','aurora','<i></i><i></i><i></i><i></i>'));
aria(body.firstChild);
function aria(e){e.setAttribute('aria-hidden','true')}
const spot=mk('div','spot');aria(spot);body.append(spot);
const sprog=mk('div','sprog');aria(sprog);body.append(sprog);

/* visible theme toggle in the header, remembers the choice through the existing store */
const hud=document.querySelector('.hud');
const gt=mk('button','btn sm','<span class="moon">🌙</span><span class="sun">☀️</span>');
gt.id='gTheme';gt.type='button';
function lbl(){gt.setAttribute('aria-label',root.dataset.theme==='dark'?'Switch to light mode':'Switch to dark mode');const m=document.querySelector('meta[name=theme-color]');if(m)m.content=root.dataset.theme==='light'?'#eef0fb':'#07061a'}
gt.onclick=()=>{root.classList.add('theming');document.getElementById('bTheme').click();setTimeout(()=>root.classList.remove('theming'),700)};
if(hud)hud.insertBefore(gt,hud.querySelector('.aud'));
new MutationObserver(lbl).observe(root,{attributes:true,attributeFilter:['data-theme']});lbl();

/* scroll progress */
let sp=0;addEventListener('scroll',()=>{if(sp)return;sp=requestAnimationFrame(()=>{sp=0;const h=root.scrollHeight-innerHeight;root.style.setProperty('--sp',h>0?scrollY/h:0)})},{passive:true});

const GLASS='.card,.tile,.stat,.btn,.opt,.item,.cell,.face,.dlg,.pop,.nav,.pairs button,.ex';
const main=document.getElementById('main');

if(!RM){
 /* pointer light on every glass surface + page spotlight */
 let px=0,py=0,pend=0,tgt=null;
 const frame=()=>{pend=0;root.style.setProperty('--mx',px+'px');root.style.setProperty('--my',py+'px');
  if(tgt){const r=tgt.getBoundingClientRect();tgt.style.setProperty('--gx',(px-r.left)+'px');tgt.style.setProperty('--gy',(py-r.top)+'px')}};
 addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;tgt=e.target.closest?e.target.closest(GLASS):null;spot.classList.add('on');if(!pend)pend=requestAnimationFrame(frame)},{passive:true});
 document.addEventListener('pointerleave',()=>spot.classList.remove('on'));

 /* ripples */
 document.addEventListener('pointerdown',e=>{
  const el=e.target.closest&&e.target.closest('.btn,.opt,.nav a,.pairs button,.cell,.seg button');if(!el)return;
  const r=el.getBoundingClientRect(),s=Math.max(r.width,r.height)*2.2;
  const d=mk('span','ripple');d.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
  if(getComputedStyle(el).position==='static')el.style.position='relative';
  el.style.overflow='hidden';el.appendChild(d);setTimeout(()=>d.remove(),750)},{passive:true});
}

if(!RM&&fine){
 /* cursor dot + press state; ring is driven by fx.js */
 const dot=mk('div');dot.id='cdot';aria(dot);body.append(dot);
 const ring=document.getElementById('cursor');
 addEventListener('pointermove',e=>{dot.style.opacity=1;dot.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)'},{passive:true});
 addEventListener('pointerdown',()=>ring&&ring.classList.add('down'));
 addEventListener('pointerup',()=>ring&&ring.classList.remove('down'));
 document.addEventListener('pointerleave',()=>{dot.style.opacity=0});

 /* magnetic primary buttons */
 let mag=null;
 addEventListener('pointermove',e=>{
  const b=e.target.closest&&e.target.closest('.btn.pri,.btn.sm,.nav a');
  if(mag&&mag!==b){mag.style.translate='';mag=null}
  if(b){const r=b.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);b.style.translate=(x*.14)+'px '+(y*.22)+'px';mag=b}},{passive:true});
}

/* tilt for tiles and stat cards (fx.js tilts anything marked data-tilt) */
function enhance(){
 if(!main)return;
 if(!RM&&fine)main.querySelectorAll('.tile:not([data-tilt]),.stat:not([data-tilt])').forEach(e=>e.setAttribute('data-tilt',''));
 let n=0;
 main.querySelectorAll('.grid,.opts,.kg,.pairs,.bars,.stage,.wrap').forEach(c=>{n=0;for(const k of c.children){k.style.setProperty('--i',Math.min(n++,16))}});
}
let t=0;new MutationObserver(()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;enhance()})}).observe(main,{childList:true,subtree:true});
enhance();
