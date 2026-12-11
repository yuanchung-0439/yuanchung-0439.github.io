// 分頁切換與長清單收合
// HTML 預設全部顯示；有 JS 時才隱藏非目前分頁、收合超過上限的項目。

export function nextTabIndex(current, key, length) {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (current + 1) % length;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (current - 1 + length) % length;
    case 'Home':
      return 0;
    case 'End':
      return length - 1;
    default:
      return null;
  }
}

export function hiddenCount(total, limit) {
  return Math.max(0, total - limit);
}

const groups = new Map();

function select(group, index, focus = false) {
  group.tabs.forEach((tab, i) => {
    const active = i === index;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    group.panels[i].hidden = !active;
  });
  if (focus) group.tabs[index].focus();
}

export function initTabs(root = document) {
  root.querySelectorAll('[data-tabs]').forEach((container) => {
    const tabs = [...container.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
    if (!tabs.length || panels.some((p) => !p)) return;

    const group = { tabs, panels };
    panels.forEach((panel, i) => groups.set(panel.id, { group, index: i }));
    const initial = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
    select(group, initial);

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(group, i));
      tab.addEventListener('keydown', (event) => {
        const next = nextTabIndex(i, event.key, tabs.length);
        if (next === null) return;
        event.preventDefault();
        select(group, next, true);
      });
    });
  });
}

// 切到指定面板所在的分頁；找不到時回傳 false
export function showPanel(id) {
  const entry = groups.get(id);
  if (!entry) return false;
  select(entry.group, entry.index);
  return true;
}

export function initPanelLinks(root = document) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function open(id, smooth) {
    if (!showPanel(id)) return false;
    const target = document.getElementById(id).closest('section') ?? document.getElementById(id);
    target.scrollIntoView({ behavior: smooth && !reducedMotion ? 'smooth' : 'auto' });
    return true;
  }

  root.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    if (open(id, true)) {
      event.preventDefault();
      history.replaceState(null, '', `#${id}`);
    }
  });

  const initial = decodeURIComponent(location.hash.slice(1));
  if (initial) open(initial, false);
}

export function initCollapsible(root = document) {
  root.querySelectorAll('[data-collapse]').forEach((list) => {
    const limit = Number(list.dataset.collapse);
    const items = [...list.children];
    const extra = hiddenCount(items.length, limit);
    if (!extra) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'show-all';
    button.setAttribute('aria-expanded', 'false');

    function render(expanded) {
      items.slice(limit).forEach((item) => {
        item.hidden = !expanded;
      });
      button.setAttribute('aria-expanded', String(expanded));
      button.textContent = expanded ? '收合' : `顯示全部（${items.length}）`;
    }

    button.addEventListener('click', () => render(button.getAttribute('aria-expanded') !== 'true'));
    list.after(button);
    render(false);
  });
}
