/* (c) 2026-2027 Jingbo Yue. All rights reserved. https://jingboyue.com */
// Shuttle flight (gravity plus quadratic drag, terminal speed 6.8 m/s) and the small estimator behind the footer demo.
// Everything is in metres and seconds; a path has one sample every 1/60 s.
const flight = (() => {
  const G = 9.81, K = G / 6.8 ** 2;                            // K: drag per metre
  const NOISE = .3;                                            // error of one sighting, one standard deviation
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

  // Follow a state [x, y, vx, vy] until it comes down to a height, or for a number of samples.
  function trace([x, y, vx, vy], end, samples = 400) {
    const path = [{ x, y, a: Math.atan2(vy, vx) }];
    for (let i = 0; i < samples; i++) {
      for (let k = 0; k < 4; k++) {
        const drag = K * Math.hypot(vx, vy), dt = 1 / 240;
        vx -= vx * drag * dt; vy -= (G + vy * drag) * dt; x += vx * dt; y += vy * dt;
      }
      path.push({ x, y, a: Math.atan2(vy, vx) });
      if (vy < 0 && y <= end) break;
    }
    return path;
  }

  // Where a state meets the floor, interpolated between the last two samples.
  function landing(state) {
    const [a, b] = trace(state, 0).slice(-2);
    return a.x + (b.x - a.x) * a.y / (a.y - b.y);
  }

  function solve(A, b) {                                       // Gaussian elimination for a small system
    const M = A.map((row, i) => [...row, b[i]]), n = b.length;
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) {
        if (r === c) continue;
        const f = M[r][c] / M[c][c];
        for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
      }
    }
    return M.map((row, i) => row[n] / row[i]);
  }

  const nudge = (state, j) => state.map((v, i) => i === j ? v + 1e-4 : v);

  // Least-squares fit of the launch state to noisy sightings { i, x, y }, where i is the sample number.
  // Returns the state, the landing point and its standard deviation.
  function estimate(seen, guess) {
    const last = seen.at(-1).i, [p, q] = [seen[0], seen[Math.min(4, seen.length - 1)]], T = (q.i - p.i) / 60;
    let state = guess || [p.x, p.y, (q.x - p.x) / T, (q.y - p.y) / T + G * T / 2];
    const points = s => { const path = trace(s, -99, last); return seen.flatMap(o => [path[o.i].x, path[o.i].y]); };
    const target = seen.flatMap(o => [o.x, o.y]);
    const cost = at => at.reduce((sum, v, n) => sum + (target[n] - v) ** 2, 0);
    let now = points(state), N, damping = 1e-3;
    for (let round = 0; round < 12; round++) {
      const J = state.map((_, j) => points(nudge(state, j)).map((v, n) => (v - now[n]) / 1e-4));
      const g = J.map(col => col.reduce((sum, v, n) => sum + v * (target[n] - now[n]), 0));
      N = J.map(a => J.map(b => a.reduce((sum, v, n) => sum + v * b[n], 0)));
      const next = solve(N.map((row, r) => row.map((v, c) => r === c ? v * (1 + damping) : v)), g).map((d, i) => state[i] + d);
      const then = points(next), better = cost(now) - cost(then);
      if (better >= 0) { state = next; now = then; damping /= 10; if (better < 1e-9) break; } else damping *= 10;
    }
    const x = landing(state), slope = state.map((_, j) => (landing(nudge(state, j)) - x) / 1e-4);
    const sd = NOISE * Math.sqrt(solve(N, slope).reduce((sum, v, i) => sum + v * slope[i], 0));
    return { state, x, sd };
  }

  // ---------- Line calls ----------
  // A look measures the distance inside the line (negative is out). Looking closer makes the error smaller.
  const FIRST = .06, SECOND = .008, SURE = .95, WITHIN = .30;
  function look(distance, error) {
    const d = distance + gauss() * error, z = Math.abs(d) / error, t = 1 / (1 + .2316419 * z);
    const tail = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return { d, sure: 1 - tail };                              // confidence from the measurement noise model
  }
  const firstLook = distance => look(distance, FIRST), secondLook = distance => look(distance, SECOND);

  function lineShot(within = WITHIN) {
    const truth = (Math.random() * 2 - 1) * within;
    const first = firstLook(truth);
    return { truth, first, review: first.sure < SURE };
  }

  // Play many close calls: how often one look is right, how often it asks for a second, and the result with it.
  function trial(calls = 1000, within = WITHIN) {
    let once = 0, again = 0, final = 0;
    for (let n = 0; n < calls; n++) {
      const { truth, first, review } = lineShot(within);
      const call = review ? secondLook(truth) : first;
      once += (first.d >= 0) === (truth >= 0); again += review; final += (call.d >= 0) === (truth >= 0);
    }
    return { calls, once: once / calls, again: again / calls, final: final / calls };
  }

  const sight = (path, i) => ({ i, x: path[i].x + gauss() * NOISE, y: path[i].y + gauss() * NOISE });
  return { G, SURE, trace, landing, estimate, sight, firstLook, secondLook, lineShot, trial };
})();
