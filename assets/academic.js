/* (c) 2026-2027 Jingbo Yue. All rights reserved. https://jingboyue.com */
(() => {
  // Keep earlier section links working when readers open a saved URL.
  const aliases = new Map([
    ['#about','#top'], ['#skills','/cv.html#technical-skills'],
    ['#cv','/cv.html'], ['#cv-projects','/cv.html#cv-projects'],
    ['#verification','/publications/verification-recovery.html'],
    ['#open-knead','/publications/open-knead.html']
  ]);
  function navigate() {
    if (document.querySelector('#main') && aliases.has(location.hash)) {
      location.replace(aliases.get(location.hash));
      return;
    }
    const target = document.getElementById(location.hash.slice(1));
    if (target && target.matches('details')) target.open = true;
  }
  navigate();
  window.addEventListener('hashchange', navigate);
})();
(() => {
      const root = document.documentElement;
      const toggle = document.querySelector('.theme-toggle');
      const themeMeta = document.querySelector('meta[name="theme-color"]');

      function applyTheme(theme) {
        const dark = theme === 'dark';
        root.dataset.theme = theme;
        themeMeta.content = dark ? '#111a29' : '#ffffff';
        toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
        toggle.querySelector('use').setAttribute('href', dark ? '#i-sun' : '#i-moon');
        toggle.querySelector('.theme-label').textContent = dark ? 'Light' : 'Dark';
      }

      applyTheme(root.dataset.theme);
      toggle.addEventListener('click', () => {
        const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem('theme', next); } catch (_) { /* Storage can be disabled. */ }
      });

      const sections = [...document.querySelectorAll("#main > section")];
      const links = document.querySelectorAll('header a[href^="#"]');
      let current;
      let queued = false;

      function updateFocus() {
        queued = false;
        if (!sections.length) return;
        const line = parseFloat(getComputedStyle(root).scrollPaddingTop) + 8;
        let next = sections[0];
        for (const section of sections) {
          if (section.getBoundingClientRect().top > line) break;
          next = section;
        }
        if (Math.ceil(scrollY + innerHeight) >= root.scrollHeight - 1) {
          // Short final sections can share the same maximum scroll offset.
          const target = sections.find(section => '#' + section.id === location.hash);
          const top = target?.getBoundingClientRect().top;
          next = top >= line - 10 && top < innerHeight ? target : sections.at(-1);
        }
        if (next === current && document.querySelector("header nav a[aria-current]")?.hash === "#"+next.id) return;
        current?.classList.remove('is-focus');
        current = next;
        current.classList.add('is-focus');
        for (const link of links) {
          if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        }
      }

      function queueFocus() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(updateFocus);
      }

      window.addEventListener('scroll', queueFocus, { passive: true });
      window.addEventListener('resize', queueFocus);
      window.addEventListener('hashchange', queueFocus);
      window.addEventListener('load', queueFocus);
      updateFocus();

      document.getElementById('copyright-year').textContent = new Date().getFullYear();
      const compactMenu = document.querySelector('.mobile-menu');
      compactMenu.addEventListener('toggle', () => {
        if (!compactMenu.open) compactMenu.querySelector('.mobile-others').open = false;
      });
      for (const menu of document.querySelectorAll('header details')) {
        document.addEventListener('click', event => {
          if (!menu.contains(event.target)) menu.open = false;
        });
        menu.addEventListener('keydown', event => {
          if (event.key === 'Escape' && menu.open) {
            event.stopPropagation();
            menu.open = false;
            menu.querySelector('summary').focus();
          }
        });
        for (const link of menu.querySelectorAll('a')) {
          link.addEventListener('click', () => { menu.open = false; });
        }
      }
    })();
(() => {
      const dialog = document.getElementById('publication-figure-dialog');
      if (!dialog || typeof dialog.showModal !== 'function') return;
      const enlarged = document.getElementById('publication-figure-image');
      const original = document.getElementById('publication-figure-original');
      let trigger;
      document.querySelectorAll('.paper-figure, [data-enlarge]').forEach(link => {
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', event => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          trigger = link;
          const label = link.querySelector('img').alt;
          document.getElementById('publication-figure-heading').textContent = label;
          enlarged.alt = label;
          enlarged.src = link.href;
          original.href = link.href;
          if (link.dataset.name) {
            original.download = link.dataset.name;
            original.textContent = 'Download figure';
          } else {
            original.removeAttribute('download');
            original.textContent = 'Full size ↗';
          }
          dialog.showModal();
        });
      });
      dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const bounds = dialog.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
      });
      dialog.addEventListener('close', () => {
        enlarged.removeAttribute('src');
        trigger?.focus();
      });
    })();
