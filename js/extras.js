/* Small completeness features: keyboard shortcut help, back to top, offline install support. */
import {modal,esc} from './ui.js';
const SC=[['?','Show this help'],['G then H / S / Q / M','Not needed: use the top menu or Tab'],['Space or \u2192','Flip a flashcard'],['1 2 3 4','Pick an answer / grade a card'],['S','Speak the current card'],['\u2190 \u2192','Previous / next question in the mock test'],['F','Mark a mock test question for review'],['P','Replay mock test audio (when allowed)'],['Esc','Close a dialog']];
SC.splice(1,1);
document.addEventListener('keydown',e=>{if(e.key!=='?'||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||document.querySelector('.mask'))return;
 modal('<h3>Keyboard shortcuts</h3><table class="mtab"><tbody>'+SC.map(r=>'<tr><th scope="row"><kbd>'+esc(r[0])+'</kbd></th><td>'+esc(r[1])+'</td></tr>').join('')+'</tbody></table>')});
const f=document.createElement('button');f.className='btn sm';f.id='kbHelp';f.type='button';f.textContent='?';f.setAttribute('aria-label','Keyboard shortcuts');f.title='Keyboard shortcuts';
f.onclick=()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'?'}));
const hud=document.querySelector('.hud');if(hud)hud.insertBefore(f,hud.querySelector('.aud'));
const up=document.createElement('button');up.id='toTop';up.type='button';up.className='btn sm';up.textContent='\u2191';up.setAttribute('aria-label','Back to top');up.hidden=true;
up.onclick=()=>scrollTo({top:0,behavior:'smooth'});document.body.appendChild(up);
addEventListener('scroll',()=>{up.hidden=scrollY<600},{passive:true});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
