import { test } from 'node:test';
import assert from 'node:assert/strict';
import { routeFromHash, navHref, currentSection } from '../js/router.js';

const routes = ['', 'projects/blue-team', 'projects/mlops'];

test('routeFromHash 對應到存在的畫面', () => {
  assert.equal(routeFromHash('#/projects/blue-team', routes), 'projects/blue-team');
  assert.equal(routeFromHash('#/', routes), '');
  assert.equal(routeFromHash('', routes), '');
});

test('routeFromHash 遇到不存在或舊版的網址時回到首頁', () => {
  assert.equal(routeFromHash('#/projects/none', routes), '');
  assert.equal(routeFromHash('#/about', routes), '');
  assert.equal(routeFromHash('#%E4%B8%AD', routes), '');
});

test('navHref：專案頁標示「專案」，首頁不標示', () => {
  assert.equal(navHref('projects/mlops'), '#projects');
  assert.equal(navHref(''), null);
});

test('currentSection：標示最後一個越過判定線的區塊，首屏時不標示', () => {
  const at = (projects, about) => currentSection([{ id: 'projects', top: projects }, { id: 'about', top: about }], 360);
  assert.equal(at(900, 2000), null, '還在首屏');
  assert.equal(at(360, 1400), 'projects', '剛好碰到判定線');
  assert.equal(at(-500, 600), 'projects');
  assert.equal(at(-1200, 100), 'about');
  assert.equal(currentSection([], 360), null);
});
