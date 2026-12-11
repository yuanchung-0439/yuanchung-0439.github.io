// 影片先只顯示縮圖，點擊後才載入 YouTube 播放器，避免拖慢頁面

export function youtubeEmbedUrl(id) {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
}

export function initVideos(root = document) {
  root.querySelectorAll('[data-youtube-id]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const iframe = document.createElement('iframe');
      iframe.src = youtubeEmbedUrl(link.dataset.youtubeId);
      iframe.title = link.dataset.title || 'YouTube 影片';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      link.replaceWith(iframe);
      iframe.focus();
    });
  });
}
