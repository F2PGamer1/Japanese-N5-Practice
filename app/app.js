import {buildVocab,buildGrammarReading,buildListening} from './mock.js';

const D=window.JP_DATA,X=window.JP_EXTRA;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const words=D.vocabData.map((w,id)=>({...w,id}));
const view=$('#view');

let store={};try{store=JSON.parse(localStorage.getItem('n5app_v3'))||{}}catch{}
store={theme:'light',answered:0,correct:0,stars:[],wrong:[],...store};
const today=()=>new Date().toLocaleDateString('en-CA');
function bump(){
  const t=today();
  if(store.day!==t){const y=new Date();y.setDate(y.getDate()-1);store.streak=store.day===y.toLocaleDateString('en-CA')?(store.streak||0)+1:1;store.day=t;store.done=0}
  store.done++;
}
const save=()=>{try{localStorage.setItem('n5app_v3',JSON.stringify(store))}catch{}};
document.documentElement.dataset.theme=store.theme;
$('#theme').onclick=()=>{store.theme=store.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=store.theme;save()};

let toastT;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),3500)};

/* ---------- speech: text to speech + speech to text ---------- */
const NP=window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins:null;
function say(text,rate=.85){
  if(NP)return void NP.TextToSpeech.speak({text:text.replace(/___/g,' '),lang:'ja-JP',rate}).catch(()=>toast('ফোনে জাপানি ভয়েস (Text-to-speech) ইনস্টল করা নেই'));
  if(!('speechSynthesis' in window))return toast('এই ডিভাইসে উচ্চারণ শোনানো যাচ্ছে না');
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text.replace(/___/g,' '));u.lang='ja-JP';u.rate=rate;speechSynthesis.speak(u);
}
const SR=NP||window.SpeechRecognition||window.webkitSpeechRecognition;
const LANGS={'bn-BD':'বাংলা','en-US':'English','ja-JP':'日本語'};
const ERR={'not-allowed':'মাইক্রোফোনের অনুমতি দাও (ব্রাউজারের সাইট সেটিংস)','service-not-allowed':'এই ব্রাউজারে ভয়েস সার্ভিস বন্ধ। Chrome দিয়ে খোলো','no-speech':'কিছু শোনা যায়নি, আবার বলো','audio-capture':'মাইক্রোফোন পাওয়া যায়নি',network:'ভয়েস ইনপুটের জন্য ইন্টারনেট লাগবে','language-not-supported':'এই ভাষা এই ডিভাইসে সাপোর্ট করে না'};
let rec=null;
function stopRec(){const r=rec;rec=null;if(r){r.onresult=r.onerror=r.onend=null;r.abort()}$$('.on[data-mic]').forEach(b=>b.classList.remove('on'))}
async function listenNative(lang,button,onText){
  button.classList.add('on');
  try{
    if(!(await NP.SpeechRecognition.available()).available)return toast('ফোনে Google ভয়েস সার্ভিস পাওয়া যায়নি');
    if((await NP.SpeechRecognition.requestPermissions()).speechRecognition!=='granted')return toast(ERR['not-allowed']);
    const {matches}=await NP.SpeechRecognition.start({language:lang,maxResults:3,popup:true,partialResults:false});
    if(matches?.length&&button.isConnected)onText(matches[0],true,matches);
  }catch{toast('কিছু শোনা যায়নি, আবার বলো')}
  finally{button.classList.remove('on')}
}
function listen(lang,button,onText){
  if(NP)return void listenNative(lang,button,onText);
  if(!SR)return toast('এই ব্রাউজারে ভয়েস ইনপুট নেই। Chrome বা Safari ব্যবহার করো');
  if(rec){stopRec();return}
  const r=rec=new SR();r.lang=lang;r.interimResults=true;r.maxAlternatives=3;
  button.classList.add('on');
  r.onresult=e=>{const res=[...e.results];onText(res.map(x=>x[0].transcript).join(''),res.every(x=>x.isFinal),[...res[res.length-1]].map(a=>a.transcript))};
  r.onerror=e=>{if(e.error!=='aborted')toast(ERR[e.error]||'ভয়েস ইনপুটে সমস্যা হয়েছে')};
  r.onend=()=>{button.classList.remove('on');rec=null};
  try{r.start()}catch{stopRec();toast('মাইক চালু করা গেল না')}
}
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s.,!?。、！？।'’\-~〜～()（）]/g,'');
function similarity(a,b){
  a=[...norm(a)];b=[...norm(b)];if(!a.length||!b.length)return 0;
  let p=[...Array(b.length+1).keys()];
  for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}
  return 1-p[b.length]/Math.max(a.length,b.length);
}

