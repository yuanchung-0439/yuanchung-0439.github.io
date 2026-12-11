import { test } from 'node:test';
import assert from 'node:assert/strict';
import { particleCount, createParticles, step, shouldAnimate, rescale } from '../js/particles.js';

function seeded(seed = 42) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

test('particleCount 依畫面大小決定數量，且為偶數', () => {
  const n = particleCount(375, 812);
  assert.equal(n % 2, 0);
  assert.ok(n >= 24 && n <= 90);
  assert.equal(particleCount(100, 100), 24);
  assert.equal(particleCount(4000, 3000), 90);
});

test('createParticles 產生兩兩糾纏的粒子', () => {
  const ps = createParticles(10, 800, 600, seeded());
  assert.equal(ps.length, 10);
  ps.forEach((p, i) => {
    assert.equal(ps[p.partner].partner, i);
    assert.notEqual(p.partner, i);
    assert.ok(p.x >= 0 && p.x <= 800 && p.y >= 0 && p.y <= 600);
    assert.ok(Math.abs(p.vx) <= 0.3 && Math.abs(p.vy) <= 0.3);
    assert.equal(p.excite, 0);
  });
});

test('step：靠近游標的粒子被激發時，糾纏夥伴同步激發', () => {
  const ps = createParticles(4, 800, 600, seeded());
  ps[0].x = 100; ps[0].y = 100; ps[0].vx = 0; ps[0].vy = 0;
  ps[1].x = 700; ps[1].y = 500;
  ps[2].x = 700; ps[2].y = 100;
  ps[3].x = 100; ps[3].y = 500;
  step(ps, 800, 600, { x: 100, y: 100 });
  assert.equal(ps[0].excite, 1);
  assert.equal(ps[1].excite, 1);
  assert.equal(ps[2].excite, 0);
});

test('step：未被激發時能量逐漸衰減', () => {
  const ps = createParticles(2, 800, 600, seeded());
  ps[0].excite = 1;
  step(ps, 800, 600, null);
  assert.ok(ps[0].excite < 1 && ps[0].excite > 0);
});

test('step：碰到邊界會反彈並留在畫面內', () => {
  const ps = createParticles(2, 800, 600, seeded());
  ps[0].x = 805; ps[0].vx = 0.2;
  ps[0].y = -3; ps[0].vy = -0.2;
  step(ps, 800, 600, null);
  assert.ok(ps[0].x <= 800 && ps[0].vx < 0);
  assert.ok(ps[0].y >= 0 && ps[0].vy > 0);
});

test('shouldAnimate：減少動態效果或分頁隱藏時不播放動畫', () => {
  assert.equal(shouldAnimate({ reducedMotion: false, hidden: false }), true);
  assert.equal(shouldAnimate({ reducedMotion: true, hidden: false }), false);
  assert.equal(shouldAnimate({ reducedMotion: false, hidden: true }), false);
  assert.equal(shouldAnimate({ reducedMotion: true, hidden: true }), false);
});

test('rescale：視窗高度改變時保留原本的粒子，只按比例移動位置', () => {
  const ps = createParticles(4, 375, 700, seeded());
  ps[0].x = 300; ps[0].y = 350;
  const before = ps.map((p) => ({ ...p }));
  rescale(ps, 375, 700, 375, 812);
  assert.equal(ps.length, 4);
  assert.equal(ps[0].x, 300);
  assert.equal(ps[0].y, 406);
  ps.forEach((p, i) => {
    assert.equal(p.partner, before[i].partner);
    assert.equal(p.vx, before[i].vx);
    assert.ok(p.y >= 0 && p.y <= 812);
  });
});
