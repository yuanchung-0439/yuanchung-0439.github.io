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

// 專案頁標示導覽列的「專案」；首頁改由捲動位置決定
export function navHref(route) {
  return route.startsWith('projects/') ? '#projects' : null;
}

// 首頁捲動時，標示最後一個頂端越過判定線的區塊；還在首屏時不標示
export function currentSection(sections, line) {
  let current = null;
  for (const s of sections) if (s.top <= line) current = s.id;
  return current;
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
  const sections = links
    .map((a) => document.getElementById(a.getAttribute('href').slice(1)))
    .filter((el) => el?.closest('[data-route=""]'));
  const baseTitle = document.title;
  let current = null;

  function mark(href, value) {
    links.forEach((a) => {
      if (a.getAttribute('href') === href) a.setAttribute('aria-current', value);
      else a.removeAttribute('aria-current');
    });
  }

  function spy() {
    if (current !== '') return;
    const tops = sections.map((el) => ({ id: el.id, top: el.getBoundingClientRect().top }));
    const id = currentSection(tops, window.innerHeight * 0.4);
    mark(id && `#${id}`, 'location');
  }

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
    if (target) {
      target.scrollIntoView();
    } else if (changed && current !== null) {
      window.scrollTo(0, 0);
      view.querySelector('[data-focus]')?.focus({ preventScroll: true });
    }
    current = route;
    const navCurrent = navHref(route);
    if (navCurrent) mark(navCurrent, 'page');
    else spy();
    onChange?.();
  }

  window.addEventListener('hashchange', render);
  window.addEventListener('scroll', spy, { passive: true });
  render();
}
