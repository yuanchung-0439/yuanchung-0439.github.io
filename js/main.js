import { initParticles } from './particles.js?v=9707f12f';
import { initTabs } from './tabs.js?v=269c4bd7';
import { initVideos, stopHiddenVideos } from './video.js?v=98ac6484';
import { initDiagrams } from './diagram.js?v=3faa0724';
import { initRouter } from './router.js?v=ca44e4e9';

const canvas = document.getElementById('quantum-field');
if (canvas) initParticles(canvas);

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
