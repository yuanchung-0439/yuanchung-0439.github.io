import { test } from 'node:test';
import assert from 'node:assert/strict';
import { routeFromHash, navHref } from '../js/router.js';

const routes = ['', 'projects/blue-team', 'projects/mlops', 'about'];

test('routeFromHash 對應到存在的畫面', () => {
  assert.equal(routeFromHash('#/projects/blue-team', routes), 'projects/blue-team');
  assert.equal(routeFromHash('#/about', routes), 'about');
  assert.equal(routeFromHash('#/', routes), '');
  assert.equal(routeFromHash('', routes), '');
});

test('routeFromHash 遇到不存在或舊版的網址時回到首頁', () => {
  assert.equal(routeFromHash('#/projects/none', routes), '');
  assert.equal(routeFromHash('#projects', routes), '');
  assert.equal(routeFromHash('#%E4%B8%AD', routes), '');
});

test('navHref：專案頁屬於首頁的「專案」，關於我獨立一項', () => {
  assert.equal(navHref(''), '#/');
  assert.equal(navHref('projects/mlops'), '#/');
  assert.equal(navHref('about'), '#/about');
});
