const D=window.JP_DATA;
export const words=D.vocabData.map((x,i)=>({id:'w'+i,t:'word',jp:x.j,kj:x.k||'',rom:x.u||'',bn:x.b,lv:x.l}));
export const verbs=D.verbBankData.map((x,i)=>({id:'v'+i,t:'verb',jp:x.d,kj:x.k||'',rom:'',bn:x.bn,lv:x.level,g:x.g}));
export const kanji=D.kanjiMasterData.map((x,i)=>({id:'k'+i,t:'kanji',jp:x[1],kj:x[1],read:x[2],rom:x[3],bn:x[4],lv:x[0]}));
export const hira=D.kanaData.hiragana.map(x=>({id:'h'+x.char,t:'kana',jp:x.char,kj:'',rom:x.romaji,bn:x.romaji,lv:0,sc:'hira'}));
export const kata=D.kanaData.katakana.map(x=>({id:'a'+x.char,t:'kana',jp:x.char,kj:'',rom:x.romaji,bn:x.romaji,lv:0,sc:'kata'}));
export const disp=it=>it.t==='kanji'||it.t==='kana'?it.jp:(it.kj||it.jp);
export const short=it=>{if(it.t==='kana')return it.rom;const s=String(it.bn).split(/[;；,।（(]/)[0].trim()||String(it.bn);return s.length>38?s.slice(0,36)+'…':s};
export const norm=s=>String(s).toLowerCase().replace(/[^a-z]/g,'');
export const romSet=it=>String(it.rom).split('/').map(norm).filter(Boolean);
export const DECKS={words:'Words (1060)',verbs:'Verbs (222)',kanji:'Kanji (145)',hira:'Hiragana (46)',kata:'Katakana (46)',kana:'All kana (92)'};
export function pool(sel){let p=sel.deck==='words'?words:sel.deck==='verbs'?verbs:sel.deck==='kanji'?kanji:sel.deck==='hira'?hira:sel.deck==='kata'?kata:hira.concat(kata);if(sel.lesson&&sel.lesson!=='all'&&(sel.deck==='words'||sel.deck==='kanji'))p=p.filter(x=>x.lv===+sel.lesson);return p}
export function deckPicker(sel){let o='';for(const k in DECKS)o+='<option value="'+k+'"'+(sel.deck===k?' selected':'')+'>'+DECKS[k]+'</option>';let l='<option value="all">All lessons</option>';for(let i=1;i<=25;i++)l+='<option value="'+i+'"'+(String(sel.lesson)===String(i)?' selected':'')+'>Lesson '+i+'</option>';return '<div class="deck"><label>Deck <select id="dk">'+o+'</select></label><label>Lesson <select id="ls">'+l+'</select></label></div>'}
export function bindDeck(root,sel,cb){const dk=root.querySelector('#dk'),ls=root.querySelector('#ls');const f=()=>{sel.deck=dk.value;sel.lesson=ls.value;ls.disabled=!(sel.deck==='words'||sel.deck==='kanji');cb&&cb()};dk.onchange=f;ls.onchange=f;ls.disabled=!(sel.deck==='words'||sel.deck==='kanji')}