/* ---------- shared pieces ---------- */
const lessons=Array.from({length:25},(_,i)=>i+1);
const lessonSelect=(value,all=true)=>`<select id="lesson" aria-label="লেসন">${all?'<option value="0">সব লেসন</option>':''}${lessons.map(l=>`<option value="${l}" ${l==value?'selected':''}>Lesson ${l}</option>`).join('')}</select>`;
const chips=(list,on,attr)=>`<div class="chips">${list.map(([k,t])=>`<button class="chip ${k==on?'on':''}" data-${attr}="${k}">${t}</button>`).join('')}</div>`;
const line=(j,r,b,who='')=>`<div class="item"><div class="grow">${who?`<b>${esc(who)}: </b>`:''}<span class="jp big">${esc(j)}</span><div class="muted">${esc(r)}</div><div>${esc(b)}</div></div><button class="icon" data-say="${esc(j)}" aria-label="শোনো">🔊</button></div>`;
const head=(t,s='')=>`<h1>${t}</h1>${s?`<p class="muted">${s}</p>`:''}`;

/* ---------- pages ---------- */
const pages={};
const TILES=[
 ['শেখো',[['words','語','শব্দভান্ডার',`${words.length}টি শব্দ`],['grammar','文','গ্রামার','Lesson 1–25'],['verbs','動','ক্রিয়ার রূপ',`${D.verbBankData.length}টি verb`],['kana','あ','কানা','Hiragana · Katakana'],['kanji','漢','কাঞ্জি',`${D.kanjiMasterData.length}টি, লেখাসহ`],['talk','話','সংলাপ','Kaiwa ও পড়া']]],
 ['অনুশীলন করো',[['quiz','問','কুইজ','৪ ধরনের'],['cards','札','ফ্ল্যাশকার্ড','উল্টে মনে রাখো'],['speak','声','বলে অনুশীলন','বাংলা · English · 日本語'],['listening','聴','লিসেনিং',`${X.listening.length}টি প্রশ্ন`],['mock','試','মক টেস্ট','Vocab · Grammar · Listening']]]
];
function greet(){const h=new Date().getHours();return h<12?['おはよう','সুপ্রভাত']:h<18?['こんにちは','শুভ দিন']:['こんばんは','শুভ সন্ধ্যা']}
pages.home=()=>{
  const acc=store.answered?Math.round(store.correct/store.answered*100):0;
  const done=store.day===today()?store.done:0,goal=20,[jp,bn]=greet();
  const y=new Date();y.setDate(y.getDate()-1);
  const streak=[today(),y.toLocaleDateString('en-CA')].includes(store.day)?store.streak:0;
  const w=words[Math.floor(Date.now()/864e5)%words.length];
  view.innerHTML=`<section class="hero"><div class="sun"></div><div class="waves"></div>
    <p class="vert jp" aria-hidden="true">日本語を学ぼう</p><h1 class="jp">${jp}</h1><p>${bn}! আজ একটু জাপানি শিখি।</p>
    <div class="goal"><div class="ring" style="--p:${Math.min(100,done/goal*100)}"><b>${done}</b><small>/${goal}</small></div>
    <div><b>আজকের লক্ষ্য</b><span>${done>=goal?'পূরণ হয়েছে 🎉':`আর ${goal-done}টি প্রশ্ন`}</span><span>🔥 ${streak} দিনের ধারাবাহিকতা</span></div></div></section>
  <div class="stats">${[[store.answered,'উত্তর',''],[acc,'সঠিক','%'],[store.stars.length,'সেভ করা','']].map(([n,t,u])=>`<div><b data-count="${n}" data-unit="${u}">0${u}</b><span>${t}</span></div>`).join('')}</div>
  <div class="word card"><div class="grow"><small>আজকের শব্দ</small><div class="jp">${esc(w.j)}</div><p>${esc(w.b)} <span class="muted">· ${esc(w.u)}</span></p></div><button class="icon" data-say="${esc(w.j)}" aria-label="শোনো">🔊</button></div>
  ${TILES.map(([title,list])=>`<h2>${title}</h2><div class="grid">${list.map(([k,i,t,d])=>`<button class="tile" data-go="${k}"><i>${i}</i><b>${t}</b><span>${d}</span></button>`).join('')}</div>`).join('')}`;
  $$('[data-count]').forEach(el=>{const n=+el.dataset.count,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/800);el.textContent=Math.round(n*k)+el.dataset.unit;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
};

let wf={lesson:0,q:'',lang:'bn-BD',star:false,n:40};
const matches=w=>{const q=norm(wf.q);return !q||[w.j,w.k,w.u,w.b].some(v=>norm(v).includes(q))};
pages.words=()=>{
  view.innerHTML=head('শব্দভান্ডার','লিখে বা বলে খোঁজো')+
  `<div class="row"><div class="grow"><input id="q" type="search" placeholder="বাংলা, romaji বা 日本語" value="${esc(wf.q)}"></div><button class="icon" data-mic id="vs" aria-label="বলে খোঁজো">🎤</button></div>
  ${chips(Object.entries(LANGS),wf.lang,'lang')}<p class="muted">English বেছে নিলে romaji উচ্চারণ বলো (যেমন “sensei”)।</p>
  <div class="row"><div class="grow">${lessonSelect(wf.lesson)}</div><button class="chip ${wf.star?'on':''}" id="star">★ সেভ করা</button></div><div id="list"></div>`;
  const draw=()=>{
    const l=words.filter(w=>(!wf.lesson||w.l==wf.lesson)&&(!wf.star||store.stars.includes(w.id))&&matches(w));
    $('#list').innerHTML=`<div class="card"><p class="muted">${l.length}টি শব্দ</p>${l.slice(0,wf.n).map(w=>`<div class="item"><div class="grow"><span class="jp big">${esc(w.j)}</span> <span class="jp muted">${w.k&&w.k!==w.j?esc(w.k):''}</span><div class="muted">${esc(w.u)} · L${w.l}</div><div>${esc(w.b)}</div></div><button class="icon" data-say="${esc(w.j)}" aria-label="শোনো">🔊</button><button class="icon" data-star="${w.id}" aria-label="সেভ">${store.stars.includes(w.id)?'★':'☆'}</button></div>`).join('')||'<p>কিছু পাওয়া যায়নি।</p>'}</div>${l.length>wf.n?'<button class="btn alt" id="more">আরও দেখাও</button>':''}`;
    $$('[data-star]').forEach(b=>b.onclick=()=>{const id=+b.dataset.star;store.stars=store.stars.includes(id)?store.stars.filter(x=>x!==id):[...store.stars,id];save();draw()});
    if($('#more'))$('#more').onclick=()=>{wf.n+=40;draw()};
  };
  $('#q').oninput=e=>{wf.q=e.target.value;wf.n=40;draw()};
  $('#vs').onclick=e=>listen(wf.lang,e.currentTarget,t=>{wf.q=t.replace(/[.。?？]$/,'');$('#q').value=wf.q;wf.n=40;draw()});
  $$('[data-lang]').forEach(b=>b.onclick=()=>{stopRec();wf.lang=b.dataset.lang;$$('[data-lang]').forEach(c=>c.classList.toggle('on',c===b))});
  $('#lesson').onchange=e=>{wf.lesson=+e.target.value;wf.n=40;draw()};
  $('#star').onclick=e=>{wf.star=!wf.star;e.target.classList.toggle('on');draw()};
  draw();
};

/* quiz runner used by quiz, listening and mock */
function run(items,title){
  let i=0,score=0;const missed=[];
  const show=()=>{
    stopRec();
    if(i>=items.length){
      view.innerHTML=head('ফলাফল',title)+`<div class="card"><div class="q">${score} / ${items.length}</div><div class="bar"><i style="width:${score/items.length*100}%"></i></div></div>${missed.length?`<h2>ভুলগুলো দেখে নাও</h2><div class="card">${missed.map(m=>`<div class="item"><div class="grow"><div class="jp">${esc(m.text||m.say)}</div><b>${esc(m.options[m.answer])}</b><div class="muted">${esc(m.exp||'')}</div></div></div>`).join('')}</div>`:''}<button class="btn" data-go="home">হোমে যাও</button>`;return}
    const q=items[i],text=q.text||'';
    view.innerHTML=`<p class="muted">${esc(title)} · ${i+1}/${items.length}</p><div class="bar"><i style="width:${i/items.length*100}%"></i></div>
    <div class="card">${q.hint?`<p class="muted">${esc(q.hint)}</p>`:''}<div class="q jp ${text.length>30?'long':''}">${esc(text)||'🎧'}</div>${q.say?`<button class="btn alt" id="play">🔊 শোনো</button>`:''}</div>
    ${q.options.map((o,n)=>`<button class="opt jp" data-n="${n}">${esc(o)}</button>`).join('')}<div id="after"></div>`;
    if(q.say){$('#play').onclick=()=>say(q.say);say(q.say)}
    $$('.opt').forEach(b=>b.onclick=()=>{
      const ok=+b.dataset.n===q.answer;store.answered++;bump();
      if(ok){store.correct++;score++}else missed.push(q);save();
      $$('.opt').forEach((o,n)=>{o.disabled=true;if(n===q.answer)o.classList.add('good')});if(!ok)b.classList.add('bad');
      stamp(ok);$('#after').innerHTML=`<div class="card pop">${ok?'✅ সঠিক!':'❌ ঠিক হয়নি'}${q.exp?`<p class="muted">${esc(q.exp)}</p>`:''}${q.say?`<p class="jp">${esc(q.say)}</p>`:''}</div><button class="btn" id="next">পরেরটি →</button>`;
      $('#next').onclick=()=>{i++;show();scrollTo(0,0)};
    });
  };
  show();
}
const item=(text,correct,pool,extra={})=>{const opts=shuf([correct,...shuf([...new Set(pool)].filter(x=>x&&x!==correct)).slice(0,3)]);return{text,options:opts,answer:opts.indexOf(correct),...extra}};

pages.quiz=()=>{
  view.innerHTML=head('কুইজ')+`<div class="card">${lessonSelect(0)}<h2>কয়টি প্রশ্ন?</h2><select id="count"><option>10</option><option selected>20</option><option>50</option></select></div>
  <div class="grid">${[['jb','あ','日本語 → বাংলা'],['bj','অ','বাংলা → 日本語'],['gr','文','গ্রামার'],['kn','か','কানা']].map(([k,i,t])=>`<button class="tile" data-quiz="${k}"><i>${i}</i><b>${t}</b></button>`).join('')}</div>`;
  $$('[data-quiz]').forEach(b=>b.onclick=()=>{
    const m=b.dataset.quiz,l=+$('#lesson').value,n=+$('#count').value,pick=a=>shuf(a.filter(x=>!l||x.l==l)).slice(0,n);
    let items;
    if(m==='jb')items=pick(words).map(w=>item(w.j,w.b,words.map(x=>x.b),{exp:w.u}));
    else if(m==='bj')items=pick(words).map(w=>item(w.b,w.j,words.filter(x=>x.b!==w.b).map(x=>x.j),{exp:w.u}));
    else if(m==='gr')items=pick(D.grammarData).map(g=>item(g.j,g.b,g.options,{exp:g.u}));
    else{const k=[...D.kanaData.hiragana,...D.kanaData.katakana];items=shuf(k).slice(0,n).map(c=>item(c.char,c.romaji,k.map(x=>x.romaji)))}
    items.length?run(items,b.textContent.slice(1)):toast('এই লেসনে এই ধরনের প্রশ্ন নেই, অন্য লেসন বেছে নাও');
  });
};

let cl=1;
pages.cards=()=>{
  let list=words.filter(w=>w.l==cl),i=0,back=false;
  view.innerHTML=head('ফ্ল্যাশকার্ড','কার্ডে চাপ দিলে উল্টে যাবে')+lessonSelect(cl,false)+`<button class="flash" id="card"><span class="face front"></span><span class="face back"></span></button><div class="row"><button class="btn alt" id="prev">←</button><button class="btn alt grow" id="hear">🔊 শোনো</button><button class="btn" id="next">→</button></div><button class="btn alt" id="mix">🔀 এলোমেলো</button>`;
  const draw=()=>{const w=list[i],c=$('#card');c.querySelector('.front').innerHTML=`<span class="q jp">${esc(w.j)}</span><span class="muted">${i+1} / ${list.length}</span>`;c.querySelector('.back').innerHTML=`<span class="q">${esc(w.b)}</span><span class="muted">${esc(w.u)} ${w.k?'· '+esc(w.k):''}</span>`;c.classList.toggle('flipped',back)};
  const move=d=>{i=(i+d+list.length)%list.length;back=false;const c=$('#card');c.classList.add('swap');draw();c.offsetWidth;c.classList.remove('swap');c.animate([{opacity:0,translate:d*40+'px 0'},{opacity:1,translate:'0 0'}],{duration:260,easing:'ease-out'})};
  $('#card').onclick=()=>{back=!back;$('#card').classList.toggle('flipped',back)};$('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1);$('#hear').onclick=()=>say(list[i].j);
  $('#mix').onclick=()=>{list=shuf(list);i=0;back=false;draw()};
  $('#lesson').onchange=e=>{cl=+e.target.value;pages.cards()};draw();
};

let sp={tab:'write',lang:'bn-BD',lesson:1,text:''};
pages.speak=()=>{
  stopRec();
  view.innerHTML=head('বলে অনুশীলন')+chips([['write','🎤 বলো → লেখা'],['test','🎯 উচ্চারণ পরীক্ষা']],sp.tab,'tab')+'<div id="sp"></div>';
  $$('[data-tab]').forEach(b=>b.onclick=()=>{sp.tab=b.dataset.tab;pages.speak()});
  if(!SR)$('#sp').innerHTML='<div class="card">এই ব্রাউজারে ভয়েস ইনপুট নেই। Android-এ Chrome বা iPhone-এ Safari দিয়ে খোলো।</div>';
  else if(sp.tab==='write')dictate();else pronounce();
};
function dictate(){
  $('#sp').innerHTML=`${chips(Object.entries(LANGS),sp.lang,'lang')}<button class="mic" data-mic id="mic" aria-label="কথা বলো">🎤</button><p class="muted" style="text-align:center">মাইকে চাপ দিয়ে কথা বলো</p><textarea id="out" rows="5" placeholder="তোমার কথা এখানে লেখা হবে">${esc(sp.text)}</textarea><div class="row"><button class="btn grow" id="copy">কপি</button><button class="btn alt" id="clear">মুছো</button></div>`;
  $$('[data-lang]').forEach(b=>b.onclick=()=>{stopRec();sp.lang=b.dataset.lang;dictate()});
  $('#out').oninput=e=>sp.text=e.target.value;
  $('#mic').onclick=e=>{const base=$('#out').value.trim();listen(sp.lang,e.currentTarget,t=>{sp.text=(base?base+' ':'')+t;const o=$('#out');if(o)o.value=sp.text})};
  $('#copy').onclick=()=>navigator.clipboard?.writeText($('#out').value).then(()=>toast('কপি হয়েছে'),()=>toast('কপি করা গেল না'));
  $('#clear').onclick=()=>{stopRec();sp.text='';$('#out').value=''};
}
function pronounce(){
  const list=words.filter(w=>w.l==sp.lesson);
  $('#sp').innerHTML=lessonSelect(sp.lesson,false)+'<div id="ch"></div>';
  $('#lesson').onchange=e=>{sp.lesson=+e.target.value;stopRec();pronounce()};
  const next=()=>{
    stopRec();const w=list[Math.random()*list.length|0];
    $('#ch').innerHTML=`<div class="card" style="text-align:center"><div class="q jp">${esc(w.j)}</div><p>${esc(w.u)}</p><p class="muted">${esc(w.b)}</p><button class="btn alt" id="hear">🔊 আগে শোনো</button></div><button class="mic" data-mic id="mic" aria-label="জাপানিতে বলো">🎤</button><p id="res" style="text-align:center">মাইকে চাপ দিয়ে জাপানিতে বলো</p><button class="btn" id="nx">অন্য শব্দ →</button>`;
    $('#hear').onclick=()=>say(w.j);$('#nx').onclick=next;
    $('#mic').onclick=e=>listen('ja-JP',e.currentTarget,(t,final,alts)=>{
      const res=$('#res');if(!res)return;if(!final){res.textContent=t;return}
      const targets=[w.j,w.k].filter(Boolean).flatMap(s=>s.split(/[\/／、]/));
      const score=Math.max(...[t,...alts].flatMap(a=>targets.map(x=>similarity(a,x))));
      res.innerHTML=`শুনেছি: <b class="jp">${esc(t)}</b><br>${score>.8?'✅ চমৎকার!':score>.5?'🟡 কাছাকাছি, আবার চেষ্টা করো':'❌ মেলেনি, শুনে আবার বলো'}`;
    });
  };
  next();
}

let gl=1;
pages.grammar=()=>{
  const g=D.grammarGuideData.find(x=>x.lesson==gl);
  view.innerHTML=head('গ্রামার')+lessonSelect(gl,false)+`<h2>${esc(g.title)}</h2><p class="muted">${esc(g.intro)}</p>`+g.rules.map(r=>`<details class="card"><summary>${esc(r[0])}</summary><p class="jp big">${esc(r[1])}</p><p>${esc(r[2])}</p>${line(r[3],r[4],r[5])}</details>`).join('');
  $('#lesson').onchange=e=>{gl=+e.target.value;pages.grammar()};
};

pages.verbs=()=>{
  view.innerHTML=head('ক্রিয়ার রূপ','verb বেছে নিলে সব form দেখাবে')+`<input id="q" type="search" placeholder="verb বা বাংলা অর্থ খোঁজো"><div id="list"></div>`;
  const draw=()=>{const q=norm($('#q').value);$('#list').innerHTML=D.verbBankData.filter(v=>!q||[v.d,v.k,v.bn].some(x=>norm(x).includes(q))).map(v=>`<details class="card" data-v="${esc(v.d)}" data-g="${v.g}"><summary><span class="jp big">${esc(v.d)}</span> <span class="jp muted">${esc(v.k)}</span> · ${esc(v.bn)} <span class="muted">(G${v.g})</span></summary><div></div></details>`).join('');
    $$('details[data-v]').forEach(d=>d.ontoggle=()=>{if(!d.open)return;let h;try{h='<table>'+conjugateJapaneseVerb(d.dataset.v,d.dataset.g).map(([a,b])=>`<tr><td class="muted">${esc(a)}</td><td class="jp">${esc(b)}</td></tr>`).join('')+'</table>'}catch(e){h=esc(e.message)}d.lastElementChild.innerHTML=h})};
  $('#q').oninput=draw;draw();
};

/* writing pad */
function writing(ch){
  view.insertAdjacentHTML('afterbegin',`<div class="card" id="wp"><div class="pad"><span>${esc(ch)}</span><canvas width="640" height="640"></canvas></div><div class="row"><button class="btn alt grow" id="wc">মুছো</button><button class="btn alt" data-say="${esc(ch)}">🔊</button><button class="btn alt" id="wx">বন্ধ</button></div></div>`);
  const c=$('#wp canvas'),x=c.getContext('2d');let down=false;
  const pt=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*640/r.height]};
  c.onpointerdown=e=>{down=true;c.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...pt(e))};
  c.onpointermove=e=>{if(!down)return;x.lineTo(...pt(e));x.lineWidth=18;x.lineCap=x.lineJoin='round';x.strokeStyle=getComputedStyle(c).color;x.stroke()};
  c.onpointerup=c.onpointercancel=()=>down=false;
  $('#wc').onclick=()=>x.clearRect(0,0,640,640);$('#wx').onclick=()=>$('#wp').remove();scrollTo(0,0);
}
const openPad=ch=>{$('#wp')?.remove();writing(ch)};

