import {state,save,record,addXP,checkBadges} from './store.js';
import {sfx,speak,ttsOK} from './audio.js';
import {burst} from './fx.js';
import {$,$$,esc,shuffle,sample,keys} from './ui.js';
import {disp,short,norm,romSet,pool as getPool,deckPicker,bindDeck} from './items.js';
let stopper=null,sel={deck:'words',lesson:'all'};
export const cleanup=()=>{if(stopper)stopper();stopper=null;keys.fn=null};
const opts=(it,pl,f)=>{const a=f(it),set=new Set([a]),w=[];for(const x of shuffle(pl)){const s=f(x);if(!set.has(s)){set.add(s);w.push(s)}if(w.length>=3)break}return shuffle([a,...w])};
export function qItem(it,pl,dir){const kana=it.t==='kana';
 if(dir==='rev')return{item:it,label:kana?'Pick the character':'Pick the Japanese',prompt:esc(short(it)),options:opts(it,pl,disp),answer:disp(it),speak:it.jp};
 if(dir==='listen')return{item:it,label:'Listen, then choose',prompt:'\ud83d\udd0a',big:1,auto:it.jp,options:opts(it,pl,short),answer:short(it),speak:it.jp};
 return{item:it,label:kana?'Which sound?':'What does it mean?',prompt:esc(disp(it)),big:1,sub:it.t==='kanji'?esc(it.read):(it.kj?esc(it.jp):''),options:opts(it,pl,short),answer:short(it),speak:it.jp}}
