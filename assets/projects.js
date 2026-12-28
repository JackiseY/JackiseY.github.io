// The preview opens the animation. Only the full-demo link starts the video.
(() => {
  const player = document.getElementById('joystick-player');
  if (!player || typeof player.showModal !== 'function') return;
  const video = player.querySelector('video');
  for (const link of document.querySelectorAll('a[data-video]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      player.showModal();
      video.src = link.href;
      video.play().catch(() => { /* Playback controls remain available. */ });
    });
  }
  player.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
})();
