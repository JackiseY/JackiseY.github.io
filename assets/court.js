// Footer rally: two crabs play badminton on a court drawn to scale (30 px per metre).
// The shuttle follows real flight: gravity plus quadratic drag with a terminal speed of 6.8 m/s.
(() => {
  const host = document.querySelector('.court');
  const PX = 30, WIDTH = 13.4 * PX, FLOOR = 142, LEFT = 24, NET_X = LEFT + WIDTH / 2, NET_TOP = FLOOR - 1.55 * PX;
  const G = 9.81, K = G / 6.8 ** 2;                            // drag per metre
  const HIT = 1.5, SMASH = 2.35;                              // contact heights in metres
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const rand = (a, b) => a + Math.random() * (b - a);

  const crab = `<g class="legs" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"><path class="leg a" d="M36 58L22 60L16 75"/><path class="leg b" d="M40 63L29 69L25 82"/><path class="leg b" d="M84 58L98 60L104 75"/><path class="leg a" d="M80 63L91 69L95 82"/></g>
    <path d="M34 50L21 42" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M22 44C12 44 7 36 10 27C13 30 15 32 18 33C18 29 20 26 23 24C29 29 30 40 22 44Z" fill="currentColor"/>
    <g class="arm"><g fill="none" stroke="var(--ink)" stroke-linecap="round"><path stroke-width="4" d="M106 20L113 -10"/><ellipse cx="118" cy="-30" rx="13.500" ry="19.500" transform="rotate(13 118 -30)" stroke-width="3.600"/><path stroke-width="1.200" d="M112 -47L106 -17M118.500 -49L111 -12M125 -47L118 -14M106 -38L130 -32M104 -30L130 -24M106 -21L126 -17"/></g><path d="M86 50L101 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M99 43C90 36 90 18 102 9C107 14 109 20 108 26C112 23 115 22 120 23C122 36 112 48 99 43Z" fill="currentColor"/></g>
    <path d="M50 36L48 24M70 36L72 24" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M28 51C28 37 42 31 60 31C78 31 92 37 92 51C92 64 78 70 60 70C42 70 28 64 28 51Z" fill="currentColor"/>
    <g class="eyes"><g fill="#fff" stroke="currentColor" stroke-width="2.600"><circle cx="46.500" cy="15" r="9.500"/><circle cx="73.500" cy="15" r="9.500"/></g><g class="pupils"><g fill="#16223a"><circle cx="46.500" cy="15" r="5.400"/><circle cx="73.500" cy="15" r="5.400"/></g><g fill="#fff"><circle cx="48.500" cy="12.800" r="1.900"/><circle cx="75.500" cy="12.800" r="1.900"/></g></g></g>`;

  // Court in shallow perspective: far edge y = FLOOR - 9, near edge y = FLOOR + 9.
  const line = (x, lean = (x - NET_X) * .045) => `M${x - lean} ${FLOOR - 9}L${x + lean} ${FLOOR + 9}`;
  const edge = (y, k) => `M${LEFT - (LEFT - NET_X) * .045 * k} ${y}H${LEFT + WIDTH - (LEFT + WIDTH - NET_X) * .045 * k}`;
  let mesh = '';
  for (let y = NET_TOP + 4; y < FLOOR - 20; y += 5) mesh += `M${NET_X - 3.500} ${y - 1}L${NET_X + 3.500} ${y + 1}`;
  host.innerHTML = `<svg viewBox="0 0 450 160" role="img" aria-label="Two small crabs playing badminton. Click one for a smash.">
    <path class="lines" d="${edge(FLOOR - 9, 1)}${edge(FLOOR + 9, -1)}${[0, .76, 4.72, 8.68, 12.64, 13.4].map(m => line(LEFT + m * PX)).join('')}"/>
    <text class="score" x="${NET_X}" y="14" text-anchor="middle"></text>
    <g class="player left"><g class="body">${crab}</g></g><g class="player right"><g class="body">${crab}</g></g>
    <path class="net" d="M${NET_X - 3.500} ${NET_TOP - 1}V${FLOOR - 7}M${NET_X + 3.500} ${NET_TOP + 1}V${FLOOR + 7}"/><path class="mesh" d="${mesh}"/><path class="tape" d="M${NET_X - 3.500} ${NET_TOP - 1}L${NET_X + 3.500} ${NET_TOP + 1}"/>
    <g class="birdie"><path class="feathers" d="M-2 -2.600L-11 -5.600V5.600L-2 2.600ZM-2 0H-11M-6.500 -4V4"/><path class="cork" d="M-2 -2.900V2.900H0A2.900 2.900 0 0 0 0 -2.900Z"/></g></svg>`;

  const scale = .42;                                           // crab drawing to court pixels
  const players = ['left', 'right'].map((name, side) => {
    const el = host.querySelector('.' + name);
    return { side, el, arm: el.querySelector('.arm'), pupils: el.querySelector('.pupils'), home: side ? 9.9 : 3.5, x: side ? 9.9 : 3.5, goal: side ? 9.9 : 3.5, jump: 0, swing: 1, points: 0 };
  });
  const birdie = host.querySelector('.birdie'), score = host.querySelector('.score');
  let shot = null, hitter = 0, pause = .8, wantSmash = false;

  // Fly a launch until it comes down to the given height. Returns the path, sampled every 1/60 s.
  function fly(x, y, angle, speed, endHeight) {
    let vx = Math.cos(angle) * speed, vy = Math.sin(angle) * speed;
    const path = [{ x, y, a: angle }];
    for (let i = 0; i < 400; i++) {
      for (let k = 0; k < 4; k++) {
        const drag = K * Math.hypot(vx, vy), dt = 1 / 240;
        vx -= vx * drag * dt; vy -= (G + vy * drag) * dt; x += vx * dt; y += vy * dt;
      }
      path.push({ x, y, a: Math.atan2(vy, vx) });
      if (vy < 0 && y <= endHeight) break;
    }
    return path;
  }

  // Find the speed that lands the shot at the target distance; raise the angle until it clears the net.
  function aim(from, height, target, kind, endHeight) {
    let degrees = { clear: rand(36, 43), drive: rand(20, 27), drop: rand(30, 38), smash: -9 }[kind];
    for (; degrees < 75; degrees += 2) {
      let slow = 1, fast = 110, path;
      for (let i = 0; i < 22; i++) {
        const speed = (slow + fast) / 2;
        path = fly(0, height, degrees * Math.PI / 180, speed, endHeight);
        if (path.at(-1).x < Math.abs(target - from)) slow = speed; else fast = speed;
      }
      const net = path.find(p => p.x >= Math.abs(6.7 - from));
      if (net && net.y > 1.68 && Math.abs(path.at(-1).x - Math.abs(target - from)) < .2) return path;
    }
  }

  function hit(from, height, kind) {
    const dir = hitter ? -1 : 1, other = players[1 - hitter];
    const depth = { clear: rand(4.6, 5.9), drive: rand(3, 4.6), drop: rand(1.5, 2.3), smash: rand(3.4, 5) }[kind];
    const reply = wantSmash || (kind === 'clear' && Math.random() < .4) ? 'smash' : null;
    const miss = !wantSmash && Math.random() < (kind === 'smash' ? .4 : .07);
    wantSmash = false;
    const contact = reply ? SMASH : HIT, end = miss ? .05 : contact;
    const path = aim(from, height, 6.7 + dir * depth, kind, end) || aim(from, height, 6.7 + dir * 4, 'clear', end);
    shot = { path: path.map(p => ({ x: from + dir * p.x, y: p.y, a: dir > 0 ? p.a : Math.PI - p.a })), t: 0, miss, reply, contact };
    // The receiver stands where its racket meets the shuttle; on a miss it arrives a step short.
    const land = shot.path.at(-1).x;
    other.goal = land + (other.side ? 1 : -1) + (miss ? (other.side ? 1 : -1) * .9 : 0);
    players[hitter].goal = players[hitter].home;
  }

  function serve() {
    const p = players[hitter];
    p.swing = 0;
    hit(p.x + (hitter ? -.8 : .8), 1, 'clear');
  }

  function place(p) {
    const beat = p.swing < 1 ? Math.sin(p.swing * Math.PI) : 0;
    const flip = p.side ? -1 : 1;
    p.el.setAttribute('transform', `translate(${LEFT + p.x * PX} ${FLOOR - p.jump * PX}) scale(${flip * scale} ${scale}) translate(-60 -84)`);
    p.arm.setAttribute('transform', `rotate(${-16 + beat * 62} 88 50)`);
  }

  function look(p, x, y) {
    const dx = (x - p.x) * (p.side ? -1 : 1), dy = .7 - y, d = Math.hypot(dx, dy) || 1;
    p.pupils.setAttribute('transform', `translate(${(dx / d * 3).toFixed(1)} ${(dy / d * 3).toFixed(1)})`);
  }

  function drawBirdie(at) {
    birdie.setAttribute('transform', `translate(${LEFT + at.x * PX} ${FLOOR - at.y * PX}) rotate(${-at.a * 57.3})`);
    players.forEach(p => look(p, at.x, at.y));
  }

  function step(dt) {
    for (const p of players) {
      const gap = p.goal - p.x, move = Math.min(Math.abs(gap), 5.2 * dt);
      p.x += Math.sign(gap) * move;
      p.el.classList.toggle('is-walking', move > .004);
      p.swing = Math.min(1, p.swing + dt * 3.4);
    }
    if (!shot) {
      pause -= dt;
      const p = players[hitter];
      drawBirdie({ x: p.x + (hitter ? -.8 : .8), y: 1, a: hitter ? Math.PI : 0 });
      if (pause <= 0 && Math.abs(p.goal - p.x) < .02) serve();
    } else {
      shot.t += dt * 60 * .82;                                 // slightly slower than life, easier to follow
      const last = shot.path.length - 1, i = Math.min(last, Math.floor(shot.t)), receiver = players[1 - hitter], left = (last - i) / 60;
      drawBirdie(shot.path[i]);
      if (!shot.miss) {
        if (left < .045 && receiver.swing >= 1) receiver.swing = 0;
        receiver.jump = shot.reply ? Math.max(0, 1 - Math.abs(left) / .32) * (SMASH - HIT) : 0;
      }
      if (i === last) {
        if (shot.miss) {
          players[hitter].points++;
          score.textContent = `${players[0].points} : ${players[1].points}`;
          players.forEach(p => { p.goal = p.home; });
          shot = null; pause = 1.5;
        } else {
          const at = shot.path[last], kind = shot.reply || ['clear', 'clear', 'drive', 'drop'][Math.floor(Math.random() * 4)];
          hitter = 1 - hitter;
          hit(at.x, at.y, kind);
        }
      }
    }
    for (const p of players) {
      if (p.jump > 0 && !(shot && shot.reply && p.side !== hitter)) p.jump = Math.max(0, p.jump - 3.4 * dt);
      place(p);
    }
  }

  let frame = 0, last = 0, seen = false;
  function tick(now) {
    step(Math.min(.05, (now - last) / 1000)); last = now;
    frame = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(frame);
    if (seen && !calm.matches) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  // Still picture for reduced motion: a clear at the top of its flight.
  score.textContent = '0 : 0';
  players.forEach(place);
  drawBirdie({ x: 5.4, y: 3.2, a: .5 });
  host.addEventListener('click', event => { if (event.target.closest('.player')) wantSmash = true; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(host);
  calm.addEventListener('change', run);
})();
