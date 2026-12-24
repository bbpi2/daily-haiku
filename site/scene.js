// The drawings behind the poem: a still scene for spring, autumn and winter, and a swaying wind chime for summer.
// Ported from the "Season themes" design.

export const THEMES = {
  spring: { fall: 'petal', count: 12,
    light: { wall: '#f7efee', ink: '#2c2229', soft: '#4d4148', accent: '#a03458', disc: '#ffffff', discA: 0.8, land: ['#f1e4e4', '#ecdcdd'], bark: '#a08a8c', bloom: ['#e5a9b8', '#f0c6cf'], fall: ['#e5a9b8', '#edbcc7'] },
    dark: { wall: '#2b2733', ink: '#f5f1ee', soft: '#dcd5da', accent: '#f3b3c4', disc: '#e9dfe6', discA: 0.1, land: ['#272330', '#231f2b'], bark: '#17141d', bloom: ['#5f4557', '#75546a'], fall: ['#8a6379', '#75546a'] } },
  // Summer is a wind chime in high sun: a warm wall, turquoise glass, and the soft shadow of leaves.
  summer: { count: 0,
    light: { wall: '#fdf3cd', sky: 'linear-gradient(180deg, #fdeeb8 0%, #fdf7e2 100%)', ink: '#3a2d12', soft: '#5b4a26', accent: '#0d5c68', moon: 'rgba(255,255,255,0.8)', shade: '#8a7a2c', glass: '#1f8f9e', paper: '#e07b39', far: 0.17, near: 0.5 },
    dark: { wall: '#1f3651', sky: 'linear-gradient(180deg, #182d49 0%, #263f5a 100%)', ink: '#fbf4e0', soft: '#e6dfcc', accent: '#b4ecec', moon: 'rgba(255,220,130,0.21)', shade: '#060f1c', glass: '#7fd0d2', paper: '#f5b36a', far: 0.34, near: 0.52 } },
  autumn: { fall: 'maple', count: 5,
    light: { wall: '#f6f0e5', ink: '#2d231d', soft: '#51443b', accent: '#a03a1e', disc: '#fffdf6', discA: 0.95, land: ['#efe4d3', '#e9dbc6'], bark: '#a48e7d', bloom: ['#d99670', '#cf7d58'], fall: ['#d99670', '#cf7d58'] },
    dark: { wall: '#2e2623', ink: '#f7f0e6', soft: '#e0d5ca', accent: '#f2b48c', disc: '#f3e3c8', discA: 0.13, land: ['#29211f', '#241d1b'], bark: '#181210', bloom: ['#6a4031', '#7d4b37'], fall: ['#8f573f', '#7d4b37'] } },
  winter: { fall: 'dot', count: 40,
    light: { wall: '#ecf0f3', ink: '#20282f', soft: '#404b54', accent: '#2f5a88', disc: '#ffffff', discA: 0.85, land: ['#e1e8ed', '#f6f8f9'], bark: '#a3b2be', bloom: ['#b3c0ca', '#c6d0d8'], fall: ['#ffffff', '#ffffff'] },
    dark: { wall: '#252d39', ink: '#f2f4f6', soft: '#d5dbe2', accent: '#a9cbee', disc: '#dfe8f2', discA: 0.1, land: ['#212833', '#2b3441'], bark: '#161b23', bloom: ['#1b212b', '#1f2631'], fall: ['#9fb0c2', '#8798ab'] } }
};

