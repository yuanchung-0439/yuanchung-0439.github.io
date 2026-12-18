import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function view(route) {
  const start = html.indexOf(`data-route="${route}"`);
  assert.ok(start >= 0, `缺少畫面 ${route || '首頁'}`);
  const next = html.indexOf('data-route="', start + 1);
  return html.slice(start, next < 0 ? html.indexOf('</main>') : next);
}

const PROJECTS = ['blue-team', 'mlops', 'catalyflow'];

test('畫面依「首頁 → 三個專案」排列，沒有 JS 時依序顯示', () => {
  const routes = [...html.matchAll(/data-route="([^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(routes, ['', ...PROJECTS.map((p) => `projects/${p}`)]);
  assert.doesNotMatch(html, /data-route="[^"]*"[^>]*\shidden/, '畫面不應寫死 hidden');
});

test('首屏只放個人介紹，專案卡片在首屏之後', () => {
  const home = view('');
  const hero = home.slice(home.indexOf('<div class="hero">'), home.indexOf('id="projects"'));
  assert.ok(hero.includes('id="home-title"'));
  assert.ok(!hero.includes('class="card"'), '首屏不放專案卡片');
  assert.match(hero, /class="scroll-hint" href="#projects"/);
});

test('首屏之後的區塊會在捲到時浮現', () => {
  const home = view('');
  const below = home.slice(home.indexOf('id="projects"'));
  assert.ok((below.match(/class="[^"]*\breveal\b/g) || []).length >= 6, '專案與關於我的區塊要有浮現效果');
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.js \.reveal\s*\{[^}]*opacity:\s*0/, '只有 JS 生效時才先隱藏，沒有 JS 時內容照常顯示');
  assert.match(css, /@media print[\s\S]*\.reveal/, '列印時要顯示全部內容');
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(main, /prefers-reduced-motion/, '減少動態效果時直接顯示');
});

