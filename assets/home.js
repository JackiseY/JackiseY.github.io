/* (c) 2026-2027 Jingbo Yue. All rights reserved. https://jingboyue.com */
// The ridgeline under the introduction (peaks come from terrain.js) and an optional winter mode
// (snow that settles on the name, and one small crab) behind the snowflake button.
(() => {
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('.snow');
  const ctx = canvas.getContext('2d');
  const ridge = hero.querySelector('.ridge');
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  let W = 0, H = 0, unit = 1;                                 // the scene is measured in units of 1/16 rem, so it grows with the page
  const measure = el => { const r = el.getBoundingClientRect(); return { left: r.left / unit, right: r.right / unit, top: r.top / unit, bottom: r.bottom / unit, width: r.width / unit, height: r.height / unit }; };

  // ---------- Header name ----------
  const title = hero.querySelector('h1'), bar = document.querySelector('header');
  const syncName = () => bar.classList.toggle('at-name', title.getBoundingClientRect().bottom > bar.offsetHeight);
  syncName();
  addEventListener('scroll', syncName, { passive: true });

  // ---------- Ridgeline ----------
  // Smooth 1-D value noise. Fixed seeds, so the mountains look the same on every visit.
  const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, seed) => {
    const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f);
    return hash(i + seed * 57) * (1 - t) + hash(i + 1 + seed * 57) * t;
  };
  const LINES = 15;
  const gap = () => W < 760 ? 4.6 : 5.2;

  // Height of profile k (0 = far, last = near) at a distance dx from the centre.
  function profile(k, dx) {
    const narrow = W < 760 ? .5 : 1, low = W < 760 ? .5 : .62;  // sideways and upward scale
    let h = 0;
    for (const [px, height, width, depth] of peaks) {
      h += height * Math.exp(-Math.pow(Math.abs(dx / narrow - px) / width, 1.35) * 1.9) * Math.exp(-(((k - depth) / 4.2) ** 2));
    }
    const rough = noise(dx / 46, k) * .55 + noise(dx / 17, k + 40) * .3 + noise(dx / 7, k + 80) * .15;
    return low * (h * (.55 + .75 * rough) + 5 * noise(dx / 90, k + 9) * (k < LINES - 1));
  }
  const lineY = (k, x) => H - 26 - (LINES - 1 - k) * gap() - profile(k, x - W / 2);
  const groundY = x => lineY(LINES - 1, x);

  // One filled path per profile, far to near, so nearer hills cover whatever stands behind them.
  const hills = Array.from({ length: LINES }, (_, k) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', 'hill');
    path.setAttribute('stroke-opacity', (.28 + .72 * k / (LINES - 1)).toFixed(2));
    ridge.append(path);
    return path;
  });
  let off = 0;                                                // top of the ridge drawing inside the hero
  let cover = [];                                             // cover[k][x]: the highest edge of profile k and everything in front of it

  function drawRidge() {
    const h = ridge.clientHeight / unit;
    ridge.setAttribute('viewBox', `0 0 ${W} ${h}`);
    off = H - h;
    hills.forEach((path, k) => {
      let d = `M-5 ${h + 5}`;
      for (let x = -5; x <= W + 5; x += 4) d += `L${x} ${(lineY(k, x) - off).toFixed(1)}`;
      path.setAttribute('d', `${d}V${h + 5}Z`);
    });
    cover = [];
    for (let k = LINES - 1; k >= 0; k--) cover[k] = Float32Array.from({ length: Math.ceil(W) + 1 }, (_, x) => Math.min(lineY(k, x), k < LINES - 1 ? cover[k + 1][x] : Infinity));
  }

  // ---------- Snow ----------
  // A surface is an edge that holds snow: for each pixel column, where the edge is (top),
  // how deep snow may get there (cap) and how full it is now (fill, 0..1).
  let surfaces = [], flakes = [], dust = [], copy = null;
  let winter = root.dataset.winter === 'on';

  function makeSurface(x0, top, depth) {
    const n = top.length;
    let cap = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      if (top[i] < 0) continue;
      const a = top[Math.max(0, i - 2)], b = top[Math.min(n - 1, i + 2)];
      const slope = a < 0 || b < 0 ? 3 : Math.abs(a - b) / 4;
      cap[i] = depth * clamp(1.15 - slope / 1.5, 0, 1);      // steep edges hold little
    }
    for (let pass = 0; pass < 4; pass++) {                    // round the drifts off
      const next = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        if (top[i] >= 0) next[i] = ((cap[i - 2] || 0) + (cap[i - 1] || 0) + cap[i] + (cap[i + 1] || 0) + (cap[i + 2] || 0)) / 5;
      }
      cap = next;
    }
    const fill = Float32Array.from(cap, (_, i) => .45 + .2 * Math.sin(i / 19 + x0));
    return { x0, top, cap, fill };
  }

  // Draw one word off screen and read the first inked pixel of every column.
  function letterTops(span, box) {
    const style = getComputedStyle(span), r = measure(span);
    const size = parseFloat(style.fontSize) / unit;
    const c = document.createElement('canvas');
    c.width = Math.ceil(r.width) + 8; c.height = Math.ceil(r.height) + 40;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.font = `${size}px ${style.fontFamily}`;
    g.letterSpacing = `${parseFloat(style.letterSpacing) / unit}px`;
    const m = g.measureText(span.textContent);
    // The glyph box is centred in the line box, so the baseline follows from the font metrics.
    const base = (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
    g.fillText(span.textContent, 0, base);
    const px = g.getImageData(0, 0, c.width, c.height).data;
    const top = new Float32Array(c.width).fill(-1);
    for (let x = 0; x < c.width; x++) {
      for (let y = 0; y < c.height; y++) {
        if (px[(y * c.width + x) * 4 + 3] > 110) { top[x] = y + r.top - box.top; break; }
      }
    }
    return makeSurface(r.left - box.left, top, size * .1);
  }

  function archTop(el, box, depth) {
    const r = measure(el), R = r.width / 2;
    const top = Float32Array.from({ length: Math.round(r.width) }, (_, i) => r.top - box.top + R - Math.sqrt(Math.max(0, R * R - (i - R) ** 2)));
    return makeSurface(r.left - box.left, top, depth);
  }

  function newFlake(anywhere) {
    const z = Math.random();
    return { x: Math.random() * W, y: anywhere ? Math.random() * H : -6, r: .8 + z * 1.3, v: .25 + z * .6, sway: Math.random() * 6.3 };
  }

  function layout() {
    unit = parseFloat(getComputedStyle(root).fontSize) / 16;
    const box = measure(hero), dpr = Math.min(2, devicePixelRatio || 1) * unit;
    W = box.width; H = box.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawRidge();
    surfaces = [...hero.querySelectorAll('h1 span')].map(s => letterTops(s, box));
    surfaces.push(archTop(hero.querySelector('.photo-panel img'), box, 9));
    const body = measure(hero.querySelector('.hero-body')), role = measure(hero.querySelector('.hero-role'));
    copy = { left: body.left - box.left - 6, right: body.right - box.left, top: role.top - box.top, bottom: body.bottom - box.top };
    flakes = Array.from({ length: Math.round(clamp(W * H / 14000, 28, 120)) }, () => newFlake(true));
    draw();
  }

  function settle(f, before) {
    for (const s of surfaces) {
      const i = Math.round(f.x - s.x0);
      if (!(s.top[i] >= 0)) continue;
      const edge = s.top[i] - s.cap[i] * s.fill[i];
      if (before > edge || f.y < edge) continue;
      for (let k = -5; k <= 5; k++) {
        if (s.fill[i + k] !== undefined) s.fill[i + k] = Math.min(1, s.fill[i + k] + .06 * f.r * (1 - Math.abs(k) / 6));
      }
      return true;
    }
    return false;
  }

  function moveSnow(dt) {
    for (const f of flakes) {
      const before = f.y;
      f.sway += .01 * dt;
      f.y += f.v * dt;
      f.x += Math.sin(f.sway) * .25 * dt;
      if (settle(f, before) || f.y > H) Object.assign(f, newFlake(false));
    }
    dust = dust.filter(d => d.y < H);
    for (const d of dust) { d.vy += .1 * dt; d.x += d.vx * dt; d.y += d.vy * dt; }
  }

  const overCopy = f => f.x > copy.left && f.x < copy.right && f.y > copy.top && f.y < copy.bottom;

  function drawDots(dots) {
    ctx.beginPath();
    for (const f of dots) { ctx.moveTo(f.x + f.r, f.y); ctx.arc(f.x, f.y, f.r, 0, 6.3); }
    ctx.fill();
  }

  const colour = name => getComputedStyle(root).getPropertyValue(name);

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (!winter) return;
    ctx.fillStyle = colour('--cap');
    for (const s of surfaces) {
      for (let i = 0; i < s.top.length; i++) {
        if (s.top[i] < 0) continue;
        const start = i;                                      // one unbroken run of columns
        ctx.beginPath();
        for (; s.top[i] >= 0 && (i === start || Math.abs(s.top[i] - s.top[i - 1]) < 4); i++) ctx.lineTo(s.x0 + i, s.top[i] - s.cap[i] * s.fill[i]);
        for (let k = i - 1; k >= start; k--) ctx.lineTo(s.x0 + k, s.top[k] + 1);
        ctx.fill();
        i--;                                                  // a jump in height starts a new run
      }
    }
    ctx.fillStyle = colour('--snow');
    if (calm.matches) return;
    drawDots(flakes.filter(f => !overCopy(f)).concat(dust));
    ctx.globalAlpha = .3;                                     // keep the paragraphs easy to read
    drawDots(flakes.filter(overCopy));
    ctx.globalAlpha = 1;
  }

  // Sweep the pointer across the name or the photo to brush the snow off.
  hero.addEventListener('pointermove', event => {
    if (!winter) return;
    const box = measure(hero), x = event.clientX / unit - box.left, y = event.clientY / unit - box.top;
    pointer = { x, y };
    for (const s of surfaces) {
      const c = Math.round(x - s.x0);
      for (let i = Math.max(0, c - 14); i < Math.min(s.top.length, c + 14); i++) {
        if (s.top[i] < 0 || s.fill[i] < .12 || Math.abs(s.top[i] - y) > 28) continue;
        if (!calm.matches && Math.random() < .25 && dust.length < 160) {
          dust.push({ x: s.x0 + i, y: s.top[i] - 2, r: .6 + Math.random(), vx: event.movementX * .05 + Math.random() - .5, vy: -Math.random() });
        }
        s.fill[i] = 0;
      }
    }
    if (calm.matches) draw();
  });

  const forget = () => { pointer = { x: -999, y: -999 }; };
  hero.addEventListener('pointerdown', event => {              // a tap has no hover, so it points at the spot for a moment
    const box = measure(hero);
    pointer = { x: event.clientX / unit - box.left, y: event.clientY / unit - box.top };
  });
  hero.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') forget(); else setTimeout(forget, 1800); });

  // ---------- Crab ----------
  // It stands on one profile (k) and is drawn just behind it, so sinking hides it in the hill.
  // On a ledge (the button or the e-mail address) a clip hides everything below the ledge.
  const crab = ridge.querySelector('.crab'), body = crab.querySelector('.body'), pupils = crab.querySelector('.pupils');
  const reading = ridge.querySelector('.reading'), label = reading.querySelector('.label'), words = label.querySelector('text'), plate = label.querySelector('rect');
  const clip = ridge.querySelector('#ledge rect');
  ridge.append(reading);                                      // always on top of the hills
  const SIZE = .38, TALL = 84 * SIZE, FRONT = LINES - 1;       // drawing units to pixels; feet are at y = 84
  const me = { x: 0, k: FRONT, ledge: null, dig: 0, angle: 0, seen: 1, partly: 0, held: false };
  let pointer = { x: -999, y: -999 }, steps = [], scene = 0, playing = 0;

  // Points inside the outline, used to measure how much of the crab is really visible.
  const points = (() => {
    const c = document.createElement('canvas'), g = c.getContext('2d'), list = [];
    const shape = new Path2D(reading.querySelector('path').getAttribute('d'));
    for (let y = 2; y < 86; y += 4) for (let x = 2; x < 126; x += 4) if (g.isPointInPath(shape, x, y)) list.push([x - 60, y - 84]);
    return list;
  })();

  const hillSlope = x => Math.atan2(lineY(me.k, x + 9) - lineY(me.k, x - 9), 18);

  function placeCrab() {
    const y = (me.ledge ? me.ledge.y : lineY(me.k, me.x)) + me.dig * TALL + 1.5 - off;
    const at = `translate(${me.x.toFixed(1)} ${y.toFixed(1)}) rotate(${(me.angle * 57.3).toFixed(1)}) scale(${SIZE}) translate(-60 -84)`;
    body.setAttribute('transform', at);
    const dx = pointer.x - me.x, dy = pointer.y - (y + off - 26), d = Math.hypot(dx, dy) || 1;
    pupils.setAttribute('transform', `translate(${(dx / d * 3).toFixed(1)} ${(dy / d * 3).toFixed(1)})`);

    // Measure how much of it is visible. Show the box on hover or focus, and whenever it is partly hidden.
    const sin = Math.sin(me.angle) * SIZE, cos = Math.cos(me.angle) * SIZE;
    const edge = x => me.ledge ? me.ledge.y : cover[me.k][clamp(Math.round(x), 0, cover[me.k].length - 1)];
    me.seen = points.filter(([px, py]) => y + off + px * sin + py * cos < edge(me.x + px * cos - py * sin)).length / points.length;
    me.held = me.seen > .1 && Math.abs(dx) < 30 && Math.abs(dy - 8) < 22 && !(me.ledge && pointer.y > me.ledge.y);
    hero.classList.toggle('on-crab', me.held);
    const on = me.seen > .1 && (me.held || me.partly > 280 || calm.matches || crab.matches(':focus-visible'));
    reading.classList.toggle('is-on', on);
    if (!on) return;
    reading.classList.toggle('is-partly', me.seen < .9 && !me.ledge);
    reading.classList.toggle('is-quiet', scene > 0 && !me.held);   // after the introduction only the pointer gets the bold version
    reading.setAttribute('transform', at);
    for (const box of reading.querySelectorAll('.lock > rect')) box.setAttribute('height', me.ledge ? 88 - me.dig * 84 : 100);   // ends at the ledge
    words.textContent = `crab, ${Math.round(me.seen * 100)}% visible`;
    const wide = words.getComputedTextLength() + 22;
    plate.setAttribute('width', wide);
    // The label sits on the box, or beside it on a ledge so that it never covers the text above. It stays on the page.
    const fits = me.x + (me.ledge ? 142 - 60 + wide : wide) * SIZE < W;
    label.setAttribute('transform', me.ledge ? `translate(${fits ? 142 : -16 - wide} ${74 - me.dig * 84})` : `translate(${fits ? -12 : 138 - wide} -8)`);
  }

  // Put the crab somewhere else while it is out of sight.
  function moveTo(k, x, ledge = null) {
    me.k = k; me.x = x; me.ledge = ledge; me.angle = 0;
    ridge.insertBefore(crab, ledge ? reading : hills[k]);
    if (ledge) clip.setAttribute('height', ledge.y - off + 1000);
    crab.setAttribute('clip-path', ledge ? 'url(#ledge)' : 'none');
  }

  // Steps return true when they are finished.
  const walk = (x, pace = 1) => dt => {
    const gap = x - me.x;
    if (Math.abs(gap) < 1.5) return true;
    me.x += Math.sign(gap) * Math.min(Math.abs(gap), pace * Math.cos(me.angle) * dt);
  };
  const sink = to => dt => {
    me.dig += clamp(to - me.dig, -.045 * dt, .045 * dt);
    return Math.abs(to - me.dig) < .001;
  };
  const rest = ms => { let left = ms; return dt => (left -= dt * 16.7) <= 0; };
  const now = action => () => { action(); return true; };

  const stroll = () => {
    const far = Math.min(W * .32, 420), dir = me.x < W * .25 ? 1 : me.x > W * .75 ? -1 : Math.random() < .5 ? -1 : 1;
    return [walk(clamp(me.x + dir * (far * .5 + Math.random() * far * .5), 40, W - 40)), rest(500)];
  };

  // True where the crab and its label stay clear of the introduction above the ridgeline.
  const isClear = (k, x) => x < copy.left - 100 || x > W - copy.left + 40 || lineY(k, x) - TALL - 20 > copy.bottom;

  // Slip behind the front hill, come out at the foot of a mountain, climb it, look around, and come down.
  function climb() {
    const narrow = W < 760 ? .5 : 1;
    const near = peaks.map(([px, height, width, depth]) => ({ x: W / 2 + px * narrow, height, width: width * narrow, k: depth + 1 }))
      .filter(p => p.x > 50 && p.x < W - 50 && p.height > 50);
    const peak = near[Math.floor(Math.random() * near.length)], side = peak.x > W / 2 ? -1 : 1;
    const foot = clamp(peak.x + side * peak.width * .95, 40, W - 40);
    let top = peak.x;                                         // the highest point of this profile near the peak
    for (let x = peak.x - 50; x <= peak.x + 50; x += 4) if (lineY(peak.k, x) < lineY(peak.k, top)) top = x;
    return [sink(1.1), now(() => moveTo(peak.k, foot)), sink(0), walk(top, .8), now(() => crab.classList.add('is-waving')), rest(2200),
      now(() => crab.classList.remove('is-waving')), walk(foot, 1.1), sink(1.1), now(() => moveTo(FRONT, foot)), sink(0), rest(300)];
  }

  // Hide behind the button or the e-mail address and peek over it, each time from another spot.
  function hide() {
    const box = measure(hero), links = hero.querySelectorAll('.hero-actions a:not(.to-demo)');
    const r = measure(links[Math.floor(Math.random() * links.length)]);
    const isButton = r.height > 40, ledge = { y: r.top - box.top + (isButton ? 0 : 5) };
    const spot = () => r.left - box.left + 26 + Math.random() * (r.width - 52);
    const peeks = [now(() => moveTo(FRONT, spot(), ledge)), sink(.35 + Math.random() * .25), rest(4000), sink(1.1), rest(350)];
    const back = clamp(r.left - box.left + r.width / 2, 40, W - 40);
    return [sink(1.1), ...peeks, now(() => moveTo(FRONT, back)), sink(0), rest(300)];
  }

  const some = () => .35 + Math.random() * .3;                // how deep it hides
  // Walk on half hidden, so the box follows it and the number keeps changing.
  const sneak = () => [sink(some()), rest(800), ...stroll().slice(0, 1), rest(1200), sink(0), rest(300)];
  // Pop up half hidden behind another hill, then walk on from there.
  function burrow() {
    const spot = () => {
      for (let i = 0; i < 40; i++) {
        const k = FRONT - Math.floor(Math.random() * 9), x = 40 + Math.random() * (W - 80);
        if (isClear(k, x) && (k === FRONT || lineY(k, x) < cover[k + 1][Math.round(x)] - 3)) return [k, x];
      }
      return [FRONT, 40 + Math.random() * (W - 80)];
    };
    return [sink(1.1), now(() => moveTo(...spot())), sink(some()), rest(4500), sink(1.1), now(() => moveTo(FRONT, me.x)), sink(0), rest(300)];
  }
  // One clear introduction when the page opens (see applyWinter), then long quiet stretches, so that it does not
  // disturb reading. In between it hides now and then, nearly always among the hills.
  const sit = () => [rest(7000 + Math.random() * 3000)];
  const story = [stroll, sit, burrow, sit, stroll, sit, sneak, sit, climb, sit, burrow, sit, hide, sit];

  function moveCrab(dt) {
    if (!steps.length) steps = story[scene++ % story.length]();
    const before = me.x;
    playing -= dt * 16.7;
    if (!me.held || playing > 0) { if (steps[0](dt)) steps.shift(); }   // it waits while the pointer is on it
    me.partly = me.seen < .82 && me.seen > .1 ? me.partly + dt * 16.7 : 0;
    const slope = me.ledge ? 0 : clamp(hillSlope(me.x), -.75, .75);
    me.angle += (slope - me.angle) * Math.min(1, .14 * dt);
    crab.classList.toggle('is-walking', Math.abs(me.x - before) > .05 && Math.abs(me.x - before) < 20);
    placeCrab();
  }

  // ---------- Shuttlecock: quadratic drag gives the steep drop a real one has ----------
  let shuttles = [];
  function strike() {
    if (calm.matches) return;
    crab.classList.remove('is-hitting'); void body.getBoundingClientRect(); crab.classList.add('is-hitting');
    setTimeout(() => crab.classList.remove('is-hitting'), 700);
    if (!me.ledge && me.k === FRONT) { steps = [sink(0), rest(700)]; playing = 600; }   // jumps out of the hill to hit
    const el = document.createElement('div');
    el.className = 'shuttle';
    el.innerHTML = '<svg viewBox="0 0 30 24"><path d="M9 7 29 1V23L9 17ZM10 10 28 7.500M10 14 28 16.500" fill="var(--page)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 6.500V17.500H7A5.500 5.500 0 0 1 7 6.500Z" fill="currentColor"/></svg>';
    hero.querySelector('.scene').append(el);
    const dir = me.x > W / 2 ? -1 : 1;
    const y = me.ledge ? me.ledge.y : lineY(me.k, me.x);
    shuttles.push({ el, x: me.x + 14, y: y - 30, vx: dir * (9 + Math.random() * 4), vy: -11 - Math.random() * 3 });
  }
  crab.addEventListener('pointerdown', event => event.preventDefault());   // a click should not leave a focus frame behind
  // Listens on the hero, because the introduction lies over the crab when it peeks over a link.
  hero.addEventListener('click', event => { if (crab.contains(event.target) || (me.held && !event.target.closest('a, button'))) strike(); });
  crab.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); strike(); } });

  function moveShuttles(dt) {
    shuttles = shuttles.filter(s => {
      const drag = .024 * Math.hypot(s.vx, s.vy);
      s.vx -= s.vx * drag * dt; s.vy += (.24 - s.vy * drag) * dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      const landed = s.y > groundY(clamp(s.x, 0, W)) - 5;
      s.el.style.transform = `translate(${(s.x - 7) * unit}px, ${(s.y - 6) * unit}px) rotate(${Math.atan2(s.vy, s.vx) * 57.3 + 180}deg)`;
      if (landed) { setTimeout(() => { s.el.style.opacity = 0; }, 1600); setTimeout(() => s.el.remove(), 2600); }
      return !landed;
    });
  }

  // ---------- Loop: runs only while the hero is on screen ----------
  let frame = 0, last = 0, onScreen = true, ready = false;
  function tick(now) {
    const dt = Math.min(3, (now - last) / 16.7); last = now;
    moveSnow(dt); draw();
    moveCrab(dt); moveShuttles(dt);
    frame = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(frame);
    if (ready && winter && onScreen && !calm.matches) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; run(); }).observe(hero);
  calm.addEventListener('change', () => { draw(); run(); });

  // The research figures also move only while they can be seen.
  const seen = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('is-seen', e.isIntersecting)), { threshold: .4 });
  document.querySelectorAll('.figure').forEach(f => seen.observe(f));

  function applyWinter() {
    winter = root.dataset.winter === 'on';
    canvas.hidden = !winter;
    me.held = false; hero.classList.remove('on-crab');
    crab.toggleAttribute('hidden', !winter);
    reading.toggleAttribute('hidden', !winter);
    shuttles.forEach(s => s.el.remove()); shuttles = [];
    me.partly = 0; scene = 0;
    crab.classList.remove('is-waving', 'is-hitting');
    moveTo(FRONT, W < 760 ? W * .62 : W / 2 + 200);
    me.dig = calm.matches ? .45 : 1.1;                         // the still picture shows the idea too
    steps = [sink(some()), rest(5200), sink(0), rest(600)];   // the first thing it does is peek out, box and all
    placeCrab();
    draw(); run();
  }
  document.addEventListener('winterchange', applyWinter);
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  document.fonts.load('72px Newsreader').finally(() => {
    layout();
    ready = true; applyWinter();
    let width = W;
    new ResizeObserver(() => {
      if (hero.clientWidth === width && Math.abs(hero.clientHeight - H * unit) < 1) return;
      width = hero.clientWidth; layout(); applyWinter();
    }).observe(hero);
  });
})();