let kt='hiragana';
pages.kana=()=>{
  view.innerHTML=head('কানা','অক্ষরে চাপ দিয়ে লেখা অনুশীলন করো')+chips([['hiragana','ひらがな'],['katakana','カタカナ']],kt,'k')+`<div class="kgrid">${D.kanaData[kt].map(c=>`<button data-ch="${c.char}">${c.char}<small>${c.romaji}</small></button>`).join('')}</div>`;
  $$('[data-k]').forEach(b=>b.onclick=()=>{kt=b.dataset.k;pages.kana()});
  $$('[data-ch]').forEach(b=>b.onclick=()=>openPad(b.dataset.ch));
};
let kl=3;
pages.kanji=()=>{
  const ls=[...new Set(D.kanjiMasterData.map(k=>k[0]))];
  view.innerHTML=head('কাঞ্জি','অক্ষরে চাপ দিলে লেখার বোর্ড খুলবে')+chips(ls.map(l=>[l,'L'+l]),kl,'kl')+`<div class="card">${D.kanjiMasterData.filter(k=>k[0]==kl).map(k=>`<div class="item"><button class="icon jp big" data-ch="${k[1]}">${k[1]}</button><div class="grow"><div class="jp">${esc(k[2])}</div><div class="muted">${esc(k[3])}</div><div>${esc(k[4])}</div></div></div>`).join('')}</div>`;
  $$('[data-kl]').forEach(b=>b.onclick=()=>{kl=+b.dataset.kl;pages.kanji()});
  $$('[data-ch]').forEach(b=>b.onclick=()=>openPad(b.dataset.ch));
};

