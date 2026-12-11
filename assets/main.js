import * as THREE from './vendor/three.module.min.js';

/* ------------------------------------------------------------------ */
/* header, nav, clock, rotator, reveals                                */
/* ------------------------------------------------------------------ */
const top = document.querySelector('.top');
const onScroll = () => top.classList.toggle('is-stuck', window.scrollY > 24);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

const clockEls = document.querySelectorAll('[data-clock]');
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: false });
const tickClock = () => {
  const t = fmt.format(new Date());
  clockEls.forEach((el) => { el.textContent = `${t} CAIRO`; });
};
tickClock();
setInterval(tickClock, 15000);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const items = [...document.querySelectorAll('.rotator-item')];
if (items.length && !reduce) {
  let i = 0;
  setInterval(() => {
    items[i].classList.remove('is-on');
    i = (i + 1) % items.length;
    items[i].classList.add('is-on');
  }, 3600);
}

const revealTargets = document.querySelectorAll(
  '.block-head, .prose-lg p, .prose-lg ul, .pcard, .tl-item, .skill-row, .skill-group-head, .navmap a, .now-list article, .side-box, .pfig, .callout, .numrow, .band-in div, .page-head .wrap > *, .contact-body, .pager a'
);
if (!reduce && 'IntersectionObserver' in window) {
  const ro = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  revealTargets.forEach((el) => {
    el.classList.add('reveal');
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.95 && r.bottom > -40) {
      requestAnimationFrame(() => el.classList.add('in'));
    } else {
      ro.observe(el);
    }
  });
}

const menuBtn = document.querySelector('.menu-btn');
const mnav = document.getElementById('mnav');
if (menuBtn && mnav) {
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    mnav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  mnav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 820) setMenu(false); });
}



/* ------------------------------------------------------------------ */
/* hero scene: a circuit board with signal traffic running through it   */
/* ------------------------------------------------------------------ */
const canvas = document.getElementById('scene');

