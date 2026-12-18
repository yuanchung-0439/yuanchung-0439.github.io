import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nextTabIndex } from '../js/tabs.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('nextTabIndex：方向鍵循環切換，Home／End 跳到頭尾', () => {
  assert.equal(nextTabIndex(0, 'ArrowRight', 2), 1);
  assert.equal(nextTabIndex(1, 'ArrowRight', 2), 0);
  assert.equal(nextTabIndex(0, 'ArrowLeft', 3), 2);
  assert.equal(nextTabIndex(2, 'Home', 3), 0);
  assert.equal(nextTabIndex(0, 'End', 3), 2);
  assert.equal(nextTabIndex(1, 'Enter', 3), null);
});

test('每個分頁都對應到存在的面板', () => {
  const tabs = [...html.matchAll(/<button[^>]*role="tab"[^>]*>/g)].map((m) => m[0]);
  assert.ok(tabs.length >= 2, '分頁數量不足');
  for (const tab of tabs) {
    const id = tab.match(/id="([^"]+)"/)?.[1];
    const panel = tab.match(/aria-controls="([^"]+)"/)?.[1];
    assert.ok(id && panel, `分頁缺少 id 或 aria-controls：${tab}`);
    assert.match(html, new RegExp(`id="${panel}"[^>]*role="tabpanel"[^>]*aria-labelledby="${id}"`), `找不到 #${panel} 面板`);
  }
});

test('面板不預先隱藏，沒有 JS 時內容仍完整顯示', () => {
  for (const [panel] of html.matchAll(/<[^>]*role="tabpanel"[^>]*>/g)) {
    assert.ok(!/\shidden[\s>]/.test(panel), `面板不應寫死 hidden：${panel}`);
  }
});
