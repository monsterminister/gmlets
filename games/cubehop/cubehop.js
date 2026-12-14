/*! Gmlet "Cube Hop" · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.cubehop = function (el, o = {}) {
  const W = 200, H = 120, S = 10, COLS = 9, P = 13, HOP = .14; // board, tile size, columns, car loop length, hop time (s)
  const T = /^de/.test(o.lang || document.documentElement.lang) // texts: German or English
    ? ['Pause', 'Platt!', 'Rekord', 'Pfeiltasten/WASD, tippen oder wischen', 'Tippen oder Taste zum Spielen', 'Platsch!']
    : ['Paused', 'Squashed!', 'Best', 'Arrow keys/WASD, tap or swipe', 'Tap or press a key to play', 'Splash!'];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  let k, ox, oy, fg, bg, ac, raf = 0, last = 0, state = 'ready', overAt = 0, why = '';
  let rows, pc, pr, hop, cam, score, ride;     // world rows, player column/row, current hop, camera, log offset
  let best = +localStorage.gmletCubehop || 0;
  if (getComputedStyle(el).position == 'static') el.style.position = 'relative';
  if (!el.clientHeight) el.style.aspectRatio = W + '/' + H;
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
  el.tabIndex = 0; el.appendChild(c);

  const css = v => getComputedStyle(el).getPropertyValue(v).trim();
  function fit() {
    const r = devicePixelRatio || 1;
    c.width = el.clientWidth * r; c.height = el.clientHeight * r;
    k = Math.min(c.width / W, c.height / H); ox = (c.width - W * k) / 2; oy = (c.height - H * k) / 2;
    fg = css('--gm-fg') || '#222'; bg = css('--gm-bg') || '#fff'; ac = css('--gm-accent') || '#e4572e';
    draw();
  }

  // --- World -----------------------------------------------------------------
  // Rows are created on demand when the camera reaches them:
  // grass (safe, with trees), road (cars kill you) or water (stand on logs or sink).
  function row(r) {
    if (rows[r]) return rows[r];
    const roll = r < 3 ? 0 : Math.random();
    if (roll < .4) {
      const trees = r == 0 ? [] : [...Array(COLS).keys()].filter(c => Math.random() < .18 && !(r < 4 && c == 4)).slice(0, 3);
      return rows[r] = { type: 'grass', trees };
    }
    const water = roll > .78 && rows[r - 1] && rows[r - 1].type != 'water'; // never two rivers in a row
    const dir = Math.random() < .5 ? 1 : -1, v = dir * ((water ? .8 : 1.2) + Math.random() * 1.4 + Math.min(r, 150) * .01);
    const items = [];
    for (let x0 = Math.random() * 2; x0 < P - 1; x0 += water ? 4.5 + Math.random() * 1.5 : 3 + Math.random() * 3)
      items.push({ x: x0 - 2, len: water ? 3 : Math.random() < .3 ? 2 : 1 });
    return rows[r] = { type: water ? 'water' : 'road', v, items };
  }
  function reset() { rows = {}; pc = 4; pr = 0; hop = null; cam = 0; score = 0; ride = 0; }
  const blocked = (c, r) => c < 0 || c >= COLS || r < Math.max(0, score - 3) || row(r).type == 'grass' && row(r).trees.includes(c);
  function pos() { // where the player is drawn: between two tiles while hopping, plus a little jump height
    const f = hop ? Math.min(1, hop.t / HOP) : 1, X = hop ? hop.c + (pc + ride - hop.c) * f : pc + ride;
    return [X, hop ? hop.r + (pr - hop.r) * f : pr, Math.sin(f * Math.PI) * .5];
  }
  function die(text) {
    state = 'over'; why = text; overAt = performance.now();
    if (score > best) localStorage.gmletCubehop = best = score;
    o.onEnd && o.onEnd(score);
  }

  // --- Game logic --------------------------------------------------------------
  function move(dc, dr) {
    if (state != 'play') { if (state != 'over' || performance.now() - overAt > 500) go(); return; }
    const from = Math.round(pc + ride); // on a log, the player drifts between columns
    if (hop || blocked(from + dc, pr + dr)) return;
    hop = { c: pc + ride, r: pr, t: 0 }; pc = from + dc; pr += dr; ride = 0;
    if (pr > score) score = pr;
  }
  function update(dt) {
    if (hop && (hop.t += dt) >= HOP) hop = null;
    for (let r = Math.floor(cam) - 4; r < cam + 12; r++) { // move cars and logs, wrap around at the ends
      const w = row(r); if (!w.items) continue;
      w.items.forEach(it => {
        it.x += w.v * dt;
        if (w.v > 0 && it.x > COLS + 2) it.x -= P; else if (w.v < 0 && it.x + it.len < -2) it.x += P;
      });
    }
    const [X, Y, Z] = pos(), w = row(Math.round(Y));
    if (!hop && w.type == 'water') { // ride along on the log, sink next to it
      const log = w.items.find(it => it.x < X + .7 && it.x + it.len > X + .3);
      if (!log) return die(T[5]);
      ride += w.v * dt;
      if (pc + ride < -.4 || pc + ride > COLS - .6) return die(T[5]);
    }
    if (w.type == 'road' && Z < .3 && w.items.some(it => it.x < X + .8 && it.x + it.len > X + .2)) return die(T[1]);
    cam += (pr - 1.5 - cam) * Math.min(1, 4 * dt); // camera follows the player
  }

  // --- Drawing (isometric) -----------------------------------------------------
  const iso = (X, r, Z) => { // world -> screen: columns go down-right, rows go up-right
    const a = X - COLS / 2, b = r - cam;
    return [W / 2 + (a + b - 3) * .87 * S, 72 + (a - b + 3) * .5 * S - Z * S];
  };
  function face(pts, col, a) { // filled polygon, faded towards the background by a
    x.beginPath(); pts.forEach(p => x.lineTo(p[0], p[1])); x.closePath();
    x.fillStyle = col; x.fill();
    if (a > 0) { x.globalAlpha = Math.min(1, a); x.fillStyle = bg; x.fill(); x.globalAlpha = 1; }
  }
  function box(x0, x1, r0, r1, z0, z1, col, e) { // top, right side and front of a block
    face([iso(x0, r1, z1), iso(x1, r1, z1), iso(x1, r0, z1), iso(x0, r0, z1)], col, .25 + e);
    face([iso(x1, r1, z1), iso(x1, r0, z1), iso(x1, r0, z0), iso(x1, r1, z0)], col, .5 + e);
    face([iso(x0, r0, z1), iso(x1, r0, z1), iso(x1, r0, z0), iso(x0, r0, z0)], col, e);
  }
  function strip(r, x0, x1, col, a) { face([iso(x0, r, 0), iso(x1, r, 0), iso(x1, r + 1, 0), iso(x0, r + 1, 0)], col, a); }
  function text(s, y, size) { x.font = `bold ${size}px system-ui,sans-serif`; x.fillText(s, W / 2, y); }
  function draw() {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    x.setTransform(k, 0, 0, k, ox, oy);
    x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip();
    const [X, Y, Z] = pos(), prow = Math.round(Y);
    for (let r = Math.floor(cam) + 11; r >= Math.floor(cam) - 4; r--) { // far rows first, near rows cover them
      const w = row(r), g = { grass: r % 2 ? .86 : .9, road: .7, water: .8 }[w.type];
      strip(r, -4, COLS + 4, w.type == 'water' ? ac : fg, g + .05);
      strip(r, 0, COLS, w.type == 'water' ? ac : fg, g);
      const objs = w.type == 'grass' ? w.trees.map(c => [c + .15, c + .85, .15, .85, 0, 1.1, fg, .35])
        : w.items.map(it => w.type == 'road' ? [it.x, it.x + it.len, .1, .9, 0, .6, fg, 0] : [it.x, it.x + it.len, .15, .85, -.1, .15, fg, .45]);
      if (r == prow) objs.push([X + .2, X + .8, Y - r + .2, Y - r + .8, Z, Z + .6, ac, 0]);
      objs.sort((p, q) => p[0] - q[0]).forEach(b => box(b[0], b[1], r + b[2], r + b[3], b[4], b[5], b[6], b[7]));
    }
    x.restore();
    x.fillStyle = fg; x.globalAlpha = .6; x.textAlign = 'left'; x.font = '8px system-ui,sans-serif';
    x.fillText(`${score}  ·  ${T[2]} ${best}`, 4, 10); x.globalAlpha = 1;
    if (state == 'play') return;
    x.globalAlpha = .8; x.fillStyle = bg; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = fg;
    x.textAlign = 'center';
    text(state == 'over' ? `${why} · ${score}` : state == 'pause' ? T[0] : 'Cube Hop', 50, 16);
    text(T[3], 68, 8); text(T[4], 80, 8);
  }

  // --- Loop and controls ---------------------------------------------------------
  function loop(t) {
    const dt = Math.max(0, Math.min((t - last) / 1000, 1 / 30)); last = t;
    update(dt); draw();
    raf = state == 'play' ? requestAnimationFrame(loop) : 0;
  }
  function go() {
    if (state == 'over') reset();
    if (state != 'play') { state = 'play'; last = performance.now(); raf = raf || requestAnimationFrame(loop); }
  }
  function pause() { cancelAnimationFrame(raf); raf = 0; if (state == 'play') state = 'pause'; draw(); }
  const keys = { ArrowUp: [0, 1], w: [0, 1], ArrowDown: [0, -1], s: [0, -1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
  function onKey(e) {
    if (e.key == 'p' || e.key == 'Escape') return pause();
    const d = keys[e.key];
    if (d) { e.preventDefault(); if (!e.repeat || state == 'play') move(...d); }
    else if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); state == 'play' ? pause() : move(0, 0); }
  }
  let sx = 0, sy = 0; // swipes follow the diagonal screen directions; a tap hops forward
  c.onpointerdown = e => { el.focus({ preventScroll: true }); sx = e.clientX; sy = e.clientY; };
  c.onpointerup = e => {
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.hypot(dx, dy) < 20) return move(0, 1);
    move(...(dy < 0 ? (dx > 0 ? [0, 1] : [-1, 0]) : (dx > 0 ? [1, 0] : [0, -1])));
  };
  el.addEventListener('keydown', onKey); el.addEventListener('blur', pause);
  reset(); fit();
  const ro = new ResizeObserver(fit); ro.observe(el);

  return {
    start: go, stop: pause,
    destroy() { pause(); ro.disconnect(); c.remove(); el.removeEventListener('keydown', onKey); el.removeEventListener('blur', pause); }
  };
};
