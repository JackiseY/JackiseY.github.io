/* (c) 2026-2027 Jingbo Yue. All rights reserved. https://jingboyue.com */
// Footer court: two crabs play badminton on a court drawn to scale (30 px per metre).
// Click a crab to annoy it. Drag the net up to confuse them both. The buttons beside the court run three
// short demos of the research questions on the homepage; the flight and the estimates come from flight.js.
(() => {
  const host = document.querySelector('.court'), panel = host.closest('.demo');
  panel.hidden = false;
  const PX = 30, FLOOR = 142, LEFT = 24, NET = 6.7, NET_X = LEFT + NET * PX, END = 13.4, NET_HEIGHT = 1.55;
  const G = flight.G;
  const HIT = 1.15, SMASH = 2, REACH = .76, SCALE = .32;       // contact heights and reach in metres; crab drawing to pixels
  const TOP = -14, TALL = 168;                                 // the drawing starts above 0 to leave room for high clears
  const WIND_UP = .28, TOSS = 2.9, AIR = Math.sqrt(8 * TOSS / G);   // seconds; height of a racket toss in metres; its time in the air
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const rand = (a, b) => a + Math.random() * (b - a);

  const crab = `<rect class="target" x="2" y="-52" width="134" height="140"/>
    <g class="legs" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"><path class="leg a" d="M36 58L22 60L16 75"/><path class="leg b" d="M40 63L29 69L25 82"/><path class="leg b" d="M84 58L98 60L104 75"/><path class="leg a" d="M80 63L91 69L95 82"/></g>
    <path d="M34 50L21 42" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M22 44C12 44 7 36 10 27C13 30 15 32 18 33C18 29 20 26 23 24C29 29 30 40 22 44Z" fill="currentColor"/>
    <g class="racket" fill="none" stroke="var(--ink)" stroke-linecap="round"><path stroke-width="4" d="M106 20L113 -10"/><ellipse cx="118" cy="-30" rx="13.500" ry="19.500" transform="rotate(13 118 -30)" stroke-width="3.600"/><path stroke-width="1.200" d="M112 -47L106 -17M118.500 -49L111 -12M125 -47L118 -14M106 -38L130 -32M104 -30L130 -24M106 -21L126 -17"/></g><g class="arm"><path d="M86 50L101 40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M99 43C90 36 90 18 102 9C107 14 109 20 108 26C112 23 115 22 120 23C122 36 112 48 99 43Z" fill="currentColor"/></g>
    <path d="M50 36L48 24M70 36L72 24" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M28 51C28 37 42 31 60 31C78 31 92 37 92 51C92 64 78 70 60 70C42 70 28 64 28 51Z" fill="currentColor"/>
    <g class="face" fill="none" stroke="#5e1a0f" stroke-width="3" stroke-linecap="round"><path class="smile" d="M53 53Q60 59 67 53"/><path class="frown" d="M52 59Q60 50 68 59"/><path class="oh" fill="#5e1a0f" d="M57 55a3 3.500 0 1 0 6 0a3 3.500 0 1 0 -6 0"/></g>
    <g class="eyes"><g fill="#fff" stroke="currentColor" stroke-width="2.600"><circle cx="46.500" cy="15" r="9.500"/><circle cx="73.500" cy="15" r="9.500"/></g><g class="pupils"><g fill="#16223a"><circle cx="46.500" cy="15" r="5.400"/><circle cx="73.500" cy="15" r="5.400"/></g><g fill="#fff"><circle cx="48.500" cy="12.800" r="1.900"/><circle cx="75.500" cy="12.800" r="1.900"/></g></g></g>
    <g class="brows" fill="currentColor" stroke="#5e1a0f" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"><path d="M36 2L58 12L50 2Z"/><path d="M84 2L62 12L70 2Z"/></g>
    <path class="joy" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" d="M38 18Q46.500 6 55 18M65 18Q73.500 6 82 18"/>`;
  // Floats above the head and is never mirrored.
  const bubble = '<g class="bubble"><path class="anger" d="M-2 -9Q-2 -2 -9 -2M2 -9Q2 -2 9 -2M-2 9Q-2 2 -9 2M2 9Q2 2 9 2"/><text text-anchor="middle" y="8"></text></g>';

  const side = x => (x - NET_X) * .045;                        // lean of the court lines towards the viewer
  const line = m => { const x = LEFT + m * PX; return `M${x - side(x)} ${FLOOR - 9}L${x + side(x)} ${FLOOR + 9}`; };
  const edge = (y, k) => `M${LEFT - side(LEFT) * k} ${y}H${LEFT + END * PX - side(LEFT + END * PX) * k}`;
  host.innerHTML = `<svg viewBox="0 ${TOP} 450 ${TALL}" role="img" aria-label="Two small crabs playing badminton">
    <path class="lines" d="${edge(FLOOR - 9, 1)}${edge(FLOOR + 9, -1)}${[0, .76, 4.72, 8.68, 12.64, END].map(line).join('')}"/>
    <text class="score" x="2" y="${FLOOR + 7}" text-anchor="end">0</text><text class="score" x="448" y="${FLOOR + 7}">0</text>
    <g class="player left"><g class="body">${crab}</g></g><g class="player right"><g class="body">${crab}</g></g>
    <g class="net"><path class="post"/><path class="mesh"/><path class="tape"/><rect class="target" x="${NET_X - 16}" width="32"><title>Lift the net</title></rect></g>
    ${bubble}${bubble}
    <g class="birdie"><path class="feathers" d="M-2 -3.200L-13 -6.800V6.800L-2 3.200ZM-2 0H-13M-7.500 -5V5"/><path class="cork" d="M-2 -3.500V3.500H0A3.500 3.500 0 0 0 0 -3.500Z"/></g><g class="overlay"></g></svg>`;

  const svg = host.firstElementChild, $ = q => svg.querySelector(q), bubbles = svg.querySelectorAll('.bubble');
  const players = ['left', 'right'].map((name, i) => {
    const el = $('.' + name), home = i ? 9.9 : 3.5;
    return { i, el, arm: el.querySelector('.arm'), racket: el.querySelector('.racket'), pupils: el.querySelector('.pupils'), bubble: bubbles[i], home, x: home, goal: home, jump: 0, swing: 1, points: 0, mood: '', moodLeft: 0, rage: false, pokes: 0, pokedAt: 0, toss: null, turns: 0 };
  });
  const birdie = $('.birdie'), scores = svg.querySelectorAll('.score');
  const net = { height: NET_HEIGHT, speed: 0, held: false };
  let shot = null, hitter = 0, pause = .8, bird = { x: 4.3, y: 1, a: 0 };

  function feel(p, mood, seconds, text = '') {
    p.mood = p.el.dataset.mood = p.bubble.dataset.mood = mood;
    p.moodLeft = seconds;
    p.bubble.querySelector('text').textContent = text;
  }

  // ---------- Shots ----------
  const fly = (height, angle, speed, end) => flight.trace([0, height, Math.cos(angle) * speed, Math.sin(angle) * speed], end);

  // Find the speed that reaches the target distance; raise the angle until the shot clears the net.
  function aim(height, distance, toNet, kind, endHeight) {
    let degrees = { clear: rand(33, 40), drive: rand(20, 26), drop: rand(28, 36), smash: -9 }[kind];
    for (; degrees < 75; degrees += 2) {
      let slow = 1, fast = 110, path;
      for (let i = 0; i < 22; i++) {
        const speed = (slow + fast) / 2;
        path = fly(height, degrees * Math.PI / 180, speed, endHeight);
        if (path.at(-1).x < distance) slow = speed; else fast = speed;
      }
      const over = path.find(p => p.x >= toNet);
      if (over && over.y > 1.7 && Math.abs(path.at(-1).x - distance) < .2) return path;
    }
  }

  function hit(from, height, kind) {
    const dir = hitter ? -1 : 1, other = players[1 - hitter];
    const depth = { clear: rand(4.6, 5.7), drive: rand(3, 4.6), drop: rand(1.5, 2.3), smash: rand(3.4, 5) }[kind];
    const sulking = other.mood === 'sulk';
    const reply = !sulking && (other.rage || (kind === 'clear' && Math.random() < .35)) ? 'smash' : null;
    const miss = sulking || (!other.rage && Math.random() < (kind === 'smash' ? .4 : .1));
    other.rage = false;
    const end = miss ? .05 : reply ? SMASH : HIT, toNet = Math.abs(NET - from);
    const path = aim(height, toNet + depth, toNet, kind, end) || aim(height, toNet + 4, toNet, 'clear', end);
    shot = { path: path.map(p => ({ x: from + dir * p.x, y: p.y, a: dir > 0 ? p.a : Math.PI - p.a })), t: 0, miss, reply };
    // The receiver stands where its racket meets the shuttle. On a miss it is a step short; a sulking crab stays put.
    const away = other.i ? 1 : -1;
    if (!sulking) other.goal = shot.path.at(-1).x + away * (miss ? 1.7 : REACH);
    players[hitter].goal = players[hitter].home;
  }

  function point() {
    const winner = players[hitter], loser = players[1 - hitter];
    winner.points++;
    scores[hitter].textContent = winner.points;
    winner.toss = 0; winner.turns = Math.floor(rand(2, 5));
    feel(winner, 'toss', 9);
    feel(loser, 'sad', 2.4, '…');
    players.forEach(p => { p.goal = p.home; });
    shot = null; pause = 1.5;
  }

  // The winner throws its racket up, watches it spin and catches it after a whole number of turns.
  const air = p => p.toss === null ? 0 : Math.min(AIR, Math.max(0, p.toss - WIND_UP));
  const tossHeight = p => G * air(p) * (AIR - air(p)) / 2;
  function celebrate(p, dt) {
    const before = air(p);
    p.toss += dt;
    if (before < AIR && air(p) === AIR && p.mood === 'toss') feel(p, 'happy', 1.4, '♪');
    if (p.toss > WIND_UP + AIR + .3) p.toss = null;
  }

  // ---------- Playing with them ----------
  function poke(p) {
    if (p.toss !== null) return;
    const now = performance.now();
    p.pokes = now - p.pokedAt < 6000 ? p.pokes + 1 : 1;
    p.pokedAt = now;
    if (p.pokes >= 3) { p.pokes = 0; p.rage = false; feel(p, 'sulk', 6, '…'); }   // third time: turns its back and stops playing
    else { p.rage = true; feel(p, 'angry', 2.6); }                                 // its next stroke is a smash
  }
  players.forEach(p => p.el.addEventListener('click', () => { if (!calm.matches) poke(p); }));

  const metres = event => (FLOOR - TOP - (event.clientY - svg.getBoundingClientRect().top) * TALL / svg.clientHeight) / PX;
  const grip = $('.net .target');
  let offset = 0;
  grip.addEventListener('pointerdown', event => {
    event.preventDefault();
    grip.setPointerCapture(event.pointerId);
    net.held = true; offset = net.height - metres(event);
  });
  grip.addEventListener('pointermove', event => {
    if (net.held) { net.height = Math.min(4.3, Math.max(.9, metres(event) + offset)); net.speed = 0; drawNet(); }
  });
  const letGo = () => { net.held = false; };
  grip.addEventListener('pointerup', letGo);
  grip.addEventListener('pointercancel', letGo);

  function stepNet(dt) {
    if (!net.held) {                                          // springs back and wobbles
      net.speed += (-170 * (net.height - NET_HEIGHT) - 9 * net.speed) * dt;
      net.height += net.speed * dt;
    }
    drawNet();
    const odd = net.held && Math.abs(net.height - NET_HEIGHT) > .35;
    for (const p of players) {
      if (odd && p.mood !== 'puzzled' && p.mood !== 'sulk') feel(p, 'puzzled', 1, '?');
      if (odd && p.mood === 'puzzled') p.moodLeft = 1;
    }
    return odd;
  }

  // ---------- Drawing ----------
  function drawNet() {
    const top = FLOOR - net.height * PX, a = NET_X - 3.5, b = NET_X + 3.5;
    let mesh = '';
    for (let y = top + 4; y < top + 26; y += 5) mesh += `M${a} ${y - 1}L${b} ${y + 1}`;
    $('.post').setAttribute('d', `M${a} ${top - 1}V${FLOOR - 7}M${b} ${top + 1}V${FLOOR + 7}`);
    $('.mesh').setAttribute('d', mesh);
    $('.tape').setAttribute('d', `M${a} ${top - 1}L${b} ${top + 1}`);
    grip.setAttribute('y', top - 12); grip.setAttribute('height', FLOOR - top + 20);
  }

  function place(p, watch) {
    const beat = p.swing < 1 ? Math.sin(p.swing * Math.PI) : 0, flip = (p.i ? -1 : 1) * (p.mood === 'sulk' ? -1 : 1);
    const x = LEFT + p.x * PX, y = FLOOR - p.jump * PX;
    p.el.setAttribute('transform', `translate(${x} ${y}) scale(${flip * SCALE} ${SCALE}) translate(-60 -84)`);
    const dip = p.toss === null ? 0 : p.toss < WIND_UP ? 36 * Math.sin(p.toss / WIND_UP * Math.PI) : Math.max(0, 20 * Math.sin((p.toss - WIND_UP - AIR) / .3 * Math.PI)) * (air(p) === AIR);
    const arm = `rotate(${(p.mood === 'sulk' ? 60 : -16) + beat * 62 + dip} 88 50)`;
    p.arm.setAttribute('transform', arm);
    p.racket.setAttribute('transform', `translate(0 ${-tossHeight(p) * PX / SCALE}) ${arm} rotate(${-360 * p.turns * air(p) / AIR} 113 -12)`);   // spins about its balance point
    p.bubble.setAttribute('transform', `translate(${x + (p.i ? 12 : -12)} ${y - 40})`);   // on the side without the racket
    const dx = (watch.x - p.x) * flip, dy = .7 - watch.y, d = Math.hypot(dx, dy) || 1;
    p.pupils.setAttribute('transform', `translate(${(dx / d * 3).toFixed(1)} ${(dy / d * 3).toFixed(1)})`);
  }

  function draw(watch = bird) {
    const thrower = players.find(p => air(p) > 0 && air(p) < AIR);
    if (thrower) watch = { x: thrower.x + (thrower.i ? -.4 : .4), y: 1 + tossHeight(thrower) };
    birdie.setAttribute('transform', `translate(${LEFT + bird.x * PX} ${FLOOR - bird.y * PX}) rotate(${-bird.a * 57.3})`);
    players.forEach(p => place(p, watch));
  }

  // ---------- Play ----------
  function step(dt) {
    const odd = stepNet(dt);
    for (const p of players) {
      const gap = p.goal - p.x, move = odd ? 0 : Math.min(Math.abs(gap), 5.2 * dt);
      p.x += Math.sign(gap) * move;
      p.el.classList.toggle('is-walking', move > .004);
      p.swing = Math.min(1, p.swing + dt * 3.4);
      if (p.toss !== null && Math.abs(p.goal - p.x) < .02) celebrate(p, dt);
      if (p.mood && (p.moodLeft -= dt) <= 0) feel(p, '', 0);
    }
    if (demo) stepDemo(dt);
    else if (shot && shot.dropped) {                               // stopped by the net: falls where it is, no point
      shot.fall += G * dt * .6;
      bird = { x: bird.x, y: Math.max(.05, bird.y - shot.fall * dt), a: -Math.PI / 2 };
      if (bird.y <= .05 && !odd) { players.forEach(p => { p.goal = p.home; }); shot = null; pause = 1.2; }
    } else if (shot) {
      const last = shot.path.length - 1, old = bird;
      shot.t += dt * 60 * .8;                                  // slightly slower than life, easier to follow
      const i = Math.min(last, Math.floor(shot.t)), receiver = players[1 - hitter], left = (last - i) / 60;
      bird = shot.path[i];
      if ((old.x - NET) * (bird.x - NET) <= 0 && old.x !== bird.x && bird.y < net.height) {
        bird = { ...bird, x: NET - (hitter ? -.25 : .25) };
        shot = { dropped: true, fall: 0 };
        receiver.jump = 0;
      } else {
        if (!shot.miss) {
          if (left < .045 && receiver.swing >= 1) receiver.swing = 0;
          receiver.jump = shot.reply ? Math.max(0, 1 - Math.abs(left) / .32) * (SMASH - HIT) : 0;
        }
        if (i === last) {
          if (shot.miss) point();
          else {
            const kind = shot.reply || ['clear', 'clear', 'drive', 'drop'][Math.floor(Math.random() * 4)];
            hitter = 1 - hitter;
            hit(bird.x, bird.y, kind);
          }
        }
      }
    } else if (players[hitter].toss === null) {
      const p = players[hitter];
      bird = { x: p.x + (hitter ? -REACH : REACH), y: .85, a: hitter ? Math.PI : 0 };
      const ready = !odd && p.mood !== 'sulk' && Math.abs(p.goal - p.x) < .02;
      if (ready && (pause -= dt) <= 0) { p.swing = 0; hit(bird.x, .85, 'clear'); }
    }
    for (const p of players) {
      if (p.mood === 'happy') p.jump = Math.abs(Math.sin(p.moodLeft * 7)) * .35;
      else if (p.jump > 0 && !(shot && shot.reply && p.i !== hitter)) p.jump = Math.max(0, p.jump - 3.4 * dt);
    }
    draw(odd ? { x: NET, y: net.height } : bird);
  }

  // ---------- Demos ----------
  const overlay = $('.overlay'), buttons = [...panel.querySelectorAll('[data-demo]')], ask = panel.querySelector('.your-call');
  const note = panel.querySelector('.demo-note span'), links = panel.querySelectorAll('.demo-note a');
  const SCREEN = [7.8, 11.2];                                   // the part of the court where the view is blocked, in metres
  const X = x => LEFT + x * PX, Y = y => FLOOR - y * PX;
  const pen = document.createElement('canvas').getContext('2d');
  let demo = null, queue = [], size = 13;

  const about = { predict: 'space', hide: 'space', check: 'evidence' };
  function say(text, topic) {
    note.textContent = text;
    links.forEach(link => { link.hidden = link.dataset.about !== topic; });
  }
  const opening = {
    predict: 'Each dot is a blurry sighting. The court, 13.40 m long, sets the scale, and the range tightens as evidence arrives.',
    hide: 'Part of the flight is never seen. The estimate carries on behind the screen and says how sure it is.',
    check: 'Call the shot before the model does. Only calls below 95% confidence get a second look.',
  };

  // Alternate examples from the same model. The separate accuracy trial is unfiltered.
  let showReview = true;
  function example() {
    let shot = flight.lineShot();
    for (let i = 0; i < 100 && shot.review !== showReview; i++) shot = flight.lineShot();
    return shot;
  }

  function start(kind) {
    size = host.clientWidth < 400 ? 16 : 13;
    pen.font = `600 ${size}px 'DM Sans', sans-serif`;
    const line = kind === 'check' ? example() : null;
    const target = line ? END - line.truth : rand(11.6, 13);
    const path = aim(.85, 8.6, 2.5, 'clear', 0), [p, q] = path.slice(-2);
    const from = target - (p.x + (q.x - p.x) * p.y / (p.y - q.y));   // shifts the shot so that it lands on the target
    demo = { kind, target, line, stage: 'ready', t: 0, i: 0, path: path.map(o => ({ ...o, x: o.x + from })), seen: [], hidden: 0 };
    shot = null; hitter = 0;
    players.forEach(p => { feel(p, '', 0); p.toss = null; p.goal = p.home; });
    players[0].goal = from - REACH;
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.demo === kind));
    svg.classList.add('is-demo');
    ask.hidden = true;
    say(opening[kind], about[kind]);
  }
  function stop() {
    demo = null; queue = []; ask.hidden = true;
    overlay.textContent = '';
    svg.classList.remove('is-demo');
    buttons.forEach(b => b.setAttribute('aria-pressed', false));
  }

  const metre = v => `${v.toFixed(2)} m`;
  const call = distance => distance >= 0 ? 'IN' : 'OUT';
  const confidence = look => look.sure > .99 ? 'over 99%' : `${Math.floor(look.sure * 100)}%`;
  function margin(distance) {
    const cm = Math.abs(distance) * 100;
    return `${call(distance)} by ${cm < 1 ? 'under 1' : cm.toFixed(1)} cm`;
  }
  function report() {
    const d = demo;
    if (d.kind === 'check') {
      const r = flight.trial(), percent = v => `${Math.round(v * 100)}%`;
      const first = `First look · ${call(d.line.first.d)} (${confidence(d.line.first)} confidence).`;
      const decision = d.two ? `Verified estimate · ${margin(d.two.d)}.` : 'No review needed.';
      say(`${d.call ? `You chose ${d.call}. ` : ''}${first} ${decision} Ground truth · ${margin(d.line.truth)}.`, 'evidence');
      const stats = document.createElement('span');
      stats.className = 'trial';
      stats.textContent = `Separate simulation · 1,000 shots · ${percent(r.again)} reviewed. Accuracy went from ${percent(r.once)} to ${percent(r.final)}.`;
      note.append(stats);
    } else {
      const part = d.kind === 'hide' ? `${Math.round((1 - d.hidden / d.path.length) * 100)}% of the flight was visible. ` : '';
      say(`${part}First estimate: ${d.first.x.toFixed(2)} ± ${metre(2 * d.first.sd)}. Last: ${d.now.x.toFixed(2)} ± ${metre(2 * d.now.sd)}. It landed at ${metre(d.target)}. (± gives an approximate 95% interval.)`, 'space');
    }
  }

  const isHidden = p => demo.kind === 'hide' && p.x > SCREEN[0] && p.x < SCREEN[1];
  function stepDemo(dt) {
    const d = demo, [hitterCrab, judge] = players;
    d.t += dt;
    if (d.stage === 'ready') {
      bird = { x: hitterCrab.x + REACH, y: .85, a: 0 };
      if (Math.abs(hitterCrab.goal - hitterCrab.x) < .02 && d.t > .9) { d.stage = 'flight'; hitterCrab.swing = 0; }
    } else if (d.stage === 'flight') {
      const before = Math.floor(d.i);
      d.i = Math.min(d.path.length - 1, d.i + dt * 60 * (d.kind === 'check' ? .8 : .42));
      bird = d.path[Math.floor(d.i)];
      for (let i = before + 1; i <= d.i; i++) {
        if (isHidden(d.path[i])) { d.hidden++; continue; }
        if (d.kind === 'check' || i % 2) continue;             // the camera sees the shuttle every second sample
        d.seen.push(flight.sight(d.path, i));
        if (d.seen.length < 5) continue;
        d.now = flight.estimate(d.seen, d.now && d.now.state);
        d.now.path = flight.trace(d.now.state, 0);
        d.first ||= d.now;
      }
      if (d.i === d.path.length - 1) { d.stage = 'down'; d.t = 0;
        if (d.kind === 'check') {
          feel(judge, 'puzzled', 2.4, '?');
          ask.hidden = calm.matches;
        } else report(); }
    } else if (d.kind === 'check') {
      if (d.stage === 'down') {                                // the visitor calls it first; nobody has to
        if (d.t > (calm.matches ? 0 : 7)) reveal();
      } else if (d.t > 2.8 && !d.told) { d.told = true; report(); }
      else if (d.t > 11) finish();
    } else if (d.t > 7) finish();
    drawDemo();
  }
  function reveal(mine) {
    ask.hidden = true;
    if (demo.line.review) demo.two = flight.secondLook(demo.line.truth);
    showReview = !demo.line.review;
    Object.assign(demo, { stage: 'reveal', t: 0, call: mine });
  }
  ask.addEventListener('click', event => { if (event.target.value) reveal(event.target.value); });
  function finish() {
    const out = demo.target > END;
    if (queue.length) return start(queue.shift());
    stop();
    hitter = out ? 1 : 0;
    point();
  }

  function chip(x, y, text, colour, right) {                   // a filled label, kept inside the drawing
    const w = pen.measureText(text).width + 12, h = size + 6, left = Math.max(0, Math.min(450 - w, right ? x - w : x));
    return `<rect class="${colour}" x="${left}" y="${y}" width="${w}" height="${h}"/><text x="${left + 6}" y="${y + size + .5}" font-size="${size}">${text}</text>`;
  }

  function drawDemo() {
    const d = demo;
    if (!d) return;
    let out = '';
    if (d.kind === 'check') {
      if (d.stage === 'down' || d.stage === 'reveal') {
        const x = X(d.target);
        out += `<rect class="box" x="${x - 15}" y="${FLOOR - 22}" width="30" height="28"/>`;
        if (d.stage === 'reveal' && d.t < 2) out += `<path class="ray" d="M${x} ${FLOOR - 22}V${FLOOR - 62}"/>` + chip(x + 15, FLOOR - 62 - size - 6, `First look · ${call(d.line.first.d)} · ${confidence(d.line.first)}`, 'blue', true);
        else if (d.stage === 'reveal' && !d.two) {
          out += chip(x, 28, `${call(d.line.first.d)} · ${confidence(d.line.first)} · No review needed`, 'blue', true);
          if (d.told) out += chip(x, 34 + size, `Ground truth · ${margin(d.line.truth)}`, 'gold', true);
        } else if (d.stage === 'reveal') {
          // Keep the true landing and the entire 4 cm line inside the lens.
          const cm = Math.min(2.4, 32 / (Math.abs(d.line.truth) * 100 + 4));
          const cx = 372, cy = 36, line = cx + d.line.truth * 100 * cm;
          out += `<path class="ray" d="M${x - 15} ${FLOOR - 22}L${cx - 36} ${cy + 20}M${x + 15} ${FLOOR - 22}L${cx + 39} ${cy + 14}"/><circle class="lens" cx="${cx}" cy="${cy}" r="42"/>
            <path class="floor" d="M${cx - 38} ${cy + 15}H${cx + 38}"/><path class="paint" d="M${line - 4 * cm} ${cy + 15}H${line}"/>
            <g transform="translate(${cx} ${cy + 12}) rotate(72) translate(-3.5 0)"><path class="feathers" d="M-2 -3.2L-13 -6.8V6.8L-2 3.2ZM-2 0H-13M-7.5 -5V5"/><path class="cork" d="M-2 -3.5V3.5H0A3.5 3.5 0 0 0 0 -3.5Z"/></g>
            <path class="gap" d="M${cx} ${cy + 20}v8M${line} ${cy + 20}v8M${cx} ${cy + 24}H${line}"/>`;
          out += chip(cx - 48, cy - 30, `Verified estimate · ${margin(d.two.d)}`, 'blue', true);
          if (d.told) out += chip(cx - 48, cy - 18 + size, `Ground truth · ${margin(d.line.truth)}`, 'gold', true);
        }
      }
    } else {
      if (d.kind === 'hide') {
        const [a, b] = SCREEN.map(X);
        out += `<rect class="screen" x="${a}" y="${TOP}" width="${b - a}" height="102"/><text class="blocked" x="${(a + b) / 2}" y="${TOP + 94}" text-anchor="middle" font-size="${size}">view blocked</text>`;
      }
      if (!d.now) out += `<path class="scale" d="M${LEFT} ${FLOOR + 15}v8M${X(END)} ${FLOOR + 15}v8M${LEFT} ${FLOOR + 19}H${X(END)}"/>` + chip(X(END / 2) - 30, FLOOR + 19 - size / 2 - 3, '13.40 m', 'gold');
      out += d.seen.map(p => `<circle class="seen" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="2"/>`).join('');
      if (d.now) {
        const i = Math.floor(d.i), rest = d.now.path.slice(i), down = d.stage === 'down', hidden = !down && isHidden(bird);
        if (!down) out += `<path class="guess" d="${rest.map((p, n) => `${n ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('')}"/>`;
        out += `<ellipse class="range" cx="${X(d.now.x)}" cy="${FLOOR}" rx="${Math.max(3, 2 * d.now.sd * PX)}" ry="5"/>`;
        if (down) out += `<path class="landed" d="M${X(d.target) - 4} ${FLOOR - 4}l8 8m0 -8l-8 8"/>`;
        else if (rest.length > 1) {
          const [p, q] = rest, x = X(p.x), y = Y(p.y), speed = Math.hypot(q.x - p.x, q.y - p.y) * 60;
          out += `<rect class="box${hidden ? ' unseen' : ''}" x="${x - 17}" y="${y - 12}" width="28" height="24"/>` + chip(x - 17, y - 12 - size - 6, hidden ? 'hidden, estimated' : d.hidden && p.x < SCREEN[1] + .6 ? 'recovered' : `shuttle, ${speed.toFixed(0)} m/s`, 'blue');
        }
        out += chip(X(d.now.x) + 40, FLOOR + 12, `${down ? 'estimated' : 'lands at'} ${d.now.x.toFixed(1)} ± ${(2 * d.now.sd).toFixed(1)} m`, 'gold', true);
      }
    }
    overlay.innerHTML = out;
  }

  const all = ['predict', 'hide', 'check'];
  function play(kinds) {
    queue = kinds.slice(1);
    start(kinds[0]);
    if (!calm.matches) return;
    queue = [];                                               // no motion: work out the result and show it
    while (!(demo.told || (demo.kind !== 'check' && demo.stage === 'down'))) step(1 / 60);
  }
  buttons.forEach(b => b.addEventListener('click', () => play([b.dataset.demo])));
  document.querySelectorAll('a[href$="#demo"]').forEach(a => a.addEventListener('click', () => { toured = true; play(all); }));
  // On the homepage the three demos run once by themselves when the court first comes into view.
  let toured = !document.querySelector('.hero');
  new IntersectionObserver(([e]) => {
    if (toured || !e.isIntersecting || calm.matches) return;
    toured = true; play(all);
  }, { threshold: .8 }).observe(host);

  // ---------- Loop: only while the court is on screen ----------
  let frame = 0, last = 0, seen = false;
  function tick(now) {
    step(Math.min(.05, (now - last) / 1000)); last = now;
    frame = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(frame);
    if (seen && !calm.matches) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  drawNet(); draw();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(panel.parentElement);
  calm.addEventListener('change', run);
  run();
})();