const MAPLE = [[-2.35, 0.45], [-1.55, 0.78], [-0.76, 0.95], [0, 1.08], [0.76, 0.95], [1.55, 0.78], [2.35, 0.45]];
function alpha(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function rng(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

function makeShapes() {
  const blade = new Path2D(); blade.moveTo(0, 0); blade.quadraticCurveTo(0.3, -0.13, 1, 0); blade.quadraticCurveTo(0.3, 0.13, 0, 0);
  const maple = new Path2D(); maple.moveTo(-0.6, 0.03); maple.lineTo(-0.1, 0.03); maple.lineTo(-0.1, -0.03);
  MAPLE.forEach(([a, r], k) => {
    maple.lineTo(Math.cos(a - 0.17) * r * 0.55, Math.sin(a - 0.17) * r * 0.55); maple.lineTo(Math.cos(a) * r, Math.sin(a) * r); maple.lineTo(Math.cos(a + 0.17) * r * 0.55, Math.sin(a + 0.17) * r * 0.55);
    if (k < 6) { const m = (a + MAPLE[k + 1][0]) / 2; maple.lineTo(Math.cos(m) * 0.27, Math.sin(m) * 0.27); }
  });
  maple.closePath();
  const petal = new Path2D(); petal.ellipse(0, 0, 0.6, 0.36, 0, 0, 7);
  const dot = new Path2D(); dot.arc(0, 0, 0.5, 0, 7);
  const blossom = new Path2D();
  for (let k = 0; k < 5; k++) { const a = k * 1.2566; blossom.moveTo(Math.cos(a) * 0.55 + 0.4, Math.sin(a) * 0.55); blossom.arc(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.4, 0, 7); }
  return { blade, maple, petal, dot, blossom };
}

// Paints one still scene. Petals, leaves and snow are drawn separately, over it.
class Scene {
  constructor(ctx, w, h, season, c, shapes, wordsTop, verse) {
    Object.assign(this, { ctx, w, h, c, shapes, r: rng(4211 + season.length * 97), wide: w > h * 1.05 });
    this.u = Math.max(0.72, Math.min(1.15, Math.min(w, h) / 760));
    // The land starts above the English words, and the plants and moon stay left of the poem.
    // On a short window there is no room for plants: only the land and a small rising moon.
    this.horizon = Math.max(92, Math.min(h * 0.68, wordsTop - 28));
    this.short = this.horizon < 226;
    this.verse = verse; this.edge = verse[0] - 20;
    ctx.fillStyle = c.wall; ctx.fillRect(0, 0, w, h);
    this[season]();
  }
  between(a, b) { return a + (b - a) * this.r(); }
  disc(x, y, r) {
    const { ctx, c, w } = this;
    if (this.short) { r = Math.min(r, 56); x = w * 0.56; y = this.horizon; }
    else if (this.wide) x = Math.min(x, this.edge - r);
    else if (x + r > this.edge) y = Math.max(y, this.verse[3] + r + 8);
    ctx.fillStyle = alpha(c.disc, c.discA); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  land(y, bend, k, flip) {
    const { ctx, w, h, c } = this, q = flip ? -1 : 1;
    ctx.fillStyle = c.land[k]; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, y - q * bend * 0.4);
    ctx.bezierCurveTo(w * 0.3, y - q * bend * 1.5, w * 0.62, y + q * bend, w, y - q * bend * 0.5); ctx.lineTo(w, h); ctx.fill();
  }
  bough(len, width, angle, spread, depth) {
    const { ctx, w, h, wide } = this, tips = [], maxX = Math.min(w * (wide ? 0.46 : 0.4), this.edge - 12), maxY = this.horizon - 24;
    if (this.short) return tips;
    ctx.strokeStyle = this.c.bark; ctx.lineCap = 'round';
    const grow = (x, y, l, wd, a, d) => {
      let px = x, py = y, b = a;
      for (let k = 1; k <= 6; k++) {
        b += this.between(-0.1, 0.1);
        const nx = px + Math.cos(b) * l / 6, ny = py + Math.sin(b) * l / 6;
        if (nx > maxX || ny > maxY || ny < 96) return;
        ctx.lineWidth = Math.max(1, wd * (1 - 0.3 * k / 6)); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
        px = nx; py = ny; if (d <= 2) tips.push([px, py, b]);
      }
      if (!d) return;
      grow(px, py, l * this.between(0.7, 0.82), wd * 0.7, b + this.between(-0.16, 0.16), d - 1);
      grow(px, py, l * this.between(0.5, 0.7), wd * 0.5, b + (d % 2 ? 1 : -1) * spread * this.between(0.7, 1.1), d - 1);
    };
    grow(-12, h * (wide ? 0.25 : 0.2), len, width, angle, depth);
    return tips;
  }
  leaf(shape, x, y, a, sx, sy, colour) {
    const { ctx } = this; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(sx, sy); ctx.fillStyle = colour; ctx.fill(this.shapes[shape]); ctx.restore();
  }
  reach() { return this.wide ? Math.min(this.w * 0.13, this.h * 0.2) : this.w * 0.15; }
  spring() {
    const { w, h, u, c, wide, horizon: y } = this;
    this.disc(w * (wide ? 0.5 : 0.27), h * (wide ? 0.36 : 0.48), (wide ? 150 : 96) * u);
    this.land(y, h * 0.035, 0);
    this.bough(this.reach(), 7 * u, 0.12, 0.7, 4).forEach((t) => {
      if (this.r() > 0.62) return;
      const x = t[0] + this.between(-9, 9) * u, v = t[1] + this.between(-9, 9) * u, s = this.between(6, 10) * u;
      this.leaf('blossom', x, v, this.r() * 6, s, s * this.between(0.7, 1), c.bloom[this.r() < 0.5 ? 0 : 1]);
    });
  }
  autumn() {
    const { w, h, u, c, wide, horizon: y } = this;
    this.disc(w * (wide ? 0.5 : 0.27), h * (wide ? 0.36 : 0.48), (wide ? 170 : 104) * u);
    this.land(y, h * 0.045, 0);
    this.bough(this.reach(), 6 * u, 0.16, 0.62, 4).forEach((t) => {
      if (this.r() > 0.42) return;
      const s = this.between(9, 15) * u;
      this.leaf('maple', t[0] + this.between(-8, 8) * u, t[1] + this.between(0, 14) * u, this.between(0.6, 2.5), s, s * this.between(0.7, 1), c.bloom[this.r() < 0.5 ? 0 : 1]);
    });
  }
  cedar(x, y, tall, colour) {
    const { ctx } = this, side = (q) => { const pts = []; for (let k = 1; k <= 7; k++) { const v = y - tall + tall * k / 7, half = tall * 0.17 * Math.pow(k / 7, 0.85); pts.push([x + q * half, v], [x + q * half * 0.55, v - tall * 0.012]); } return pts; };
    ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(x, y - tall);
    side(1).forEach((p) => ctx.lineTo(p[0], p[1])); side(-1).reverse().forEach((p) => ctx.lineTo(p[0], p[1])); ctx.fill();
  }
  winter() {
    const { w, h, u, c, wide, horizon: y } = this;
    this.disc(w * (wide ? 0.5 : 0.27), h * (wide ? 0.34 : 0.48), (wide ? 140 : 92) * u);
    this.land(y - h * 0.02, h * 0.05, 0);
    if (!this.short) (wide ? [[0.13, 0.17, 1], [0.175, 0.24, 0], [0.225, 0.14, 1]] : [[0.12, 0.13, 1], [0.24, 0.17, 0], [0.35, 0.1, 1]]).forEach(([x, t, k]) => this.cedar(w * x, y + h * 0.01, h * t, c.bloom[k]));
    this.land(y + h * 0.005, h * 0.018, 1, true);
  }
}

// The wind chime and the leaves behind it, drawn as shadows. Both sway, and a passing pointer stirs them.
class Chime {
  constructor(w, h, blade) { Object.assign(this, { w, h, blade }); this.leaves = this.branches(); }
  draw(far, near, t, gust, c) { this.t = t; this.gust = gust; this.c = c; this.drawLeaves(this.clear(far)); this.drawChime(this.clear(near)); }
  clear(canvas) {
    const ctx = canvas.getContext('2d'), R = canvas.width / this.w;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.setTransform(R, 0, 0, R, 0, 0);
    ctx.fillStyle = ctx.strokeStyle = this.c.shade; ctx.lineCap = 'round';
    return ctx;
  }
  branches() {
    const { w, h } = this, r = rng(91 + 6 * 1013), u = Math.max(0.72, Math.min(1.15, Math.min(w, h) / 760)) * 1.7;
    const between = (a, b) => a + (b - a) * r(), segs = [], leaves = [], max = 3, spread = 0.42;
    const grow = (parent, at, rel, len, width, depth) => {
      const id = segs.length, tip = depth === max;
      segs.push({ parent, at, rel, len, width, depth, bow: between(-0.13, 0.13) * len, ph: r() * 6.28 });
      if (depth >= 1) [tip ? 1 : 0.65, 1].forEach((t) => {
        const n = 4 + Math.floor(r() * 2);
        for (let k = 0; k < n; k++) leaves.push({ id, t, a: (k / (n - 1) - 0.5) * 1.5, s: between(46, 78) * u, sq: between(0.7, 1), ph: r() * 6.28 });
      });
      if (tip) return;
      const n = depth === 0 ? 4 : r() < 0.55 ? 3 : 2;
      for (let k = 0; k < n; k++) {
        const side = (k + depth) % 2 ? 1 : -1;
        grow(id, k === 0 ? 1 : between(0.35, 0.92), k === 0 ? between(-0.2, 0.2) : side * between(0.35, 1) * spread * 1.2, len * between(0.55, 0.78), width * (k === 0 ? 0.72 : 0.5), depth + 1);
      }
    };
    grow(-1, 0, 0, (w > h ? Math.min(w * 0.27, h * 0.42) : Math.min(w * 0.5, h * 0.27)) * 1.25, 5 * u, 0);
    return { segs, leaves, x: w * 0.3, y: -60, a: 0.75 };
  }
  drawChime(ctx) {
    const { w, h, c } = this, wide = w > h, u = Math.max(0.62, Math.min(1.15, Math.min(w, h) / 760)), ph = 3.1;
    const s = 50 * u * (wide ? 1.12 : 1.15), sw = 0.045 * Math.sin(this.t * 0.9 + ph) + this.gust * 0.05, L = h * (wide ? 0.15 : 0.13);
    ctx.save(); ctx.translate(w * (wide ? 0.485 : 0.21), -6); ctx.rotate(sw); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, L); ctx.stroke();
    // the bell: clear glass casts a pale shadow with a darker rim
    ctx.translate(0, L); const bell = new Path2D(); bell.moveTo(-s * 0.62, s * 1.5); bell.bezierCurveTo(-s * 1.32, s * 0.95, -s * 0.95, 0, 0, 0); bell.bezierCurveTo(s * 0.95, 0, s * 1.32, s * 0.95, s * 0.62, s * 1.5);
    const mouth = new Path2D(); mouth.ellipse(0, s * 1.5, s * 0.62, s * 0.1, 0, 0, 7);
    const g = ctx.createLinearGradient(-s, 0, s, 0); [[0, 0.85], [0.3, 0.5], [0.62, 0.36], [1, 0.8]].forEach(([at, a]) => g.addColorStop(at, alpha(c.glass, a)));
    ctx.fillStyle = g; ctx.fill(bell); ctx.fillStyle = ctx.strokeStyle = c.glass; ctx.globalAlpha = 0.4; ctx.fill(mouth); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.09, 0, 7); ctx.fill();
    // the clapper and its paper strip
    ctx.translate(0, s * 0.1); ctx.rotate(sw * 1.4 + 0.05 * Math.sin(this.t * 1.3 + ph)); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s * 2.2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, s * 1.36, s * 0.1, 0, 7); ctx.fill();
    ctx.translate(0, s * 2.2); ctx.rotate(0.12 * Math.sin(this.t * 1.1 + ph) + this.gust * 0.08);
    const half = s * 0.3 * (0.62 + 0.38 * Math.cos(this.t * 0.55 + ph)), len = s * 2.5, bend = s * 0.14 * Math.sin(this.t * 1.4 + ph);
    ctx.fillStyle = c.paper; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(-half, 0); ctx.quadraticCurveTo(-half + bend, len / 2, -half, len); ctx.lineTo(half, len); ctx.quadraticCurveTo(half + bend, len / 2, half, 0); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  drawLeaves(ctx) {
    const tree = this.leaves, t = this.t * 0.7, g = this.gust, P = [];
    const at = (p, q) => { const v = 1 - q; return [v * v * p[0] + 2 * v * q * p[2] + q * q * p[4], v * v * p[1] + 2 * v * q * p[3] + q * q * p[5]]; };
    tree.segs.forEach((s, i) => {
      const p = P[s.parent], from = p ? at(p, s.at) : [tree.x, tree.y];
      const a = (p ? p[6] : tree.a) + s.rel + (s.depth + 0.4) * (0.007 * Math.sin(t * 0.6 + s.ph) + 0.004 * Math.sin(t * 1.5 + s.ph * 2) + g * 0.012);
      const c = Math.cos(a), n = Math.sin(a), x = from[0] + c * s.len, y = from[1] + n * s.len;
      P[i] = [from[0], from[1], (from[0] + x) / 2 - n * s.bow, (from[1] + y) / 2 + c * s.bow, x, y, a];
      ctx.lineWidth = Math.max(1.3, s.width); ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.quadraticCurveTo(P[i][2], P[i][3], x, y); ctx.stroke();
    });
    tree.leaves.forEach((l) => {
      const p = P[l.id], o = at(p, l.t); let a = p[6] + l.a; a += 0.45 * Math.cos(a) + 0.06 * Math.sin(t * 1.7 + l.ph) + g * 0.12 * Math.sin(t * 5 + l.ph);
      ctx.save(); ctx.translate(o[0], o[1]); ctx.rotate(a); ctx.scale(l.s, l.s * l.sq); ctx.fill(this.blade); ctx.restore();
    });
  }
}

