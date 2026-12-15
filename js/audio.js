import {state,save} from './store.js';
let ctx,master,mus,timer,drone;
function init(){if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;ctx=new AC();master=ctx.createGain();master.gain.value=state.set.mute?0:state.set.vol;master.connect(ctx.destination);mus=ctx.createGain();mus.gain.value=.35;mus.connect(master)}
export function unlock(){init();if(ctx&&ctx.state==='suspended')ctx.resume();if(state.set.music&&!state.set.mute)startMusic()}
['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,unlock,{passive:true}));
function tone(f,t0,d,type='sine',g=.18,dest){if(!ctx)return;const o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);a.gain.setValueAtTime(0,t0);a.gain.linearRampToValueAtTime(g,t0+.01);a.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(a);a.connect(dest||master);o.start(t0);o.stop(t0+d+.05)}
export function sfx(n){if(state.set.mute||!ctx)return;const t=ctx.currentTime;
 if(n==='tap')tone(660,t,.08,'triangle',.12);
 else if(n==='flip'){tone(330,t,.12,'triangle',.12);tone(520,t+.05,.12,'triangle',.1)}
 else if(n==='good'){[523,659,784].forEach((f,i)=>tone(f,t+i*.07,.22,'sine',.16))}
 else if(n==='bad'){tone(220,t,.25,'sawtooth',.1);tone(165,t+.1,.3,'sawtooth',.08)}
 else if(n==='level'||n==='badge'){[523,659,784,1047,1319].forEach((f,i)=>tone(f,t+i*.09,.35,'triangle',.15))}
 else if(n==='tick')tone(900,t,.04,'square',.04)}
const SC=[293.66,311.13,392,440,466.16,587.33];
export function startMusic(){init();if(!ctx||timer)return;mus.gain.cancelScheduledValues(ctx.currentTime);mus.gain.setTargetAtTime(.35,ctx.currentTime,.5);
 drone=ctx.createOscillator();const dg=ctx.createGain();drone.type='sine';drone.frequency.value=146.83;dg.gain.value=.12;drone.connect(dg);dg.connect(mus);drone.start();drone._g=dg;
 const play=()=>{const f=SC[Math.random()*SC.length|0]*(Math.random()<.3?.5:1);tone(f,ctx.currentTime,2.6,'triangle',.2,mus)};play();timer=setInterval(play,1700)}
export function stopMusic(){clearInterval(timer);timer=null;if(drone){try{drone._g.gain.setTargetAtTime(0,ctx.currentTime,.2);drone.stop(ctx.currentTime+1)}catch(e){}drone=null}}
export function setVol(v){state.set.vol=v;save();if(master)master.gain.value=state.set.mute?0:v}
export function setMute(m){state.set.mute=m;save();if(master)master.gain.value=m?0:state.set.vol;if(m)stopMusic();else if(state.set.music)startMusic()}
export function setMusic(on){state.set.music=on;save();if(on&&!state.set.mute)startMusic();else stopMusic()}
let voice;
export const ttsOK='speechSynthesis'in window;
function pick(){const v=speechSynthesis.getVoices();voice=v.find(x=>/^ja/i.test(x.lang))||null}
if(ttsOK){pick();speechSynthesis.onvoiceschanged=pick}
export function speak(text){if(!ttsOK||!state.set.tts||state.set.mute||!text)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';if(voice)u.voice=voice;u.rate=state.set.rate;u.volume=state.set.vol;speechSynthesis.speak(u)}catch(e){}}
