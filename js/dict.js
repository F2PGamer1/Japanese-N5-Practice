import {speak} from './audio.js';
import {$,$$,esc} from './ui.js';
import {words,verbs,kanji} from './items.js';
let q='';
const all=words.concat(verbs,kanji);
export function render(root){
 root.innerHTML='<section class="wrap"><p class="eyebrow">\u8f9e \u00b7 Search</p><h2>Find anything</h2><p><input type="search" id="q" style="width:100%;font-size:1.2rem" placeholder="Search Japanese, romaji or Bengali..." aria-label="Search" autocomplete="off"></p><p class="muted" id="cnt"></p><div class="grid" id="res"></div></section>';
 const inp=$('#q',root);inp.value=q;
 function run(){q=inp.value.trim();const s=q.toLowerCase();const r=s?all.filter(x=>x.jp.includes(q)||(x.kj&&x.kj.includes(q))||x.rom.toLowerCase().includes(s)||x.bn.toLowerCase().includes(s)||(x.read&&x.read.includes(q))):[];
  $('#cnt',root).textContent=s?r.length+' matches'+(r.length>60?' (showing 60)':''):all.length+' entries. Start typing.';
  $('#res',root).innerHTML=r.slice(0,60).map((x,i)=>'<div class="item"><div><span class="jp">'+esc(x.kj||x.jp)+'</span> <span class="muted">'+esc(x.t==='kanji'?x.read:x.jp)+' \u00b7 '+esc(x.rom)+'</span><div>'+esc(x.bn)+'</div></div><button class="btn sm" data-s="'+esc(x.jp)+'" aria-label="Play">\ud83d\udd0a</button></div>').join('');
  $$('[data-s]',root).forEach(b=>b.onclick=()=>speak(b.dataset.s))}
 inp.oninput=run;run();
}
