import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { edgePath, diagramSvg } from '../js/diagram.js';

const a = { x: 0, y: 0, w: 100, h: 40 };

test('edgePath：同一列直接連、不同列走折線', () => {
  assert.equal(edgePath(a, { x: 200, y: 0, w: 100, h: 40 }).d, 'M100 20 H200');
  assert.equal(edgePath(a, { x: 200, y: 60, w: 100, h: 40 }).d, 'M100 20 H150 V80 H200');
  assert.equal(edgePath(a, { x: 0, y: 120, w: 100, h: 40 }).d, 'M50 40 V120');
  assert.equal(edgePath({ x: 0, y: 120, w: 100, h: 40 }, a).d, 'M50 120 V40');
  assert.equal(edgePath({ x: 200, y: 0, w: 100, h: 40 }, a).d, 'M200 20 H100');
});

const spec = {
  w: 400, h: 200,
  nodes: [
    { id: 'in', x: 0, y: 0, w: 100, h: 40, label: '輸入 <A&B>' },
    { id: 'out', x: 200, y: 0, w: 100, h: 40, label: '輸出', sub: '說明' },
    { id: 'log', x: 200, y: 120, w: 100, h: 40, label: '紀錄' },
  ],
  edges: [
    { from: 'in', to: 'out' },
    { from: 'out', to: 'log', dashed: true, label: '寫入' },
  ],
};

test('diagramSvg 畫出節點、連線，只有主要流程有流動光點', () => {
  const svg = diagramSvg(spec, 't');
  assert.equal((svg.match(/<rect class="node/g) ?? []).length, 3);
  assert.equal((svg.match(/<path id="t-e\d+"/g) ?? []).length, 2);
  assert.equal((svg.match(/<animateMotion/g) ?? []).length, 1);
  assert.match(svg, /class="edge edge--dashed"/);
  assert.match(svg, /viewBox="0 0 400 200"/);
});

test('diagramSvg 會跳脫文字，避免標籤被當成標記', () => {
  const svg = diagramSvg(spec, 't');
  assert.ok(svg.includes('輸入 &lt;A&amp;B&gt;'));
  assert.ok(!svg.includes('<A&B>'));
});

test('diagramSvg 遇到不存在的節點時直接報錯', () => {
  assert.throws(() => diagramSvg({ ...spec, edges: [{ from: 'in', to: 'x' }] }, 't'), /x/);
});

test('頁面上每張架構圖的資料都能畫出來，節點不超出畫布', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const specs = [...html.matchAll(/<script type="application\/json" class="diagram-data">([\s\S]*?)<\/script>/g)];
  assert.equal(specs.length, 3, '應該有三張架構圖');
  specs.forEach(([, json], i) => {
    const s = JSON.parse(json);
    for (const n of s.nodes) {
      assert.ok(n.x >= 0 && n.y >= 0 && n.x + n.w <= s.w && n.y + n.h <= s.h, `${n.id} 超出畫布`);
    }
    const nodes = new Map(s.nodes.map((n) => [n.id, n]));
    for (const e of s.edges.filter((e) => e.label)) {
      const { d } = edgePath(nodes.get(e.from), nodes.get(e.to));
      const m = d.match(/^M(\d+) \d+ H(\d+)$/);
      // 標籤寫在直線上方，兩框間距太短時會壓到框
      if (m) assert.ok(Math.abs(m[2] - m[1]) >= 80, `${e.from} → ${e.to} 的標籤放不下`);
    }
    assert.match(diagramSvg(s, `d${i}`), /<svg/);
  });
});
