(()=>{'use strict';
const navItems=[
 {label:'Home',icon:'⌂',target:'home-screen'},
 {label:'Practice',icon:'✦',target:'start-btn'},
 {label:'Grammar',icon:'文',target:'open-grammar-rules'},
 {label:'Kanji',icon:'漢',target:'open-kanji-master'},
 {label:'Kaiwa',icon:'会',target:'open-kaiwa-studio'},
 {label:'Mock',icon:'N5',target:'open-jlpt-mock'},
 {label:'Settings',icon:'⚙',target:'settings-open'}
];
const side=document.createElement('nav');side.className='modern-sidebar hidden';side.setAttribute('aria-label','Main navigation');
side.innerHTML='<div class="nav-logo" aria-hidden="true">日</div>'+navItems.map((item,i)=>'<button type="button" data-target="'+item.target+'" aria-label="'+item.label+'" title="'+item.label+'"><span class="nav-icon">'+item.icon+'</span><span class="nav-label">'+item.label+'</span></button>'+(i===4?'<div class="nav-divider"></div>':'')).join('');
document.body.appendChild(side);
function activeScreen(){return document.querySelector('.screen.active')}
function updateNav(){
 const screen=activeScreen();const logged=screen&&screen.id!=='login-screen';
 side.classList.toggle('hidden',!logged);
 side.querySelectorAll('button').forEach(btn=>{
  const target=btn.dataset.target;
  let active=false;
  if(target==='home-screen')active=screen?.id==='home-screen';
  else if(target==='start-btn')active=screen?.id==='quiz-screen'||screen?.id==='kana-screen';
  else if(target==='open-grammar-rules')active=screen?.id==='grammar-rules-only-screen'||screen?.id==='grammar-guide-screen'||screen?.id==='verb-forms-screen';
  else if(target==='open-kanji-master')active=screen?.id==='kanji-screen';
  else if(target==='open-kaiwa-studio')active=screen?.id==='kaiwa-studio-screen';
  else if(target==='open-jlpt-mock')active=screen?.id==='jlpt-mock-screen';
  else if(target==='settings-open')active=screen?.id==='settings-screen';
  btn.classList.toggle('active',active);
 });
}
side.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-target]');if(!btn)return;
 const target=btn.dataset.target;
 if(target==='home-screen'){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById('home-screen')?.classList.add('active');window.scrollTo({top:0,behavior:'smooth'});}
 else document.getElementById(target)?.click();
 setTimeout(updateNav,80);
});
const observer=new MutationObserver(updateNav);
document.querySelectorAll('.screen').forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['class']}));
document.addEventListener('click',e=>{if(e.target.closest('button'))setTimeout(updateNav,80)});
window.addEventListener('pageshow',updateNav);updateNav();
const title=document.querySelector('.brand-title');if(title)title.textContent='Japanese N5 · Learning Studio';
const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content='#0b1424';
})();