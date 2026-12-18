import { test } from 'node:test';
import assert from 'node:assert/strict';
import { routeFromHash, navHref } from '../js/router.js';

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
