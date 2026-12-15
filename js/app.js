import './fx.js';
import './ambient.js';
import {bind,burst} from './fx.js';
import {state,save,onChange,level,todayCount,liveStreak} from './store.js';
import * as A from './audio.js';
import {$,$$,keys,toast,sleep} from './ui.js';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R={home:()=>import('./home.js'),study:()=>import('./study.js'),quiz:()=>import('./quiz.js'),kana:()=>import('./kana.js'),kanji:()=>import('./kanji.js'),grammar:()=>import('./grammar.js'),dict:()=>import('./dict.js'),me:()=>import('./profile.js'),mock:()=>import('./mock.js')};
const NAMES={home:'Home',study:'Flashcards',quiz:'Quiz',kana:'Kana',kanji:'Kanji',grammar:'Grammar',dict:'Search',me:'Progress',mock:'Mock Test'};
let cleanup=null,cur='',tok=0;
async function go(){
 const my=++tok;const h=(location.hash.replace(/^#\/?/,'')||'home').split('/')[0];const key=R[h]?h:'home';
 const main=$('#main'),w=$('#wipe'),first=!cur;
 main.classList.add('leave');
 if(!first&&!RM){w.classList.remove('on');void w.offsetWidth;w.classList.add('on')}
 await sleep(first||RM?0:260);if(my!==tok)return;
 try{cleanup&&cleanup()}catch(e){}
 keys.fn=null;cleanup=null;main.innerHTML='';
 const m=await R[key]();if(my!==tok)return;
 try{cleanup=await m.render(main)||null}catch(err){
 console.error('N5 Dojo route error ['+key+']',err);
 main.innerHTML='<section class="wrap card" role="alert" style="margin:2rem auto;padding:2rem"><p class="eyebrow">Page error · '+key+'</p><h2>This page could not load</h2><p class="muted">'+String(err&&err.message||err).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))+'</p><button class="btn pri" id="routeRetry">Try again</button><a class="btn" href="#/home">Home</a></section>';
 const retry=$('#routeRetry');if(retry)retry.onclick=()=>go();
 }
 bind(main);main.classList.remove('leave');scrollTo(0,0);
 $$('#nav a').forEach(a=>{if(a.dataset.r===key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 cur=key;document.title=NAMES[key]+' \u00b7 N5 Dojo \u9053\u5834';
}
addEventListener('hashchange',go);
function hud(){const l=level(state.xp);$('#hLv').textContent=l.l;$('#hXp').style.width=(l.left/l.need*100)+'%';$('#hStreak').textContent='\ud83d\udd25 '+liveStreak();$('#hGoal').textContent='\ud83c\udfaf '+Math.min(todayCount(),state.goal)+'/'+state.goal}
onChange(hud);hud();
function ctl(){const s=state.set;document.documentElement.dataset.theme=s.theme;$('#vol').value=s.vol;const m=$('#bMute');m.textContent=s.mute?'Sound off':'Sound on';m.setAttribute('aria-pressed',s.mute);const mu=$('#bMusic');mu.textContent=s.music?'Pause Suzume':'Play Suzume';mu.setAttribute('aria-pressed',s.music);$('#bTheme').textContent=s.theme==='dark'?'Light theme':'Dark theme'}
ctl();
$('#vol').oninput=e=>A.setVol(+e.target.value);
$('#bMute').onclick=()=>{A.setMute(!state.set.mute);ctl()};
$('#bMusic').onclick=()=>{A.setMusic(!state.set.music);ctl()};
$('#bTheme').onclick=()=>{state.set.theme=state.set.theme==='dark'?'light':'dark';save();ctl()};
document.addEventListener('n5:badge',e=>{toast('Badge unlocked: '+e.detail[2],e.detail[1]);A.sfx('badge');burst()});
document.addEventListener('n5:levelup',e=>{toast('Level up! You are level '+e.detail,'\u2b50');A.sfx('level');burst(innerWidth/2,innerHeight/3,70)});
document.addEventListener('n5:goal',()=>{toast('Daily goal reached! +50 XP','\ud83c\udfaf');A.sfx('level');burst(innerWidth/2,innerHeight/3,80)});
document.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;keys.fn&&keys.fn(e)});
document.addEventListener('click',e=>{if(e.target.closest('a,button:not(.opt)'))A.sfx('tap')});
go();
