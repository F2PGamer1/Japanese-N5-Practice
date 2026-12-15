/* Live ambient field: pointer-reactive particles, connective light trails and smooth parallax. */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion && matchMedia('(pointer:fine)').matches && innerWidth > 700) {
  const root = document.documentElement;
  const finePointer = matchMedia('(pointer:fine)').matches;
  const canvas = document.createElement('canvas');
  canvas.id = 'ambient-network';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 0, height = 0, dpr = 1, raf = 0, lastFrame = 0, visible = !document.hidden;
  const pointer = { x: innerWidth * .5, y: innerHeight * .45, tx: innerWidth * .5, ty: innerHeight * .45, active: false };
  const trails = [];
  const rings = [];
  const mobile = matchMedia('(max-width: 700px)').matches;
  const count = mobile ? 19 : 46;
  const particles = Array.from({ length: count }, () => ({
    x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .00013,
    vy: (Math.random() - .5) * .00013, size: .8 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2, depth: .35 + Math.random() * .65,
    hue: Math.random()
  }));
  const resize = () => {
    width = innerWidth; height = innerHeight; dpr = Math.min(devicePixelRatio || 1, mobile ? 1.15 : 1.5);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const colors = () => {
    const css = getComputedStyle(root);
    return ['--a1', '--a2', '--a3', '--a4'].map(k => css.getPropertyValue(k).trim() || '#ff7a93');
  };
  let palette = colors();
  const colorFor = (p) => palette[Math.min(3, Math.floor(p.hue * 4))];
  const onMove = (e) => {
    pointer.tx = e.clientX; pointer.ty = e.clientY; pointer.active = true;
    if (finePointer) {
      const x = e.clientX / Math.max(1, width), y = e.clientY / Math.max(1, height);
      root.style.setProperty('--mouse-x', (x * 100).toFixed(2) + '%');
      root.style.setProperty('--mouse-y', (y * 100).toFixed(2) + '%');
    }
    const prev = trails[trails.length - 1];
    if (!prev || Math.hypot(e.clientX - prev.x, e.clientY - prev.y) > 13) {
      trails.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (trails.length > 16) trails.shift();
    }
  };
  const onDown = (e) => { if (finePointer) rings.push({ x: e.clientX, y: e.clientY, radius: 4, alpha: .65 }); };
  const draw = (time) => {
    raf = 0;
    if (!visible) return;
    if (time - lastFrame < 30) { raf = requestAnimationFrame(draw); return; }
    const dt = Math.min(2, (time - lastFrame) / 16.67 || 1); lastFrame = time;
    pointer.x += (pointer.tx - pointer.x) * .075;
    pointer.y += (pointer.ty - pointer.y) * .075;
    if (finePointer) {
      root.style.setProperty('--px', (((pointer.x / width) - .5) * 2).toFixed(4));
      root.style.setProperty('--py', (((pointer.y / height) - .5) * 2).toFixed(4));
    }
    ctx.clearRect(0, 0, width, height);
    const dark = root.dataset.theme !== 'light';
    ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
    const px = pointer.x, py = pointer.y;
    const linkRadius = mobile ? 92 : 142;
    for (const p of particles) {
      p.phase += .012 * dt;
      p.x += p.vx * dt + Math.sin(p.phase) * .00012 * dt;
      p.y += p.vy * dt + Math.cos(p.phase * .8) * .0001 * dt;
      if (p.x < -.03) p.x = 1.03; if (p.x > 1.03) p.x = -.03;
      if (p.y < -.03) p.y = 1.03; if (p.y > 1.03) p.y = -.03;
      let x = p.x * width, y = p.y * height;
      if (finePointer && pointer.active) {
        const dx = x - px, dy = y - py, distance = Math.hypot(dx, dy) || 1;
        if (distance < 185) {
          const force = (1 - distance / 185) * .72 * dt;
          p.x += (dx / distance) * force / width;
          p.y += (dy / distance) * force / height;
          x = p.x * width; y = p.y * height;
        }
      }
      const color = colorFor(p);
      const pulse = .45 + (Math.sin(p.phase * 2) + 1) * .22;
      ctx.globalAlpha = (dark ? .48 : .25) * pulse * p.depth;
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(x, y, p.size * p.depth, 0, Math.PI * 2); ctx.fill();
    }
    // Fine connective threads between nearby particles.
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i], ax = a.x * width, ay = a.y * height;
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j], bx = b.x * width, by = b.y * height;
        const d = Math.hypot(ax - bx, ay - by);
        if (d < linkRadius) {
          ctx.globalAlpha = (1 - d / linkRadius) * (dark ? .13 : .09);
          ctx.strokeStyle = colorFor(a); ctx.lineWidth = .7;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        }
      }
    }
    // A subtle magnetic halo and short-lived cursor trail.
    if (finePointer && pointer.active) {
      const halo = ctx.createRadialGradient(px, py, 0, px, py, 118);
      halo.addColorStop(0, dark ? 'rgba(255,255,255,.075)' : 'rgba(255,255,255,.28)');
      halo.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(px, py, 118, 0, Math.PI * 2); ctx.fill();
      for (let i = trails.length - 1; i >= 0; i--) {
        const t = trails[i]; t.life -= .045 * dt;
        if (t.life <= 0) { trails.splice(i, 1); continue; }
        ctx.globalAlpha = t.life * (dark ? .34 : .2);
        ctx.fillStyle = palette[i % palette.length];
        ctx.beginPath(); ctx.arc(t.x, t.y, 1.2 + t.life * 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]; r.radius += 3.2 * dt; r.alpha -= .018 * dt;
      if (r.alpha <= 0) { rings.splice(i, 1); continue; }
      ctx.globalAlpha = r.alpha; ctx.strokeStyle = palette[0]; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    raf = requestAnimationFrame(draw);
  };
  const start = () => { if (!visible || raf) return; lastFrame = 0; raf = requestAnimationFrame(draw); };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
  resize(); addEventListener('resize', resize, { passive: true });
  if (finePointer) {
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerdown', onDown, { passive: true });
    addEventListener('pointerleave', () => { pointer.active = false; trails.length = 0; }, { passive: true });
  }
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) start(); else stop(); });
  const themeObserver = new MutationObserver(() => { palette = colors(); });
  themeObserver.observe(root, { attributes: true, attributeFilter: ['data-screen', 'data-theme'] });
  start();
}
