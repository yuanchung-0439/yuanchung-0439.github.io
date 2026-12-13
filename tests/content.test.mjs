import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('區塊依「首頁 → 代表專案 → 經歷 → 競賽與證照 → 技能 → 學歷 → 聯絡」排列', () => {
  const order = ['hero', 'projects', 'experience', 'skills', 'education', 'contact'];
  const positions = order.map((id) => html.indexOf(`id="${id}"`));
  positions.forEach((pos, i) => assert.ok(pos >= 0, `缺少 #${order[i]}`));
  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
});

test('導覽列順序與區塊一致', () => {
  const nav = html.slice(html.indexOf('<nav'), html.indexOf('</nav>'));
  const hrefs = [...nav.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(hrefs, ['hero', 'projects', 'experience', 'skills', 'education', 'contact']);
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
  for (const text of ['90.58', '前 3%', '31 → 2', '2／78', '131／135', '2.4% → 0%', '100%']) {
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

function section(id) {
  const start = html.indexOf(`<section id="${id}"`);
  return html.slice(start, html.indexOf('</section>', start));
}

test('經歷只列角色、期間與一句成果，細節集中在代表專案', () => {
  const exp = section('experience');
  const items = exp.match(/class="timeline-item/g) ?? [];
  assert.equal(items.length, 3);
  for (const name of ['LLM 藍隊防禦專題', 'DocAI', '國樂社']) assert.ok(exp.includes(name), `經歷缺少「${name}」`);
  const timeline = exp.slice(exp.indexOf('<ol class="timeline"'), exp.indexOf('</ol>'));
  assert.ok(!timeline.includes('class="bullets"'), '經歷不應再有條列細節');
  assert.ok(!timeline.includes('class="tags"'), '技術標籤應放在代表專案');
});

test('工作坊與課堂實作收在「其他學習經歷」', () => {
  const exp = section('experience');
  const other = exp.slice(exp.indexOf('其他學習經歷'));
  assert.ok(exp.includes('其他學習經歷'));
  for (const text of ['AI／LLM 技術工作坊', 'CNN', 'Docling', 'OCR', 'IDP']) {
    assert.ok(other.includes(text), `其他學習經歷缺少「${text}」`);
  }
});

test('藍隊防禦專案保留使用技術', () => {
  const projects = section('projects');
  const blue = projects.slice(0, projects.indexOf('MLOps 模型整合治理平台'));
  for (const tech of ['React', 'FastAPI', 'PostgreSQL', 'Presidio', 'mmBERT', 'Ollama', 'Docker']) {
    assert.ok(blue.includes(`<li>${tech}</li>`), `藍隊防禦專案缺少技術「${tech}」`);
  }
});

// 競賽與證照區塊有正式資料後才會放回頁面
const hasAwards = html.includes('id="awards"');

test('競賽：每筆都有名稱、日期與名次', { skip: !hasAwards && '競賽與證照區塊目前未公開' }, () => {
  const awards = section('awards');
  const items = [...awards.matchAll(/<li class="competition"[\s\S]*?<\/li>\n/g)].map((m) => m[0]);
  assert.ok(items.length > 0, '沒有競賽資料');
  for (const item of items) {
    assert.match(item, /class="competition-name"/);
    assert.match(item, /<time datetime="\d{4}-\d{2}">\d{4}\.\d{2}<\/time>/);
    assert.match(item, /class="competition-award"/);
  }
});

test('證照：每筆都有名稱、發證單位與日期', { skip: !hasAwards && '競賽與證照區塊目前未公開' }, () => {
  const awards = section('awards');
  const items = [...awards.matchAll(/<li class="cert"[\s\S]*?<\/li>\n/g)].map((m) => m[0]);
  assert.ok(items.length > 0, '沒有證照資料');
  for (const item of items) {
    assert.match(item, /class="cert-name"/);
    assert.match(item, /class="[^"]*\bcert-issuer\b/);
    assert.match(item, /<time datetime="\d{4}-\d{2}">\d{4}\.\d{2}<\/time>/);
  }
});

test('公開的頁面不含範例資料', () => {
  const samples = (html.match(/data-sample/g) ?? []).length;
  assert.equal(samples, 0, `尚有 ${samples} 筆範例資料`);
});

test('藍隊防禦專案連到公開的 GitHub 原始碼', () => {
  const blue = html.slice(html.indexOf('id="project-blue"'), html.indexOf('id="project-mlops"'));
  assert.match(blue, /href="https:\/\/github\.com\/yuanchung-0439\/LLM-Blue-Team-Defense"/);
});

test('舊版評測數字已全部換掉', () => {
  for (const old of ['85 → 2', '2／218', '51／53', '47／47']) {
    assert.ok(!html.includes(old), `仍留有舊數字「${old}」`);
  }
});
