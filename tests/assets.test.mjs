import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assetVersion, moduleImports } from '../scripts/stamp-assets.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('assetVersion 依內容產生固定長度的版本碼', () => {
  assert.equal(assetVersion('a'), assetVersion('a'));
  assert.notEqual(assetVersion('a'), assetVersion('b'));
  assert.match(assetVersion('a'), /^[0-9a-f]{8}$/);
});

// 版本碼跟著內容變動，瀏覽器就不會拿新的 HTML 搭配快取裡舊的 CSS／JS
test('main.js 引用的模組帶有最新版本碼', () => {
  const main = read('js/main.js');
  assert.ok(moduleImports(main).length >= 5, 'main.js 應引用粒子、影片、分頁、架構圖與路由模組');
  for (const mod of moduleImports(main)) {
    const v = assetVersion(read(`js/${mod}`));
    assert.ok(main.includes(`'./${mod}?v=${v}'`), `main.js 的 ${mod} 版本碼過期，請執行 npm run stamp`);
  }
});

test('index.html 引用的 CSS 與 JS 帶有最新版本碼', () => {
  const html = read('index.html');
  for (const path of ['css/style.css', 'js/main.js']) {
    const v = assetVersion(read(path));
    assert.ok(html.includes(`"${path}?v=${v}"`), `index.html 的 ${path} 版本碼過期，請執行 npm run stamp`);
  }
});
