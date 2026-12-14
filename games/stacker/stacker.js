/*! Gmlet "Slab Stacker" · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.stacker = function (el, o = {}) {
  const W = 160, H = 120, S = 3.2, B = 10, TH = 2, R = 14; // board, scale, base size, slab height, slide range
  const T = /^de/.test(o.lang || document.documentElement.lang) // texts: German or English
    ? ['Pause', 'Rekord', 'Perfekt!', 'Tippen oder Leertaste zum Stapeln']
    : ['Paused', 'Best', 'Perfect!', 'Tap or press space to stack'];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  let k, ox, oy, fg, bg, ac, raf = 0, last = 0, state = 'ready', overAt = 0, tower, cur, axis, dir, speed, cam, perfect;
  let best = +localStorage.gmletStacker || 0;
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
  function reset() { tower = [{ x0: 0, x1: B, y0: 0, y1: B }]; speed = 12; cam = perfect = 0; spawn(); }
  function spawn() { // the next slab copies the top one and slides in from the side
    axis = tower.length % 2 ? 'x' : 'y';
    cur = { ...tower[tower.length - 1] }; cur[axis + '0'] -= R; cur[axis + '1'] -= R; dir = 1;
  }
  function place() { // cut off whatever hangs over the edge
    const t = tower[tower.length - 1], a0 = axis + '0', a1 = axis + '1';
    if (Math.abs(cur[a0] - t[a0]) < .6) { cur[a0] = t[a0]; cur[a1] = t[a1]; perfect = 1; }
    else { cur[a0] = Math.max(cur[a0], t[a0]); cur[a1] = Math.min(cur[a1], t[a1]); }
    if (cur[a1] <= cur[a0]) {
      state = 'over'; overAt = performance.now();
      if (tower.length - 1 > best) localStorage.gmletStacker = best = tower.length - 1;
      o.onEnd && o.onEnd(tower.length - 1); return;
    }
    tower.push(cur); speed = Math.min(speed + .7, 32); spawn();
  }
  function update(dt) {
    const t = tower[tower.length - 1], d = dir * speed * dt;
    cur[axis + '0'] += d; cur[axis + '1'] += d;
    const off = cur[axis + '0'] - t[axis + '0'];
    if (off > R) dir = -1; if (off < -R) dir = 1;
    cam += (Math.max(0, tower.length - 5) * TH - cam) * Math.min(1, 5 * dt); // camera rises with the tower
    perfect = Math.max(0, perfect - dt);
  }
  const iso = (X, Y, Z) => [W / 2 + (X - Y) * .87 * S, 80 + (X + Y - B) * .5 * S - (Z - cam) * S]; // 3D -> screen
  function face(pts, col, a) { // filled polygon, faded towards the background by a
    x.beginPath(); pts.forEach(p => x.lineTo(p[0], p[1])); x.closePath();
    x.fillStyle = col; x.fill();
    if (a) { x.globalAlpha = a; x.fillStyle = bg; x.fill(); x.globalAlpha = 1; }
  }
  function box({ x0, x1, y0, y1 }, z0, z1, col) { // top, right and left face
    face([iso(x0, y0, z1), iso(x1, y0, z1), iso(x1, y1, z1), iso(x0, y1, z1)], col, .25);
    face([iso(x1, y0, z1), iso(x1, y1, z1), iso(x1, y1, z0), iso(x1, y0, z0)], col, .5);
    face([iso(x0, y1, z1), iso(x1, y1, z1), iso(x1, y1, z0), iso(x0, y1, z0)], col, 0);
  }
  function text(s, y, size) { x.font = `bold ${size}px system-ui,sans-serif`; x.fillText(s, W / 2, y); }
  function draw() {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    x.setTransform(k, 0, 0, k, ox, oy);
    x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip();
    const n = tower.length;
    for (let i = Math.max(0, n - 16); i < n; i++) box(tower[i], i ? i * TH : -40, (i + 1) * TH, fg);
    box(cur, n * TH, (n + 1) * TH, ac);
    x.restore();
    x.fillStyle = fg; x.globalAlpha = .6; x.textAlign = 'left'; x.font = '8px system-ui,sans-serif';
    x.fillText(`${n - 1}  ·  ${T[1]} ${best}`, 4, 10); x.textAlign = 'center';
    if (perfect) { x.globalAlpha = perfect; x.fillStyle = ac; text(T[2], 24, 10); }
    x.globalAlpha = 1;
    if (state == 'play') return;
    x.globalAlpha = .8; x.fillStyle = bg; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = fg;
    text(state == 'over' ? `Game over · ${n - 1}` : state == 'pause' ? T[0] : 'Slab Stacker', 56, 16);
    text(T[3], 74, 8);
  }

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
  function press() {
    if (state == 'play') return place();
    if (state != 'over' || performance.now() - overAt > 500) go(); // no accidental restart
  }
  function onKey(e) {
    if (e.key == 'p' || e.key == 'Escape') return pause();
    if (e.key != ' ' && e.key != 'Enter' && e.key != 'ArrowDown') return;
    e.preventDefault(); if (!e.repeat) press();
  }
  c.onpointerdown = () => { el.focus({ preventScroll: true }); press(); };
  el.addEventListener('keydown', onKey); el.addEventListener('blur', pause);
  reset(); fit();
  const ro = new ResizeObserver(fit); ro.observe(el);

  return {
    start: go, stop: pause,
    destroy() { pause(); ro.disconnect(); c.remove(); el.removeEventListener('keydown', onKey); el.removeEventListener('blur', pause); }
  };
};
