// 糾纏粒子背景
// 粒子兩兩成對（i 與 i ^ 1 互為夥伴）。游標靠近其中一顆時，
// 不論夥伴在畫面哪個角落，兩顆都會同時被激發。

const AREA_PER_PARTICLE = 18000;
const MIN_PARTICLES = 24;
const MAX_PARTICLES = 90;
const MAX_SPEED = 0.3;
const POINTER_RADIUS = 120;
const BOND_DISTANCE = 110;
const DECAY = 0.94;

const CYAN = [94, 234, 212];
const VIOLET = [167, 139, 250];

export function particleCount(width, height) {
  let n = Math.round((width * height) / AREA_PER_PARTICLE);
  n = Math.min(MAX_PARTICLES, Math.max(MIN_PARTICLES, n));
  if (n % 2 === 1) n = n + 1 <= MAX_PARTICLES ? n + 1 : n - 1;
  return n;
}

export function createParticles(count, width, height, rng = Math.random) {
  const particles = [];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: rng() * width,
      y: rng() * height,
      vx: (rng() * 2 - 1) * MAX_SPEED,
      vy: (rng() * 2 - 1) * MAX_SPEED,
      r: 1.2 + rng() * 1.6,
      excite: 0,
      partner: i ^ 1,
    });
  }
  return particles;
}

function bounce(p, key, velocity, max) {
  if (p[key] < 0) {
    p[key] = 0;
    p[velocity] = Math.abs(p[velocity]);
  } else if (p[key] > max) {
    p[key] = max;
    p[velocity] = -Math.abs(p[velocity]);
  }
}

export function step(particles, width, height, pointer, dt = 1) {
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    bounce(p, 'x', 'vx', width);
    bounce(p, 'y', 'vy', height);
    p.excite *= DECAY;
    if (p.excite < 0.001) p.excite = 0;
  }

  if (!pointer) return;
  for (const p of particles) {
    if (Math.hypot(p.x - pointer.x, p.y - pointer.y) < POINTER_RADIUS) {
      p.excite = 1;
      const partner = particles[p.partner];
      if (partner) partner.excite = 1;
    }
  }
}

export function rescale(particles, fromWidth, fromHeight, toWidth, toHeight) {
  const sx = fromWidth ? toWidth / fromWidth : 1;
  const sy = fromHeight ? toHeight / fromHeight : 1;
  for (const p of particles) {
    p.x = Math.min(toWidth, Math.max(0, p.x * sx));
    p.y = Math.min(toHeight, Math.max(0, p.y * sy));
  }
}

export function shouldAnimate({ reducedMotion, hidden }) {
  return !reducedMotion && !hidden;
}

function mix(a, b, t) {
  return a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',');
}

function draw(ctx, particles, width, height) {
  ctx.clearRect(0, 0, width, height);

  // 鄰近粒子之間的化學鍵
  ctx.lineWidth = 1;
  for (let i = 0; i < particles.length; i++) {
    const a = particles[i];
    for (let j = i + 1; j < particles.length; j++) {
      const b = particles[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < BOND_DISTANCE) {
        ctx.strokeStyle = `rgba(148,163,184,${0.18 * (1 - d / BOND_DISTANCE)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  // 糾纏對之間的虛線，激發時變亮
  ctx.setLineDash([3, 6]);
  for (let i = 0; i < particles.length; i += 2) {
    const a = particles[i];
    const b = particles[a.partner];
    if (!b) continue;
    const e = Math.max(a.excite, b.excite);
    ctx.strokeStyle = `rgba(${mix(CYAN, VIOLET, e)},${0.05 + 0.45 * e})`;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  for (const p of particles) {
    const color = mix(CYAN, VIOLET, p.excite);
    if (p.excite > 0.02) {
      const glow = p.r * (3 + 6 * p.excite);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glow);
      g.addColorStop(0, `rgba(${color},${0.5 * p.excite})`);
      g.addColorStop(1, `rgba(${color},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, glow, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = `rgba(${color},${0.55 + 0.45 * p.excite})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function initParticles(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { destroy() {} };

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0;
  let height = 0;
  let particles = [];
  let pointer = null;
  let frame = 0;
  let last = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const prevWidth = width;
    const prevHeight = height;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // 手機捲動時網址列收合也會觸發 resize；數量不變就沿用原本的粒子，避免背景跳動
    const count = particleCount(width, height);
    if (particles.length === count) {
      rescale(particles, prevWidth, prevHeight, width, height);
    } else {
      particles = createParticles(count, width, height);
    }
    draw(ctx, particles, width, height);
  }

  function tick(now) {
    const dt = last ? Math.min((now - last) / 16.67, 3) : 1;
    last = now;
    step(particles, width, height, pointer, dt);
    draw(ctx, particles, width, height);
    frame = requestAnimationFrame(tick);
  }

  function update() {
    const animate = shouldAnimate({ reducedMotion: motionQuery.matches, hidden: document.hidden });
    if (animate && !frame) {
      last = 0;
      frame = requestAnimationFrame(tick);
    } else if (!animate && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  let resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  }
  function onPointerMove(e) {
    pointer = { x: e.clientX, y: e.clientY };
  }
  function onPointerLeave() {
    pointer = null;
  }

  resize();
  update();
  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerMove, { passive: true });
  document.addEventListener('pointerleave', onPointerLeave);
  document.addEventListener('visibilitychange', update);
  motionQuery.addEventListener('change', update);

  return {
    destroy() {
      cancelAnimationFrame(frame);
      frame = 0;
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', update);
      motionQuery.removeEventListener('change', update);
    },
  };
}
