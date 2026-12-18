// 架構圖：依節點座標與連線畫出 SVG，主要流程上有光點沿線流動。
// 資料寫在頁面裡的 <script type="application/json" class="diagram-data">。

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// 依兩個節點的相對位置決定從哪一邊出發：橫向距離較大走左右，否則走上下；不在同一線上時折一次
export function edgePath(a, b) {
  const ax = a.x + a.w / 2;
  const ay = a.y + a.h / 2;
  const bx = b.x + b.w / 2;
  const by = b.y + b.h / 2;
  if (Math.abs(bx - ax) >= Math.abs(by - ay)) {
    const x1 = bx > ax ? a.x + a.w : a.x;
    const x2 = bx > ax ? b.x : b.x + b.w;
    if (ay === by) return { d: `M${x1} ${ay} H${x2}`, lx: (x1 + x2) / 2, ly: ay - 9, anchor: 'middle' };
    const xm = (x1 + x2) / 2;
    return { d: `M${x1} ${ay} H${xm} V${by} H${x2}`, lx: xm + 8, ly: (ay + by) / 2, anchor: 'start' };
  }
  const y1 = by > ay ? a.y + a.h : a.y;
  const y2 = by > ay ? b.y : b.y + b.h;
  if (ax === bx) return { d: `M${ax} ${y1} V${y2}`, lx: ax + 9, ly: (y1 + y2) / 2 + 4, anchor: 'start' };
  const ym = (y1 + y2) / 2;
  return { d: `M${ax} ${y1} V${ym} H${bx} V${y2}`, lx: (ax + bx) / 2, ly: ym - 7, anchor: 'middle' };
}

export function diagramSvg(spec, prefix) {
  const nodes = new Map(spec.nodes.map((n) => [n.id, n]));
  const node = (id) => {
    const n = nodes.get(id);
    if (!n) throw new Error(`架構圖找不到節點 ${id}`);
    return n;
  };

  const groups = (spec.groups ?? []).map(
    (g) =>
      `<g class="group"><rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="16"/>` +
      `<text x="${g.x + 16}" y="${g.y + 22}">${esc(g.label)}</text></g>`,
  );

  let pulses = 0;
  const edges = spec.edges.map((e, i) => {
    const p = edgePath(node(e.from), node(e.to));
    const id = `${prefix}-e${i}`;
    let out = `<path id="${id}" class="edge${e.dashed ? ' edge--dashed' : ''}" d="${p.d}" marker-end="url(#${prefix}-arrow)"/>`;
    if (e.label) out += `<text class="edge-label" x="${p.lx}" y="${p.ly}" text-anchor="${p.anchor}">${esc(e.label)}</text>`;
    if (!e.dashed) {
      // 光點依流程順序錯開出發，看得出資料往哪裡走
      const begin = `${(pulses++ * 0.45).toFixed(2)}s`;
      out +=
        `<circle class="pulse" r="4.5" opacity="0"><set attributeName="opacity" to="1" begin="${begin}"/>` +
        `<animateMotion dur="1.8s" begin="${begin}" repeatCount="indefinite"><mpath href="#${id}"/></animateMotion></circle>`;
    }
    return out;
  });

  const boxes = spec.nodes.map((n) => {
    const cx = n.x + n.w / 2;
    const cy = n.y + n.h / 2;
    return (
      `<g><rect class="node node--${n.tone ?? 'core'}" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="12"/>` +
      `<text class="node-label" x="${cx}" y="${n.sub ? cy - 4 : cy + 5}" text-anchor="middle">${esc(n.label)}</text>` +
      (n.sub ? `<text class="node-sub" x="${cx}" y="${cy + 16}" text-anchor="middle">${esc(n.sub)}</text>` : '') +
      '</g>'
    );
  });

  return (
    `<svg class="arch-svg" viewBox="0 0 ${spec.w} ${spec.h}" role="img" aria-label="${esc(spec.title ?? '系統架構圖')}">` +
    `<defs><marker id="${prefix}-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">` +
    '<path class="arrow" d="M0 0 L10 5 L0 10 z"/></marker></defs>' +
    groups.join('') + edges.join('') + boxes.join('') + '</svg>'
  );
}

export function initDiagrams(root = document) {
  root.querySelectorAll('.diagram-data').forEach((script, i) => {
    const holder = document.createElement('div');
    holder.className = 'arch-canvas';
    holder.innerHTML = diagramSvg(JSON.parse(script.textContent), `arch${i}`);
    script.replaceWith(holder);
  });
}
