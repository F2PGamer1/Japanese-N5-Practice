import {state} from './store.js';
import {sfx,speak} from './audio.js';
import {$,$$,esc} from './ui.js';
import {hira,kata} from './items.js';
import {startQuiz,cleanup} from './quiz.js';
let sc='hira';
export function render(root){
 const list=sc==='hira'?hira:kata,all=hira.concat(kata);
 root.innerHTML='<section class="wrap"><p class="eyebrow">\u3042 \u00b7 Kana dojo</p><div class="head"><h2>'+(sc==='hira'?'Hiragana':'Katakana')+'</h2><div class="seg" role="group" aria-label="Script"><button data-s="hira" class="'+(sc==='hira'?'on':'')+'">\u3072\u3089\u304c\u306a</button><button data-s="kata" class="'+(sc==='kata'?'on':'')+'">\u30ab\u30bf\u30ab\u30ca</button></div></div><p class="muted">Tap a character to hear it. Green = you know it, red = needs work.</p><div class="grid kg" id="kg">'+list.map(k=>{const c=state.kana[k.jp]||{ok:0,ng:0};const h=c.ok>c.ng?'h1':c.ng>c.ok?'h2':'';return '<button class="cell '+h+'" data-c="'+k.jp+'" aria-label="'+k.jp+' '+k.rom+'"><b>'+k.jp+'</b><small>'+esc(k.rom)+'</small></button>'}).join('')+'</div><h3 style="margin-top:2rem">Drills</h3><div class="row" id="dr"><button class="btn pri" data-m="choice">Character to sound</button><button class="btn" data-m="rev">Sound to character</button><button class="btn" data-m="listen">Listening</button><button class="btn" data-m="type">Typing</button><button class="btn" data-m="match">Matching</button><button class="btn" data-m="speed">Speed 60s</button></div></section>';
 $$('[data-s]',root).forEach(b=>b.onclick=()=>{sc=b.dataset.s;render(root)});
 $$('.cell',root).forEach(b=>b.onclick=()=>{speak(b.dataset.c);b.animate([{transform:'scale(1.25) rotate(-4deg)'},{transform:'none'}],{duration:350})});
 $$('[data-m]',root).forEach(b=>b.onclick=()=>startQuiz(root,b.dataset.m,list,all.filter(x=>x.sc===list[0].sc),()=>render(root)));
 return cleanup;
}
