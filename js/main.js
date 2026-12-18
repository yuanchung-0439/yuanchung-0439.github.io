import { initParticles } from './particles.js?v=9707f12f';
import { initTabs } from './tabs.js?v=269c4bd7';
import { initVideos, stopHiddenVideos } from './video.js?v=98ac6484';
import { initDiagrams } from './diagram.js?v=3faa0724';
import { initRouter } from './router.js?v=6282943c';

const canvas = document.getElementById('quantum-field');
if (canvas) initParticles(canvas);

// 首頁區塊捲到時浮現；減少動態效果或瀏覽器不支援時直接顯示
const revealItems = document.querySelectorAll('.reveal');
if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
  revealItems.forEach((el) => el.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  revealItems.forEach((el) => observer.observe(el));
}
window.addEventListener('beforeprint', () => revealItems.forEach((el) => el.classList.add('is-visible')));

initVideos();
initDiagrams();
initTabs();
initRouter(stopHiddenVideos);

// 分頁自己的事件先處理完才冒泡到這裡，此時被換掉的面板已經隱藏
for (const type of ['click', 'keydown']) {
  document.addEventListener(type, (event) => {
    if (event.target.closest?.('[role="tab"]')) stopHiddenVideos();
  });
}
