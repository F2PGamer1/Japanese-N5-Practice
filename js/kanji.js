import {sfx,speak} from './audio.js';
import {$,$$,esc,modal} from './ui.js';
import {kanji,words} from './items.js';
import {startQuiz,cleanup} from './quiz.js';
let lv='all';
export function render(root){
 const list=kanji.filter(k=>lv==='all'||k.lv===+lv);
 let o='<option value="all">All lessons</option>';for(let i=1;i<=25;i++)o+='<option value="'+i+'"'+(String(lv)===String(i)?' selected':'')+'>Lesson '+i+'</option>';
 root.innerHTML='<section class="wrap"><p class="eyebrow">\u6f22 \u00b7 Kanji ink</p><div class="head"><h2>Kanji</h2><div class="row"><select id="lv" aria-label="Lesson">'+o+'</select><button class="btn pri" id="dr">Drill these</button></div></div><p class="muted">'+list.length+' kanji. Tap one to watch it drawn in ink.</p><div class="grid kg kgrid">'+list.map(k=>'<button class="cell" data-i="'+k.id+'" aria-label="'+k.jp+' '+esc(k.bn)+'"><b>'+k.jp+'</b></button>').join('')+'</div></section>';
 $('#lv',root).onchange=e=>{lv=e.target.value;render(root)};
 $('#dr',root).onclick=()=>startQuiz(root,'choice',list,kanji,()=>render(root));
 $$('.cell',root).forEach(b=>b.onclick=()=>{const k=kanji.find(x=>x.id===b.dataset.i);speak(k.read.split(/[\uff0f\u30fb]/)[0].replace(/-/g,''));const ws=words.filter(w=>w.kj&&w.kj.includes(k.jp)).slice(0,8);
  const m=modal('<div class="tag">Lesson '+k.lv+'</div><svg class="draw" viewBox="0 0 200 200" role="img" aria-label="'+k.jp+'"><text x="100" y="150" text-anchor="middle" font-size="150">'+k.jp+'</text></svg><div class="row" style="justify-content:center"><button class="btn sm" id="rp">Redraw</button><button class="btn sm" id="sp">Play</button></div><h3 style="text-align:center;margin-top:1rem">'+esc(k.bn)+'</h3><p class="muted" style="text-align:center">'+esc(k.read)+'<br>'+esc(k.rom)+'</p>'+(ws.length?'<h3>Words</h3>'+ws.map(w=>'<div class="item" style="margin:6px 0"><span><span class="jp">'+esc(w.kj)+'</span> '+esc(w.jp)+'</span><span class="muted">'+esc(w.bn.split(/[;,]/)[0])+'</span></div>').join(''):''));
  const t=m.el.querySelector('text');$('#rp',m.el).onclick=()=>{t.style.animation='none';void t.getBoundingClientRect();t.style.animation=''};$('#sp',m.el).onclick=()=>speak(ws[0]?ws[0].jp:k.jp)});
 return cleanup;
}
