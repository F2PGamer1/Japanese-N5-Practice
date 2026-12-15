import {record} from './store.js';
import {speak} from './audio.js';
import {$,$$,esc,shuffle} from './ui.js';
import {runChoice,cleanup} from './quiz.js';
let open=0;
const G=()=>window.JP_DATA;
function build(qs){const l=shuffle(qs);let i=0;return()=>{const x=l[i++];if(!x)return null;const op=x.options.includes(x.b)?x.options:x.options.concat(x.b);return{label:'Fill the blank \u00b7 Lesson '+x.l,prompt:esc(x.j),sub:esc(x.u),options:shuffle(op),answer:x.b,item:null}}}
export function render(root){
 const gd=G().grammarGuideData,qs=G().grammarData;
 if(!open){
  root.innerHTML='<section class="wrap"><p class="eyebrow">\u6587 \u00b7 Grammar</p><div class="head"><h2>25 lessons</h2><button class="btn pri" id="mx">Mixed practice ('+qs.length+')</button></div><div class="grid g2">'+gd.map(g=>'<button class="card tile" data-tilt data-l="'+g.lesson+'" style="text-align:left"><div class="k">'+g.lesson+'</div><h3>'+esc(g.title)+'</h3><p>'+g.rules.length+' patterns \u00b7 '+qs.filter(q=>q.l===g.lesson).length+' questions</p></button>').join('')+'</div></section>';
  $$('[data-l]',root).forEach(b=>b.onclick=()=>{open=+b.dataset.l;render(root);scrollTo(0,0)});
  $('#mx',root).onclick=()=>runChoice(root,{title:'Grammar practice',total:qs.length>10?10:qs.length,gen:build(qs),again:()=>render(root),back:()=>render(root)});
 }else{
  const g=gd.find(x=>x.lesson===open),q=qs.filter(x=>x.l===open);
  root.innerHTML='<section class="wrap"><button class="ghost" id="bk">\u2190 All lessons</button><p class="eyebrow">Lesson '+g.lesson+'</p><h2>'+esc(g.title)+'</h2><p class="muted">'+esc(g.intro)+'</p>'+(q.length?'<button class="btn pri" id="pr">Practice ('+q.length+' questions)</button>':'<p class="muted">No practice questions for this lesson yet. Try mixed practice from the lesson list.</p>')+g.rules.map(r=>'<div class="card rule rv"><h3>'+esc(r[0])+'</h3><span class="pat">'+esc(r[1])+'</span><p>'+esc(r[2])+'</p><div class="ex"><div class="jp">'+esc(r[3])+'</div><div class="muted">'+esc(r[4])+'</div><div>'+esc(r[5])+'</div><button class="btn sm" data-s="'+esc(r[3])+'">Play</button></div></div>').join('')+'</section>';
  $('#bk',root).onclick=()=>{open=0;render(root)};
  $$('[data-s]',root).forEach(b=>b.onclick=()=>speak(b.dataset.s));
  const p=$('#pr',root);if(p)p.onclick=()=>runChoice(root,{title:'Lesson '+open+' practice',total:q.length,gen:build(q),again:()=>render(root),back:()=>render(root)});
  root.querySelectorAll('.rv').forEach(e=>e.classList.add('in'));
 }
 return cleanup;
}
