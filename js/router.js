// 以網址 hash 切換畫面：#/（首頁）、#/projects/<id>
// 頁內錨點（#projects、#about）會先切到所在的畫面再捲過去。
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

// 專案頁標示導覽列的「專案」；首頁不標示
export function navHref(route) {
  return route.startsWith('projects/') ? '#projects' : null;
}

function anchorTarget(hash) {
  if (!hash || hash.startsWith('#/')) return null;
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}

export function initRouter(onChange) {
  const views = [...document.querySelectorAll('[data-route]')];
  const routes = views.map((v) => v.dataset.route);
  const links = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const baseTitle = document.title;
  let current = null;

  function render() {
    const target = anchorTarget(location.hash);
    const owner = target?.closest('[data-route]');
    // 不在任何畫面裡的錨點（例如 #main）維持目前畫面
    const route = owner ? owner.dataset.route : target && current !== null ? current : routeFromHash(location.hash, routes);
    const changed = route !== current;
    views.forEach((v) => {
      v.hidden = v.dataset.route !== route;
    });
    const view = views[routes.indexOf(route)];
    document.title = view.dataset.title ? `${view.dataset.title}｜鍾鎮遠` : baseTitle;
    const navCurrent = navHref(route);
    links.forEach((a) => {
      if (a.getAttribute('href') === navCurrent) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (target) {
      target.scrollIntoView();
    } else if (changed && current !== null) {
      window.scrollTo(0, 0);
      view.querySelector('[data-focus]')?.focus({ preventScroll: true });
    }
    current = route;
    onChange?.();
  }

  window.addEventListener('hashchange', render);
  render();
}
