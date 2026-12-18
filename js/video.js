// 影片先只顯示縮圖，點擊後才載入 YouTube 播放器，避免拖慢頁面

export function youtubeEmbedUrl(id) {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
}

const thumbnails = new WeakMap();

export function initVideos(root = document) {
  root.querySelectorAll('[data-youtube-id]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const iframe = document.createElement('iframe');
      iframe.src = youtubeEmbedUrl(link.dataset.youtubeId);
      iframe.title = link.dataset.title || 'YouTube 影片';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      thumbnails.set(iframe, link);
      link.replaceWith(iframe);
      iframe.focus();
    });
  });
}

// 切換畫面或分頁後，被藏起來的影片換回縮圖，避免在背景繼續播放
export function stopHiddenVideos(root = document) {
  root.querySelectorAll('iframe').forEach((iframe) => {
    const link = thumbnails.get(iframe);
    if (link && iframe.offsetParent === null) iframe.replaceWith(link);
  });
}