test('首頁依「個人介紹 → 專案卡片 → 關於我」排列', () => {
  const home = view('');
  const cards = [...home.matchAll(/<a class="card" href="#\/projects\/([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(cards, PROJECTS);
  const order = ['id="home-title"', 'id="projects"', 'id="about"'].map((t) => home.indexOf(t));
  order.forEach((pos) => assert.ok(pos >= 0));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.ok(!home.includes('class="overview"'), '首頁不再放重點總覽方塊');
});

test('導覽列的專案與關於我連到首頁上的區塊', () => {
  const nav = html.slice(html.indexOf('<nav class="site-nav"'), html.indexOf('</nav>'));
  const hrefs = [...nav.matchAll(/href="(#[^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(hrefs, ['#projects', '#about']);
});

test('每個專案頁都有返回、上一個／下一個與四個分頁', () => {
  PROJECTS.forEach((p, i) => {
    const page = view(`projects/${p}`);
    const prev = PROJECTS[(i + PROJECTS.length - 1) % PROJECTS.length];
    const next = PROJECTS[(i + 1) % PROJECTS.length];
    assert.ok(page.includes('class="back" href="#projects"'), `${p} 的「全部專案」要回到首頁的專案區`);
    const sw = page.slice(page.indexOf('class="project-switch"'), page.indexOf('</nav>'));
    assert.deepEqual([...sw.matchAll(/href="#\/projects\/([\w-]+)"/g)].map((m) => m[1]), [prev, next], `${p} 的上一個／下一個錯了`);
    assert.equal((page.match(/role="tab"/g) ?? []).length, 4, `${p} 應有四個分頁`);
    assert.equal((page.match(/class="diagram-data"/g) ?? []).length, 1, `${p} 應有一張架構圖`);
  });
});

test('所有 #/ 連結都指向存在的畫面', () => {
  const routes = new Set([...html.matchAll(/data-route="([^"]*)"/g)].map((m) => m[1]));
  for (const [, route] of html.matchAll(/href="#\/([\w/-]*)"/g)) {
    assert.ok(routes.has(route), `#/${route} 不存在`);
  }
});

test('頁內錨點都指向存在的元素', () => {
  for (const [, id] of html.matchAll(/href="#([\w-]+)"/g)) {
    assert.ok(html.includes(`id="${id}"`), `#${id} 不存在`);
  }
});

test('包含姓名、學校與聯絡方式', () => {
  for (const text of ['鍾鎮遠', 'CHUNG ZHEN YUAN', '國立臺中科技大學', 'mailto:yuanchung0439@gmail.com', 'https://github.com/yuanchung-0439']) {
    assert.ok(html.includes(text), `缺少「${text}」`);
  }
});

test('不公開電話號碼', () => {
  assert.doesNotMatch(html, /0?9\d{2}[-\s]?\d{3}[-\s]?\d{3}/);
});

test('包含關鍵成果數字', () => {
  const checks = {
    'projects/blue-team': ['131／135', '31 → 2', '2／78', '2.4% → 0%', '100%'],
    'projects/catalyflow': ['57 秒', '38／40', '92.5%', '100%'],
    '': ['90.58', '前 3%'],
  };
  for (const [route, texts] of Object.entries(checks)) {
    for (const text of texts) assert.ok(view(route).includes(text), `${route} 缺少「${text}」`);
  }
});

test('舊版評測數字已全部換掉', () => {
  for (const old of ['85 → 2', '2／218', '51／53', '47／47']) {
    assert.ok(!html.includes(old), `仍留有舊數字「${old}」`);
  }
});

test('公開的 repo 放原始碼連結，MLOps 屬於合作單位不放', () => {
  assert.match(view('projects/blue-team'), /href="https:\/\/github\.com\/yuanchung-0439\/LLM-Blue-Team-Defense"/);
  assert.match(view('projects/catalyflow'), /href="https:\/\/github\.com\/yuanchung-0439\/CatalyFlow"/);
  assert.doesNotMatch(view('projects/mlops'), /github\.com\/yuanchung-0439\/\w/);
});

test('MLOps 列出實際的訓練方法，且沒有用到 LangFlow', () => {
  const mlops = view('projects/mlops');
  for (const m of ['全參數', 'SFT', 'DPO', 'LoRA', 'QLoRA']) assert.ok(mlops.includes(m), `MLOps 缺少「${m}」`);
  assert.ok(!/langflow/i.test(mlops), 'MLOps 平台沒有用到 LangFlow');
});

test('關於我包含經歷、其他學習、技能與學歷', () => {
  const home = view('');
  const about = home.slice(home.indexOf('id="about"'));
  for (const text of ['LLM 藍隊防禦專題', 'DocAI', '國樂社', '其他學習', 'Docling', 'OCR', 'CNN', '技能', '學歷']) {
    assert.ok(about.includes(text), `關於我缺少「${text}」`);
  }
});

test('頁面語言為繁體中文', () => {
  assert.ok(html.includes('lang="zh-Hant-TW"'));
});

test('公開的頁面不含範例資料', () => {
  assert.equal((html.match(/data-sample/g) ?? []).length, 0);
});

test('畫面隱藏只在 JS 啟用時生效', () => {
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const hiding = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter(([, sel, body]) => sel.includes('.view') && /display:\s*none/.test(body));
  for (const [, sel] of hiding) {
    for (const s of sel.split(',')) assert.match(s.trim(), /^(\.js\b|@media print)/, `「${s.trim()}」沒有限定在 .js 底下`);
  }
});

test('藍隊防禦的內容不使用「閘道」一詞', () => {
  const blue = view('projects/blue-team') + view('');
  const lines = blue.split('\n').filter((l) => l.includes('閘道') && !l.includes('CatalyFlow'));
  assert.deepEqual(lines, []);
  assert.ok(!html.includes('藍隊防禦閘道'));
});

test('數字卡的數字夠短，不會撐開版面', () => {
  for (const [, value] of html.matchAll(/<ul class="kpis">[\s\S]*?<\/ul>/g).map((m) => [m, m[0]]).flatMap(([, ul]) => [...ul.matchAll(/<b>([^<]+)<\/b>/g)])) {
    assert.ok(value.length <= 10, `「${value}」太長`);
  }
});
