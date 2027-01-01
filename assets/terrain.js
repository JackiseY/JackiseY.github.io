/* (c) 2026-2027 Jingbo Yue. All rights reserved. https://jingboyue.com */
// Mountains shared by two drawings: the ridgeline on the homepage and the contour map in every footer.
// [offset from the page centre, height, half width, depth]. Low behind the text, high in the margins.
const peaks = [[-1180, 250, 250, 3], [-860, 190, 190, 6], [-640, 120, 150, 8], [-300, 34, 170, 5], [90, 72, 190, 3], [330, 58, 150, 7], [640, 135, 160, 7], [890, 235, 210, 4], [1230, 210, 260, 6]];

(() => {
  const map = document.querySelector('.contours');

  // Lines of equal height, traced with marching squares.
  function drawContours() {
    const unit = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;   // grows with the page
    const w = map.clientWidth / unit, h = map.clientHeight / unit, step = 7;
    map.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const narrow = w < 760 ? .5 : 1;
    const height = (x, y) => {
      const dx = (x - w / 2) / narrow, k = y / h * 12 - 1;
      let z = 0;
      for (const [px, top, width, depth] of peaks) z += top * Math.exp(-(((dx - px) / width / 1.15) ** 2)) * Math.exp(-(((k - depth) / 5) ** 2));
      return z + 16 * Math.sin(dx / 97 + k * .55) + 9 * Math.sin(dx / 41 - k * .9);
    };
    const cols = Math.ceil(w / step) + 1, rows = Math.ceil(h / step) + 1;
    const z = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => height(c * step, r * step)));
    const lines = ['', ''];
    for (let level = 0; level <= 260; level += 13) {
      let d = '';
      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols - 1; c++) {
          const corners = [[c, r], [c + 1, r], [c + 1, r + 1], [c, r + 1]];
          const cuts = [];                                    // where the level crosses this cell's edges
          for (let e = 0; e < 4; e++) {
            const [c1, r1] = corners[e], [c2, r2] = corners[(e + 1) % 4], a = z[r1][c1] - level, b = z[r2][c2] - level;
            if (a < 0 === b < 0) continue;
            const t = a / (a - b);
            cuts.push(`${((c1 + (c2 - c1) * t) * step).toFixed(1)} ${((r1 + (r2 - r1) * t) * step).toFixed(1)}`);
          }
          for (let e = 0; e < cuts.length; e += 2) d += `M${cuts[e]}L${cuts[e + 1]}`;
        }
      }
      lines[level % 65 ? 0 : 1] += d;                         // every fifth line is heavier, as on a map
    }
    map.querySelectorAll('path').forEach((path, i) => path.setAttribute('d', lines[i]));
  }

  new ResizeObserver(drawContours).observe(map);
})();
