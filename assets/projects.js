/* (c) 2026-2027 Jingbo Yue. All rights reserved. https://jingboyue.com */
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

// Re-align a deep link once after web fonts and the initial layout settle.
// Respect history restoration and any interaction during loading.
(() => {
  const hash = location.hash;
  const project = document.getElementById(hash.slice(1));
  if (!project?.matches('#catalog article') ||
      performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;

  const controller = new AbortController();
  const cancel = () => controller.abort();
  for (const name of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange']) {
    window.addEventListener(name, cancel, {passive: true, signal: controller.signal});
  }
  window.addEventListener('load', async () => {
    await document.fonts.ready;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (controller.signal.aborted || location.hash !== hash) return;
      cancel();
      const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      if (Math.abs(project.getBoundingClientRect().top - inset) > 2) {
        project.scrollIntoView({block: 'start', behavior: 'instant'});
      }
    }));
  }, {once: true, signal: controller.signal});
})();
