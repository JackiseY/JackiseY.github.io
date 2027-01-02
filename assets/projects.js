/* (c) 2026-2027 Jingbo Yue. All rights reserved. https://jingboyue.com */
// Keep the two breadboard views independent. Pause offscreen video and
// preserve each viewer's play/pause choice when the dialog closes.
(() => {
  const project = document.getElementById('ece-362');
  const player = document.getElementById('joystick-player');
  if (!project || !player) return;
  const video = player.querySelector('video');
  const heading = document.getElementById('joystick-title');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clips = new Map();

  function refresh() {
    for (const [clip, state] of clips) {
      if (state.visible && state.enabled && !player.open && !document.hidden) {
        clip.play().catch(() => { /* Manual playback remains available. */ });
      } else {
        clip.pause();
      }
    }
  }

  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) clips.get(entry.target).visible = entry.isIntersecting;
    refresh();
  });
  for (const panel of project.querySelectorAll('.clip')) {
    const clip = panel.querySelector('video');
    const button = panel.querySelector('button');
    const title = panel.querySelector('h3').textContent;
    const state = { visible: !observer, enabled: !reduced.matches };
    clips.set(clip, state);
    clip.muted = true;
    button.hidden = false;
    function updateButton() {
      const label = (clip.paused ? 'Play ' : 'Pause ') + title + ' preview';
      button.title = label;
      button.setAttribute('aria-label', label);
      button.querySelector('path').setAttribute('d', clip.paused ? 'M6 4L19 12L6 20Z' : 'M8 5V19 M16 5V19');
    }
    clip.addEventListener('play', updateButton);
    clip.addEventListener('pause', updateButton);
    button.addEventListener('click', () => {
      state.enabled = clip.paused;
      refresh();
    });
    updateButton();
    if (observer) observer.observe(clip);
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      for (const state of clips.values()) state.enabled = false;
      refresh();
    }
  });
  document.addEventListener('visibilitychange', refresh);
  refresh();

  if (typeof player.showModal !== 'function') return;
  for (const link of project.querySelectorAll('a[data-video]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      heading.textContent = link.dataset.video;
      video.setAttribute('aria-label', heading.textContent);
      video.loop = link.hasAttribute('data-loop');
      video.src = link.href;
      player.showModal();
      refresh();
      video.play().catch(() => { /* Playback controls remain available. */ });
    });
  }
  player.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    refresh();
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