let tl={tab:'talk',lesson:1};
pages.talk=()=>{
  const l=tl.lesson;let body='';
  if(tl.tab==='talk'){const d=X.dialogues[l];body=d?`<h2>${esc(d.title)}</h2>`+d.dialogues.map(c=>`<div class="card">${c.map(t=>line(t[1],t[2],t[3],t[0])).join('')}</div>`).join(''):''}
  else if(tl.tab==='read'){const ps=[X.passages[l],X.altPassages[l],X.extraPassages[l]].flatMap(p=>!p?[]:typeof p[0]==='string'?[p]:p),ss=[...(X.sentences[l]||[]),...(X.extraSentences[l]||[])];body=ps.map(p=>`<div class="card">${line(p[0],p[1],p[2])}</div>`).join('')+(ss.length?`<h2>ছোট বাক্য</h2><div class="card">${ss.map(s=>line(...s)).join('')}</div>`:'')}
  else body=X.topics.map(t=>`<details class="card"><summary>${esc(t.topic)}</summary><p class="muted">${esc(t.context)}</p>${t.lines.map(x=>line(x[1],x[2],x[3],x[0])).join('')}</details>`).join('');
  view.innerHTML=head('সংলাপ ও পড়া')+chips([['talk','সংলাপ'],['read','অনুচ্ছেদ'],['topic','বাস্তব পরিস্থিতি']],tl.tab,'tt')+(tl.tab==='topic'?'':lessonSelect(l,false))+(body||'<p>এই লেসনে কিছু নেই।</p>');
  $$('[data-tt]').forEach(b=>b.onclick=()=>{tl.tab=b.dataset.tt;pages.talk()});
  if($('#lesson'))$('#lesson').onchange=e=>{tl.lesson=+e.target.value;pages.talk()};
};

