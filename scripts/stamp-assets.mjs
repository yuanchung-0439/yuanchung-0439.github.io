// 依檔案內容替 CSS／JS 的引用加上版本碼（?v=xxxxxxxx）。
// GitHub Pages 會讓瀏覽器快取靜態檔 10 分鐘，沒有版本碼時，
// 更新後可能出現「新的 HTML ＋ 舊的 CSS」而排版錯亂。
// 修改 CSS 或 JS 後執行：npm run stamp

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const write = (path, text) => writeFileSync(new URL(path, root), text);

export function assetVersion(content) {
  return createHash('sha256').update(content).digest('hex').slice(0, 8);
}

// main.js 以相對路徑引用的模組，例如 './tabs.js?v=…' → tabs.js
export function moduleImports(main) {
  return [...main.matchAll(/from '\.\/([\w-]+\.js)/g)].map((m) => m[1]);
}

function stamp(text, path, version) {
  const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.replace(new RegExp(`${escaped}(\\?v=[0-9a-f]+)?(?=['"])`, 'g'), `${path}?v=${version}`);
}

export function stampAll() {
  // 先更新 main.js 內的模組版本，main.js 本身的版本碼才會反映這次變動
  let main = read('js/main.js');
  for (const mod of moduleImports(main)) {
    main = stamp(main, `./${mod}`, assetVersion(read(`js/${mod}`)));
  }
  write('js/main.js', main);

  let html = read('index.html');
  for (const path of ['css/style.css', 'js/main.js']) {
    html = stamp(html, path, assetVersion(read(path)));
  }
  write('index.html', html);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  stampAll();
  console.log('已更新 CSS／JS 版本碼');
}
