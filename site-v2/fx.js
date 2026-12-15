// Visual effects: sakura canvas, cursor ring + sparkle trail, hero parallax, card tilt, ripple, confetti.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches;
const mouse = { x: -999, y: -999, vx: 0, vy: 0, nx: 0, ny: 0 };
let petals = [], sparks = [], cv, cx, W = 0, H = 0, running = true;

function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
function mkPetal(top) {
  return { x: Math.random() * W, y: top ? -20 : Math.random() * H, s: 6 + Math.random() * 9, a: Math.random() * 6.28, va: (Math.random() - .5) * .04, vy: .5 + Math.random() * 1.1, vx: (Math.random() - .3) * .6, sw: Math.random() * 6.28, hue: 335 + Math.random() * 25 };
}
function drawPetal(p) {
  cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.scale(1, .6 + .4 * Math.sin(p.sw));
  cx.fillStyle = 'hsla(' + p.hue + ',85%,78%,.85)';
  cx.beginPath(); cx.moveTo(0, -p.s); cx.bezierCurveTo(p.s, -p.s, p.s, p.s * .6, 0, p.s); cx.bezierCurveTo(-p.s, p.s * .6, -p.s, -p.s, 0, -p.s); cx.fill();
  cx.restore();
}
function frame() {
  if (!running) return;
  cx.clearRect(0, 0, W, H);
  mouse.vx *= .9; mouse.vy *= .9;
  for (const p of petals) {
    p.sw += .03; p.a += p.va; p.x += p.vx + Math.sin(p.sw) * .6; p.y += p.vy;
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
    if (d2 < 14000) { const f = (1 - d2 / 14000) * 3; p.x += dx / Math.sqrt(d2 + 1) * f * 3 + mouse.vx * .15; p.y += dy / Math.sqrt(d2 + 1) * f * 2; p.a += f * .08; }
    if (p.y > H + 20 || p.x > W + 30 || p.x < -30) Object.assign(p, mkPetal(true));
    drawPetal(p);
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.life -= s.decay; s.x += s.vx; s.y += s.vy; s.vy += s.g;
    if (s.life <= 0) { sparks.splice(i, 1); continue; }
    cx.globalAlpha = s.life; cx.fillStyle = s.c;
    if (s.rect) { cx.save(); cx.translate(s.x, s.y); cx.rotate(s.life * 9); cx.fillRect(-s.r, -s.r / 2, s.r * 2, s.r); cx.restore(); }
    else { cx.beginPath(); cx.arc(s.x, s.y, s.r * s.life, 0, 6.28); cx.fill(); }
  }
  cx.globalAlpha = 1;
  requestAnimationFrame(frame);
}
export function burst(x, y, n, rect) {
  if (reduce) return;
  const cols = ['#ff7aa8', '#ffd479', '#5eead4', '#fff', '#c4b5fd'];
  for (let i = 0; i < (n || 24); i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 5; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (rect ? 3 : 0), g: rect ? .12 : .02, r: 2 + Math.random() * 4, life: 1, decay: .012 + Math.random() * .015, c: cols[i % cols.length], rect }); }
}
export function confetti() { if (reduce) return; for (let i = 0; i < 5; i++) setTimeout(() => burst(Math.random() * W, H * .25, 40, true), i * 160); }

export function initFx() {
  cv = document.getElementById('sakura'); cx = cv.getContext('2d'); size();
  addEventListener('resize', size);
  const cur = document.querySelector('.cursor');
  addEventListener('pointermove', e => {
    mouse.vx = e.clientX - mouse.x; mouse.vy = e.clientY - mouse.y; mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.nx = e.clientX / innerWidth - .5; mouse.ny = e.clientY / innerHeight - .5;
    if (!reduce && !touch) {
      cur.classList.add('on'); cur.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      if (Math.random() < .5) sparks.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - .5) * 1.2, vy: (Math.random() - .5) * 1.2, g: .02, r: 3 + Math.random() * 3, life: 1, decay: .04, c: Math.random() < .5 ? '#ff7aa8' : '#ffd479' });
      document.querySelectorAll('[data-depth]').forEach(el => { const d = +el.dataset.depth; el.style.transform = 'translate(' + (-mouse.nx * d) + 'px,' + (-mouse.ny * d) + 'px)'; });
    }
  }, { passive: true });
  addEventListener('pointerdown', e => { burst(e.clientX, e.clientY, 18); const t = e.target.closest('button,a,.opt,.kana,.kj'); if (t) cur.classList.add('big'); }, { passive: true });
  addEventListener('pointerup', () => cur.classList.remove('big'));
  document.addEventListener('pointerover', e => { cur.classList.toggle('big', !!e.target.closest('button,a,.opt,.kana,.kj,.chip,.fc')); });
  // tilt
  document.addEventListener('pointermove', e => {
    if (reduce || touch) return;
    const t = e.target.closest && e.target.closest('.tilt');
    document.querySelectorAll('.tilt.hot').forEach(el => { if (el !== t) { el.classList.remove('hot'); el.style.transform = ''; } });
    if (!t) return;
    const r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    t.classList.add('hot'); t.style.transform = 'perspective(700px) rotateY(' + (px * 12) + 'deg) rotateX(' + (-py * 12) + 'deg) translateZ(6px)';
  }, { passive: true });
  // ripple
  document.addEventListener('click', e => {
    const b = e.target.closest('.btn'); if (!b) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement('span');
    s.className = 'ripple'; s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    b.appendChild(s); setTimeout(() => s.remove(), 650);
  });
  if (!reduce) { const n = Math.min(46, Math.floor(innerWidth / 28)); for (let i = 0; i < n; i++) petals.push(mkPetal(false)); frame(); }
  document.addEventListener('visibilitychange', () => { const was = running; running = !document.hidden && !reduce; if (running && !was) frame(); });
}