pages.listening=()=>{
  const names=['সব','Mondai 1','Mondai 2','Mondai 3','Mondai 4','Mondai 5'],ms=[0,...new Set(X.listening.map(q=>q.m))];
  view.innerHTML=head('লিসেনিং','শুনে সঠিক উত্তর বেছে নাও')+`<div class="grid">${ms.map(m=>`<button class="tile" data-m="${m}"><i>聴</i><b>${names[m]}</b><span>${X.listening.filter(q=>!m||q.m===m).length}টি প্রশ্ন</span></button>`).join('')}</div>`;
  $$('[data-m]').forEach(b=>b.onclick=()=>{const m=+b.dataset.m;run(shuf(X.listening.filter(q=>!m||q.m===m)).map(q=>({say:q.audio===q.q?q.audio:q.audio+'。'+q.q,hint:q.qbn,options:q.options.map(o=>Array.isArray(o)?o[0]:o),answer:q.a,exp:q.why})),'লিসেনিং')});
};

pages.mock=()=>{
  view.innerHTML=head('মক টেস্ট','JLPT N5 ধাঁচের অনুশীলন (টাইমার ও অফিসিয়াল স্কোর নেই)')+`<div class="grid">${[['v','語','Vocabulary'],['g','文','Grammar ও Reading'],['l','聴','Listening']].map(([k,i,t])=>`<button class="tile" data-mock="${k}"><i>${i}</i><b>${t}</b></button>`).join('')}</div>`;
  $$('[data-mock]').forEach(b=>b.onclick=()=>{const k=b.dataset.mock,qs=({v:buildVocab,g:buildGrammarReading,l:buildListening})[k]();
    run(qs.map(q=>({text:q.say?'':q.prompt,say:q.say,hint:q.label,options:q.options,answer:q.answer,exp:q.exp})),'মক টেস্ট')});
};

