import {state,save} from './store.js';
let ctx,master,player;
function init(){if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();master=ctx.createGain();master.gain.value=state.set.mute?0:state.set.vol;master.connect(ctx.destination)}
export function unlock(){init();if(ctx&&ctx.state==='suspended')ctx.resume();if(state.set.music&&!state.set.mute)startMusic()}
['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,unlock,{passive:true}));
function tone(f,t0,d,type='sine',g=.18){if(!ctx)return;const o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);a.gain.setValueAtTime(0,t0);a.gain.linearRampToValueAtTime(g,t0+.01);a.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(a);a.connect(master);o.start(t0);o.stop(t0+d+.05)}
export function sfx(n){if(state.set.mute||!ctx)return;const t=ctx.currentTime;
 if(n==='tap')tone(660,t,.08,'triangle',.12);
 else if(n==='flip'){tone(330,t,.12,'triangle',.12);tone(520,t+.05,.12,'triangle',.1)}
 else if(n==='good'){[523,659,784].forEach((f,i)=>tone(f,t+i*.07,.22,'sine',.16))}
 else if(n==='bad'){tone(220,t,.25,'sawtooth',.1);tone(165,t+.1,.3,'sawtooth',.08)}
 else if(n==='level'||n==='badge'){[523,659,784,1047,1319].forEach((f,i)=>tone(f,t+i*.09,.35,'triangle',.15))}
 else if(n==='tick')tone(900,t,.04,'square',.04)}
export function startMusic(){
 const host=document.getElementById('musicPlayer');
 if(!host||player)return;
 host.hidden=false;
 host.replaceChildren();
 const frame=document.createElement('iframe');
 frame.title='RADWIMPS - Suzume feat. Toaka (YouTube player)';
 frame.width='260';frame.height='200';
 frame.src='https://www.youtube.com/embed/Xs0Lxif1u9E?autoplay=1&playsinline=1&controls=1&rel=0';
 frame.allow='autoplay; encrypted-media; picture-in-picture; web-share';
 // Keep a real HTTP referrer for YouTube's embedded-player requirements.
 frame.referrerPolicy='strict-origin-when-cross-origin';
 frame.allowFullscreen=true;
 player=frame;
 host.appendChild(frame);
 const fallback=document.createElement('a');
 fallback.href='https://www.youtube.com/watch?v=Xs0Lxif1u9E';
 fallback.target='_blank';
 fallback.rel='noopener noreferrer';
 fallback.className='music-open-link';
 fallback.textContent='If playback is unavailable, open the official video on YouTube ↗';
 host.appendChild(fallback);
}
export function stopMusic(){
 if(player){player.src='about:blank';player.remove();player=null}
 const host=document.getElementById('musicPlayer');if(host){host.replaceChildren();host.hidden=true}
}
export function setVol(v){state.set.vol=v;save();if(master)master.gain.value=state.set.mute?0:v}
export function setMute(m){state.set.mute=m;save();if(master)master.gain.value=m?0:state.set.vol;if(m)stopMusic();else if(state.set.music)startMusic()}
export function setMusic(on){state.set.music=on;save();if(on&&!state.set.mute)startMusic();else stopMusic()}
let voice;
export const ttsOK='speechSynthesis'in window;
function pick(){const v=speechSynthesis.getVoices();voice=v.find(x=>/^ja/i.test(x.lang))||null}
if(ttsOK){pick();speechSynthesis.onvoiceschanged=pick}
export function speak(text){if(!ttsOK||!state.set.tts||state.set.mute||!text)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';if(voice)u.voice=voice;u.rate=state.set.rate;u.volume=state.set.vol;speechSynthesis.speak(u)}catch(e){}}
