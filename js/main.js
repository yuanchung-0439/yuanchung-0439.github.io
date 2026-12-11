import { initParticles } from './particles.js?v=9707f12f';
import { initTabs, initPanelLinks, initCollapsible } from './tabs.js?v=62a4bb1e';
import { initVideos } from './video.js?v=70559279';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const canvas = document.getElementById('quantum-field');
if (canvas) initParticles(canvas);

initVideos();
initTabs();
initCollapsible();
initPanelLinks();

// 區塊進入畫面時淡入
const revealItems = document.querySelectorAll('.reveal');
if (reducedMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  revealItems.forEach((el) => revealObserver.observe(el));
}

// 導覽列標示目前所在區塊；窄螢幕上導覽列可橫向捲動，順便把目前項目捲進可見範圍
const nav = document.querySelector('.site-nav');
function setCurrent(link) {
  if (!link) return;
  navLinks.forEach((a) => a.removeAttribute('aria-current'));
  link.setAttribute('aria-current', 'true');
  if (nav && nav.scrollWidth > nav.clientWidth) {
    nav.scrollTo({ left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2, behavior: 'smooth' });
  }
}

const navLinks = new Map(
  [...document.querySelectorAll('.site-nav a')].map((a) => [a.getAttribute('href').slice(1), a]),
);
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        setCurrent(atBottom() ? navLinks.get('contact') : navLinks.get(entry.target.id));
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  navLinks.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) sectionObserver.observe(section);
  });
}

// 開始列印前把所有內容顯示出來
window.addEventListener('beforeprint', () => {
  revealItems.forEach((el) => el.classList.add('is-visible'));
});

// 頁尾太短，進不了判定範圍；捲到底時直接標示「聯絡」
function atBottom() {
  return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
}

window.addEventListener(
  'scroll',
  () => {
    if (atBottom()) setCurrent(navLinks.get('contact'));
  },
  { passive: true },
);
