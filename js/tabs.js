// 分頁切換
// HTML 預設全部顯示；有 JS 時才隱藏非目前分頁。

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
