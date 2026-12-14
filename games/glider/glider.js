/*! Gmlet "Gap Glider" · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.glider = function (el, o = {}) {
  const W = 200, H = 120, GAP = 42, PX = 50, PW = 14, SZ = 7, V = 60; // board, gap, player x, column width, player size, speed
  const T = /^de/.test(o.lang || document.documentElement.lang) // texts: German or English
    ? ['Pause', 'Rekord', 'Tippen, Leertaste oder ↑ zum Fliegen']
    : ['Paused', 'Best', 'Tap, space or ↑ to fly'];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  let k, ox, oy, fg, bg, ac, raf = 0, last = 0, state = 'ready', overAt = 0, y, vy, cols, score, next;
  let best = +localStorage.gmletGlider || 0;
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
  function reset() { y = H / 2; vy = 0; cols = []; score = 0; next = 60; }
  function over() {
    state = 'over'; overAt = performance.now();
    if (score > best) localStorage.gmletGlider = best = score;
    o.onEnd && o.onEnd(score);
  }
  function update(dt) {
    vy = Math.min(vy + 420 * dt, 260); y += vy * dt;
    if (y < SZ / 2) { y = SZ / 2; vy = 0; } // the ceiling is soft, the ground is not
    cols.forEach(p => p.x -= V * dt);
    cols = cols.filter(p => p.x > -PW);
    if ((next -= V * dt) <= 0) { cols.push({ x: W, g: 10 + Math.random() * (H - 20 - GAP) }); next = 95; }
    for (const p of cols) {
      if (!p.done && p.x + PW < PX - SZ / 2) { p.done = 1; score++; }
      if (PX + SZ / 2 > p.x && PX - SZ / 2 < p.x + PW && (y - SZ / 2 < p.g || y + SZ / 2 > p.g + GAP)) over();
    }
    if (y > H - SZ / 2) over();
  }
  function block(X, Y) { // one brick of a column, with a light top edge
    x.fillStyle = fg; x.fillRect(X, Y, PW, 7);
    x.globalAlpha = .35; x.fillStyle = bg; x.fillRect(X, Y, PW, 1.2); x.globalAlpha = 1;
  }
  function text(s, y, size) { x.font = `bold ${size}px system-ui,sans-serif`; x.fillText(s, W / 2, y); }
  function draw() {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    x.setTransform(k, 0, 0, k, ox, oy);
    x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip();
    x.fillStyle = fg; x.globalAlpha = .07; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    cols.forEach(p => { // bricks stacked away from the gap
      for (let Y = p.g - 7; Y > -7; Y -= 8) block(p.x, Y);
      for (let Y = p.g + GAP; Y < H; Y += 8) block(p.x, Y);
    });
    x.save(); x.translate(PX, y); x.rotate(Math.max(-.6, Math.min(1.2, vy / 250)));
    x.fillStyle = ac; x.fillRect(-SZ / 2, -SZ / 2, SZ, SZ); x.restore();
    x.restore();
    x.fillStyle = fg; x.globalAlpha = .6; x.textAlign = 'left'; x.font = '8px system-ui,sans-serif';
    x.fillText(`${score}  ·  ${T[1]} ${best}`, 4, 10); x.globalAlpha = 1;
    if (state == 'play') return;
    x.globalAlpha = .8; x.fillStyle = bg; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = fg;
    x.textAlign = 'center';
    text(state == 'over' ? `Game over · ${score}` : state == 'pause' ? T[0] : 'Gap Glider', 56, 16);
    text(T[2], 74, 8);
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
  function flap() {
    if (state != 'play') {
      if (state == 'over' && performance.now() - overAt < 500) return; // no accidental restart
      go();
    }
    vy = -150;
  }
  function onKey(e) {
    if (e.key == 'p' || e.key == 'Escape') return pause();
    if (e.key != ' ' && e.key != 'ArrowUp' && e.key != 'w') return;
    e.preventDefault(); if (!e.repeat) flap();
  }
  c.onpointerdown = () => { el.focus({ preventScroll: true }); flap(); };
  el.addEventListener('keydown', onKey); el.addEventListener('blur', pause);
  reset(); fit();
  const ro = new ResizeObserver(fit); ro.observe(el);

  return {
    start: go, stop: pause,
    destroy() { pause(); ro.disconnect(); c.remove(); el.removeEventListener('keydown', onKey); el.removeEventListener('blur', pause); }
  };
};
