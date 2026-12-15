/* Original JLPT N5-style full practice: Vocabulary 20m, Grammar+Reading 40m, Listening 30m. Not an official paper or scaled score. */
import {state,save,addXP,checkBadges} from './store.js';
import {sfx,ttsOK} from './audio.js';
import {burst} from './fx.js';
import {$,$$,esc,keys,modal,toast} from './ui.js';
import {buildLanguage,buildVocab,buildGrammarReading,buildListening,setAvoid,TYPES,LANG_TYPES,LIS_TYPES,VOCAB_TYPES,GRAMMAR_TYPES,MARKS} from './mockdata.js';
const KEY='n5dojo.mock',PASS=80,MAXPLAY=2;
const SEC={
 vocab:{name:'Language Knowledge · Vocabulary',jp:'言語知識（文字・語彙）',max:60,count:35,mins:20,types:VOCAB_TYPES,build:buildVocab,listen:false},
 grammar:{name:'Language Knowledge · Grammar + Reading',jp:'言語知識（文法）・読解',max:60,count:25,mins:40,types:GRAMMAR_TYPES,build:buildGrammarReading,listen:false},
 lis:{name:'Listening',jp:'聴解',max:60,count:24,mins:30,types:LIS_TYPES,build:buildListening,listen:true}};
