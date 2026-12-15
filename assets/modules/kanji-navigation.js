(()=>{
 const open=document.getElementById('open-kanji-master');
 const home=document.getElementById('kanji-home');
 const navigate=id=>{
   document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
   const screen=document.getElementById(id);
   if(screen)screen.classList.add('active');
   document.body.classList.remove('login-mode');
   window.scrollTo({top:0,behavior:'auto'});
 };
 open?.addEventListener('click',()=>navigate('kanji-screen'));
 home?.addEventListener('click',()=>navigate('home-screen'));
})();
