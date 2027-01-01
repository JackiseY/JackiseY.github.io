// Winter mode: one switch for the snow, the hillside crab and the footer rally. Off by default.
// Other scripts read document.documentElement.dataset.winter and listen for "winterchange".
(() => {
  const root = document.documentElement, toggle = document.querySelector('.snow-toggle');
  function set(on) {
    root.dataset.winter = on ? 'on' : 'off';
    toggle.setAttribute('aria-pressed', on);
    document.dispatchEvent(new Event('winterchange'));
  }
  let saved = false;
  try { saved = localStorage.getItem('winter') === 'on'; } catch (_) { /* Storage can be disabled. */ }
  set(saved);
  toggle.addEventListener('click', () => {
    const on = root.dataset.winter !== 'on';
    set(on);
    try { localStorage.setItem('winter', on ? 'on' : 'off'); } catch (_) { /* Storage can be disabled. */ }
  });
})();