const load=()=>{try{const a=JSON.parse(localStorage.getItem(KEY));return Array.isArray(a)?a.filter(x=>x&&typeof x==='object'&&x.sections&&typeof x.sections==='object'&&Number.isFinite(+x.t)):[]}catch(e){return[]}};
const store=a=>{try{localStorage.setItem(KEY,JSON.stringify(a.slice(-30)))}catch(e){}};
let run=null,tm=null,rootEl=null,clickGuard=null,unload=null;
const fmt=s=>{s=Math.max(0,Math.ceil(s));return String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const when=t=>new Date(t).toLocaleString([], {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const ILLUS={
 school:'<svg viewBox="0 0 240 120" role="img" aria-label="School building"><path d="M35 47 120 12l85 35" fill="none" stroke="#f4b860" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><rect x="48" y="47" width="144" height="62" rx="5" fill="#8b83e8"/><rect x="104" y="76" width="32" height="33" rx="3" fill="#f7d9a5"/><g fill="#d8f4ff"><rect x="63" y="59" width="24" height="18" rx="2"/><rect x="153" y="59" width="24" height="18" rx="2"/></g><path d="M20 110h200" stroke="#9bd7b7" stroke-width="5" stroke-linecap="round"/></svg>',
 greeting:'<svg viewBox="0 0 240 120" role="img" aria-label="Two people greeting"><circle cx="82" cy="38" r="17" fill="#f2c49b"/><circle cx="158" cy="38" r="17" fill="#dba77d"/><path d="M53 105q2-43 29-43t29 43M129 105q2-43 29-43t29 43" fill="#7d8de8"/><path d="m104 76 16 10 16-10" fill="none" stroke="#f4b860" stroke-width="5" stroke-linecap="round"/></svg>',
 meal:'<svg viewBox="0 0 240 120" role="img" aria-label="A meal on a plate"><ellipse cx="120" cy="82" rx="72" ry="26" fill="#d9e9f7"/><ellipse cx="120" cy="77" rx="57" ry="18" fill="#fff"/><circle cx="100" cy="73" r="12" fill="#f2b95e"/><circle cx="130" cy="72" r="13" fill="#80bf7a"/><circle cx="151" cy="78" r="8" fill="#e98778"/><path d="m165 18 28 55M180 14l28 55" stroke="#d5b07b" stroke-width="5" stroke-linecap="round"/></svg>',
 night:'<svg viewBox="0 0 240 120" role="img" aria-label="Moon and stars at night"><path d="M143 17a43 43 0 1 0 38 65 36 36 0 0 1-38-65Z" fill="#f6d77b"/><g fill="#fff0b5"><path d="m65 27 5 12 12 5-12 5-5 12-5-12-12-5 12-5Z"/><path d="m194 25 4 9 9 4-9 4-4 9-4-9-9-4 9-4Z"/><circle cx="65" cy="91" r="4"/><circle cx="207" cy="88" r="3"/></g></svg>',
 map:'<svg viewBox="0 0 240 120" role="img" aria-label="Map with a location marker"><path d="m32 35 54-17 65 18 57-17v72l-57 17-65-18-54 17Z" fill="#8dc7a7" stroke="#e6f5df" stroke-width="4"/><path d="m86 18v71m65-53v72" stroke="#f7e6a8" stroke-width="4"/><path d="M155 27c-18 0-29 13-29 29 0 21 29 48 29 48s29-27 29-48c0-16-11-29-29-29Z" fill="#f07882"/><circle cx="155" cy="56" r="9" fill="#fff"/></svg>',
 home:'<svg viewBox="0 0 240 120" role="img" aria-label="A house"><path d="m35 58 85-45 85 45" fill="none" stroke="#f3b65e" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><rect x="52" y="57" width="136" height="53" rx="5" fill="#8b83e8"/><rect x="105" y="77" width="30" height="33" rx="3" fill="#f7d9a5"/><rect x="68" y="70" width="24" height="19" rx="2" fill="#d8f4ff"/><rect x="148" y="70" width="24" height="19" rx="2" fill="#d8f4ff"/></svg>'
};
function say(text){if(!ttsOK)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';const v=speechSynthesis.getVoices().find(x=>/^ja/i.test(x.lang));if(v)u.voice=v;u.rate=.85;u.volume=Math.max(.5,state.set.vol||.6);speechSynthesis.speak(u)}catch(e){}}
function stopAll(){clearInterval(tm);tm=null;keys.fn=null;try{ttsOK&&speechSynthesis.cancel()}catch(e){}
 if(clickGuard){document.removeEventListener('click',clickGuard,true);clickGuard=null}
 if(unload){removeEventListener('beforeunload',unload);unload=null}}
export function render(root){
 rootEl=root;
 try{lobby(root)}catch(err){console.error('Mock lobby failed',err);root.innerHTML='<section class="wrap card" role="alert" style="padding:2rem"><p class="eyebrow">Mock Test</p><h2>Mock Test could not load</h2><p class="muted">'+esc(err&&err.message||err)+'</p><button class="btn pri" id="mockRetry">Reload Mock Test</button></section>';const b=$('#mockRetry',root);if(b)b.onclick=()=>render(root)}
 return()=>{stopAll();run=null;root.onclick=null}}
function lobbyOrKeep(root){lobby(root);return()=>{stopAll();run=null}}
/* ---------- lobby ---------- */
function lobby(root){
 stopAll();run=null;const h=load();
 const best=(k)=>h.reduce((m,a)=>a.sections?.[k]&&Number.isFinite(+a.sections[k].score)?Math.max(m,+a.sections[k].score):m,0);
 const cnt=k=>h.filter(a=>a.sections?.[k]).length;
 const fullBest=h.filter(a=>a.mode==='full').reduce((m,a)=>Math.max(m,Number(a.total)||0),0);const hasPass=h.some(a=>a.mode==='full'&&Number(a.total)>=PASS&&(Number(a.sections?.vocab?.score||0)+Number(a.sections?.grammar?.score||0))>=38&&Number(a.sections?.lis?.score||0)>=19);
 const bar=(k)=>'<div class="mrow"><span>'+esc(SEC[k].name)+'</span><div class="pbar"><i style="width:'+Math.min(100,Math.max(0,best(k)/SEC[k].max*100))+'%"></i></div><b>'+best(k)+' / '+SEC[k].max+'</b></div>';
 root.innerHTML='<section class="wrap"><p class="eyebrow">模試 · JLPT N5 Mock Test</p><div class="head"><h2>Sit a full mock exam</h2></div>'+
 '<p class="muted">JLPT N5-style paper: Vocabulary 35 questions / 20 min, Grammar + Reading 25 questions / 40 min, Listening 24 questions / 30 min. Four listening Mondai groups. No answer feedback is shown until the complete mock is submitted.</p>'+
 '<div class="grid g3 mstats"><div class="card stat" data-tilt><b>'+fullBest+'<small>/180</small></b><span>Best full mock</span></div><div class="card stat" data-tilt><b>'+h.length+'</b><span>Attempts</span></div><div class="card stat" data-tilt><b>'+(hasPass?'Pass':'Not yet')+'</b><span>Benchmark: '+PASS+' / 180</span></div></div>'+
 '<div class="grid g3 mstart">'+
 '<div class="card tile" data-tilt><div class="k">90 min</div><h3>Full JLPT N5 mock</h3><p>35 Vocabulary · 25 Grammar/Reading · 24 Listening questions. Three timed sections.</p><button class="btn pri" data-m="full">Start full mock</button></div>'+
 '<div class="card tile" data-tilt><div class="k">60</div><h3>Language Knowledge</h3><p>35 Vocabulary + 25 Grammar/Reading questions across two timed sections.</p><button class="btn" data-m="lang">Language sections only</button></div>'+
 '<div class="card tile" data-tilt><div class="k">24</div><h3>Listening</h3><p>24 questions · 30 minutes · four Mondai-style listening groups.</p><button class="btn" data-m="lis">Listening only</button></div></div>'+
 '<h3 style="margin-top:2rem">Your progress by section</h3><div class="card">'+bar('vocab')+bar('grammar')+bar('lis')+'<p class="muted" style="margin:.6rem 0 0;font-size:.8rem">Best scores. Vocabulary attempts: '+cnt('vocab')+' · Grammar/Reading attempts: '+cnt('grammar')+' · Listening attempts: '+cnt('lis')+'</p></div>'+
 '<h3 style="margin-top:2rem">Past attempts</h3>'+(h.length?'<div class="card"><table class="mtab"><thead><tr><th scope="col">Date</th><th scope="col">Type</th><th scope="col">Vocabulary</th><th scope="col">Grammar + Reading</th><th scope="col">Listening</th><th scope="col">Total</th></tr></thead><tbody>'+h.slice().reverse().slice(0,10).map(a=>'<tr><td>'+esc(when(a.t))+'</td><td>'+(a.mode==='full'?'Full':a.mode==='lang'?'Language':a.mode==='vocab'?'Vocabulary':a.mode==='grammar'?'Grammar + Reading':'Listening')+'</td><td>'+(a.sections.vocab?a.sections.vocab.score+'/'+a.sections.vocab.max:'-')+'</td><td>'+(a.sections.grammar?a.sections.grammar.score+'/'+a.sections.grammar.max:'-')+'</td><td>'+(a.sections.lis?a.sections.lis.score+'/60':'-')+'</td><td><b>'+a.total+'/'+a.max+'</b>'+(a.mode==='full'?(a.total>=PASS&&(Number(a.sections.vocab?.score||0)+Number(a.sections.grammar?.score||0))>=38&&Number(a.sections.lis?.score||0)>=19?' <span class="mpass">pass</span>':' <span class="mfail">below pass mark</span>'):'')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">No attempts yet. Your first one will appear here.</p>')+
 '<p class="muted" style="font-size:.8rem">Original practice questions in a JLPT N5-style structure. The real JLPT uses scaled scoring and variable question counts; this app score is a practice estimate, not an official result. The 80/180 line is only a reference benchmark. Fresh items are selected from the site’s own study content.</p></section>';
 $$('[data-m]',root).forEach(b=>b.onclick=()=>start(b.dataset.m));
}
/* ---------- run ---------- */
function start(mode){
 const h=load(),last=h.length?h[h.length-1].ids||[]:[];setAvoid(last);
 const order=mode==='full'?['vocab','grammar','lis']:mode==='lang'?['vocab','grammar']:[mode];
 run={mode,order,si:0,done:{},view:'intro',ids:[],t0:Date.now()};
 clickGuard=e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||!run||run.view==='result'||run.view==='intro-lobby')return;e.preventDefault();e.stopPropagation();const href=a.getAttribute('href');const m=modal('<h3>Leave the mock test?</h3><p>Your progress in this attempt will be lost.</p><div class="row"><button class="btn pri" id="ly">Leave</button><button class="btn" id="ls">Keep going</button></div>');$('#ls',m.el).onclick=m.close;$('#ly',m.el).onclick=()=>{m.close();stopAll();run=null;location.hash=href}};
 document.addEventListener('click',clickGuard,true);
 unload=e=>{if(run&&run.view!=='result'){e.preventDefault();e.returnValue=''}};addEventListener('beforeunload',unload);
 intro();
}
function intro(){
 const k=run.order[run.si],S=SEC[k];run.view='intro';keys.fn=null;
 rootEl.innerHTML='<section class="wrap mintro"><p class="eyebrow">Section '+(run.si+1)+' of '+run.order.length+'</p><div class="card"><div class="tag">'+esc(S.jp)+'</div><h2>'+esc(S.name)+'</h2><ul class="mlist"><li><b>'+S.count+'</b> questions · practice score scaled to <b>'+S.max+'</b> points for this section</li><li>Time limit <b>'+S.mins+' minutes</b>. The section submits itself when time runs out.</li><li>Choose an answer with the mouse or keys <kbd>1</kbd> to <kbd>4</kbd>. Change it any time before you submit.</li><li>Move with the navigator, <kbd>\u2190</kbd> <kbd>\u2192</kbd>, and mark questions to revisit with <kbd>F</kbd>.</li><li>No right or wrong feedback until the results screen.</li>'+(S.listen?'<li>Each item is read aloud by your browser\u2019s Japanese voice. It plays once automatically, and you may replay it once (<kbd>P</kbd>). '+(ttsOK?'':'<b>Speech is not available in this browser, so the script will be shown instead.</b>')+'</li>':'')+'</ul><div class="row"><button class="btn pri" id="go">Begin section</button><button class="btn" id="ab">Back</button></div></div></section>';
 $('#go').onclick=()=>begin(k);$('#ab').onclick=()=>{stopAll();run=null;lobby(rootEl)};$('#go').focus();
}
function begin(k){
 const S=SEC[k],qs=S.build();run.ids=run.ids.concat(qs.map(q=>q.id));setAvoid(run.ids);
 run.cur={k,qs,ans:qs.map(()=>-1),flag:qs.map(()=>false),plays:qs.map(()=>0),i:0,end:Date.now()+S.mins*60000,warned:0};run.view='exam';
 tm=setInterval(tick,500);
 keys.fn=e=>{const c=run.cur;if(!c||run.view!=='exam')return;if(/^[1-4]$/.test(e.key)){pick(+e.key-1)}else if(e.key==='ArrowRight'){e.preventDefault();go(c.i+1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(c.i-1)}else if(e.key==='f'||e.key==='F'){c.flag[c.i]=!c.flag[c.i];paint()}else if((e.key==='p'||e.key==='P')&&SEC[k].listen)replay()};
 draw();
}
function tick(){const c=run&&run.cur;if(!c||run.view!=='exam')return;const left=(c.end-Date.now())/1000;const t=$('#mtm');if(t){t.textContent=fmt(left);t.classList.toggle('low',left<300)}
 if(left<=300&&c.warned<1){c.warned=1;const a=$('#mlive');if(a)a.textContent='Five minutes remaining.'}
 if(left<=60&&c.warned<2){c.warned=2;const a=$('#mlive');if(a)a.textContent='One minute remaining.'}
 if(left<=0){toast('Time is up. The section was submitted.','\u23f1');finishSection(true)}}
function draw(){
 const c=run.cur,S=SEC[c.k];
 rootEl.innerHTML='<section class="wrap mexam" aria-label="'+esc(S.name)+' exam"><div class="card mhead"><div><div class="tag">'+esc(S.jp)+' · '+esc(S.name)+' · '+S.max+' marks</div><div class="mmeta"><span id="mprog"></span></div></div><div class="mtimer"><span class="muted">Time left</span> <b id="mtm" role="timer" aria-label="Time left">'+fmt((c.end-Date.now())/1000)+'</b></div><button class="btn pri" id="msub">Submit section</button></div><div id="mlive" class="sr" aria-live="polite"></div><div class="mbody"><nav class="card mnav" aria-label="Question navigator"><div id="mgrid"></div><p class="muted mleg"><i class="a"></i>answered <i class="f"></i>marked <i class="c"></i>current</p></nav><div id="mq"></div></div></section>';
 $('#msub').onclick=askSubmit;
 $('#mgrid').innerHTML=c.qs.map((q,i)=>'<button type="button" data-i="'+i+'"></button>').join('');
 $$('#mgrid button').forEach(b=>b.onclick=()=>go(+b.dataset.i));
 paint(true);
}
function go(i){const c=run.cur;if(i<0||i>=c.qs.length)return;c.i=i;paint(true)}
function paint(focusQ){
 const c=run.cur,S=SEC[c.k],q=c.qs[c.i],N=c.qs.length;if(!q)return;
 const answered=c.ans.filter(a=>a>=0).length;
 $('#mprog').textContent='Question '+(c.i+1)+' of '+N+' · answered '+answered+' / '+N;
 $$('#mgrid button').forEach((b,i)=>{b.className=(c.ans[i]>=0?'a ':'')+(c.flag[i]?'f ':'')+(i===c.i?'c':'');b.textContent=i+1;b.setAttribute('aria-label','Question '+(i+1)+(c.ans[i]>=0?', answered':', not answered')+(c.flag[i]?', marked for review':''));if(i===c.i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
 let top='';
 if(S.listen){const left=MAXPLAY-c.plays[c.i];top=(q.visual?'<div class="mvisual">'+(ILLUS[q.visual]||'')+'</div>':'')+'<div class="mlis"><button type="button" class="btn sm" id="mpl"'+(left<=0||!ttsOK?' disabled':'')+' aria-label="Replay audio, '+Math.max(0,left)+' plays left">\ud83d\udd0a '+(c.plays[c.i]?'Replay':'Play')+'</button><span class="muted" id="mpc">Plays left: '+Math.max(0,left)+'</span>'+(ttsOK?'':'<div class="mscript lang-jp" lang="ja">'+esc(q.say)+'</div>')+'</div>'}
 else top='<div class="big mp" lang="ja">'+esc(q.prompt)+'</div>'+(q.sub?'<div class="mid muted" lang="ja">'+esc(q.sub)+'</div>':'');
 $('#mq').innerHTML='<div class="card qcard mqcard"><div class="tag">'+esc(TYPES[q.type])+' · '+MARKS+' marks</div><h3 class="mlab" id="mlab">'+esc(q.label)+'</h3>'+top+'</div><div class="opts" role="radiogroup" aria-labelledby="mlab">'+q.options.map((o,i)=>'<button type="button" role="radio" class="opt'+(c.ans[c.i]===i?' sel':'')+'" aria-checked="'+(c.ans[c.i]===i)+'" data-i="'+i+'"><kbd>'+(i+1)+'</kbd><span lang="ja">'+esc(o)+'</span></button>').join('')+'</div><div class="row mctl"><button type="button" class="btn" id="mpv"'+(c.i===0?' disabled':'')+'>\u2190 Previous</button><button type="button" class="btn" id="mfl" aria-pressed="'+c.flag[c.i]+'">'+(c.flag[c.i]?'Unmark':'Mark for review')+' (F)</button><button type="button" class="btn pri" id="mnx"'+(c.i===N-1?' disabled':'')+'>Next \u2192</button></div>';
 $$('#mq .opt').forEach(b=>b.onclick=()=>pick(+b.dataset.i));
 $('#mpv').onclick=()=>go(c.i-1);$('#mnx').onclick=()=>go(c.i+1);$('#mfl').onclick=()=>{c.flag[c.i]=!c.flag[c.i];paint()};
 const pl=$('#mpl');if(pl)pl.onclick=replay;
 if(S.listen&&focusQ&&c.plays[c.i]===0&&ttsOK){c.plays[c.i]=1;setTimeout(()=>{if(run&&run.cur===c&&c.i===q.n-1){say(q.say);const p=$('#mpc');if(p)p.textContent='Plays left: '+(MAXPLAY-1);const b=$('#mpl');if(b){b.textContent='\ud83d\udd0a Replay';b.setAttribute('aria-label','Replay audio, '+(MAXPLAY-1)+' plays left')}}},350)}
 if(focusQ){const m=$('#mq .opt');if(m&&document.activeElement&&document.activeElement.tagName==='BODY')m.focus({preventScroll:true})}
}
function replay(){const c=run.cur,q=c.qs[c.i];if(!ttsOK||c.plays[c.i]>=MAXPLAY||c.plays[c.i]<1)return;c.plays[c.i]++;say(q.say);paint()}
function pick(i){const c=run.cur,q=c.qs[c.i];if(!q||i>=q.options.length)return;c.ans[c.i]=i;sfx('tap');paint()}
function askSubmit(){
 const c=run.cur,un=c.ans.filter(a=>a<0).length,fl=c.flag.filter(Boolean).length;
 const m=modal('<h3>Submit this section?</h3><p>'+(un?'<b>'+un+'</b> question'+(un>1?'s are':' is')+' unanswered. ':'All questions are answered. ')+(fl?fl+' marked for review. ':'')+'You cannot change answers after submitting.</p><div class="row"><button class="btn pri" id="sy">Submit section</button><button class="btn" id="sn">Keep working</button></div>');
 $('#sn',m.el).onclick=m.close;$('#sy',m.el).onclick=()=>{m.close();finishSection(false)};$('#sn',m.el).focus();
}
function finishSection(auto){
 if(run.view!=='exam')return;const c=run.cur;clearInterval(tm);tm=null;keys.fn=null;try{ttsOK&&speechSynthesis.cancel()}catch(e){}
 document.querySelectorAll('.mask').forEach(m=>m.remove());
 const types={};let correct=0;
 c.qs.forEach((q,i)=>{const t=types[q.type]||(types[q.type]={ok:0,n:0});t.n++;if(c.ans[i]===q.answer){t.ok++;correct++}});
 run.done[c.k]={score:Math.round(correct/c.qs.length*SEC[c.k].max),max:SEC[c.k].max,correct,n:c.qs.length,types,qs:c.qs,ans:c.ans,auto:!!auto};
 run.si++;run.cur=null;
 if(run.si<run.order.length){run.view='intro';intro()}else result();
}
function result(){
 run.view='result';stopAll();
 const tot=run.order.reduce((s,k)=>s+run.done[k].score,0),max=run.order.reduce((s,k)=>s+run.done[k].max,0),full=run.mode==='full';
 const sections={};run.order.forEach(k=>{const d=run.done[k];const ty={};for(const t in d.types)ty[t]=[d.types[t].ok,d.types[t].n];sections[k]={score:d.score,max:d.max,types:ty}});
 const h=load();h.push({t:Date.now(),mode:run.mode,total:tot,max,sections,ids:run.ids,dur:Math.round((Date.now()-run.t0)/1000)});store(h);
 if(full){state.mockBest=Math.max(state.mockBest||0,tot);save()}
 addXP(Math.round(tot/3));checkBadges();
 const languageScore=(run.done.vocab?.score||0)+(run.done.grammar?.score||0),listeningScore=run.done.lis?.score||0;const pass=full&&tot>=PASS&&languageScore>=38&&listeningScore>=19;if(pass||tot/max>=.8){burst(innerWidth/2,innerHeight/3,90);sfx('level')}else sfx('good');
 const wrong=[];run.order.forEach(k=>{const d=run.done[k];d.qs.forEach((q,i)=>{if(d.ans[i]!==q.answer)wrong.push({k,q,a:d.ans[i]})})});
 const secCard=k=>{const d=run.done[k],S=SEC[k];return '<div class="card msec"><div class="tag">'+esc(S.jp)+'</div><h3>'+esc(S.name)+'</h3><div class="mbig">'+d.score+'<small> / '+S.max+'</small></div><div class="pbar"><i style="width:'+(d.score/S.max*100)+'%"></i></div><p class="muted">'+d.correct+' of '+d.n+' correct'+(d.auto?' · submitted automatically when time ran out':'')+'</p><table class="mtab"><thead><tr><th scope="col">Question type</th><th scope="col">Correct</th><th scope="col">Marks</th></tr></thead><tbody>'+S.types.filter(t=>d.types[t]).map(t=>'<tr><td>'+esc(TYPES[t])+'</td><td>'+d.types[t].ok+' / '+d.types[t].n+'</td><td>'+d.types[t].ok*MARKS+' / '+d.types[t].n*MARKS+'</td></tr>').join('')+'</tbody></table></div>'};
 rootEl.innerHTML='<section class="wrap mres"><p class="eyebrow">Results · 結果</p><div class="card mtotal" data-tilt><div class="tag">'+(full?'Total score':'Section score')+'</div><div class="mbig xl">'+tot+'<small> / '+max+'</small></div>'+(full?'<p class="mverdict '+(pass?'ok':'no')+'">'+(pass?'Total and section minimums reached. Well done.':tot>=PASS?'Total score reached, but one or more section minimums were not met. Keep practising.':'Below the total benchmark of '+PASS+' / 180. Keep practising.')+'</p>':'<p class="muted">Section practice. The official benchmark of '+PASS+' / 180 applies to the full test.</p>')+(full?'<div class="mgauge" role="img" aria-label="Score '+tot+' of 180, benchmark '+PASS+'"><i style="width:'+(tot/180*100)+'%"></i><u style="left:'+(PASS/180*100)+'%"></u></div><p class="muted" style="font-size:.8rem">Pass reference: 80/180 overall, at least 38/120 in Language Knowledge + Reading and 19/60 in Listening. Practice score is not the official scaled score.</p>':'')+'<div class="row" style="justify-content:center"><button class="btn pri" id="nw">New attempt (fresh items)</button><button class="btn" id="lb">Mock test home</button></div></div><div class="grid g2">'+run.order.map(secCard).join('')+'</div>'+
 '<h3 style="margin-top:2rem">Review: '+wrong.length+' to learn from</h3>'+(wrong.length?'<div class="mwrong">'+wrong.map(w=>'<details class="card"><summary><span class="tag">'+esc(TYPES[w.q.type])+'</span> '+(SEC[w.k].listen?'Listening Q'+w.q.n+': '+esc(w.q.say):'Q'+w.q.n+': <span lang="ja">'+esc(w.q.prompt)+'</span>')+'</summary><p>Your answer: <b class="no">'+(w.a>=0?esc(w.q.options[w.a]):'No answer')+'</b></p><p>Correct answer: <b class="okk">'+esc(w.q.options[w.q.answer])+'</b></p><p class="muted">'+esc(w.q.exp)+'</p></details>').join('')+'</div>':'<p class="muted">A perfect score. Nothing to review.</p>')+'</section>';
 $('#nw').onclick=()=>{const m=run.mode;stopAll();run=null;start(m)};
 $('#lb').onclick=()=>{stopAll();run=null;lobby(rootEl)};
}
