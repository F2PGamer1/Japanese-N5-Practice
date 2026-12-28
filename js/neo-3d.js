(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const lowPower = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
  const stage = document.createElement('div');
  stage.className = 'neo3d-stage';
  stage.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  canvas.className = 'neo3d-canvas';
  stage.appendChild(canvas);
  document.body.prepend(stage);

  // A CSS-only atmosphere remains if WebGL or the optional 3D library is unavailable.
  const loadThree = () => import('https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js');

  loadThree().then(THREE => {
    if (!canvas.isConnected) return;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !lowPower,
        powerPreference: 'low-power',
        stencil: false,
        depth: true
      });
    } catch (error) {
      stage.classList.add('neo3d-fallback');
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 12);
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarsePointer ? 1.15 : 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const world = new THREE.Group();
    scene.add(world);

    const cyan = new THREE.MeshStandardMaterial({
      color: 0x55e8dc, metalness: 0.72, roughness: 0.24,
      emissive: 0x073b43, emissiveIntensity: 0.6,
      wireframe: true, transparent: true, opacity: 0.76
    });
    const violet = new THREE.MeshStandardMaterial({
      color: 0x9b8aff, metalness: 0.58, roughness: 0.3,
      emissive: 0x25134e, emissiveIntensity: 0.48,
      wireframe: true, transparent: true, opacity: 0.62
    });
    const pearl = new THREE.MeshStandardMaterial({
      color: 0x8acfff, metalness: 0.82, roughness: 0.22,
      emissive: 0x0b3150, emissiveIntensity: 0.4,
      transparent: true, opacity: 0.44
    });

    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.18, 0.018, 140, 8, 2, 5), cyan);
    knot.position.set(4.1, 1.15, -2.5);
    knot.scale.setScalar(1.1);
    world.add(knot);

    const icosa = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 2), violet);
    icosa.position.set(-4.25, -1.0, -3.2);
    world.add(icosa);

    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 1), pearl);
    orb.position.set(2.5, -3.15, -1.4);
    world.add(orb);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.82, 0.012, 8, 120),
      new THREE.MeshBasicMaterial({ color: 0x55e8dc, transparent: true, opacity: 0.34 })
    );
    ring.position.set(-4.2, -1.0, -3.0);
    ring.rotation.set(0.8, 0.35, -0.4);
    world.add(ring);

    const particleCount = coarsePointer || lowPower ? 280 : 620;
    const positions = new Float32Array(particleCount * 3);
    const phases = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = -2 - Math.random() * 18;
      phases[i] = Math.random() * Math.PI * 2;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({ color: 0x9bcfff, size: coarsePointer ? 0.018 : 0.025, transparent: true, opacity: 0.56, sizeAttenuation: true })
    );
    scene.add(particles);

    scene.add(new THREE.AmbientLight(0x9bcfff, 1.25));
    const keyLight = new THREE.PointLight(0x55e8dc, 24, 24);
    keyLight.position.set(4, 4, 4);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0x8c83ff, 18, 22);
    fillLight.position.set(-5, -3, 2);
    scene.add(fillLight);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let frame = 0;
    let visible = !document.hidden;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / Math.max(height, 1);
      camera.position.z = width < 700 ? 15 : 12;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (!coarsePointer && !reducedMotion) {
      window.addEventListener('pointermove', event => {
        targetX = (event.clientX / Math.max(width, 1) - 0.5) * 0.55;
        targetY = (event.clientY / Math.max(height, 1) - 0.5) * 0.38;
      }, { passive: true });
    }

    const tick = () => {
      if (!visible) return;
      frame = requestAnimationFrame(tick);
      const time = performance.now() * 0.00018;
      if (!reducedMotion) {
        pointerX += (targetX - pointerX) * 0.025;
        pointerY += (targetY - pointerY) * 0.025;
        world.rotation.y = pointerX + Math.sin(time) * 0.045;
        world.rotation.x = pointerY + Math.cos(time * 0.8) * 0.025;
        knot.rotation.x += 0.0009;
        knot.rotation.y += 0.0014;
        icosa.rotation.x -= 0.00065;
        icosa.rotation.y += 0.00085;
        orb.rotation.y += 0.001;
        ring.rotation.z -= 0.0005;
        particles.rotation.y = Math.sin(time * 0.7) * 0.035;
      }
      renderer.render(scene, camera);
    };
    const onVisibility = () => {
      visible = !document.hidden;
      if (visible && !reducedMotion) tick();
      else if (!visible && frame) cancelAnimationFrame(frame);
      if (visible && reducedMotion) renderer.render(scene, camera);
    };
    document.addEventListener('visibilitychange', onVisibility);
    stage.classList.add('neo3d-ready');
    document.documentElement.classList.add('has-neo3d');
    if (reducedMotion) renderer.render(scene, camera);
    else tick();

    // Gentle pointer tilt on large panels; never intercepts clicks or touch input.
    if (!coarsePointer && !reducedMotion) {
      const cards = document.querySelectorAll('.panel');
      cards.forEach(card => {
        card.addEventListener('pointermove', event => {
          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          card.style.setProperty('--neo-tilt-x', (y * -1.8).toFixed(2) + 'deg');
          card.style.setProperty('--neo-tilt-y', (x * 1.8).toFixed(2) + 'deg');
        }, { passive: true });
        card.addEventListener('pointerleave', () => {
          card.style.setProperty('--neo-tilt-x', '0deg');
          card.style.setProperty('--neo-tilt-y', '0deg');
        }, { passive: true });
      });
    }

    window.addEventListener('pagehide', () => {
      cancelAnimationFrame(frame);
      renderer.dispose();
      particleGeometry.dispose();
      cyan.dispose(); violet.dispose(); pearl.dispose();
    }, { once: true });
  }).catch(() => {
    stage.classList.add('neo3d-fallback');
  });
})();
