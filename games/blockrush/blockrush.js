/*! Gmlet "Block Rush" · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.blockrush = function (el, o = {}) {
  const W = 200, H = 120, HOR = 25, F = 70, CH = 1.6; // board, horizon, focal length, camera height
  const T = /^de/.test(o.lang || document.documentElement.lang) // texts: German or English
    ? ['Pause', 'Crash!', 'Rekord', '← →, links/rechts tippen oder wischen']
    : ['Paused', 'Crash!', 'Best', '← →, tap left/right or swipe'];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  let sx = null, from = 0, swiped = false, k, ox, oy, fg, bg, ac, raf = 0, last = 0, state = 'ready', overAt = 0, lane, px, blocks, speed, dist, next;
  let best = +localStorage.gmletBlockrush || 0;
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
  function reset() { lane = px = dist = 0; blocks = []; speed = 8; next = 8; }
  const score = () => Math.floor(dist);
  const P = (X, Y, z) => [W / 2 + X * F / z, HOR + (CH - Y) * F / z]; // 3D point -> screen
  function face(pts, col, a) { // filled polygon, faded towards the background by a
    x.beginPath(); pts.forEach(p => x.lineTo(p[0], p[1])); x.closePath();
    x.fillStyle = col; x.fill();
    if (a) { x.globalAlpha = a; x.fillStyle = bg; x.fill(); x.globalAlpha = 1; }
  }
  function cube(X, z, col) { // block of size 0.8, only the faces that point to the camera
    const a = X - .4, b = X + .4, f = z + .8, h = .8;
    face([P(a, h, z), P(b, h, z), P(b, h, f), P(a, h, f)], col, .3);
    if (a > 0) face([P(a, 0, z), P(a, h, z), P(a, h, f), P(a, 0, f)], col, .55);
    if (b < 0) face([P(b, 0, z), P(b, h, z), P(b, h, f), P(b, 0, f)], col, .55);
    face([P(a, 0, z), P(b, 0, z), P(b, h, z), P(a, h, z)], col, 0);
  }
  function update(dt) {
    speed = Math.min(speed + .3 * dt, 22); dist += speed * dt;
    px += (lane - px) * Math.min(1, 15 * dt);
    blocks.forEach(b => b.z -= speed * dt);
    blocks = blocks.filter(b => b.z > -1);
    if ((next -= speed * dt) <= 0) { // new row far away, one lane always stays free
      const free = Math.random() * 3 | 0;
      [-1, 0, 1].forEach((l, i) => i != free && Math.random() < .7 && blocks.push({ x: l, z: 30 }));
      next = 5 + Math.random() * 4;
    }
    if (blocks.some(b => b.z < 2.8 && b.z + .8 > 2 && Math.abs(b.x - px) < .75)) {
      state = 'over'; overAt = performance.now();
      if (score() > best) localStorage.gmletBlockrush = best = score();
      o.onEnd && o.onEnd(score());
    }
  }
  function text(s, y, size) { x.font = `bold ${size}px system-ui,sans-serif`; x.fillText(s, W / 2, y); }
  function draw() {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    x.setTransform(k, 0, 0, k, ox, oy);
    x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip(); // keep the 3D scene inside the board
    x.fillStyle = fg; x.globalAlpha = .07; x.fillRect(0, HOR, W, H - HOR);
    for (let i = 1; i < 16; i++) { const z = i * 2 - dist % 2; if (z > .5) { x.globalAlpha = .2 * (1 - z / 32); x.fillRect(0, P(0, 0, z)[1], W, .6); } }
    x.globalAlpha = .3; x.strokeStyle = fg; x.lineWidth = .6; x.beginPath();
    [-1.5, -.5, .5, 1.5].forEach(X => { x.moveTo(...P(X, 0, 30)); x.lineTo(...P(X, 0, .8)); });
    x.stroke(); x.globalAlpha = 1;
    blocks.map(b => [b.x, b.z, fg]).concat([[px, 2, ac]]) // far to near, so near blocks cover far ones
      .sort((p, q) => q[1] - p[1]).forEach(b => b[1] > .4 && cube(...b));
    x.restore();
    x.fillStyle = fg; x.globalAlpha = .6; x.textAlign = 'left'; x.font = '8px system-ui,sans-serif';
    x.fillText(`${score()}  ·  ${T[2]} ${best}`, 4, 10); x.globalAlpha = 1;
    if (state == 'play') return;
    x.globalAlpha = .8; x.fillStyle = bg; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = fg;
    x.textAlign = 'center';
    text(state == 'over' ? `${T[1]} · ${score()}` : state == 'pause' ? T[0] : 'Block Rush', 56, 16);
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
  function move(d) {
    if (state == 'play') lane = Math.max(-1, Math.min(1, lane + d));
    else if (state != 'over' || performance.now() - overAt > 500) go(); // no accidental restart
  }
  function onKey(e) {
    const d = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }[e.key];
    if (d) { e.preventDefault(); move(d); }
    else if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); state == 'play' ? pause() : move(0); }
  }
  c.onpointerdown = e => { // tap: left or right half; a swipe then overrides it with its own direction
    el.focus({ preventScroll: true }); const r = c.getBoundingClientRect();
    sx = e.clientX; from = lane; swiped = false; move(e.clientX < r.left + r.width / 2 ? -1 : 1);
  };
  c.onpointermove = e => {
    if (sx == null || swiped || state != 'play' || Math.abs(e.clientX - sx) < 20) return;
    swiped = true; lane = Math.max(-1, Math.min(1, from + Math.sign(e.clientX - sx)));
  };
  c.onpointerup = c.onpointercancel = () => { sx = null; };
  el.addEventListener('keydown', onKey); el.addEventListener('blur', pause);
  reset(); fit();
  const ro = new ResizeObserver(fit); ro.observe(el);

  return {
    start: go, stop: pause,
    destroy() { pause(); ro.disconnect(); c.remove(); el.removeEventListener('keydown', onKey); el.removeEventListener('blur', pause); }
  };
};
