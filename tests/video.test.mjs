import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { youtubeEmbedUrl } from '../js/video.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const VIDEO_ID = 'OSlET8__lDI';
const BLUE_VIDEO_ID = 'agbhhVtvGlQ';

test('youtubeEmbedUrl 使用不追蹤 cookie 的網域並自動播放', () => {
  const url = new URL(youtubeEmbedUrl(VIDEO_ID));
  assert.equal(url.origin, 'https://www.youtube-nocookie.com');
  assert.equal(url.pathname, `/embed/${VIDEO_ID}`);
  assert.equal(url.searchParams.get('autoplay'), '1');
  assert.equal(url.searchParams.get('rel'), '0');
});

test('youtubeEmbedUrl 會對影片 ID 編碼', () => {
  assert.ok(!youtubeEmbedUrl('a/b?c').includes('a/b?c'));
});

function projectHtml(id) {
  const start = html.indexOf(`id="${id}"`);
  const end = html.indexOf('</article>', start);
  return html.slice(start, end);
}

for (const [project, id] of [['project-mlops', VIDEO_ID], ['project-blue', BLUE_VIDEO_ID]]) {
  test(`${project} 放了操作影片，且沒有 JS 時仍可連到 YouTube`, () => {
    const part = projectHtml(project);
    assert.ok(part.includes(`data-youtube-id="${id}"`));
    assert.ok(part.includes(`href="https://www.youtube.com/watch?v=${id}"`));
  });
}

test('project-blue 的影片縮圖用網站內的封面圖，且檔案存在', () => {
  const part = projectHtml('project-blue');
  const src = part.match(/<img src="([^"]+)"/)[1];
  assert.equal(src, 'images/llm-blue-team-cover.jpg');
  assert.ok(existsSync(new URL(`../${src}`, import.meta.url)));
});
