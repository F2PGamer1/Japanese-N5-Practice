import { audio, unlock, sfx, speak, setMuted, setVolume, setMusic, hasJaVoice } from './audio.js';
import { initFx, burst, confetti } from './fx.js';

const D = window.JP_DATA || {};
const vocab = D.vocabData || [], verbs = D.verbBankData || [], kanji = (D.kanjiMasterData || []).map(r => ({ l: r[0], c: r[1], yomi: r[2], rom: r[3], m: r[4] }));
const kana = D.kanaData || { hiragana: [], katakana: [] }, grammarQ = D.grammarData || [], guide = D.grammarGuideData || [];
const qq = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uniq = a => [...new Set(a)];

// ---------- state ----------
const SK = 'n5v2-state';
let S = Object.assign({ xp: 0, best: 0, quizzes: 0, stats: {}, known: {}, days: [], theme: null }, JSON.parse(localStorage.getItem(SK) || '{}'));
const save = () => localStorage.setItem(SK, JSON.stringify(S));
const level = xp => Math.floor(Math.sqrt(xp / 60)) + 1;
const levelBase = L => (L - 1) * (L - 1) * 60;
function toast(m) { const t = qq('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); }
function touchDay() { const d = new Date().toISOString().slice(0, 10); if (!S.days.includes(d)) { S.days.push(d); save(); } }
function dayStreak() { let n = 0; const d = new Date(); for (;;) { const k = d.toISOString().slice(0, 10); if (S.days.includes(k)) { n++; d.setDate(d.getDate() - 1); } else break; } return n; }
function addXp(n) { const before = level(S.xp); S.xp += n; save(); updXp(); if (level(S.xp) > before) { sfx.levelup(); confetti(); toast('Level up! Level ' + level(S.xp)); } }
function updXp() { const L = level(S.xp), a = levelBase(L), b = levelBase(L + 1); qq('#xpfill').style.width = Math.min(100, (S.xp - a) / (b - a) * 100) + '%'; }

// ---------- theme / audio controls ----------
function setTheme(t) { document.documentElement.dataset.theme = t; qq('#btnTheme').textContent = t === 'dark' ? '🌙' : '☀️'; S.theme = t; save(); }
setTheme(S.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
qq('#btnTheme').onclick = () => { sfx.click(); setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); };
qq('#vol').value = audio.volume;
const refAudio = () => { qq('#btnMute').textContent = audio.muted ? '🔇' : '🔊'; qq('#btnMute').setAttribute('aria-pressed', audio.muted); qq('#btnMusic').setAttribute('aria-pressed', audio.music); qq('#btnMusic').style.opacity = audio.music ? 1 : .55; };
qq('#btnMute').onclick = () => { unlock(); setMuted(!audio.muted); refAudio(); sfx.click(); };
qq('#btnMusic').onclick = () => { unlock(); setMusic(!audio.music); refAudio(); sfx.click(); toast(audio.music ? 'Ambient music on' : 'Ambient music off'); };
qq('#vol').oninput = e => { unlock(); setVolume(+e.target.value); };
refAudio();
// audio only starts after the first user gesture
['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => unlock(), { once: true, passive: true }));
document.addEventListener('pointerover', e => { if (e.target.closest && e.target.closest('.kana,.opt,.kj,.chip,nav a')) sfx.hover(); }, { passive: true });
document.addEventListener('click', e => { if (e.target.closest('.btn,.chip,nav a,.ibtn')) sfx.click(); });

// ---------- router ----------
const pages = ['home', 'kana', 'vocab', 'kanji', 'grammar', 'cards', 'quiz', 'progress'];
let cur = '';
function route() {
  let h = (location.hash || '#home').slice(1); if (!pages.includes(h)) h = 'home';
  if (h === cur) return; cur = h;
  qa('.page').forEach(p => p.classList.toggle('show', p.id === 'p-' + h));
  qa('nav.main a').forEach(a => { const on = a.dataset.nav === h; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (cur !== 'quiz') stopQuiz();
  window.scrollTo(0, 0); sfx.whoosh();
  if (h === 'progress') renderProgress();
  if (h === 'cards') renderCard();
  document.title = (h === 'home' ? '' : h[0].toUpperCase() + h.slice(1) + ' | ') + '日本語 N5 Studio';
}
addEventListener('hashchange', route);

// ---------- home ----------
const phrases = ['はじめまして', 'がんばって!', 'ありがとう', 'おはよう', 'またあした', 'すごい!', 'いただきます'];
let pi = 0; setInterval(() => { pi = (pi + 1) % phrases.length; const el = qq('#phrase'); el.style.opacity = 0; setTimeout(() => { el.textContent = phrases[pi]; el.style.opacity = 1; }, 250); }, 2600);
qq('#phrase').style.transition = 'opacity .25s';
qq('#heroStats').innerHTML = [[vocab.length, 'Words'], [kanji.length, 'Kanji'], [kana.hiragana.length + kana.katakana.length, 'Kana'], [guide.length, 'Lessons']].map(a => '<div class="stat"><b>' + a[0] + '</b>' + a[1] + '</div>').join('');
qq('#homeCards').innerHTML = [['kana', 'あ', 'Kana', 'Hiragana & Katakana'], ['vocab', '語', 'Vocabulary', vocab.length + ' words and ' + verbs.length + ' verbs'], ['kanji', '漢', 'Kanji', kanji.length + ' kanji with readings'], ['grammar', '文', 'Grammar', guide.length + ' lessons'], ['cards', '🃏', 'Flashcards', 'Flip and remember'], ['quiz', '⚡', 'Quiz', 'Choice, typing, listening'], ['progress', '📈', 'Progress', 'XP, streak, accuracy']]
  .map(a => '<a class="card tilt" href="#' + a[0] + '"><div class="ic">' + a[1] + '</div><h3>' + a[2] + '</h3><span class="small">' + a[3] + '</span></a>').join('');

// ---------- kana ----------
let kset = 'hiragana';
function renderKana() {
  qq('#kanaGrid').innerHTML = (kana[kset] || []).map((k, i) => '<button class="kana tilt" data-i="' + i + '" aria-label="' + esc(k.char) + ' ' + esc(k.romaji) + '"><span class="c">' + esc(k.char) + '</span><span class="r">' + esc(k.romaji) + '</span></button>').join('');
}
qq('#kanaTabs').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; kset = b.dataset.k; qa('#kanaTabs .chip').forEach(c => c.setAttribute('aria-pressed', c === b)); renderKana(); };
qq('#kanaGrid').onclick = e => { const b = e.target.closest('.kana'); if (!b) return; const k = kana[kset][+b.dataset.i]; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); say(k.char); const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 14); };
let warned = false;
function say(t) { unlock(); const ok = speak(t); if (!hasJaVoice() && !warned && 'speechSynthesis' in window) { warned = true; toast('Japanese voice not found on this device, pronunciation may sound different'); } return ok; }

// ---------- vocab ----------
const lessons = uniq(vocab.map(v => v.l)).sort((a, b) => a - b);
const fillLessons = (sel, ls, all) => { sel.innerHTML = (all === false ? '' : '<option value="">All lessons</option>') + ls.map(l => '<option value="' + l + '">Lesson ' + l + '</option>').join(''); };
fillLessons(qq('#vl'), lessons); fillLessons(qq('#kl'), uniq(kanji.map(k => k.l)).sort((a, b) => a - b)); fillLessons(qq('#fl'), lessons, false); fillLessons(qq('#qless'), lessons);
let vshown = 60, vitems = [];
function renderVocab(reset) {
  if (reset) vshown = 60;
  const q = qq('#vq').value.trim().toLowerCase(), l = qq('#vl').value, ty = qq('#vtype').value;
  qq('#vl').disabled = ty === 'verbs';
  if (ty === 'verbs') vitems = verbs.filter(v => !q || (v.d + v.k + v.bn).toLowerCase().includes(q)).map(v => ({ j: v.d, k: v.k, b: v.bn, u: 'Group ' + v.g }));
  else vitems = vocab.filter(v => (!l || v.l == l) && (!q || (v.j + v.u + v.b + v.k).toLowerCase().includes(q)));
  qq('#vcount').textContent = vitems.length + ' items';
  qq('#vlist').innerHTML = vitems.slice(0, vshown).map((v, i) => '<div class="card vi tilt"><div><div class="j">' + esc(v.j) + (v.k ? ' <span class="k">' + esc(v.k) + '</span>' : '') + '</div><div class="u">' + esc(v.u) + '</div><div class="b">' + esc(v.b) + '</div></div><button class="say" data-i="' + i + '" aria-label="Listen ' + esc(v.j) + '">🔊</button></div>').join('');
  qq('#vmore').style.display = vitems.length > vshown ? 'inline-block' : 'none';
}
['#vq', '#vl', '#vtype'].forEach(s => qq(s).addEventListener('input', () => renderVocab(true)));
qq('#vmore').onclick = () => { vshown += 60; renderVocab(); };
qq('#vlist').onclick = e => { const b = e.target.closest('.say'); if (b) say(vitems[+b.dataset.i].j); };

// ---------- kanji ----------
function renderKanji() {
  const l = qq('#kl').value, items = kanji.filter(k => !l || k.l == l);
  qq('#kgrid').innerHTML = items.map(k => '<button class="kj tilt" data-c="' + esc(k.c) + '" aria-label="' + esc(k.c + ' ' + k.m) + '"><span class="c">' + esc(k.c) + '</span><span class="m">' + esc(k.m) + '</span></button>').join('');
}
qq('#kl').oninput = renderKanji;
qq('#kgrid').onclick = e => { const b = e.target.closest('.kj'); if (!b) return; const k = kanji.find(x => x.c === b.dataset.c); sfx.whoosh(); say(kanaOf(k)); openModal('<div class="huge">' + esc(k.c) + '</div><h3>' + esc(k.m) + '</h3><p>' + esc(k.yomi) + '</p><p class="small">' + esc(k.rom) + ' · Lesson ' + k.l + '</p><button class="btn" id="mclose">Close</button> <button class="btn ghost" id="msay">🔊</button>'); qq('#msay').onclick = () => say(kanaOf(k)); };
function kanaOf(k) { return (k.yomi.split('／')[0].split('・')[0] || k.c).replace(/-/g, ''); }
function openModal(html) { qq('#modalc').innerHTML = html; qq('#modal').classList.add('show'); const c = qq('#mclose'); if (c) { c.onclick = closeModal; c.focus(); } }
function closeModal() { qq('#modal').classList.remove('show'); }
qq('#modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// ---------- grammar ----------
qq('#gacc').innerHTML = guide.map((g, i) => '<div class="acc" data-i="' + i + '"><button aria-expanded="false"><span>Lesson ' + esc(g.lesson) + ': ' + esc(g.title) + '</span><span>＋</span></button><div class="body"></div></div>').join('');
qq('#gacc').onclick = e => {
  const sb = e.target.closest('.say'); if (sb) { say(sb.dataset.t); return; }
  const b = e.target.closest('.acc > button'); if (!b) return; const a = b.parentElement, g = guide[+a.dataset.i], open = !a.classList.contains('open');
  qa('#gacc .acc.open').forEach(x => { x.classList.remove('open'); x.firstChild.setAttribute('aria-expanded', 'false'); x.firstChild.lastChild.textContent = '＋'; });
  if (open) {
    a.classList.add('open'); b.setAttribute('aria-expanded', 'true'); b.lastChild.textContent = '－';
    a.querySelector('.body').innerHTML = '<p class="lead">' + esc(g.intro) + '</p>' + (g.rules || []).map(r => '<div class="rule"><div><b>' + esc(r[0]) + '</b></div><div class="pat">' + esc(r[1]) + '</div><div>' + esc(r[2]) + '</div><div class="ex">' + esc(r[3]) + ' <button class="say" data-t="' + esc(r[3]) + '" aria-label="Listen">🔊</button></div><div class="small">' + esc(r[4]) + '</div><div>' + esc(r[5]) + '</div></div>').join('');
    sfx.flip();
  }
};
qq('#gQuizGo').addEventListener('click', () => { qq('#qsrc').value = 'grammar'; updNote(); });

// ---------- flashcards ----------
let deck = [], di = 0;
function buildDeck(shuf) { const l = qq('#fl').value; deck = vocab.filter(v => v.l == l); deck.sort((a, b) => (S.known[a.j] ? 1 : 0) - (S.known[b.j] ? 1 : 0)); if (shuf) deck = shuffle(deck); di = 0; renderCard(); }
function renderCard() {
  if (!deck.length) return buildDeck();
  const v = deck[di]; qq('#fc').classList.remove('flip');
  qq('#fcf').textContent = v.j; qq('#fcfs').textContent = v.k || ''; qq('#fcb').textContent = v.b; qq('#fcbs').textContent = v.u;
  qq('#fcount').textContent = (di + 1) + ' / ' + deck.length + ' · known ' + deck.filter(x => S.known[x.j]).length;
}
const flip = () => { const f = qq('#fc'); f.classList.toggle('flip'); sfx.flip(); if (f.classList.contains('flip')) say(deck[di].j); };
qq('#fc').onclick = flip; qq('#fc').onkeydown = e => { if (e.key === 'Enter') flip(); };
const move = d => { di = (di + d + deck.length) % deck.length; sfx.whoosh(); renderCard(); };
qq('#fnext').onclick = () => move(1); qq('#fprev').onclick = () => move(-1); qq('#fsay').onclick = () => say(deck[di].j);
qq('#fknow').onclick = () => { const v = deck[di]; S.known[v.j] = 1; save(); addXp(2); sfx.correct(); const r = qq('#fc').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 60, 20); move(1); };
qq('#fl').oninput = () => buildDeck(); qq('#fshuf').onclick = () => buildDeck(true);
addEventListener('keydown', e => {
  if (cur !== 'cards' || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.key === ' ') { e.preventDefault(); flip(); } else if (e.key === 'ArrowRight') move(1); else if (e.key === 'ArrowLeft') move(-1); else if (e.key === 'k' || e.key === 'K') qq('#fknow').click(); else if (e.key === 's' || e.key === 'S') say(deck[di].j);
});

// ---------- quiz ----------
const norm = s => String(s).toLowerCase().replace(/[\s\-・'’.,!?。、]/g, '');
function pool(src, lesson) {
  if (src === 'vocab') return vocab.filter(v => !lesson || v.l == lesson).map(v => ({ say: v.j, label: v.j + (v.k ? ' (' + v.k + ')' : ''), sub: v.u, meaning: v.b, rom: v.u, jp: v.j }));
  if (src === 'verbs') return verbs.map(v => ({ say: v.d, label: v.d + (v.k && v.k !== v.d ? ' (' + v.k + ')' : ''), sub: 'Group ' + v.g, meaning: v.bn, jp: v.d }));
  if (src === 'kana') return kana.hiragana.concat(kana.katakana).map(k => ({ say: k.char, label: k.char, sub: '', meaning: k.romaji, rom: k.romaji, jp: k.char, isKana: true }));
  if (src === 'kanji') return kanji.filter(k => !lesson || k.l == lesson).map(k => ({ say: kanaOf(k), label: k.c, sub: '', meaning: k.m, rom: k.rom, jp: k.c, kreading: k.rom }));
  return grammarQ.filter(g => !lesson || g.l == lesson).map(g => ({ g: true, label: g.j, sub: g.u, meaning: g.b, opts: g.options }));
}
let Q = null;
const modesFor = src => src === 'grammar' ? ['choice', 'typing'] : src === 'verbs' ? ['choice', 'listening'] : ['choice', 'typing', 'listening'];
function updNote() { const s = qq('#qsrc').value, ok = modesFor(s); if (!ok.includes(qq('#qmode').value)) qq('#qmode').value = 'choice'; [...qq('#qmode').options].forEach(o => o.disabled = !ok.includes(o.value)); qq('#qless').disabled = s === 'kana' || s === 'verbs'; qq('#qnote').textContent = qq('#qmode').value === 'listening' ? 'Listening needs sound on and a Japanese voice. Replay with the Listen button.' : qq('#qmode').value === 'typing' ? 'Type romaji (or Japanese). Kanji: type the romaji reading. Grammar: type the missing particle.' : ''; }
qq('#qsrc').addEventListener('input', updNote); qq('#qmode').addEventListener('input', updNote); updNote();
function distract(list, item, key, n) { return shuffle(uniq(list.map(x => x[key]).filter(x => x && x !== item[key]))).slice(0, n); }
function makeQ(item, mode, all) {
  if (item.g) { const o = shuffle(item.opts && item.opts.length ? item.opts : [item.meaning]); return { prompt: item.label, sub: item.sub, say: null, opts: mode === 'typing' ? null : o, ans: item.meaning, accept: [item.meaning] }; }
  if (mode === 'typing') {
    const accept = [item.jp, item.rom].filter(Boolean).flatMap(x => String(x).split(/\s*\/\s*/));
    if (item.kreading) return { prompt: item.label, sub: 'Type the reading in romaji', say: item.say, opts: null, ans: item.rom, accept };
    return { prompt: item.isKana ? item.label : item.meaning, sub: item.isKana ? 'Type the romaji' : 'Type it in romaji or Japanese', say: item.say, opts: null, ans: item.rom || item.jp, accept };
  }
  if (mode === 'listening') {
    const key = item.isKana || item.kreading ? 'label' : 'meaning';
    const ans = item[key], o = shuffle([ans].concat(distract(all, item, key, 3)));
    return { prompt: '🎧 ?', sub: 'Listen and choose', say: item.say, opts: o, ans, accept: [ans], hide: true };
  }
  const ans = item.meaning, o = shuffle([ans].concat(distract(all, item, 'meaning', 3)));
  return { prompt: item.label, sub: item.sub, say: item.say, opts: o, ans, accept: [ans] };
}
function stopQuiz() { Q = null; qq('#qplay').style.display = 'none'; }
qq('#qstart').onclick = () => {
  unlock(); const src = qq('#qsrc').value, mode = qq('#qmode').value, n = +qq('#qn').value;
  let all = pool(src, qq('#qless').disabled ? '' : qq('#qless').value); if (all.length < 4) all = pool(src, '');
  const items = shuffle(all).slice(0, n);
  Q = { src, mode, items, all, i: 0, score: 0, streak: 0, xp: 0, best: 0, wrong: [], locked: false };
  qq('#qsetup').style.display = 'none'; qq('#qres').style.display = 'none'; qq('#qplay').style.display = 'block'; sfx.whoosh(); nextQ();
};
function nextQ() {
  const it = Q.items[Q.i]; Q.q = makeQ(it, Q.mode, Q.all); Q.locked = false;
  qq('#qi').textContent = Q.i + 1; qq('#qt').textContent = Q.items.length; qq('#qs').textContent = Q.score; qq('#qk').textContent = Q.streak; qq('#qx').textContent = Q.xp;
  qq('#qp').style.width = (Q.i / Q.items.length * 100) + '%';
  qq('#qprompt').textContent = Q.q.prompt; qq('#qsub').textContent = Q.q.sub || ''; qq('#qfb').textContent = ''; qq('#qfb').className = 'fb'; qq('#qnext').style.display = 'none';
  qq('#qsay').style.display = Q.q.say ? 'inline-block' : 'none';
  const typed = !Q.q.opts; qq('#qtype').style.display = typed ? 'flex' : 'none'; qq('#qopts').style.display = typed ? 'none' : 'grid';
  qq('#qopts').innerHTML = (Q.q.opts || []).map((o, i) => '<button class="opt" data-i="' + i + '">' + esc(o) + '</button>').join('');
  if (typed) { qq('#qinput').value = ''; qq('#qinput').disabled = false; qq('#qinput').focus(); }
  if (Q.q.say && Q.mode === 'listening') setTimeout(() => { if (Q) say(Q.q.say); }, 250);
}
qq('#qsay').onclick = () => Q && Q.q.say && say(Q.q.say);
function answer(correct) {
  if (Q.locked) return; Q.locked = true;
  const fb = qq('#qfb'), it = Q.items[Q.i], st = S.stats[Q.src] || (S.stats[Q.src] = [0, 0]); st[0]++;
  if (correct) {
    st[1]++; Q.score++; Q.streak++; Q.best = Math.max(Q.best, Q.streak); const gain = 10 + Math.min(Q.streak, 10); Q.xp += gain; addXp(gain); sfx.correct();
    fb.textContent = 'Correct! +' + gain + ' XP' + (Q.streak >= 3 ? ' · ' + Q.streak + ' in a row' : ''); fb.className = 'fb good';
    const p = qq('#qprompt').getBoundingClientRect(); burst(p.left + p.width / 2, p.top, 26);
  } else { Q.streak = 0; sfx.wrong(); Q.wrong.push(it); fb.textContent = 'Answer: ' + Q.q.ans; fb.className = 'fb bad'; }
  S.best = Math.max(S.best, Q.best); save();
  if (Q.q.hide) qq('#qprompt').textContent = it.label;
  if (Q.q.say && !Q.q.hide) say(Q.q.say);
  qq('#qk').textContent = Q.streak; qq('#qs').textContent = Q.score; qq('#qx').textContent = Q.xp;
  qq('#qnext').style.display = 'inline-block'; qq('#qnext').textContent = Q.i + 1 >= Q.items.length ? 'Finish' : 'Next →'; qq('#qnext').focus();
}
qq('#qopts').onclick = e => { const b = e.target.closest('.opt'); if (!b || Q.locked) return; const v = Q.q.opts[+b.dataset.i], ok = v === Q.q.ans; b.classList.add(ok ? 'good' : 'bad'); if (!ok) qa('#qopts .opt').forEach(x => { if (Q.q.opts[+x.dataset.i] === Q.q.ans) x.classList.add('good'); }); qa('#qopts .opt').forEach(x => x.disabled = true); answer(ok); };
qq('#qtype').onsubmit = e => { e.preventDefault(); if (Q.locked) { qq('#qnext').click(); return; } const v = norm(qq('#qinput').value); if (!v) return; qq('#qinput').disabled = true; answer(Q.q.accept.some(a => norm(a) === v)); };
qq('#qnext').onclick = () => { if (!Q) return; Q.i++; sfx.whoosh(); if (Q.i >= Q.items.length) finish(); else nextQ(); };
qq('#qquit').onclick = () => { stopQuiz(); qq('#qsetup').style.display = 'block'; };
function finish() {
  qq('#qplay').style.display = 'none'; const R = qq('#qres'); R.style.display = 'block'; S.quizzes++; touchDay(); save();
  const pct = Math.round(Q.score / Q.items.length * 100), msg = pct >= 90 ? 'すごい! Amazing!' : pct >= 70 ? 'いいね! Well done!' : pct >= 40 ? 'もうすこし! Keep going!' : 'がんばって! Try again!';
  sfx.finish(); if (pct >= 70) confetti();
  R.innerHTML = '<h2>' + msg + '</h2><div class="score">' + Q.score + '/' + Q.items.length + '</div><p>Accuracy ' + pct + '% · Best streak ' + Q.best + ' · +' + Q.xp + ' XP</p><button class="btn" id="rAgain">Play again</button> ' + (Q.wrong.length ? '<button class="btn ghost" id="rWrong">Retry mistakes (' + Q.wrong.length + ')</button> ' : '') + '<a class="btn ghost" href="#progress">Progress</a>';
  qq('#rAgain').onclick = () => { R.style.display = 'none'; qq('#qsetup').style.display = 'block'; };
  const rw = qq('#rWrong'); if (rw) rw.onclick = () => { const q = Q; Q = { src: q.src, mode: q.mode, items: shuffle(q.wrong), all: q.all, i: 0, score: 0, streak: 0, xp: 0, best: 0, wrong: [], locked: false }; R.style.display = 'none'; qq('#qplay').style.display = 'block'; nextQ(); };
}

// ---------- progress ----------
function renderProgress() {
  const L = level(S.xp), a = levelBase(L), b = levelBase(L + 1), known = Object.keys(S.known).length;
  qq('#pstats').innerHTML = [['Level', L, Math.round(S.xp - a) + '/' + (b - a) + ' XP to next'], ['Total XP', S.xp, ''], ['Day streak', dayStreak() + ' 🔥', S.days.length + ' days studied'], ['Best answer streak', S.best, ''], ['Quizzes', S.quizzes, ''], ['Cards known', known, 'of ' + vocab.length]]
    .map(s => '<div class="card tilt"><div class="small">' + s[0] + '</div><div style="font-size:2rem;font-weight:800;color:var(--pink)">' + s[1] + '</div><div class="small">' + s[2] + '</div></div>').join('');
  const names = { vocab: 'Vocabulary', kana: 'Kana', kanji: 'Kanji', grammar: 'Grammar', verbs: 'Verbs' };
  qq('#pbars').innerHTML = Object.keys(names).map(k => { const s = S.stats[k] || [0, 0], p = s[0] ? Math.round(s[1] / s[0] * 100) : 0; return '<div class="row"><span>' + names[k] + '</span><div class="prog"><i style="width:' + p + '%"></i></div><span>' + (s[0] ? p + '%' : '-') + '</span></div>'; }).join('');
}
qq('#preset').onclick = () => { if (confirm('Reset all progress on this device?')) { S = { xp: 0, best: 0, quizzes: 0, stats: {}, known: {}, days: [], theme: S.theme }; save(); updXp(); renderProgress(); toast('Progress reset'); } };

// ---------- init ----------
initFx(); renderKana(); renderVocab(true); renderKanji(); buildDeck(); updXp(); touchDay();
route();