const FALL = { petal: [12, 24], maple: [15, 26], dot: [6, 30] };

// Owns the canvases. paint() redraws the still scene; after that the moving parts run on their own.
export class Backdrop {
  // words: the elements nothing may drift across. The first is the poem, the second the English.
  constructor(root, { still, air, far, near }, words) {
    Object.assign(this, { root, still, air, far, near, words, shapes: makeShapes(), t: 4, gust: 0, push: 0, lastX: null });
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.calm.addEventListener('change', () => this.start());
    new ResizeObserver(() => this.size()).observe(root);
    root.addEventListener('pointermove', (e) => {
      if (this.lastX !== null) this.push = Math.max(-5, Math.min(5, this.push + (e.clientX - this.lastX) * 0.02));
      this.lastX = e.clientX;
    });
  }
  show(season, dark) { this.season = season; this.look = THEMES[season][dark ? 'dark' : 'light']; this.size(true); if (!this.running) this.start(); }
  size(force) {
    const w = this.root.offsetWidth, h = this.root.offsetHeight;
    if (!this.season || !w || !h || (!force && w === this.w && h === this.h)) return;
    this.w = w; this.h = h; this.paint();
  }
  start() {
    cancelAnimationFrame(this.raf); this.running = true; this.move();
    if (this.calm.matches) return;
    let last = 0;
    const loop = (now) => {
      this.raf = requestAnimationFrame(loop);
      if (now - last < 32) return;
      const dt = Math.min(0.06, (now - last) / 1000); this.t += dt; last = now;
      this.push *= Math.exp(-dt * 1.6); this.gust += (this.push - this.gust) * Math.min(1, dt * 3);
      this.move();
    };
    this.raf = requestAnimationFrame(loop);
  }
  box(el) {
    const a = this.root.getBoundingClientRect(), b = el.getBoundingClientRect();
    return [b.left - a.left, b.top - a.top, b.right - a.left, b.bottom - a.top];
  }
  paint() {
    const { w, h, season, look } = this, ratio = Math.min(1.5, window.devicePixelRatio || 1), summer = season === 'summer';
    const fit = (c, r) => { c.width = Math.ceil(w * r); c.height = Math.ceil(h * r); };
    fit(this.still, ratio); fit(this.air, 1);
    this.boxes = this.words.map((el) => this.box(el));
    if (summer) { fit(this.far, 0.3); fit(this.near, 0.75); this.chime = new Chime(w, h, this.shapes.blade); } else {
      this.chime = null;
      const ctx = this.still.getContext('2d'); ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      new Scene(ctx, w, h, season, look, this.shapes, this.boxes[1][1], this.boxes[0]);
    }
    const r = rng(733);
    this.falling = Array.from({ length: Math.round(THEMES[season].count * Math.max(0.5, Math.min(1, w / 1100))) }, () => ({ x: r(), y: r(), v: 0.6 + r() * 0.8, s: 0.6 + r() * 0.8, ph: r() * 6.28 }));
    this.move();
  }
  move() {
    if (!this.falling) return;
    const ctx = this.air.getContext('2d'), kind = THEMES[this.season].fall, colours = this.look.fall, W = this.w + 80, H = this.h + 80, t = this.t;
    ctx.clearRect(0, 0, this.w, this.h);
    if (this.chime) { this.chime.draw(this.far, this.near, t, this.gust, this.look); return; }
    const [size, speed] = FALL[kind];
    // whatever drifts towards any words fades out before it reaches them
    const faint = (x, y) => this.boxes.reduce((m, b) => Math.min(m, Math.max(0, Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3])) - 12) / 44), 1);
    this.falling.forEach((f, k) => {
      const y = (f.y * H + t * speed * f.v) % H - 40, x = (((f.x * W + 22 * Math.sin(t * 0.7 * f.v + f.ph) + t * 6) % W) + W) % W - 40;
      ctx.save(); ctx.fillStyle = colours[k % 2]; ctx.globalAlpha = 0.8 * faint(x, y); ctx.translate(x, y); ctx.rotate(f.ph + t * 0.6 * f.v);
      ctx.scale(size * f.s, size * f.s * (kind === 'dot' ? 1 : 0.55 + 0.45 * Math.sin(t * 1.3 + f.ph))); ctx.fill(this.shapes[kind]); ctx.restore();
    });
  }
}
