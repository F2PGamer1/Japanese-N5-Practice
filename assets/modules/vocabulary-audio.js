(()=>{
 const $=id=>document.getElementById(id);let active=false,groups=[],groupIndex=0,wordIndex=0,lessonLoop=0,deadline=0,runTimer=null,timelineTimer=null,startedAt=0,completed=0,total=0,segmentStarted=0,segmentDuration=0,segmentFraction=0;
 const panel=$('vocab-audio-panel');
 const mediaSession=()=>{try{
  if(!navigator.mediaSession||prefs.screenOffReading===false)return;
  navigator.mediaSession.metadata=new MediaMetadata({title:'Japanese N5 Vocabulary',artist:'SiRJ0 Vocabulary',album:'Lesson '+(currentGroup()?.lesson||'1–25')});
  navigator.mediaSession.playbackState=active?'playing':'none';
  navigator.mediaSession.setActionHandler('play',()=>{if(active)speechSynthesis.resume()});
  navigator.mediaSession.setActionHandler('pause',()=>{if(active)speechSynthesis.pause()});
  navigator.mediaSession.setActionHandler('stop',()=>stop('Lock-screen control থেকে Audio বন্ধ করা হয়েছে।'));
 }catch(_){}}
 const status=msg=>{$('vocab-audio-status').textContent=msg};
 const formatTime=ms=>{const sec=Math.max(0,Math.floor(ms/1000));return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')};
 const currentGroup=()=>groups[groupIndex];
 const updateTimeline=()=>{
  if(!$('vocab-audio-timeline'))return;
  const elapsed=startedAt?Date.now()-startedAt:0,group=currentGroup(),mode=$('vocab-audio-repeat-mode').value;
  const limit=mode==='unlimited'?'∞':mode==='minutes'?formatTime(Math.max(0,deadline-Date.now())):String($('vocab-audio-repeat-count').value);
  $('vocab-audio-timeline').textContent=`সময় ${formatTime(elapsed)} · Lesson ${group?group.lesson:'—'} · Repeat ${mode==='minutes'?'বাকি '+limit:lessonLoop+1+'/'+limit} · ${completed}/${total} শব্দ · ${$('vocab-audio-speed').value}×`;
  if(active&&group){
   const fraction=segmentStarted?Math.min(1,Math.max(segmentFraction,(Date.now()-segmentStarted)/Math.max(1,segmentDuration))):0;
   const modeNow=$('vocab-audio-repeat-mode').value;
   const loopsPerLesson=modeNow==='loops'?Math.max(1,Number($('vocab-audio-repeat-count').value)||1):1;
   const completedBefore=groups.slice(0,groupIndex).reduce((sum,g)=>sum+g.words.length*loopsPerLesson,0);
   const progressNow=completedBefore+(lessonLoop*Math.max(1,group.words.length))+wordIndex+fraction;
   const planned=groups.reduce((sum,g)=>sum+g.words.length*loopsPerLesson,0);
   const percent=progressNow/Math.max(1,planned)*100;
   $('vocab-audio-progress-fill').style.width=Math.min(100,percent)+'%';
  }
 };
 const syncLessons=()=>{const all=$('vocab-audio-all').checked;document.querySelectorAll('.vocab-audio-lesson').forEach(c=>{c.disabled=all;if(all)c.checked=false});};
 $('vocab-audio-all').addEventListener('change',syncLessons);
 document.querySelectorAll('.vocab-audio-lesson').forEach(c=>c.addEventListener('change',()=>{const checks=[...document.querySelectorAll('.vocab-audio-lesson')];$('vocab-audio-all').checked=checks.every(x=>!x.checked);syncLessons()}));
 $('vocab-audio-repeat-mode').addEventListener('change',e=>{const mode=e.target.value;$('vocab-audio-repeat-count-wrap').hidden=mode!=='loops';$('vocab-audio-minutes-wrap').hidden=mode!=='minutes'});
 const bengaliAudio=new Audio();bengaliAudio.preload='auto';bengaliAudio.setAttribute('playsinline','');
 let bengaliAudioActive=false;
 function stop(message='Audio playback বন্ধ করা হয়েছে।'){
  active=false;clearTimeout(runTimer);clearInterval(timelineTimer);runTimer=null;timelineTimer=null;segmentStarted=0;segmentFraction=0;panel.classList.remove('is-playing');
  if('speechSynthesis'in window)speechSynthesis.cancel();try{bengaliAudio.pause();bengaliAudio.removeAttribute('src');bengaliAudio.load();bengaliAudioActive=false}catch(_){}try{if(navigator.mediaSession)navigator.mediaSession.playbackState='none'}catch(_){}$('vocab-audio-start').disabled=false;$('vocab-audio-stop').disabled=true;
  if(message)status(message);updateTimeline();
 }
 function speakLocal(text,lang,onend,onerror){
  if(!text){onend();return}
  const speed=Number($('vocab-audio-speed').value)||1,baseRate=lang==='ja-JP'?.86:.92;
  const u=new SpeechSynthesisUtterance(String(text));u.lang=lang;u.rate=Math.min(2,baseRate*speed);
  if(lang==='bn-BD'&&typeof choosePreferredFemaleVoice==='function'){const voice=choosePreferredFemaleVoice('bn-BD');if(voice)u.voice=voice;}
  u.onstart=()=>{segmentStarted=Date.now();segmentFraction=0;segmentDuration=Math.max(550,(String(text).length*165)/Math.max(.5,u.rate));updateTimeline()};
  u.onboundary=e=>{if(segmentDuration>0&&e.charIndex>=0){segmentFraction=Math.min(.92,e.charIndex/Math.max(1,String(text).length));updateTimeline()}};
  u.onend=()=>{segmentFraction=1;updateTimeline();segmentStarted=0;onend()};u.onerror=()=>{segmentStarted=0;onerror()};speechSynthesis.speak(u);
 }
 function speakBengaliOnline(text,onend,onerror){
  const clean=String(text||'').trim();if(!clean){onend();return}
  // Use Google's gtx audio endpoint directly in an audio element. Do not fetch()
  // this cross-origin MP3: translate.google.com does not provide CORS headers.
  // Try the current translate.googleapis.com host first, then Google's translate host.
  const q=encodeURIComponent(clean);
  const urls=[
   'https://translate.googleapis.com/translate_tts?client=gtx&sl=auto&tl=bn&dt=t&q='+q,
   'https://translate.google.com/translate_tts?ie=UTF-8&client=gtx&sl=auto&tl=bn&dt=t&q='+q
  ];
  bengaliAudioActive=true;bengaliAudio.pause();bengaliAudio.removeAttribute('src');bengaliAudio.load();
  bengaliAudio.playbackRate=Number($('vocab-audio-speed').value)||1;
  segmentStarted=Date.now();segmentFraction=0;segmentDuration=Math.max(900,clean.length*190/bengaliAudio.playbackRate);updateTimeline();
  let settled=false,index=0;
  const cleanup=()=>{bengaliAudio.onended=null;bengaliAudio.onerror=null;bengaliAudio.onplaying=null;bengaliAudio.onloadedmetadata=null};
  const failOrRetry=()=>{
   if(settled)return;
   index++;
   if(index<urls.length){loadAndPlay();return}
   settled=true;cleanup();bengaliAudioActive=false;segmentStarted=0;onerror();
  };
  bengaliAudio.onplaying=()=>{segmentStarted=Date.now();updateTimeline()};
  bengaliAudio.onended=()=>{if(settled)return;settled=true;cleanup();bengaliAudioActive=false;segmentFraction=1;segmentStarted=0;updateTimeline();onend()};
  bengaliAudio.onerror=failOrRetry;
  function loadAndPlay(){
   bengaliAudio.pause();bengaliAudio.src=urls[index];bengaliAudio.load();
   const play=bengaliAudio.play();
   if(play&&typeof play.catch==='function')play.catch(failOrRetry);
  }
  loadAndPlay();
 }
 function speak(text,lang,onend,onerror){
  if(!text){onend();return}
  if(lang==='bn-BD'){
   const localVoice=typeof choosePreferredFemaleVoice==='function'?choosePreferredFemaleVoice('bn-BD'):null;
   if(navigator.onLine!==false){speakBengaliOnline(text,onend,()=>{if(localVoice){status('Online Bengali TTS পাওয়া যায়নি; Local Bengali Voice ব্যবহার করা হচ্ছে।');speakLocal(text,'bn-BD',onend,onerror)}else{status('Online Bengali TTS সংযোগ ব্যর্থ এবং এই ডিভাইসে Offline Bengali Voice নেই। Internet সংযোগ পরীক্ষা করো।');onerror()}});return}
   if(localVoice){status('Offline mode: ডিভাইসের Local Bengali Voice ব্যবহার হচ্ছে।');speakLocal(text,'bn-BD',onend,onerror);return}
   status('তুমি Offline আছো এবং এই ডিভাইসে Bengali Voice ইনস্টল নেই। বাংলা অর্থ শোনাতে Internet বা Bengali TTS Voice প্রয়োজন।');onerror();return;
  }
  speakLocal(text,lang,onend,onerror);
 }
 function advanceWord(){if(!active)return;wordIndex++;completed++;segmentStarted=0;segmentFraction=0;runTimer=setTimeout(nextWord,180)}
 function nextWord(){
  if(!active)return;
  if($('vocab-audio-repeat-mode').value==='minutes'&&Date.now()>=deadline){stop('নির্ধারিত সময় শেষ। Audio session সম্পন্ন হয়েছে।');return}
  let group=currentGroup();
  if(!group){if($('vocab-audio-repeat-mode').value==='unlimited'){groupIndex=0;group=groups[0];lessonLoop=0;wordIndex=0}else{stop('সব নির্বাচিত Lesson সম্পন্ন হয়েছে।');return}}
  if(wordIndex>=group.words.length){
   wordIndex=0;lessonLoop++;
   const mode=$('vocab-audio-repeat-mode').value,repeatLimit=mode==='minutes'?1:Number($('vocab-audio-repeat-count').value);
   const advanceLesson=mode==='unlimited'||mode==='minutes'||(mode==='loops'&&lessonLoop>=repeatLimit);
   if(advanceLesson){
    groupIndex++;lessonLoop=0;
    if(groupIndex>=groups.length){
     if(mode==='unlimited'||mode==='minutes')groupIndex=0;
     else{$('vocab-audio-progress-fill').style.width='100%';stop(`সম্পন্ন! ${groups.length}টি Lesson শেষ হয়েছে। মোট ${completed}টি শব্দ শোনানো হয়েছে।`);return;}
    }
    group=currentGroup();
   }
  }
  const item=currentGroup().words[wordIndex],mode=$('vocab-audio-repeat-mode').value;
  const repeatLabel=mode==='unlimited'?'∞':mode==='minutes'?'সময়ভিত্তিক':`${lessonLoop+1}/${$('vocab-audio-repeat-count').value}`;
  status(`▶ Lesson ${currentGroup().lesson} · Repeat ${repeatLabel} · শব্দ ${wordIndex+1}/${currentGroup().words.length} · ${item.j} — ${item.b}`);segmentStarted=0;segmentFraction=0;updateTimeline();
  speak(item.j,'ja-JP',()=>{if(!active)return;speak(item.b,'bn-BD',advanceWord,()=>{if(!active)return;advanceWord()})},()=>{if(!active)return;speak(item.b,'bn-BD',advanceWord,()=>{if(!active)return;advanceWord()})});
 }
 $('vocab-audio-start').addEventListener('click',()=>{
  if(!('speechSynthesis'in window)||!window.SpeechSynthesisUtterance){status('এই Browser-এ Text-to-Speech সমর্থিত নয়। Chrome/Android browser ব্যবহার করে দেখো।');return}
  const selected=$('vocab-audio-all').checked?Array.from({length:25},(_,i)=>String(i+1)):[...document.querySelectorAll('.vocab-audio-lesson:checked')].map(c=>c.value);
  if(!selected.length){status('অন্তত একটি Lesson নির্বাচন করো।');return}
  groups=selected.map(lesson=>({lesson,words:vocabData.filter(w=>String(w.l)===lesson&&String(w.j||'').trim()&&String(w.b||'').trim())})).filter(g=>g.words.length);
  if(!groups.length){status('নির্বাচিত Lesson-এ শোনানোর মতো vocabulary পাওয়া যায়নি।');return}
  stop('নতুন Audio session প্রস্তুত হচ্ছে।');active=true;groupIndex=0;wordIndex=0;lessonLoop=0;completed=0;total=groups.reduce((n,g)=>n+g.words.length,0);startedAt=Date.now();deadline=Date.now()+Number($('vocab-audio-minutes').value)*60000;
  panel.classList.add('is-playing');$('vocab-audio-start').disabled=true;$('vocab-audio-stop').disabled=false;mediaSession();
  status(`${selected.map(x=>'L'+x).join(', ')} · ${total}টি শব্দ · Speed ${$('vocab-audio-speed').value}× · প্রতিটি Lesson নির্ধারিত সংখ্যক বার শেষ করে পরের Lesson-এ যাবে।`);
  speechSynthesis.cancel();timelineTimer=setInterval(updateTimeline,60);updateTimeline();nextWord();
 });
 $('vocab-audio-stop').addEventListener('click',()=>stop());
 $('vocab-audio-speed').addEventListener('change',()=>{if(active)status(`Playback speed ${$('vocab-audio-speed').value}× করা হয়েছে। পরের শব্দ থেকে নতুন speed কার্যকর হবে।`);updateTimeline()});
 document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('is-backgrounded',document.hidden);if(document.hidden){if(active&&prefs.screenOffReading!==false)mediaSession();}else if(active){try{if(speechSynthesis.paused)speechSynthesis.resume()}catch(_){}}});
 window.addEventListener('pagehide',()=>{if(active)stop('পৃষ্ঠা বন্ধ হওয়ায় Audio বন্ধ হয়েছে।')});
 if($('screen-off-reading-toggle'))$('screen-off-reading-toggle').checked=prefs.screenOffReading!==false;
 syncLessons();updateTimeline();
})();
