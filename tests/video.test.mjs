import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { youtubeEmbedUrl } from '../js/video.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const VIDEOS = { 'blue-team': 'NF91fZv9mG4', mlops: '8HjWjZNORis', catalyflow: 'lKFSJK-Awcs' };

test('youtubeEmbedUrl 使用不追蹤 cookie 的網域並自動播放', () => {
  const url = new URL(youtubeEmbedUrl('A80VRGLShFs'));
  assert.equal(url.origin, 'https://www.youtube-nocookie.com');
  assert.equal(url.pathname, '/embed/A80VRGLShFs');
  assert.equal(url.searchParams.get('autoplay'), '1');
  assert.equal(url.searchParams.get('rel'), '0');
});

test('youtubeEmbedUrl 會對影片 ID 編碼', () => {
  assert.ok(!youtubeEmbedUrl('a/b?c').includes('a/b?c'));
});

function projectHtml(id) {
  const start = html.indexOf(`data-route="projects/${id}"`);
  return html.slice(start, html.indexOf('</article>', start));
}

for (const [project, id] of Object.entries(VIDEOS)) {
  test(`${project} 放了新的操作影片，且沒有 JS 時仍可連到 YouTube`, () => {
    const part = projectHtml(project);
    assert.ok(part.includes(`data-youtube-id="${id}"`));
    assert.ok(part.includes(`href="https://www.youtube.com/watch?v=${id}"`));
  });
}

test('舊的影片已全部換掉', () => {
  for (const old of ['agbhhVtvGlQ', 'OSlET8__lDI', 'A80VRGLShFs']) assert.ok(!html.includes(old), `仍留有舊影片 ${old}`);
});
