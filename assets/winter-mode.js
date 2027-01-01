/* (c) 2026-2027 Jingbo Yue. All rights reserved. https://jingboyue.com */
// Winter mode: one switch for the snow, the hillside crab and the footer court. On until a visitor turns it off.
// Other scripts read document.documentElement.dataset.winter and listen for "winterchange".
(() => {
  const root = document.documentElement, toggle = document.querySelector('.snow-toggle');
  function set(on) {
    root.dataset.winter = on ? 'on' : 'off';
    toggle.setAttribute('aria-pressed', on);
    document.dispatchEvent(new Event('winterchange'));
  }
  let saved = true;
  try { saved = localStorage.getItem('winter') !== 'off'; } catch (_) { /* Storage can be disabled. */ }
  set(saved);
  toggle.addEventListener('click', () => {
    const on = root.dataset.winter !== 'on';
    set(on);
    try { localStorage.setItem('winter', on ? 'on' : 'off'); } catch (_) { /* Storage can be disabled. */ }
  });
})();
