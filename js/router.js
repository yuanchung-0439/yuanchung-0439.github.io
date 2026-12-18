// 以網址 hash 切換畫面：#/（首頁）、#/projects/<id>、#/about
// 沒有 JS 時所有畫面依序顯示；有 JS 時一次只顯示一個。

export function routeFromHash(hash, routes) {
  let route;
  try {
    route = decodeURIComponent(hash).replace(/^#\/?/, '');
  } catch {
    return '';
  }
  return routes.includes(route) ? route : '';
}

// 專案頁屬於導覽列的「專案」
export function navHref(route) {
  return route === 'about' ? '#/about' : '#/';
}

export function initRouter(onChange) {
  const views = [...document.querySelectorAll('[data-route]')];
  const routes = views.map((v) => v.dataset.route);
  const links = [...document.querySelectorAll('.site-nav a[href^="#/"]')];
  const baseTitle = document.title;
  let first = true;

  function render() {
    const route = routeFromHash(location.hash, routes);
    views.forEach((v) => {
      v.hidden = v.dataset.route !== route;
    });
    const view = views[routes.indexOf(route)];
    document.title = view.dataset.title ? `${view.dataset.title}｜鍾鎮遠` : baseTitle;
    const current = navHref(route);
    links.forEach((a) => {
      if (a.getAttribute('href') === current) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (!first) {
      window.scrollTo(0, 0);
      view.querySelector('[data-focus]')?.focus({ preventScroll: true });
    }
    first = false;
    onChange?.();
  }

  window.addEventListener('hashchange', () => {
    // 「跳到主要內容」這類頁內錨點不切換畫面
    if (location.hash && !location.hash.startsWith('#/')) return;
    render();
  });
  render();
}
