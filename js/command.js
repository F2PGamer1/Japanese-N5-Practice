/* Fast command palette: keyboard-first navigation without touching study data. */
const commands=[
 {name:'Home',detail:'Dashboard and daily progress',icon:'家',href:'#/home',keys:'home dashboard'},
 {name:'Flashcards',detail:'Spaced-repetition vocabulary practice',icon:'札',href:'#/study',keys:'cards study words'},
 {name:'Quiz arena',detail:'Listening, typing, matching and speed rounds',icon:'試',href:'#/quiz',keys:'quiz test'},
 {name:'Kana dojo',detail:'Hiragana and katakana charts and drills',icon:'あ',href:'#/kana',keys:'kana hiragana katakana'},
 {name:'Kanji ink',detail:'Kanji browser and stroke animation',icon:'漢',href:'#/kanji',keys:'kanji'},
 {name:'Grammar',detail:'Lessons, examples and practice',icon:'文',href:'#/grammar',keys:'grammar bunpou'},
 {name:'Mock exam',detail:'Timed mock tests and answer review',icon:'模',href:'#/mock',keys:'mock jlpt exam'},
 {name:'Dictionary search',detail:'Find vocabulary, verbs and kanji',icon:'辞',href:'#/dict',keys:'search dictionary'},
 {name:'My progress',detail:'XP, streaks, goals and badges',icon:'我',href:'#/me',keys:'profile progress stats'}
];
const backdrop=document.createElement('div');backdrop.className='command-backdrop';backdrop.innerHTML='<section class="command-panel" role="dialog" aria-modal="true" aria-label="Quick navigation"><div class="command-search"><span>⌕</span><input type="search" placeholder="Where do you want to go?" aria-label="Search pages and actions" autocomplete="off"><kbd>ESC</kbd></div><div class="command-results" role="listbox"></div><div class="command-foot"><span>↑ ↓ Navigate · Enter Open</span><span>Ctrl K to open</span></div></section>';document.body.append(backdrop);
const input=backdrop.querySelector('input'),results=backdrop.querySelector('.command-results');let active=0,filtered=commands;
function render(){const q=input.value.trim().toLowerCase();filtered=commands.filter(c=>(c.name+' '+c.detail+' '+c.keys).toLowerCase().includes(q));active=Math.min(active,Math.max(0,filtered.length-1));results.innerHTML=filtered.length?'<div class="command-group">Navigation</div>'+filtered.map((c,i)=>'<button class="command-item" role="option" aria-selected="'+(i===active)+'" data-index="'+i+'"><span class="ci">'+c.icon+'</span><span>'+c.name+'<small>'+c.detail+'</small></span></button>').join(''):'<div class="command-empty">No matching page found.</div>';results.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>location.href=filtered[+b.dataset.index].href)}
function open(){backdrop.classList.add('open');input.value='';active=0;render();requestAnimationFrame(()=>input.focus())}
function close(){backdrop.classList.remove('open')}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();return}if(!backdrop.classList.contains('open'))return;if(e.key==='Escape'){close();return}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();active=(active+(e.key==='ArrowDown'?1:-1)+filtered.length)%Math.max(1,filtered.length);render();const el=results.querySelector('[aria-selected="true"]');el?.scrollIntoView({block:'nearest'});return}if(e.key==='Enter'&&filtered[active]){location.href=filtered[active].href}});
input.addEventListener('input',()=>{active=0;render()});backdrop.addEventListener('pointerdown',e=>{if(e.target===backdrop)close()});window.addEventListener('hashchange',close);
const trigger=document.createElement('button');trigger.type='button';trigger.className='btn sm';trigger.textContent='⌕';trigger.title='Quick navigation (Ctrl K)';trigger.setAttribute('aria-label','Open quick navigation');trigger.onclick=open;const hud=document.querySelector('.hud');if(hud)hud.insertBefore(trigger,hud.querySelector('.aud'));