function result(root,o){root.innerHTML='<section class="wrap res card"><div class="tag">'+esc(o.title)+'</div><div class="big">'+esc(o.big)+'</div><p class="muted">'+esc(o.line)+'</p><div class="row"><button class="btn pri" id="again">Play again</button><button class="btn" id="bk">Back</button></div></section>';$('#again',root).onclick=o.again;$('#bk',root).onclick=o.back}
export function runChoice(root,c){
 let n=0,score=0,combo=0,locked=true,left=c.time||0,tm=null,q=null,dead=false;
 root.innerHTML='<section class="wrap play"><div class="play-top"><button class="ghost" id="ex">\u2190 Exit</button><div class="pbar"><i id="pb"></i></div><div class="timer" id="tm"></div></div><div id="qw"></div></section>';
 const qw=$('#qw',root),pb=$('#pb',root),tmEl=$('#tm',root);
 const stop=()=>{dead=true;clearInterval(tm);keys.fn=null};stopper=stop;
 $('#ex',root).onclick=()=>{stop();c.back()};
 function show(){if(dead)return;if(c.total&&n>=c.total)return end();q=c.gen();if(!q)return end();locked=false;
  qw.innerHTML='<div class="card qcard" data-tilt><div class="tag">'+q.label+'</div><div class="big '+(q.big?'':'sm')+'">'+q.prompt+'</div>'+(q.sub?'<div class="mid muted">'+q.sub+'</div>':'')+(q.speak&&ttsOK?'<div><button class="btn sm" id="sp">\ud83d\udd0a Play</button></div>':'')+'</div><div class="combo">'+(combo>1?'Combo x'+combo:'')+'</div><div class="opts">'+q.options.map((o,i)=>'<button class="opt" data-i="'+i+'"><kbd>'+(i+1)+'</kbd><span>'+esc(o)+'</span></button>').join('')+'</div>';
  $$('.opt',qw).forEach(b=>b.onclick=()=>pick(+b.dataset.i));const sp=$('#sp',qw);if(sp)sp.onclick=()=>speak(q.speak);if(q.auto)speak(q.auto);if(c.total)pb.style.width=(n/c.total*100)+'%'}
 function pick(i){if(locked||dead)return;locked=true;const ok=q.options[i]===q.answer,bs=$$('.opt',qw);bs[i].classList.add(ok?'ok':'no');if(!ok)bs[q.options.indexOf(q.answer)].classList.add('ok');record(ok,q.item);sfx(ok?'good':'bad');if(ok){score++;combo++;if(combo%5===0)burst(innerWidth/2,innerHeight/2,26)}else combo=0;if(ok&&q.speak&&!q.auto)speak(q.speak);n++;setTimeout(show,ok?650:1300)}
 function end(){stop();addXP(Math.round(score*1.5));if(c.onEnd)c.onEnd(score,n);const good=n&&score/n>=.8;if(good||c.time){burst(innerWidth/2,innerHeight/3,70);sfx('level')}
  result(root,{title:c.title,big:c.time?score+' correct':score+' / '+n,line:(c.time?'Best speed score: '+state.speedBest+'. ':'')+(n?Math.round(score/n*100)+'% accuracy':''),again:c.again,back:c.back})}
 keys.fn=e=>{if(/^[1-4]$/.test(e.key)&&q&&q.options[e.key-1]!==undefined)pick(e.key-1)};
 if(c.time){tmEl.textContent=left+'s';tm=setInterval(()=>{left--;tmEl.textContent=left+'s';pb.style.width=((c.time-left)/c.time*100)+'%';if(left<=5&&left>0)sfx('tick');if(left<=0){end()}},1000)}
 show();
}
function runTyping(root,c){
 const list=sample(c.pool.filter(x=>romSet(x).length),10);
 if(!list.length){root.innerHTML='<section class="wrap res card"><p>This deck has no romaji to type. Choose words, kanji or kana.</p><button class="btn" id="bk">Back</button></section>';$('#bk',root).onclick=c.back;return}
 let i=0,score=0,stage=0,dead=false;
 root.innerHTML='<section class="wrap play type"><div class="play-top"><button class="ghost" id="ex">\u2190 Exit</button><div class="pbar"><i id="pb"></i></div></div><div class="card qcard" data-tilt><div class="tag">Type the romaji</div><div class="big" id="pr"></div><div class="mid muted" id="hn"></div></div><input id="in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Romaji answer" placeholder="type romaji..."><div class="fb" id="fb"></div><div class="row" style="justify-content:center"><button class="btn" id="hb">Hint</button><button class="btn pri" id="ok">Check</button></div></section>';
 const inp=$('#in',root),fb=$('#fb',root),okb=$('#ok',root);stopper=()=>{dead=true};
 $('#ex',root).onclick=()=>{dead=true;c.back()};
 function show(){const it=list[i];stage=0;$('#pr',root).textContent=disp(it);$('#hn',root).textContent=it.t==='kanji'?it.read:(it.kj?it.jp:'');fb.textContent='';fb.className='fb';inp.value='';inp.disabled=false;okb.textContent='Check';$('#pb',root).style.width=(i/list.length*100)+'%';inp.focus();speak(it.jp)}
 function act(){if(dead)return;const it=list[i];if(stage===0){const v=inp.value.trim(),ok=romSet(it).includes(norm(v))||v===it.jp||v===it.kj;record(ok,it);sfx(ok?'good':'bad');if(ok)score++;fb.className='fb '+(ok?'ok':'no');fb.textContent=ok?'Correct!':'Answer: '+it.rom+'  ('+short(it)+')';stage=1;inp.disabled=true;okb.textContent=i+1>=list.length?'Finish':'Next'}else{i++;if(i>=list.length){addXP(score*2);burst(innerWidth/2,innerHeight/3,60);result(root,{title:'Typing',big:score+' / '+list.length,line:'Romaji typing round',again:c.again,back:c.back});return}show()}}
 okb.onclick=act;inp.onkeydown=e=>{if(e.key==='Enter')act()};keys.fn=e=>{if(e.key==='Enter'&&stage===1)act()};
 $('#hb',root).onclick=()=>{fb.className='fb';fb.textContent='Meaning: '+short(list[i])};
 show();
}
function runMatch(root,c){
 const seen=new Set(),its=[];for(const x of shuffle(c.pool)){const s=short(x);if(seen.has(s))continue;seen.add(s);its.push(x);if(its.length>=6)break}
 const L=shuffle(its),Rr=shuffle(its);let sel=null,done=0,t0=Date.now(),dead=false;stopper=()=>{dead=true};
 root.innerHTML='<section class="wrap play"><div class="play-top"><button class="ghost" id="ex">\u2190 Exit</button><div class="pbar"><i id="pb"></i></div></div><p class="muted" style="text-align:center">Match each word with its meaning.</p><div class="pairs"><div class="grid" id="l">'+L.map(x=>'<button data-id="'+x.id+'" data-s="l" style="font-family:var(--serif);font-size:1.3rem">'+esc(disp(x))+'</button>').join('')+'</div><div class="grid" id="r">'+Rr.map(x=>'<button data-id="'+x.id+'" data-s="r">'+esc(short(x))+'</button>').join('')+'</div></div></section>';
 $('#ex',root).onclick=()=>{dead=true;c.back()};
 $$('.pairs button',root).forEach(b=>b.onclick=()=>{if(dead)return;sfx('tap');if(sel&&sel.dataset.s===b.dataset.s){sel.classList.remove('sel');sel=b;b.classList.add('sel');return}
  if(!sel){sel=b;b.classList.add('sel');return}
  const it=its.find(x=>x.id===b.dataset.id),ok=sel.dataset.id===b.dataset.id;record(ok,it);
  if(ok){sfx('good');speak(it.jp);sel.classList.remove('sel');sel.classList.add('done');b.classList.add('done');done++;$('#pb',root).style.width=(done/its.length*100)+'%';sel=null;
   if(done===its.length){const s=Math.round((Date.now()-t0)/1000);addXP(25);burst(innerWidth/2,innerHeight/3,70);sfx('level');result(root,{title:'Matching',big:s+' sec',line:its.length+' pairs matched',again:c.again,back:c.back})}}
  else{sfx('bad');const a=sel;a.classList.remove('sel');a.style.animation=b.style.animation='shake .4s';setTimeout(()=>{a.style.animation=b.style.animation=''},400);sel=null}});
}
export function startQuiz(root,mode,pl,dpl,back){
 cleanup();const again=()=>startQuiz(root,mode,pl,dpl,back);const bk=()=>{cleanup();back()};
 if(!pl.length)return back();
 const gen=dir=>()=>qItem(pl[Math.random()*pl.length|0],dpl,dir);
 if(mode==='choice')runChoice(root,{title:'Choice quiz',total:10,gen:gen('fwd'),again,back:bk});
 else if(mode==='rev')runChoice(root,{title:'Reverse quiz',total:10,gen:gen('rev'),again,back:bk});
 else if(mode==='listen')runChoice(root,{title:'Listening quiz',total:10,gen:gen('listen'),again,back:bk});
 else if(mode==='speed')runChoice(root,{title:'Speed round',time:60,gen:gen('fwd'),again,back:bk,onEnd:s=>{if(s>state.speedBest)state.speedBest=s;save();checkBadges()}});
 else if(mode==='type')runTyping(root,{pool:pl,again,back:bk});
 else runMatch(root,{pool:pl,again,back:bk});
}
export function render(root){
 const modes=[['choice','\u9078','Multiple choice','See the word, pick the meaning.'],['rev','\u9006','Reverse','See the meaning, pick the Japanese.'],['listen','\u8074','Listening','Hear it, then choose.'],['type','\u6253','Typing','Type the romaji.'],['match','\u5408','Matching','Pair 6 words with meanings.'],['speed','\u901f','Speed round','60 seconds, build a combo.']];
 root.innerHTML='<section class="wrap"><p class="eyebrow">\u8a66 \u00b7 Arena</p><h2>Quiz modes</h2>'+deckPicker(sel)+'<div class="grid g3">'+modes.map(m=>'<button class="card tile" data-tilt data-m="'+m[0]+'" style="text-align:left"><div class="k">'+m[1]+'</div><h3>'+m[2]+'</h3><p>'+m[3]+'</p></button>').join('')+'</div></section>';
 bindDeck(root,sel);
 $$('[data-m]',root).forEach(b=>b.onclick=()=>{const pl=getPool(sel),dp=getPool({deck:sel.deck,lesson:'all'});startQuiz(root,b.dataset.m,pl,dp.length>=pl.length?dp:pl,()=>render(root))});
 return cleanup;
}
