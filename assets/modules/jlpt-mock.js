(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 if(!$('jlpt-mock-screen')) return;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const shuffle=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
 const sample=(a,n)=>shuffle(a).slice(0,Math.min(n,a.length));
 const uniq=a=>[...new Set(a.map(x=>String(x??'').trim()).filter(Boolean))];
 const options=(answer,candidates)=>shuffle(uniq([answer,...shuffle(candidates).filter(x=>String(x)!==String(answer))]).slice(0,4));
 const letters=['①','②','③','④'];
 let difficulty='easy', exam=null, timer=null;
 const sectionMeta=[
  {key:'vocab-kanji',title:'Vocabulary & Kanji · 文字・語彙',jp:'言語知識（文字・語彙）',minutes:20},
  {key:'grammar-reading',title:'Grammar & Reading · 文法・読解',jp:'言語知識（文法）・読解',minutes:40},
  {key:'listening',title:'Listening · 聴解',jp:'聴解',minutes:30}
 ];
 function makeQuestion(category,prompt,answer,candidates,extra={}){
  return {category,prompt,answer:String(answer),options:options(answer,candidates),explain:extra.explain||'',passage:extra.passage||'',audio:extra.audio||'',transcript:extra.transcript||'',bn:extra.bn||''};
 }
  function getExamVocabularySource(level){
   const words=(Array.isArray(vocabData)?vocabData:[]).filter(w=>w&&w.j&&w.b&&Number(w.l)>=1&&Number(w.l)<=10);
   const easy=words.filter(w=>Number(w.l)<=5),hard=words.filter(w=>Number(w.l)>=6&&Number(w.l)<=10);
   const preferred=level==='hard'?hard:easy;return preferred.length>=10?preferred:words;
  }
  function buildKanjiQuestions(level){
   const source=getExamVocabularySource(level);let kanjiWords=source.filter(w=>w.k&&String(w.k).trim()&&w.k!==w.j&&String(w.j).trim());
   if(kanjiWords.length<10)kanjiWords=getExamVocabularySource('easy').concat(getExamVocabularySource('hard')).filter(w=>w.k&&String(w.k).trim()&&w.k!==w.j&&String(w.j).trim());
   const out=[];
   sample(kanjiWords,5).forEach(w=>{const d=kanjiWords.filter(x=>x.j!==w.j).map(x=>x.j);out.push(makeQuestion('Kanji Reading · 漢字の読み方',`「${w.k}」の読み方はどれですか。`,w.j,d,{explain:`${w.k} の読み方は ${w.j}。বাংলা অর্থ: ${w.b}`}))});
   sample(kanjiWords,5).forEach(w=>{const d=kanjiWords.filter(x=>x.k!==w.k).map(x=>x.k);out.push(makeQuestion('Orthography · 表記',`「${w.j}」を漢字で書くとどれですか。`,w.k,d,{explain:`${w.j} = ${w.k}。বাংলা অর্থ: ${w.b}`}))});
   return shuffle(out);
  }
  function buildVocabularyQuestions(level){
   const contextBank=[
    {sentence:'まいあさ みずを ____。',answer:'のみます',d:['たべます','ききます','かいます'],why:'のみます = পান করি।'},
    {sentence:'きのう ともだちに ほんを ____。',answer:'かしました',d:['かりました','およぎました','ねました'],why:'かしました = ধার দিয়েছিলাম।'},
    {sentence:'にちようびに こうえんへ ____。',answer:'いきます',d:['のみます','おきます','かきます'],why:'いきます = যাই।'},
    {sentence:'まいばん １０じに ____。',answer:'ねます',d:['あいます','あらいます','つくります'],why:'ねます = ঘুমাই。'},
    {sentence:'スーパーで やさいを ____。',answer:'かいました',d:['ききました','およぎました','ならいました'],why:'かいました = কিনেছিলাম。'},
    {sentence:'せんせいの はなしを ____。',answer:'ききます',d:['かいます','あびます','かえります'],why:'ききます = শুনি。'},
    {sentence:'まいにち にほんごを ____。',answer:'べんきょうします',d:['りょこうします','けっこんします','うんどうします'],why:'べんきょうします = পড়াশোনা করি。'},
    {sentence:'あした ６じに ____。',answer:'おきます',d:['しめます','とります','わすれます'],why:'おきます = ঘুম থেকে উঠি。'},
    {sentence:'ひるごはんの あとで コーヒーを ____。',answer:'のみます',d:['かきます','あいます','よみます'],why:'コーヒーを のみます = কফি পান করি।'},
    {sentence:'デパートで あたらしい くつを ____。',answer:'かいました',d:['ききました','はしりました','ねました'],why:'くつを かいました = জুতা কিনেছি।'}
   ];
   const paraphrase=[
    ['すこし','ちょっと',['たくさん','とても','いつも'],'すこし ও ちょっと দুটিই “একটু” বোঝায়。'],
    ['たくさん','いっぱい',['すこし','あまり','ぜんぜん'],'たくさん ও いっぱい দুটিই “অনেক” বোঝায়。'],
    ['とても','たいへん',['すこし','すぐ','ゆっくり'],'とても এবং たいへん “খুব” অর্থে কাছাকাছি。'],
    ['すぐ','まもなく',['ゆっくり','いつも','ときどき'],'すぐ ও まもなく অল্প সময়ের মধ্যে বোঝায়。'],
    ['だいたい','おおよそ',['ぜんぜん','たぶん','とても'],'だいたい এবং おおよそ “প্রায়/মোটামুটি” বোঝায়。'],
    ['ちかく','そば',['とおく','うしろ','なか'],'ちかく ও そば “কাছে” বোঝায়。'],
    ['つぎ','そのあと',['まえ','きのう','いつも'],'つぎ = পরবর্তী; そのあと = তার পরে。'],
    ['いそがしい','ひまではない',['しずか','やさしい','あたらしい'],'いそがしい = ব্যস্ত; ひまではない একই ভাবের কাছাকাছি。']
   ];
   const out=[];sample(contextBank,5).forEach(q=>out.push(makeQuestion('Vocabulary · 文脈規定',q.sentence,q.answer,q.d,{explain:q.why})));
   sample(paraphrase,5).forEach(([word,answer,d,why])=>out.push(makeQuestion('Vocabulary · 言い換え',`「${word}」と意味が近いものはどれですか。`,answer,d,{explain:why})));
   return shuffle(out);
  }
  function buildGrammarQuestions(level){
  let pool=[];
  try{pool=typeof generateGrammarQuestions==='function'?generateGrammarQuestions('all'):[]}catch(e){console.warn('Grammar bank unavailable for mock exam',e)}
  pool=(pool||[]).filter(q=>q&&q.correctAnswer&&Array.isArray(q.options)&&q.options.length>=3);
  const focused=level==='hard'?pool.filter(q=>Number(q.l)>=6&&Number(q.l)<=10):pool.filter(q=>Number(q.l)>=1&&Number(q.l)<=5);
  if(focused.length>=9)pool=focused;
  const out=sample(pool,9).map(q=>makeQuestion('Sentential Grammar · 文の文法',q.blank||q.question||q.j,q.correctAnswer,q.options,{explain:q.explanation||q.u||''}));
  const compositions=[
   {prompt:'文を正しく並べたものはどれですか。',answer:'わたしは まいあさ ７じに おきます。',d:['わたしは まいあさ ７じを おきます。','わたしは まいあさ ７じで おきます。','わたしは まいあさ ７じへ おきます。'],why:'নির্দিষ্ট সময় বোঝাতে সময়ের পরে に বসে。'},
   {prompt:'文を正しく並べたものはどれですか。',answer:'ともだちと えいがを みました。',d:['ともだちに えいがと みました。','ともだちで えいがを みました。','ともだちを えいがに みました。'],why:'সঙ্গী বোঝাতে と, direct object বোঝাতে を ব্যবহার হয়。'},
   {prompt:'文を正しく並べたものはどれですか。',answer:'へやに つくえが あります。',d:['へやで つくえを あります。','へやを つくえが あります。','へやへ つくえに あります。'],why:'কোনো স্থানে বস্তু আছে: Place に N が あります。'},
   {prompt:'文を正しく並べたものはどれですか。',answer:'にほんごを はなすことが できます。',d:['にほんごが はなすことを できます。','にほんごを はなしますことが できます。','にほんごで はなすことを あります。'],why:'সক্ষমতা বোঝাতে Dictionary form + ことができます হয়。'},
   {prompt:'文を正しく並べたものはどれですか。',answer:'あめが ふったら、うちに います。',d:['あめが ふるたら、うちを います。','あめを ふったら、うちで あります。','あめが ふってら、うちに います。'],why:'Vた-form + ら শর্ত বোঝায়。'}
  ];
  sample(compositions,4).forEach(q=>out.push(makeQuestion('Sentence Composition · 文の組み立て',q.prompt,q.answer,q.d,{explain:q.why})));
  const textGrammar=[
   {prompt:'わたしは まいあさ ６じに おきます。____、あさごはんを たべます。',answer:'それから',options:['それから','でも','しかし','だから'],why:'それから পরবর্তী কাজ/ঘটনা যুক্ত করে。'},
   {prompt:'きょうは あめです。____、うちで べんきょうします。',answer:'ですから',options:['ですから','それに','それから','それでは'],why:'কারণ/ফল বোঝাতে ですから ব্যবহার হতে পারে。'},
   {prompt:'この みせは やすいです。____、とても おいしいです。',answer:'そして',options:['そして','どうして','いくら','だれ'],why:'そして ধারাবাহিকভাবে আরেকটি তথ্য যোগ করে。'}
  ];
  sample(textGrammar,2).forEach(q=>out.push(makeQuestion('Text Grammar · 文章の文法',q.prompt,q.answer,q.options,{explain:q.why})));
  return shuffle(out);
 }
 function buildReadingQuestions(level){
  const p1=level==='hard'
   ?'たなかさんは まいあさ ６じはんに おきます。７じに あさごはんを たべて、７じ４０ぷんに うちを でます。えきまで あるいて１０ぷんです。８じの でんしゃに のって、８じ３０ぷんに かいしゃへ つきます。きょうは かいしゃの あとで としょかんへ いきます。'
   :'たなかさんは まいあさ ７じに おきます。８じに うちを でます。バスで がっこうへ いきます。がっこうは ９じに はじまります。';
  const p2=level==='hard'
   ?'さくらとしょかんのおしらせ：げつようびから きんようびまで あさ９じから よる８じまで あいています。どようびは ごご５じに しまります。にちようびと １２がつ２９にちから １がつ３にちまでは やすみです。本は ２しゅうかん かりることができます。'
   :'としょかんは げつようびから どようびまで あいています。じかんは あさ９じから ごご５じまでです。にちようびは やすみです。';
  const p3='ミラーさんへ。あしたの にほんごの クラスは １０じからです。ノートと えんぴつを もってきてください。クラスの あとで せんせいと はなします。';
  const qs=[
   makeQuestion('Reading · 短文理解','たなかさんは なんじに おきますか。',level==='hard'?'６じはん':'７じ',['６じ','６じはん','７じ','８じ'],{passage:p1,explain:'Passage-এ ঘুম থেকে ওঠার সময়টি সরাসরি বলা হয়েছে。'}),
   makeQuestion('Reading · 短文理解','たなかさんは なんで がっこう／かいしゃへ いきますか。',level==='hard'?'でんしゃ':'バス',['バス','でんしゃ','じてんしゃ','あるいて'],{passage:p1,explain:'যাতায়াতের মাধ্যম passage-এ উল্লেখ আছে。'}),
   makeQuestion('Reading · 短文理解','たなかさんは きょう どこへ いきますか。',level==='hard'?'としょかん':'がっこう',['としょかん','びょういん','ぎんこう','こうえん'],{passage:p1,explain:'শেষের বাক্যে আজ কোথায় যাওয়ার কথা বলা হয়েছে。'}),
   makeQuestion('Reading · 情報検索','どようびは なんじに しまりますか。','ごご５じ',['ごご３じ','ごご４じ','ごご５じ','ごご８じ'],{passage:p2,explain:'শনিবারের closing time ৫টা বলা আছে。'}),
   makeQuestion('Reading · 情報検索','にちようびは あいていますか。','いいえ、やすみです',['はい、あいています','いいえ、やすみです','ごご５じまでです','あさ９じからです'],{passage:p2,explain:'রবিবার বন্ধ থাকে。'}),
   makeQuestion('Reading · 情報検索','本は なんしゅうかん かりられますか。','２しゅうかん',['１しゅうかん','２しゅうかん','３しゅうかん','４しゅうかん'],{passage:p2,explain:'বই ধার নেওয়ার সময়সীমা ২ সপ্তাহ。'}),
   makeQuestion('Reading · メモ理解','あした なんじから クラスが はじまりますか。','１０じ',['９じ','９じはん','１０じ','１０じはん'],{passage:p3,explain:'নোটে ক্লাস শুরুর সময় ১০টা বলা হয়েছে。'}),
   makeQuestion('Reading · メモ理解','ミラーさんは なにを もっていきますか。','ノートと えんぴつ',['ほんと かばん','ノートと えんぴつ','みずと パン','しゃしんと てがみ'],{passage:p3,explain:'নোটে নোটবুক ও পেন্সিল আনতে বলা হয়েছে。'})
  ];
  return shuffle(qs);
 }
 function buildListeningQuestions(){
  const bank=Array.isArray(window.__sirjoN5ListeningBank)?window.__sirjoN5ListeningBank:[];
  const formatFor=m=>m===1?'Listening · Task-based Comprehension':m===2?'Listening · Quick Response':m===5?'Listening · Verbal Expressions / Picture':'Listening · Key Points Comprehension';
  return shuffle(bank.filter(q=>q&&q.audio&&Array.isArray(q.options)&&q.options.length>=4).map(q=>{
   const pairs=q.options.map((o,i)=>({text:Array.isArray(o)?String(o[0]):String(o),visual:q.visualOptions?.[i]||null,oldIndex:i}));
   const correct=pairs[Number(q.a)]||pairs[0];
   const mixed=shuffle(pairs);
   return {category:q.formatName||formatFor(q.m),prompt:q.q||'話を聞いて、質問に答えてください。',audio:q.audio,transcript:q.audio,answer:correct.text,options:mixed.map(x=>x.text),visualOptions:q.visualOptions?mixed.map(x=>x.visual):null,visualPrompt:q.visualPrompt||'',scenarioImage:q.scenarioImage||null,explain:q.why||'',bn:q.bn||''};
  }));
 }
 function buildExam(level){
  const sections=[
   { ...sectionMeta[0],questions:shuffle([...buildVocabularyQuestions(level),...buildKanjiQuestions(level)])},
   { ...sectionMeta[1],questions:[...buildGrammarQuestions(level),...buildReadingQuestions(level)]},
   { ...sectionMeta[2],questions:buildListeningQuestions()}
  ];
  if(!sections[2].questions.length){
   sections[2].questions=[
    makeQuestion('Listening · Quick Response','おなまえは？','シルジョです',['がくせいです','シルジョです','あしたです','にほんです'],{audio:'おなまえは？',explain:'নামের প্রশ্নের উত্তরে নিজের নাম বলা হয়。'}),
    makeQuestion('Listening · Key Points','なんじに いきますか。','はちじに いきます',['あしたです','はちじに いきます','ひとりです','がっこうです'],{audio:'なんじに いきますか。 はちじに いきます。',explain:'সময় জানতে なんじ ব্যবহার হয়েছে。'})
   ];
  }
  return sections;
 }
 function selectedDifficulty(level){difficulty=level;document.querySelectorAll('[data-mock-difficulty]').forEach(b=>{const on=b.dataset.mockDifficulty===level;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});}
 function mmss(seconds){const s=Math.max(0,seconds|0);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
 function currentSection(){return exam?.sections[exam.sectionIndex]||null}
 function currentQuestion(){const s=currentSection();return s?.questions[exam.questionIndex]||null}
 function answerIndex(q){return q.options.findIndex(x=>String(x)===String(q.answer))}
 function stopTimer(){if(timer){clearInterval(timer);timer=null}}
 function startTimer(){stopTimer();timer=setInterval(()=>{
  if(!exam||exam.finished)return;
  const s=currentSection();if(!s)return;
  s.remaining=Math.max(0,(s.remaining??s.minutes*60)-1);
  $('jlpt-mock-clock').textContent=mmss(s.remaining);
  if(s.remaining<=0){advanceSection(true);return;}
 },1000)}
 function startMock(){
  stopTimer();
  try{if('speechSynthesis'in window)speechSynthesis.cancel()}catch(_){}
  const sections=buildExam(difficulty).map(s=>({...s,remaining:s.minutes*60,answers:{}}));
  exam={difficulty,sections,sectionIndex:0,questionIndex:0,startedAt:Date.now(),finished:false};
  $('jlpt-mock-config').hidden=true;$('jlpt-mock-results').hidden=true;$('jlpt-mock-running').hidden=false;
  showScreen('jlpt-mock-screen');renderExamQuestion();startTimer();
 }
 function renderExamQuestion(){
  const s=currentSection(),q=currentQuestion();if(!s||!q)return;
  const i=exam.questionIndex,answered=Object.keys(s.answers).length;
  $('jlpt-mock-section-kicker').textContent=`SECTION ${exam.sectionIndex+1} / ${exam.sections.length} · ${s.key.toUpperCase()}`;
  $('jlpt-mock-section-title').textContent=s.title;$('jlpt-mock-section-subtitle').textContent=s.jp;
  $('jlpt-mock-clock').textContent=mmss(s.remaining);
  $('jlpt-mock-question-count').textContent=`Question ${i+1} / ${s.questions.length}`;
  $('jlpt-mock-answered-count').textContent=`Answered ${answered} / ${s.questions.length}`;
  $('jlpt-mock-progress-fill').style.width=`${Math.round((i+1)/s.questions.length*100)}%`;
  const chosen=s.answers[i];
  const passage=q.passage?`<div class="jlpt-mock-passage"><div class="jlpt-mock-passage-label">READ THE TEXT</div>${esc(q.passage)}</div>`:'';
  const audio=q.audio?`<div class="jlpt-mock-audio-row"><button class="jlpt-mock-audio-button" type="button" id="jlpt-mock-play-audio">▶ 音声を聞く</button><p>Japanese audio শুনে উত্তর নির্বাচন করো। প্রয়োজনে আবার শুনতে পারবে।</p></div>`:'';
  const visualPrompt=q.visualPrompt?`<div class="jlpt-mock-visual-prompt">${esc(q.visualPrompt)}</div>`:'';
  const scenarioVisual=q.scenarioImage?`<div class="jlpt-mock-scenario-image-wrap"><img class="jlpt-mock-scenario-image" src="${esc(q.scenarioImage)}" alt="Listening situation illustration"></div>`:'';
  const visualMode=Array.isArray(q.visualOptions)&&q.visualOptions.length===q.options.length&&q.visualOptions.every(Boolean);
  const optionMarkup=q.options.map((o,n)=>`<button type="button" class="jlpt-mock-option ${visualMode?'jlpt-mock-option-visual':''} ${chosen===n?'selected':''}" data-mock-answer="${n}" aria-pressed="${chosen===n}"><span class="option-index">${letters[n]||n+1}</span>${visualMode?`<img class="jlpt-mock-option-image" src="${esc(q.visualOptions[n])}" alt="${esc(o)}" loading="eager">`:''}<span class="jlpt-mock-option-text">${esc(o)}</span></button>`).join('');
  $('jlpt-mock-question').innerHTML=`<div class="jlpt-mock-question-head"><span class="jlpt-mock-kind">${esc(q.category||'Question')}</span><span class="jlpt-mock-question-number">問 ${i+1}</span></div>${passage}${audio}<div class="jlpt-mock-prompt">${esc(q.prompt||'')}</div>${visualPrompt}${scenarioVisual}<div class="jlpt-mock-options ${visualMode?'jlpt-mock-options-visual':''}">${optionMarkup}</div>`;
  $('jlpt-mock-question').querySelectorAll('[data-mock-answer]').forEach(b=>b.addEventListener('click',()=>{
   const index=Number(b.dataset.mockAnswer);s.answers[i]=index;
   $('jlpt-mock-question').querySelectorAll('[data-mock-answer]').forEach(x=>{const on=Number(x.dataset.mockAnswer)===index;x.classList.toggle('selected',on);x.setAttribute('aria-pressed',String(on))});
   $('jlpt-mock-answered-count').textContent=`Answered ${Object.keys(s.answers).length} / ${s.questions.length}`;
   updateQuestionNav();
  }));
  const play=$('jlpt-mock-play-audio');if(play)play.addEventListener('click',()=>playJapaneseAudio(q.audio,play));
  $('jlpt-mock-prev').disabled=i===0;
  $('jlpt-mock-next').disabled=i===s.questions.length-1;
  $('jlpt-mock-next').textContent=i===s.questions.length-1?'Last question':'Next →';
  $('jlpt-mock-submit-section').textContent=exam.sectionIndex===exam.sections.length-1?'Finish exam →':'Next section →';
  updateQuestionNav();
 }
 function updateQuestionNav(){
  const s=currentSection(),root=$('jlpt-mock-question-nav');if(!s)return;
  root.innerHTML=s.questions.map((q,i)=>`<button type="button" class="jlpt-mock-nav-button ${i===exam.questionIndex?'current':''} ${s.answers[i]===undefined?'':'answered'}" data-mock-jump="${i}" aria-label="Question ${i+1}${s.answers[i]===undefined?', unanswered':', answered'}">${i+1}</button>`).join('');
  root.querySelectorAll('[data-mock-jump]').forEach(b=>b.addEventListener('click',()=>{exam.questionIndex=Number(b.dataset.mockJump);renderExamQuestion()}));
 }
 function playJapaneseAudio(text,button){
  if(!('speechSynthesis'in window)||!window.SpeechSynthesisUtterance){button.textContent='TTS unavailable';return}
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(text||''));u.lang='ja-JP';u.rate=.88;u.pitch=1;u.onstart=()=>{button.textContent='■ Playing…'};u.onend=()=>{button.textContent='↻ Replay audio'};u.onerror=()=>{button.textContent='↻ আবার চেষ্টা করো'};speechSynthesis.speak(u)}catch(e){button.textContent='Audio unavailable'}
 }
 function moveQuestion(delta){const s=currentSection();if(!s)return;const n=exam.questionIndex+delta;if(n<0||n>=s.questions.length)return;try{speechSynthesis.cancel()}catch(_){}exam.questionIndex=n;renderExamQuestion()}
 function advanceSection(timeUp=false){
  if(!exam)return;
  try{speechSynthesis.cancel()}catch(_){}
  const s=currentSection();
  if(!timeUp){const unanswered=s.questions.length-Object.keys(s.answers).length;if(unanswered>0&&!confirm(`${unanswered}টি প্রশ্নের উত্তর দেওয়া হয়নি। এই section জমা দিয়ে পরের অংশে যাবে?`))return;}
  if(exam.sectionIndex<exam.sections.length-1){exam.sectionIndex++;exam.questionIndex=0;renderExamQuestion();startTimer();if(timeUp)showToast('সময় শেষ! পরের section শুরু হয়েছে।')}
  else finishMock();
 }
 function sectionStats(section,filter=null){
  const selected=section.questions.map((q,i)=>({q,i})).filter(x=>!filter||filter(x.q));
  let correct=0;selected.forEach(({q,i})=>{const idx=section.answers[i];if(idx!==undefined&&String(q.options[idx])===String(q.answer))correct++});
  return {correct,total:selected.length,answered:selected.filter(x=>section.answers[x.i]!==undefined).length,raw:`${correct} / ${selected.length}`};
 }
 function finishMock(){
   stopTimer();if(!exam)return;exam.finished=true;try{if('speechSynthesis'in window)speechSynthesis.cancel()}catch(_){}
   const [vocabKanji,grammarReading,listening]=exam.sections;
   const v=sectionStats(vocabKanji,q=>String(q.category||'').startsWith('Vocabulary'));
   const k=sectionStats(vocabKanji,q=>String(q.category||'').startsWith('Kanji'));
   const grammar=sectionStats(grammarReading,q=>!String(q.category||'').startsWith('Reading'));
   const reading=sectionStats(grammarReading,q=>String(q.category||'').startsWith('Reading'));
   const g={correct:grammar.correct+reading.correct,total:grammar.total+reading.total};
   const l=sectionStats(listening);
   // JLPT N5 has TWO official scoring sections. The mock keeps four practice
   // categories, but Vocabulary + Kanji + Grammar/Reading are combined into
   // Language Knowledge (Vocabulary/Grammar)・Reading for the 0–120 estimate.
   // Listening is scored separately on a 0–60 estimate. These are linear
   // accuracy estimates, not the JLPT's proprietary scaled scores.
   const langCorrect=v.correct+k.correct+g.correct,langTotal=v.total+k.total+g.total;
   const languageScore=langTotal?Math.round(langCorrect/langTotal*120):0;
   const listeningScore=l.total?Math.round(l.correct/l.total*60):0;
   const totalScore=languageScore+listeningScore;
   const languagePass=languageScore>=38;
   const listeningPass=listeningScore>=19;
   const overallScorePass=totalScore>=80;
   const pass=overallScorePass&&languagePass&&listeningPass;
   const pct=x=>x.total?Math.round(x.correct/x.total*100):0;
   const badge=(ok)=>`<span class="jlpt-score-status ${ok?'pass':'fail'}">${ok?'PASS · 合格':'FAIL · 不合格'}</span>`;
   const failedRules=[];
   if(!overallScorePass)failedRules.push('Overall score 80-এর কম');
   if(!languagePass)failedRules.push('Language Knowledge・Reading 38-এর কম');
   if(!listeningPass)failedRules.push('Listening 19-এর কম');
   $('jlpt-mock-running').hidden=true;$('jlpt-mock-results').hidden=false;
   $('jlpt-mock-total-score').textContent=`${totalScore} / 180`;
   const passLabel=$('jlpt-mock-pass-label');
   passLabel.className=`jlpt-mock-pass-label ${pass?'pass':'fail'}`;
   passLabel.textContent=pass?'OVERALL PASS · 合格':'OVERALL FAIL · 不合格';
   $('jlpt-mock-result-note').textContent=`${exam.difficulty.toUpperCase()} Mode · ${pass?'N5-এর তিনটি pass condition-ই পূরণ হয়েছে।':'Fail-এর কারণ: '+failedRules.join(' · ')+'.'} Vocabulary ${v.correct}/${v.total} · Kanji ${k.correct}/${k.total} · Grammar ${grammar.correct}/${grammar.total} · Reading ${reading.correct}/${reading.total} · Listening ${l.correct}/${l.total}। Score raw accuracy থেকে linear estimate; official JLPT scaled score নয়।`;
   $('jlpt-mock-score-cards').innerHTML=`
    <article class="jlpt-mock-score-card scoring-section-card"><div class="jlpt-score-card-title"><small>SCORING SECTION 1</small><strong>Language Knowledge<br>(Vocabulary/Grammar)・Reading</strong></div><div class="jlpt-score-card-value"><b>${languageScore} / 120</b>${badge(languagePass)}</div><span>Sectional pass mark: 38 · Raw ${langCorrect}/${langTotal}</span></article>
    <article class="jlpt-mock-score-card scoring-section-card"><div class="jlpt-score-card-title"><small>SCORING SECTION 2</small><strong>Listening · 聴解</strong></div><div class="jlpt-score-card-value"><b>${listeningScore} / 60</b>${badge(listeningPass)}</div><span>Sectional pass mark: 19 · Raw ${l.correct}/${l.total}</span></article>
    <article class="jlpt-mock-score-card scoring-total-card"><div class="jlpt-score-card-title"><small>OVERALL RESULT</small><strong>Total Score</strong></div><div class="jlpt-score-card-value"><b>${totalScore} / 180</b>${badge(overallScorePass&&languagePass&&listeningPass)}</div><span>Overall pass mark: 80 · ${pass?'Both scoring sections passed':'Must pass total and both scoring sections'}</span></article>`;
   $('jlpt-mock-result-breakdown').innerHTML=`<div class="jlpt-mock-breakdown-item"><strong>Vocabulary · Raw practice result</strong><span>${v.correct} / ${v.total} correct · ${pct(v)}%</span></div><div class="jlpt-mock-breakdown-item"><strong>Kanji · Raw practice result</strong><span>${k.correct} / ${k.total} correct · ${pct(k)}%</span></div><div class="jlpt-mock-breakdown-item"><strong>Grammar · Raw practice result</strong><span>${grammar.correct} / ${grammar.total} correct · ${pct(grammar)}%</span></div><div class="jlpt-mock-breakdown-item"><strong>Reading · Raw practice result</strong><span>${reading.correct} / ${reading.total} correct · ${pct(reading)}%</span></div><div class="jlpt-mock-breakdown-item"><strong>Listening · Raw practice result</strong><span>${l.correct} / ${l.total} correct · ${pct(l)}%</span></div><div class="jlpt-mock-breakdown-item"><strong>Unanswered</strong><span>${exam.sections.reduce((n,s)=>n+s.questions.length-Object.keys(s.answers).length,0)} questions</span></div>`;
   const mistakes=[];
   exam.sections.forEach(section=>section.questions.forEach((q,i)=>{const idx=section.answers[i],user=idx===undefined?null:q.options[idx],ok=user!==null&&String(user)===String(q.answer);if(!ok)mistakes.push({section:section.title,q,user})}));
   $('jlpt-mock-review-count').textContent=`${mistakes.length} review items`;
   $('jlpt-mock-review').innerHTML=mistakes.length?mistakes.map((x,i)=>`<article class="jlpt-mock-review-item"><strong>${i+1}. ${esc(x.section)} · ${esc(x.q.category||'Question')}</strong><p>${esc(x.q.prompt||'')}</p>${x.q.transcript?`<p><b>Listening transcript:</b> ${esc(x.q.transcript)}</p>`:''}<p>তোমার উত্তর: <span class="review-answer">${x.user===null?'উত্তর দেওয়া হয়নি':esc(x.user)}</span></p><p>সঠিক উত্তর: <span class="review-answer">${esc(x.q.answer)}</span></p>${x.q.explain?`<p>ব্যাখ্যা: ${esc(x.q.explain)}</p>`:''}</article>`).join(''):'<div class="jlpt-mock-review-item correct-review"><strong>Excellent! সব প্রশ্ন সঠিক হয়েছে।</strong><p>ভুল বা unanswered প্রশ্ন নেই। নতুন random exam দিয়ে আবার যাচাই করো।</p></div>';
   showScreen('jlpt-mock-screen');
  }
  function resetMock(){stopTimer();try{if('speechSynthesis'in window)speechSynthesis.cancel()}catch(_){}exam=null;$('jlpt-mock-running').hidden=true;$('jlpt-mock-results').hidden=true;$('jlpt-mock-config').hidden=false;showScreen('jlpt-mock-screen')}
 document.querySelectorAll('[data-mock-difficulty]').forEach(b=>b.addEventListener('click',()=>selectedDifficulty(b.dataset.mockDifficulty)));
 $('open-jlpt-mock').addEventListener('click',()=>{resetMock();showScreen('jlpt-mock-screen')});
 $('jlpt-mock-home').addEventListener('click',()=>{if(exam&&!exam.finished&&!confirm('Mock exam থেকে বের হলে বর্তমান attempt বাতিল হবে। বের হবে?'))return;resetMock();showScreen('home-screen')});
 $('jlpt-mock-start').addEventListener('click',startMock);
 $('jlpt-mock-prev').addEventListener('click',()=>moveQuestion(-1));
 $('jlpt-mock-next').addEventListener('click',()=>moveQuestion(1));
 $('jlpt-mock-submit-section').addEventListener('click',()=>advanceSection(false));
 $('jlpt-mock-exit').addEventListener('click',()=>{if(confirm('চলমান exam বাতিল করে Home-এ ফিরবে?')){resetMock();showScreen('home-screen')}});
 $('jlpt-mock-result-home').addEventListener('click',()=>{resetMock();showScreen('home-screen')});
 $('jlpt-mock-retry').addEventListener('click',()=>{resetMock();startMock()});
 selectedDifficulty('easy');
})();