function initScene() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const compact = window.innerWidth < 820;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 1.75));
  renderer.setClearAlpha(0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070908, 0.03);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);

  const layout = compact
    ? { cam: new THREE.Vector3(0.0, 6.4, 10.6), look: new THREE.Vector3(0.1, 0, -2.6), bx: 0.1, bz: -2.6 }
    : { cam: new THREE.Vector3(0.8, 4.6, 8.5), look: new THREE.Vector3(2.5, 0, -0.7), bx: 4.0, bz: -0.7 };

  camera.position.copy(layout.cam);
  camera.lookAt(layout.look);

  const W = 8.4, D = 5.6, R = 0.28;

  scene.add(new THREE.AmbientLight(0xa8c0b2, 0.8));
  const key = new THREE.DirectionalLight(0xe8f6ea, 1.9);
  key.position.set(6, 9, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x6fa98d, 0.9);
  rim.position.set(-7, 3, -6);
  scene.add(rim);
  const glow = new THREE.PointLight(0xa9f05f, 2.6, 5.2, 2);
  glow.position.set(4.0, 0.9, -0.4);
  scene.add(glow);

  const board = new THREE.Group();
  board.position.set(layout.bx, 0, layout.bz);
  scene.add(board);

  const shape = new THREE.Shape();
  const x0 = -W / 2, z0 = -D / 2;
  shape.moveTo(x0 + R, z0);
  shape.lineTo(x0 + W - R, z0);
  shape.quadraticCurveTo(x0 + W, z0, x0 + W, z0 + R);
  shape.lineTo(x0 + W, z0 + D - R);
  shape.quadraticCurveTo(x0 + W, z0 + D, x0 + W - R, z0 + D);
  shape.lineTo(x0 + R, z0 + D);
  shape.quadraticCurveTo(x0, z0 + D, x0, z0 + D - R);
  shape.lineTo(x0, z0 + R);
  shape.quadraticCurveTo(x0, z0, x0 + R, z0);
  const slabGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: true, bevelSize: 0.028, bevelThickness: 0.028, bevelSegments: 2, curveSegments: 10 });
  slabGeo.rotateX(-Math.PI / 2);
  const slab = new THREE.Mesh(slabGeo, new THREE.MeshStandardMaterial({
    color: 0x0d1a14, roughness: 0.6, metalness: 0.32, emissive: 0x030f09, emissiveIntensity: 0.8,
  }));
  slab.position.y = -0.228;
  board.add(slab);

  const outlinePts = shape.getPoints(80).map((pt) => new THREE.Vector3(pt.x, 0.006, pt.y));
  outlinePts.push(outlinePts[0].clone());
  board.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(outlinePts),
    new THREE.LineBasicMaterial({ color: 0x7fd08f, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending })
  ));

  let seed = 77123;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function makeBus() {
    const horiz = rnd() > 0.45;
    const path = [];
    let x = (rnd() - 0.5) * (W - 3.2);
    let z = (rnd() - 0.5) * (D - 2.6);
    path.push([x, z]);
    const legs = 2 + Math.floor(rnd() * 3);
    for (let i = 0; i < legs; i++) {
      const len = 0.9 + rnd() * 2.1;
      const along = (i % 2 === 0) === horiz;
      const sign = rnd() > 0.5 ? 1 : -1;
      if (along) x = clamp(x + sign * len, -W / 2 + 0.55, W / 2 - 0.55);
      else z = clamp(z + sign * len, -D / 2 + 0.55, D / 2 - 0.55);
      path.push([x, z]);
      if (rnd() > 0.35) {
        const jog = 0.25 + rnd() * 0.5;
        if (along) z = clamp(z + (rnd() > 0.5 ? jog : -jog), -D / 2 + 0.55, D / 2 - 0.55);
        else x = clamp(x + (rnd() > 0.5 ? jog : -jog), -W / 2 + 0.55, W / 2 - 0.55);
        path.push([x, z]);
      }
    }
    const count = 2 + Math.floor(rnd() * 4);
    const gap = 0.055 + rnd() * 0.035;
    const traces = [];
    for (let t = 0; t < count; t++) {
      const off = (t - (count - 1) / 2) * gap;
      traces.push(path.map(([px, pz]) => new THREE.Vector3(px + (horiz ? 0 : off), 0, pz + (horiz ? off : 0))));
    }
    return traces;
  }

  const busCount = compact ? 16 : 30;
  const allTraces = [];
  const accentBuses = [];
  for (let i = 0; i < busCount; i++) {
    const bus = makeBus();
    allTraces.push(...bus);
    if (i % 4 === 0) accentBuses.push(...bus);
  }

  function lineGeometry(traces) {
    const pos = [];
    traces.forEach((pts) => {
      for (let i = 0; i < pts.length - 1; i++) pos.push(pts[i].x, 0, pts[i].z, pts[i + 1].x, 0, pts[i + 1].z);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }

  const dimLines = new THREE.LineSegments(
    lineGeometry(allTraces),
    new THREE.LineBasicMaterial({ color: 0x5cb489, transparent: true, opacity: 0.4 })
  );
  dimLines.position.y = 0.004;
  board.add(dimLines);

  const hotLines = new THREE.LineSegments(
    lineGeometry(accentBuses),
    new THREE.LineBasicMaterial({ color: 0xc9ff7a, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  hotLines.position.y = 0.007;
  board.add(hotLines);

  const padGeo = new THREE.RingGeometry(0.018, 0.036, 10);
  padGeo.rotateX(-Math.PI / 2);
  const padMat = new THREE.MeshBasicMaterial({ color: 0x8fd9b0, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
  const pads = new THREE.InstancedMesh(padGeo, padMat, allTraces.length * 2);
  const m = new THREE.Matrix4();
  let pi = 0;
  allTraces.forEach((pts) => {
    [pts[0], pts[pts.length - 1]].forEach((p) => {
      m.makeTranslation(p.x, 0.009, p.z);
      pads.setMatrixAt(pi++, m);
    });
  });
  pads.instanceMatrix.needsUpdate = true;
  board.add(pads);

  const shadowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0, 'rgba(0,0,0,0.55)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const chipMat = new THREE.MeshStandardMaterial({ color: 0x2b3d34, roughness: 0.42, metalness: 0.5 });
  const chipGeo = new THREE.BoxGeometry(1, 1, 1);
  for (let i = 0; i < (compact ? 6 : 10); i++) {
    const w = 0.3 + rnd() * 0.55, d = 0.22 + rnd() * 0.36, h = 0.05 + rnd() * 0.08;
    let cx, cz;
    do { cx = (rnd() - 0.5) * (W - 1.4); cz = (rnd() - 0.5) * (D - 1.2); } while (Math.abs(cx) < 1.05 && Math.abs(cz) < 0.95);
    const chip = new THREE.Mesh(chipGeo, chipMat);
    chip.scale.set(w, h, d);
    chip.position.set(cx, h / 2, cz);
    board.add(chip);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(w + 0.22, d + 0.22),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.75, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(cx, 0.011, cz);
    board.add(shadow);
  }

  const dieSize = 1.15;
  const die = new THREE.Mesh(new THREE.BoxGeometry(dieSize, 0.12, dieSize), new THREE.MeshStandardMaterial({ color: 0x1b2a22, roughness: 0.3, metalness: 0.75 }));
  die.position.set(0, 0.06, 0);
  board.add(die);
  const dieShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(dieSize + 0.5, dieSize + 0.5),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.8, depthWrite: false })
  );
  dieShadow.rotation.x = -Math.PI / 2;
  dieShadow.position.set(0, 0.012, 0);
  board.add(dieShadow);
  const dieEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(dieSize, 0.12, dieSize)),
    new THREE.LineBasicMaterial({ color: 0xc9ff7a, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending })
  );
  dieEdges.position.copy(die.position);
  board.add(dieEdges);

  const pinGeo = new THREE.BoxGeometry(0.032, 0.09, 0.032);
  const pinMat = new THREE.MeshStandardMaterial({ color: 0xb8a869, roughness: 0.3, metalness: 0.95 });
  const pins = new THREE.InstancedMesh(pinGeo, pinMat, 14);
  for (let i = 0; i < 14; i++) {
    m.makeTranslation(-0.95 + i * 0.085, 0.045, 2.05);
    pins.setMatrixAt(i, m);
  }
  pins.instanceMatrix.needsUpdate = true;
  board.add(pins);

  const module = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.75, 0.04), new THREE.MeshStandardMaterial({ color: 0x15271f, roughness: 0.45, metalness: 0.55 }));
  plate.position.y = 0.375;
  module.add(plate);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.1, 22), new THREE.MeshStandardMaterial({ color: 0x0c1411, roughness: 0.2, metalness: 0.9 }));
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 0.42, 0.055);
  module.add(lens);
  const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.009, 8, 26), new THREE.MeshBasicMaterial({ color: 0xc9ff7a, transparent: true, opacity: 0.9 }));
  lensRing.position.set(0, 0.42, 0.105);
  module.add(lensRing);
  module.position.set(-2.6, 0, -1.55);
  module.rotation.y = 0.5;
  board.add(module);

  function silk(text, wUnits, color = 'rgba(216,236,224,0.62)', size = 64) {
    const c = document.createElement('canvas');
    const pad = 18;
    c.width = 1024; c.height = size + pad * 2;
    const ctx = c.getContext('2d');
    ctx.font = `500 ${size}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '5px';
    ctx.fillText(text, pad, c.height / 2);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(wUnits, wUnits * (c.height / c.width)),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.85, depthWrite: false })
    );
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  }
  const s1 = silk('YOUSEF HABIB', 2.2); s1.position.set(-3.05, 0.012, 2.32); board.add(s1);
  const s2 = silk('REV 2026', 1.1); s2.position.set(2.85, 0.012, 2.32); board.add(s2);
  const s3 = silk('CAIRO · EG', 1.25); s3.position.set(2.55, 0.012, -2.35); board.add(s3);

  const scanGroup = new THREE.Group();
  const scanLine = new THREE.Mesh(
    new THREE.PlaneGeometry(0.02, D - 0.35),
    new THREE.MeshBasicMaterial({ color: 0xd8ffb0, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
  scanLine.rotation.x = -Math.PI / 2;
  scanGroup.add(scanLine);
  for (let i = 1; i <= 3; i++) {
    const w = 0.14 * i;
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(w, D - 0.35),
      new THREE.MeshBasicMaterial({ color: 0xa9f05f, transparent: true, opacity: 0.045 / i, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    p.rotation.x = -Math.PI / 2;
    p.position.x = -w / 2;
    scanGroup.add(p);
  }
  scanGroup.position.y = 0.014;
  board.add(scanGroup);

  const packetGeo = new THREE.SphereGeometry(0.024, 8, 8);
  const packetMat = new THREE.MeshBasicMaterial({ color: 0xe8ffc4 });
  const haloGeo = new THREE.SphereGeometry(0.05, 8, 8);
  const haloMat = new THREE.MeshBasicMaterial({ color: 0xa9f05f, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false });
  const packets = accentBuses.slice(0, compact ? 10 : 18).map((pts) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(packetGeo, packetMat));
    g.add(new THREE.Mesh(haloGeo, haloMat));
    board.add(g);
    const lengths = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = pts[i].distanceTo(pts[i + 1]); lengths.push(l); total += l; }
    return { pts, lengths, total, t: rnd(), speed: 0.1 + rnd() * 0.14, group: g };
  });

  function samplePacket(p, out) {
    const target = p.t * p.total;
    let acc = 0;
    for (let i = 0; i < p.lengths.length; i++) {
      if (acc + p.lengths[i] >= target) {
        const f = (target - acc) / p.lengths[i];
        out.lerpVectors(p.pts[i], p.pts[i + 1], f);
        return out;
      }
      acc += p.lengths[i];
    }
    out.copy(p.pts[p.pts.length - 1]);
    return out;
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!compact) {
    window.addEventListener('pointermove', (e) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const tmp = new THREE.Vector3();
  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(canvas);
  }

  const clock = new THREE.Clock();
  let elapsed = 0;

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;
    if (!visible || document.hidden) { requestAnimationFrame(frame); return; }

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    camera.position.x = layout.cam.x + pointer.x * 0.35 + Math.sin(elapsed * 0.08) * 0.08;
    camera.position.y = layout.cam.y - pointer.y * 0.15;
    camera.lookAt(layout.look);

    board.rotation.y = Math.sin(elapsed * 0.06) * 0.016 + pointer.x * 0.018;

    dieEdges.material.opacity = 0.36 + Math.sin(elapsed * 1.5) * 0.14;
    glow.intensity = 2.4 + Math.sin(elapsed * 1.1) * 0.7;
    lensRing.material.opacity = 0.65 + Math.sin(elapsed * 2.2) * 0.25;
    hotLines.material.opacity = 0.66 + Math.sin(elapsed * 0.9) * 0.12;

    const sweep = (Math.sin(elapsed * 0.3) * 0.5 + 0.5) * (W - 0.8) - (W - 0.8) / 2;
    scanGroup.position.x = sweep;

    packets.forEach((p) => {
      p.t += dt * p.speed;
      if (p.t > 1) p.t -= 1;
      samplePacket(p, tmp);
      p.group.position.set(tmp.x, 0.05, tmp.z);
    });

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  if (reduce) {
    renderer.render(scene, camera);
    window.addEventListener('resize', () => { resize(); renderer.render(scene, camera); });
  } else {
    requestAnimationFrame(frame);
  }
}

if (canvas) {
  try {
    initScene();
  } catch (err) {
    canvas.style.display = 'none';
    console.warn('scene unavailable', err);
  }
}

/* ------------------------------------------------------------------ */
/* pass 2: proof map, diagram draw-in, progress, counting numbers      */
/* ------------------------------------------------------------------ */
const mapEl = document.getElementById('skill-map');
const skillsBody = document.getElementById('skills-body');
const mapStatus = document.getElementById('map-status');
if (mapEl && skillsBody) {
  const buttons = [...mapEl.querySelectorAll('.map-item')];
  const rows = [...skillsBody.querySelectorAll('.skill-row')];
  const groups = [...skillsBody.querySelectorAll('.skill-group')];
  const total = rows.length;
  const labelFor = (btn) => btn.textContent.trim().split('·')[0].trim();
  const reset = () => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    skillsBody.classList.remove('is-filtering');
    rows.forEach((r) => r.classList.remove('is-hit'));
    groups.forEach((g) => g.classList.remove('is-empty'));
    if (mapStatus) mapStatus.textContent = total + ' skills, eight projects';
  };
  const apply = (slug, label) => {
    skillsBody.classList.add('is-filtering');
    let hit = 0;
    rows.forEach((r) => {
      const on = (r.dataset.projects || '').split(' ').indexOf(slug) > -1;
      r.classList.toggle('is-hit', on);
      if (on) hit += 1;
    });
    groups.forEach((g) => g.classList.toggle('is-empty', !g.querySelector('.skill-row.is-hit')));
    if (mapStatus) mapStatus.textContent = hit + ' skills proved by ' + label;
  };
  buttons.forEach((btn) => {
    const slug = btn.dataset.project;
    const label = labelFor(btn);
    const pinned = () => btn.getAttribute('aria-pressed') === 'true';
    btn.addEventListener('mouseenter', () => apply(slug, label));
    btn.addEventListener('focus', () => apply(slug, label));
    btn.addEventListener('mouseleave', () => { if (!pinned()) reset(); });
    btn.addEventListener('blur', () => { if (!pinned()) reset(); });
    btn.addEventListener('click', () => {
      const wasOn = pinned();
      buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      if (wasOn) { reset(); } else { btn.setAttribute('aria-pressed', 'true'); apply(slug, label); }
    });
  });
}

const bar = document.createElement('div');
bar.className = 'progress';
document.body.appendChild(bar);
const onProgress = () => {
  const h = document.documentElement.scrollHeight - window.innerHeight;
  bar.style.width = h > 0 ? Math.min(100, (window.scrollY / h) * 100) + '%' : '0';
};
onProgress();
window.addEventListener('scroll', onProgress, { passive: true });
window.addEventListener('resize', onProgress);

if (!reduce) {
  const counters = document.querySelectorAll('.numrow .num, .band-in .num');
  const run = (el) => {
    const raw = el.textContent.trim();
    if (!/^\d+$/.test(raw)) return;
    const end = parseInt(raw, 10);
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 850);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(end * eased));
      if (t < 1) requestAnimationFrame(tick); else el.textContent = raw;
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const cObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { run(e.target); cObs.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => cObs.observe(c));
  }
}