/* ---------- motion ---------- */
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function stamp(ok){
  const el=document.createElement('div');el.className='stamp jp'+(ok?'':' no');el.textContent=ok?'正':'惜';el.setAttribute('aria-hidden','true');
  document.body.append(el);setTimeout(()=>el.remove(),900);
  if(ok)petals(14,true);else navigator.vibrate?.(80);
}
function petals(n,burst){
  if(calm)return;
  for(let k=0;k<n;k++){
    const p=document.createElement('i');p.className='petal';
    const x=Math.random()*innerWidth,size=8+Math.random()*9;
    p.style.cssText=`left:${x}px;width:${size}px;height:${size*.8}px`;document.body.append(p);
    const a=p.animate([{transform:'translate(0,0) rotate(0)',opacity:.85},{transform:`translate(${Math.random()*160-80}px,${innerHeight+40}px) rotate(${Math.random()*720}deg)`,opacity:.15}],{duration:(burst?1500:7000)+Math.random()*(burst?900:6000),delay:burst?Math.random()*250:Math.random()*3000});
    a.onfinish=()=>p.remove();
  }
}
setInterval(()=>{if(!document.hidden&&(location.hash===''||location.hash==='#home'))petals(2)},2600);
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('.tile,.btn,.opt,.chip,.mic,nav button');if(!b||calm)return;
  b.animate([{scale:1},{scale:.95},{scale:1}],{duration:240,easing:'ease-out'});
});

/* ---------- routing ---------- */
const nav=[['home','家','হোম'],['words','語','শব্দ'],['speak','声','বলো'],['quiz','問','কুইজ'],['talk','話','সংলাপ']];
function route(){
  stopRec();if('speechSynthesis' in window)speechSynthesis.cancel();if(NP)NP.TextToSpeech.stop().catch(()=>{});
  const p=pages[location.hash.slice(1)]?location.hash.slice(1):'home';
  $('#nav').innerHTML=nav.map(([k,i,t])=>`<button class="${k===p?'on':''}" data-go="${k}"><i>${i}</i>${t}</button>`).join('');
  pages[p]();scrollTo(0,0);
  view.classList.remove('enter');view.offsetWidth;view.classList.add('enter');
  $$('#view .tile,#view .kgrid button').forEach((el,n)=>el.style.setProperty('--d',Math.min(n,20)*35+'ms'));
  if(p==='home')petals(10);
}
document.addEventListener('click',e=>{
  const go=e.target.closest('[data-go]'),s=e.target.closest('[data-say]');
  if(go){location.hash.slice(1)===go.dataset.go?route():location.hash=go.dataset.go}
  if(s)say(s.dataset.say);
});
addEventListener('hashchange',route);
route();
