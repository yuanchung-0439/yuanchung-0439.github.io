import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('區塊依「首頁 → 代表專案 → 經歷 → 技能 → 學歷 → 聯絡」排列', () => {
  const order = ['hero', 'projects', 'experience', 'skills', 'education', 'contact'];
  const positions = order.map((id) => html.indexOf(`id="${id}"`));
  positions.forEach((pos, i) => assert.ok(pos >= 0, `缺少 #${order[i]}`));
  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
});

test('導覽列順序與區塊一致', () => {
  const nav = html.slice(html.indexOf('<nav'), html.indexOf('</nav>'));
  const hrefs = [...nav.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(hrefs, ['projects', 'experience', 'skills', 'education', 'contact']);
});

test('所有頁內連結都指向存在的區塊', () => {
  for (const [, id] of html.matchAll(/href="#([\w-]+)"/g)) {
    assert.ok(html.includes(`id="${id}"`), `#${id} 不存在`);
  }
});

test('包含姓名與學校', () => {
  for (const text of ['鍾鎮遠', 'CHUNG ZHEN YUAN', '國立臺中科技大學']) {
    assert.ok(html.includes(text), `缺少「${text}」`);
  }
});

test('包含聯絡方式', () => {
  assert.ok(html.includes('mailto:yuanchung0439@gmail.com'));
  assert.ok(html.includes('https://github.com/yuanchung-0439'));
});

test('不公開電話號碼', () => {
  assert.doesNotMatch(html, /0?9\d{2}[-\s]?\d{3}[-\s]?\d{3}/);
});

test('包含關鍵成果數字', () => {
  for (const text of ['90.58', '前 3%', '85', '2／218', '51／53', '47／47', '16']) {
    assert.ok(html.includes(text), `缺少「${text}」`);
  }
});

test('頁面語言為繁體中文', () => {
  assert.ok(html.includes('lang="zh-Hant-TW"'));
});

test('進場動畫的隱藏狀態只在 JS 啟用時生效', () => {
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)];
  const hiding = rules.filter(([, sel, body]) => sel.includes('.reveal') && /opacity:\s*0(?![.\d])/.test(body));
  assert.ok(hiding.length > 0, '找不到 .reveal 的隱藏規則');
  for (const [, sel] of hiding) {
    for (const s of sel.split(',')) {
      assert.match(s.trim(), /^\.js\b/, `「${s.trim()}」沒有限定在 .js 底下`);
    }
  }
});
