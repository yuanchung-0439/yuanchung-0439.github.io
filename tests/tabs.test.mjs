import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nextTabIndex, hiddenCount } from '../js/tabs.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('nextTabIndex：方向鍵循環切換，Home／End 跳到頭尾', () => {
  assert.equal(nextTabIndex(0, 'ArrowRight', 2), 1);
  assert.equal(nextTabIndex(1, 'ArrowRight', 2), 0);
  assert.equal(nextTabIndex(0, 'ArrowLeft', 3), 2);
  assert.equal(nextTabIndex(2, 'Home', 3), 0);
  assert.equal(nextTabIndex(0, 'End', 3), 2);
  assert.equal(nextTabIndex(1, 'Enter', 3), null);
});

test('hiddenCount：超過上限的項目才收合', () => {
  assert.equal(hiddenCount(3, 4), 0);
  assert.equal(hiddenCount(4, 4), 0);
  assert.equal(hiddenCount(9, 4), 5);
});

test('每個分頁都對應到存在的面板', () => {
  const tabs = [...html.matchAll(/<button[^>]*role="tab"[^>]*>/g)].map((m) => m[0]);
  assert.ok(tabs.length >= 4, '分頁數量不足');
  for (const tab of tabs) {
    const id = tab.match(/id="([^"]+)"/)?.[1];
    const panel = tab.match(/aria-controls="([^"]+)"/)?.[1];
    assert.ok(id && panel, `分頁缺少 id 或 aria-controls：${tab}`);
    assert.match(html, new RegExp(`id="${panel}"[^>]*role="tabpanel"[^>]*aria-labelledby="${id}"`), `找不到 #${panel} 面板`);
  }
});

test('面板不預先隱藏，沒有 JS 時內容仍完整顯示', () => {
  for (const [panel] of html.matchAll(/<[^>]*role="tabpanel"[^>]*>/g)) {
    assert.ok(!/\shidden[\s>]/.test(panel), `面板不應寫死 hidden：${panel}`);
  }
});

function count(cls) {
  return (html.match(new RegExp(`<li class="${cls}"`, 'g')) ?? []).length;
}

test('總覽與分頁上的數量和實際資料一致', () => {
  const competitions = count('competition');
  const certs = count('cert');
  assert.ok(html.includes(`data-count-of="competition">${competitions}<`), '總覽或分頁的競賽數量不一致');
  assert.ok(html.includes(`data-count-of="cert">${certs}<`), '總覽或分頁的證照數量不一致');
  for (const [, cls, n] of html.matchAll(/data-count-of="(\w+)">(\d+)</g)) {
    assert.equal(Number(n), count(cls), `${cls} 的數量標示 ${n} 與資料 ${count(cls)} 筆不符`);
  }
});

test('重點總覽在首頁之後、代表專案之前，方塊都連到分頁面板', () => {
  const overview = html.indexOf('id="overview"');
  assert.ok(overview > html.indexOf('id="hero"') && overview < html.indexOf('id="projects"'));
  const block = html.slice(overview, html.indexOf('</section>', overview));
  const targets = [...block.matchAll(/class="tile"[^>]*href="#([\w-]+)"|href="#([\w-]+)"[^>]*class="tile"/g)].map((m) => m[1] ?? m[2]);
  assert.equal(targets.length, 4);
  for (const id of targets) assert.match(html, new RegExp(`id="${id}"[^>]*role="tabpanel"`));
});

test('分頁面板之間的間距只在沒有 JS 時生效，切換分頁時面板位置不變', () => {
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@media print\s*\{[\s\S]*$/, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)];
  const between = rules.filter(([, sel, body]) =>
    /\.(project|awards-panel)\s*\+\s*\.(project|awards-panel)/.test(sel) && /margin/.test(body));
  assert.ok(between.length > 0, '找不到面板間距規則');
  for (const [, sel] of between) {
    for (const s of sel.split(',')) assert.match(s.trim(), /^\.no-js\b/, `「${s.trim()}」切換分頁時會讓面板位移`);
  }
});

test('競賽與證照的面板疊在同一格，切換時高度不變', () => {
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.js \.awards\s*\{[^}]*display:\s*grid/);
  assert.match(css, /\.js \.awards > \.awards-panel\s*\{[^}]*grid-area:\s*2 \/ 1/);
  assert.match(css, /\.js \.awards > \.awards-panel\[hidden\]\s*\{[^}]*visibility:\s*hidden/);
});
