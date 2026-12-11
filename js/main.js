import { initParticles } from './particles.js?v=9707f12f';
import { initVideos } from './video.js?v=70559279';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const canvas = document.getElementById('quantum-field');
if (canvas) initParticles(canvas);

initVideos();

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

// 導覽列標示目前所在區塊
const navLinks = new Map(
  [...document.querySelectorAll('.site-nav a')].map((a) => [a.getAttribute('href').slice(1), a]),
);
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        navLinks.forEach((a) => a.removeAttribute('aria-current'));
        navLinks.get(entry.target.id)?.setAttribute('aria-current', 'true');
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
window.addEventListener(
  'scroll',
  () => {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const contact = navLinks.get('contact');
    if (!atBottom || !contact) return;
    navLinks.forEach((a) => a.removeAttribute('aria-current'));
    contact.setAttribute('aria-current', 'true');
  },
  { passive: true },
);
