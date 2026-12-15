/* Nihongo × Bangla — Study Lab: daily challenge, flashcards, focus timer and command palette */
(()=>{
 const $=(s,r=document)=>r.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const KEY='nihongo.study-lab.v1', today=()=>new Date().toLocaleDateString('en-CA');
 let store={};try{store=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}
 store.days=Array.isArray(store.days)?store.days:[];store.learned=Array.isArray(store.learned)?store.learned:[];
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}};
 const data=()=>window.JP_DATA?.vocabData||[];
 const words=data();
 if(!words.length)return;
 const dayIndex=()=>{let n=0;for(const c of today())n=(n*31+c.charCodeAt(0))>>>0;return n%words.length};
 const daily=()=>words[dayIndex()];
 const speak=t=>{if(!('speechSynthesis'in window))return; speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.82;speechSynthesis.speak(u)};
 const markDay=()=>{const d=today();if(!store.days.includes(d)){store.days.push(d);store.days=store.days.slice(-90);save()}};
 const streak=()=>{let n=0,d=new Date();while(store.days.includes(d.toLocaleDateString('en-CA'))){n++;d.setDate(d.getDate()-1)}return n};
 let cardIndex=0,focusLeft=15*60,focusTimer=null,quiz=null;
 const style=document.createElement('link');style.rel='stylesheet';style.href='css/study-lab.css';document.head.append(style);
 const root=document.createElement('div');root.id='study-lab-root';root.innerHTML=`
 <button class="lab-launch" id="lab-open" aria-label="Open Study Lab"><span>✦</span><b>Study Lab</b></button>
 <section class="lab-panel" id="lab-panel" aria-label="Study Lab" hidden>
  <header class="lab-head"><div><small>日本語 × বাংলা</small><h2>Study Lab <span>学習ラボ</span></h2></div><button id="lab-close" aria-label="Close">×</button></header>
  <div class="lab-streak"><span>🔥 <b id="lab-streak-count">0</b> day streak</span><span>✦ <b id="lab-xp">0</b> Lab XP</span></div>
  <section class="lab-daily"><small>TODAY'S WORD · 今日の言葉</small><div class="lab-jp" id="lab-daily-jp"></div><div class="lab-romaji" id="lab-daily-rom"></div><b id="lab-daily-bn"></b><button id="lab-daily-speak">▶ শুনে নাও</button></section>
  <div class="lab-tabs"><button class="active" data-lab-tab="cards">Flashcards</button><button data-lab-tab="quiz">Quick quiz</button><button data-lab-tab="focus">Focus</button></div>
  <div id="lab-content"></div>
  <footer><span>Ctrl + K · Quick navigation</span><span>Small steps, every day.</span></footer>
 </section>
 <div class="lab-command" id="lab-command" hidden><div class="lab-command-box"><input id="lab-command-input" placeholder="কোথায় যেতে চাও? Search a section…" autocomplete="off"><div id="lab-command-results"></div><small>ESC বন্ধ করতে · Enter নির্বাচন করতে</small></div></div>`;
 document.body.append(root);
 const panel=$('#lab-panel'),content=$('#lab-content');
 function setTab(tab){root.querySelectorAll('[data-lab-tab]').forEach(b=>b.classList.toggle('active',b.dataset.labTab===tab));if(tab==='cards')cards();if(tab==='quiz')quizStart();if(tab==='focus')focusView()}
 function wordFields(w){return {jp:w.k||w.j||'',reading:w.j||'',rom:w.u||'',bn:w.b||''}}
 function cards(){let w=wordFields(words[cardIndex%words.length]);content.innerHTML=`<div class="lab-card"><small>WORD <b>${cardIndex+1}</b> / ${words.length}</small><div class="lab-card-jp">${esc(w.jp)}</div><div class="lab-card-reading">${esc(w.reading)}</div><button id="lab-reveal">অর্থ দেখাও · Reveal meaning</button><div class="lab-card-answer" id="lab-card-answer" hidden><b>${esc(w.rom)}</b><p>${esc(w.bn)}</p></div><div class="lab-card-actions"><button id="lab-card-speak">🔊 উচ্চারণ</button><button id="lab-card-prev">← আগের</button><button class="hot" id="lab-card-next">পরের কার্ড →</button></div></div>`}
 function quizStart(){const pool=[...words].sort(()=>Math.random()-.5).slice(0,5);quiz={pool,i:0,score:0,locked:false};quizView()}
 function quizView(){let q=quiz.pool[quiz.i],correct=wordFields(q),choices=[q,...words.filter(x=>x!==q).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);content.innerHTML=`<div class="lab-quiz"><div class="lab-quiz-progress"><span>QUESTION ${quiz.i+1}/5</span><span>${quiz.score} correct</span></div><h3>${esc(correct.jp)}</h3><p>সঠিক বাংলা অর্থটি বেছে নাও</p><div class="lab-choices">${choices.map((x,i)=>'<button data-lab-answer="'+i+'">'+esc(wordFields(x).bn)+'</button>').join('')}</div><div id="lab-quiz-feedback"></div></div>`;content._choices=choices}
 function focusView(){let m=Math.floor(focusLeft/60),s=focusLeft%60;content.innerHTML=`<div class="lab-focus"><small>DEEP FOCUS SESSION</small><div class="lab-clock">${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}</div><p>১৫ মিনিট মনোযোগ দিয়ে পড়ো। ফোন/অন্য ট্যাব থেকে একটু বিরতি নাও।</p><div><button class="hot" id="lab-focus-toggle">${focusTimer?'Pause':'Start focus'}</button><button id="lab-focus-reset">Reset</button></div><small id="lab-focus-status">${focusTimer?'Session running':'Ready when you are'}</small></div>`}
 function updateClock(){let e=$('.lab-clock',content);if(e)e.textContent=String(Math.floor(focusLeft/60)).padStart(2,'0')+':'+String(focusLeft%60).padStart(2,'0')}
 function open(){markDay();panel.hidden=false;$('#lab-streak-count').textContent=streak();$('#lab-xp').textContent=store.xp||0;$('#lab-daily-jp').textContent=wordFields(daily()).jp;$('#lab-daily-rom').textContent=wordFields(daily()).rom;$('#lab-daily-bn').textContent=wordFields(daily()).bn;setTab('cards')}
 function close(){panel.hidden=true}
 $('#lab-open').addEventListener('click',open);$('#lab-close').addEventListener('click',close);
 root.addEventListener('click',e=>{
  const tab=e.target.closest('[data-lab-tab]');if(tab){setTab(tab.dataset.labTab);return}
  if(e.target.id==='lab-daily-speak')speak(wordFields(daily()).reading);
  if(e.target.id==='lab-reveal')$('#lab-card-answer').hidden=false;
  if(e.target.id==='lab-card-speak')speak(wordFields(words[cardIndex]).reading);
  if(e.target.id==='lab-card-next'){cardIndex=(cardIndex+1)%words.length;cards()}
  if(e.target.id==='lab-card-prev'){cardIndex=(cardIndex-1+words.length)%words.length;cards()}
  if(e.target.matches('[data-lab-answer]')&&quiz&&!quiz.locked){quiz.locked=true;const picked=content._choices[+e.target.dataset.labAnswer],ok=picked===quiz.pool[quiz.i];if(ok){quiz.score++;store.xp=(store.xp||0)+5;save()}content.querySelectorAll('[data-lab-answer]').forEach(b=>{b.disabled=true;if(wordFields(content._choices[+b.dataset.labAnswer]).bn===wordFields(quiz.pool[quiz.i]).bn)b.classList.add('right');else if(b===e.target)b.classList.add('wrong')});$('#lab-quiz-feedback').innerHTML='<p class="lab-feedback">'+(ok?'ঠিক উত্তর! +5 XP':'সঠিক উত্তর: '+esc(wordFields(quiz.pool[quiz.i]).bn))+'</p><button class="hot" id="lab-quiz-next">'+(quiz.i===4?'ফলাফল দেখো':'পরের প্রশ্ন →')+'</button>';$('#lab-xp').textContent=store.xp||0}
  if(e.target.id==='lab-quiz-next'){quiz.i++;if(quiz.i===5){content.innerHTML='<div class="lab-focus"><small>QUIZ COMPLETE</small><div class="lab-clock">'+quiz.score+'/5</div><p>'+quiz.score+'টি সঠিক উত্তর। আবার অনুশীলন করো!</p><button class="hot" id="lab-quiz-again">আবার খেলো</button></div>'}else{quiz.locked=false;quizView()}}
  if(e.target.id==='lab-quiz-again')quizStart();
  if(e.target.id==='lab-focus-toggle'){if(focusTimer){clearInterval(focusTimer);focusTimer=null;focusView()}else{focusTimer=setInterval(()=>{focusLeft--;updateClock();if(focusLeft<=0){clearInterval(focusTimer);focusTimer=null;store.xp=(store.xp||0)+15;save();$('#lab-xp').textContent=store.xp;focusView();$('#lab-focus-status').textContent='Session complete · +15 XP'}},1000);focusView()}}
  if(e.target.id==='lab-focus-reset'){clearInterval(focusTimer);focusTimer=null;focusLeft=15*60;focusView()}
 });
 $('#lab-daily-jp').textContent=wordFields(daily()).jp;
 // Keyboard command palette
 const command=$('#lab-command'),input=$('#lab-command-input'),results=$('#lab-command-results');
 const sections=[['home','Overview','মূল পৃষ্ঠা'],['vocab','Vocabulary','শব্দভান্ডার'],['verbs','Verbs','ক্রিয়ার রূপ'],['kana','Kana','হিরাগানা ও কাতাকানা'],['kanji','Kanji','কাঞ্জি অনুশীলন'],['grammar','Grammar','ব্যাকরণ'],['mock','Mock exam','JLPT মক পরীক্ষা'],['progress','Progress','শেখার অগ্রগতি']];
 function showCommands(q=''){let a=sections.filter(x=>x.join(' ').toLowerCase().includes(q.toLowerCase()));results.innerHTML=a.map(x=>'<button data-command-page="'+x[0]+'"><b>'+x[1]+'</b><span>'+x[2]+'</span><i>↵</i></button>').join('')||'<p class="lab-no-results">কোনো বিভাগ পাওয়া যায়নি</p>'}
 function commandOpen(){command.hidden=false;input.value='';showCommands();input.focus()}
 function commandClose(){command.hidden=true}
 input.addEventListener('input',()=>showCommands(input.value));
 results.addEventListener('click',e=>{let b=e.target.closest('[data-command-page]');if(b){let nav=$('#nav [data-page="'+b.dataset.commandPage+'"]');if(nav)nav.click();commandClose()}});
 command.addEventListener('click',e=>{if(e.target===command)commandClose()});
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();commandOpen()}if(e.key==='Escape'){commandClose();close()}});
 showCommands();
})();