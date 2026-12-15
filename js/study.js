import {state,grade,isDue,record,addXP} from './store.js';
import {sfx,speak} from './audio.js';
import {burst} from './fx.js';
import {$,esc,shuffle,keys} from './ui.js';
import {disp,pool,deckPicker,bindDeck} from './items.js';
let sel={deck:'words',lesson:'all'};
export function render(root){
 root.innerHTML='<section class="wrap"><p class="eyebrow">\u672d \u00b7 Spaced repetition</p><h2>Flashcards</h2><p class="muted">Cards you miss come back today. Cards you know come back in 1, 2, 4, 8, then 16 days.</p>'+deckPicker(sel)+'<div class="card" id="info"></div><p><button class="btn pri" id="go">Start session</button></p></section>';
 const info=()=>{const p=pool(sel),due=p.filter(x=>isDue(x.id)).length,fresh=p.filter(x=>!state.srs[x.id]).length;$('#info',root).innerHTML='<b>'+p.length+'</b> cards \u00b7 <b>'+due+'</b> due \u00b7 <b>'+fresh+'</b> new \u00b7 <b>'+(p.length-fresh)+'</b> started'};
 bindDeck(root,sel,info);info();
 $('#go',root).onclick=()=>{const p=pool(sel);const due=shuffle(p.filter(x=>isDue(x.id)));const fresh=shuffle(p.filter(x=>!state.srs[x.id]));const q=due.slice(0,20).concat(fresh.slice(0,Math.max(5,20-Math.min(due.length,20)))).slice(0,20);if(!q.length){$('#info',root).innerHTML='Nothing due here. Pick another deck or come back tomorrow.';return}session(root,q)};
 return()=>{keys.fn=null};
}
function session(root,q){
 const total=q.length;let done=0,flipped=false,cur=null;
 root.innerHTML='<section class="wrap stage"><div class="play-top" style="width:min(460px,100%)"><button class="ghost" id="ex">\u2190 Exit</button><div class="pbar"><i id="pb"></i></div></div><div class="tw"><div data-tilt style="border-radius:24px;overflow:visible"><div class="flip" id="fl" role="button" tabindex="0" aria-label="Flip card"><div class="fin"><div class="face" id="fr"></div><div class="face bk" id="bk"></div></div></div></div></div><div class="grades" id="gr"></div><p class="muted" style="font-size:.8rem">Space flip \u00b7 1 again \u00b7 2 good \u00b7 3 easy \u00b7 S speak</p></section>';
 const fl=$('#fl',root),gr=$('#gr',root);
 $('#ex',root).onclick=()=>render(root);
 function show(){cur=q[0];if(!cur)return finish();flipped=false;fl.classList.remove('on');gr.innerHTML='';$('#fr',root).innerHTML='<div class="tag">'+cur.t+(cur.lv?' \u00b7 L'+cur.lv:'')+'</div><div class="big">'+esc(disp(cur))+'</div><div class="muted">tap to flip</div>';
  $('#bk',root).innerHTML='<div class="mid" style="font-family:var(--serif)">'+esc(cur.t==='kanji'?cur.read:cur.jp)+'</div><div class="muted">'+esc(cur.rom)+'</div><div style="font-size:1.15rem">'+esc(cur.t==='kana'?'':cur.bn)+'</div><div><button class="btn sm" id="sp">\ud83d\udd0a Play</button></div>';
  $('#sp',root).onclick=e=>{e.stopPropagation();speak(cur.jp)};$('#pb',root).style.width=(done/total*100)+'%'}
 function flip(){if(flipped||!cur)return;flipped=true;fl.classList.add('on');sfx('flip');speak(cur.jp);gr.innerHTML='<button class="btn" data-q="0">Again (1)</button><button class="btn" data-q="1">Good (2)</button><button class="btn pri" data-q="2">Easy (3)</button>';gr.querySelectorAll('button').forEach(b=>b.onclick=()=>rate(+b.dataset.q))}
 function rate(v){if(!flipped)return;grade(cur.id,v);record(v>0,cur);sfx(v>0?'good':'bad');q.shift();if(v===0)q.push(cur);else done++;show()}
 function finish(){addXP(20);burst(innerWidth/2,innerHeight/3,90);sfx('level');root.innerHTML='<section class="wrap res card"><div class="tag">Session complete</div><div class="big">'+total+' cards</div><p class="muted">+20 XP bonus. Come back tomorrow for the next reviews.</p><div class="row"><button class="btn pri" id="again">Another round</button><a class="btn" href="#/me">Progress</a></div></section>';$('#again',root).onclick=()=>render(root);keys.fn=null}
 fl.onclick=flip;fl.onkeydown=e=>{if(e.key==='Enter'){flip()}};
 keys.fn=e=>{if(e.key===' '||e.key==='ArrowRight'){e.preventDefault();flip()}else if(e.key==='1')rate(0);else if(e.key==='2')rate(1);else if(e.key==='3')rate(2);else if(e.key==='s'||e.key==='S')cur&&speak(cur.jp)};
 show();
}
