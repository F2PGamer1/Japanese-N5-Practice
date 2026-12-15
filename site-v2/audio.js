// Web Audio SFX + ambience. Nothing starts until the first user gesture.
const KEY = 'n5v2-audio';
const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
export const audio = { ctx: null, master: null, muted: saved.muted ?? false, volume: saved.volume ?? 0.6, music: saved.music ?? false, _amb: null, _timer: null };

function save() { localStorage.setItem(KEY, JSON.stringify({ muted: audio.muted, volume: audio.volume, music: audio.music })); }

export function unlock() {
  if (audio.ctx) { if (audio.ctx.state === 'suspended') audio.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  audio.ctx = new AC();
  audio.master = audio.ctx.createGain();
  audio.master.gain.value = audio.muted ? 0 : audio.volume;
  audio.master.connect(audio.ctx.destination);
  if (audio.music && !audio.muted) startAmbience();
}
function ok() { return audio.ctx && !audio.muted; }

function tone(freq, t0, dur, type, vol, slideTo, dest) {
  const c = audio.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.3, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(dest || audio.master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(t0, dur, vol, f0, f1) {
  const c = audio.ctx, n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(audio.master); s.start(t0); s.stop(t0 + dur);
}

export const sfx = {
  click() { if (!ok()) return; const t = audio.ctx.currentTime; tone(660, t, 0.07, 'triangle', 0.18, 440); },
  hover() { if (!ok()) return; const t = audio.ctx.currentTime; tone(1200, t, 0.03, 'sine', 0.05); },
  whoosh() { if (!ok()) return; noise(audio.ctx.currentTime, 0.45, 0.25, 300, 3000); },
  flip() { if (!ok()) return; const t = audio.ctx.currentTime; noise(t, 0.25, 0.18, 800, 2600); tone(300, t, 0.12, 'triangle', 0.1, 600); },
  correct() { if (!ok()) return; const t = audio.ctx.currentTime; [784, 988, 1175, 1568].forEach((f, i) => tone(f, t + i * 0.07, 0.35, 'sine', 0.22)); },
  wrong() { if (!ok()) return; const t = audio.ctx.currentTime; tone(220, t, 0.28, 'sawtooth', 0.14, 110); tone(165, t + 0.12, 0.3, 'square', 0.08, 90); },
  levelup() { if (!ok()) return; const t = audio.ctx.currentTime; [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, t + i * 0.09, 0.5, 'triangle', 0.22)); },
  finish() { if (!ok()) return; const t = audio.ctx.currentTime; [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.12, 0.7, 'sine', 0.25)); }
};

const PENTA = [220, 247.5, 277.2, 330, 370, 440, 494, 554, 660];
function pluck() {
  if (!ok() || !audio.music) return;
  const t = audio.ctx.currentTime, f = PENTA[Math.floor(Math.random() * PENTA.length)];
  tone(f, t, 2.2, 'triangle', 0.09, f * 0.995, audio._amb);
  if (Math.random() < 0.35) tone(f * 2, t + 0.15, 1.6, 'sine', 0.04, null, audio._amb);
  audio._timer = setTimeout(pluck, 1400 + Math.random() * 2600);
}
export function startAmbience() {
  if (!audio.ctx || audio._amb) return;
  const c = audio.ctx, g = c.createGain(); g.gain.value = 1; g.connect(audio.master); audio._amb = g;
  // soft drone pad
  [110, 164.8, 220].forEach((f, i) => {
    const o = c.createOscillator(), og = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = 'sine'; o.frequency.value = f; og.gain.value = 0.035;
    lfo.frequency.value = 0.08 + i * 0.05; lg.gain.value = 0.02; lfo.connect(lg); lg.connect(og.gain);
    o.connect(og); og.connect(g); o.start(); lfo.start();
    (g._nodes = g._nodes || []).push(o, lfo);
  });
  pluck();
}
export function stopAmbience() {
  clearTimeout(audio._timer);
  if (audio._amb) { (audio._amb._nodes || []).forEach(n => { try { n.stop(); } catch (e) {} }); audio._amb.disconnect(); audio._amb = null; }
}
export function setMuted(m) { audio.muted = m; save(); if (audio.master) audio.master.gain.value = m ? 0 : audio.volume; if (m) stopAmbience(); else if (audio.music) startAmbience(); }
export function setVolume(v) { audio.volume = v; save(); if (audio.master && !audio.muted) audio.master.gain.value = v; }
export function setMusic(on) { audio.music = on; save(); if (on && ok()) startAmbience(); else stopAmbience(); }

// Text to speech
let voice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices();
  voice = vs.find(v => /ja[-_]JP/i.test(v.lang)) || vs.find(v => /^ja/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
export function speak(text) {
  if (!text || !('speechSynthesis' in window) || audio.muted) return false;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP'; u.rate = 0.85; u.volume = Math.max(0.2, audio.volume);
    if (voice) u.voice = voice;
    speechSynthesis.speak(u);
    return true;
  } catch (e) { return false; }
}
export const hasJaVoice = () => !!voice;
