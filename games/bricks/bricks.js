/*! Gmlet "Brick Bash" · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.bricks = function (el, o = {}) {
  const W = 200, H = 120, C = 10, R = 5, BW = 18, BH = 6, OX = 10, OY = 16, PW = 32, PY = H - 10; // board, brick grid, paddle
  const T = /^de/.test(o.lang || document.documentElement.lang) // texts: German or English
    ? ['Pause', 'Game over', 'Leben', 'Maus, Finger oder ← →', 'Tippen oder Leertaste zum Spielen']
    : ['Paused', 'Game over', 'Lives', 'Mouse, finger or ← →', 'Tap or press space to play'];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  let k, ox, oy, fg, bg, ac, raf = 0, last = 0, state = 'ready', bricks, px, b, lives, score, level, left = 0, right = 0;
  if (getComputedStyle(el).position == 'static') el.style.position = 'relative';
  if (!el.clientHeight) el.style.aspectRatio = W + '/' + H;
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
  el.tabIndex = 0; el.appendChild(c);

  const css = v => getComputedStyle(el).getPropertyValue(v).trim();
  const clamp = (v, a, z) => Math.max(a, Math.min(z, v));
  function fit() {
    const r = devicePixelRatio || 1;
    c.width = el.clientWidth * r; c.height = el.clientHeight * r;
    k = Math.min(c.width / W, c.height / H); ox = (c.width - W * k) / 2; oy = (c.height - H * k) / 2;
    fg = css('--gm-fg') || '#222'; bg = css('--gm-bg') || '#fff'; ac = css('--gm-accent') || '#e4572e';
    draw();
  }
  function reset() { lives = 3; score = level = 0; px = W / 2; build(); }
  function build() { bricks = Array(R * C).fill(1); level++; serve(); } // each new wall is a bit faster
  function serve() { const s = 90 + level * 12; b = { x: px, y: PY - 4, vx: (Math.random() - .5) * s, vy: -s }; }
  function hit(X, Y) { // removes the brick at this point, if there is one
    const col = Math.floor((X - OX) / BW), row = Math.floor((Y - OY) / BH), i = row * C + col;
    if (col < 0 || col >= C || row < 0 || row >= R || !bricks[i]) return false;
    bricks[i] = 0; score++; return true;
  }
  function update(dt) {
    px = clamp(px + (right - left) * 180 * dt, PW / 2, W - PW / 2);
    b.x += b.vx * dt;
    if (hit(b.x, b.y) || b.x < 2 && b.vx < 0 || b.x > W - 2 && b.vx > 0) b.vx *= -1;
    const prev = b.y; b.y += b.vy * dt;
    if (hit(b.x, b.y) || b.y < 2 && b.vy < 0) b.vy *= -1;
    if (b.vy > 0 && prev < PY && b.y >= PY && Math.abs(b.x - px) < PW / 2 + 2) { // angle depends on where it hits
      const s = Math.hypot(b.vx, b.vy), a = (b.x - px) / (PW / 2) * 1.1;
      b.vx = Math.sin(a) * s; b.vy = -Math.cos(a) * s; b.y = PY;
    }
    if (b.y > H + 4) { if (--lives) serve(); else { state = 'over'; o.onEnd && o.onEnd(score); } }
    if (!bricks.includes(1)) build();
  }
  function text(s, y, size) { x.font = `bold ${size}px system-ui,sans-serif`; x.fillText(s, W / 2, y); }
  function draw() {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    x.setTransform(k, 0, 0, k, ox, oy);
    x.fillStyle = fg; x.globalAlpha = .07; x.fillRect(0, 0, W, H);
    bricks.forEach((v, i) => {
      if (!v) return;
      const row = i / C | 0, X = OX + i % C * BW + .5, Y = OY + row * BH + .5;
      x.globalAlpha = row ? 1 - row * .15 : 1; x.fillStyle = row ? fg : ac; x.fillRect(X, Y, BW - 1, BH - 1);
      x.globalAlpha = .35; x.fillStyle = bg; x.fillRect(X, Y, BW - 1, 1.2); // light top edge = block look
    });
    x.globalAlpha = 1; x.fillStyle = fg; x.fillRect(px - PW / 2, PY, PW, 3);
    x.fillStyle = ac; x.fillRect(b.x - 1.5, b.y - 1.5, 3, 3);
    x.fillStyle = fg; x.globalAlpha = .6; x.font = '8px system-ui,sans-serif';
    x.textAlign = 'left'; x.fillText(score, 4, 10);
    x.textAlign = 'right'; x.fillText(`${T[2]} ${lives}`, W - 4, 10);
    x.globalAlpha = 1; x.textAlign = 'center';
    if (state == 'play') return;
    x.globalAlpha = .8; x.fillStyle = bg; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = fg;
    text(state == 'over' ? `${T[1]} · ${score}` : state == 'pause' ? T[0] : 'Brick Bash', 56, 16);
    text(T[3], 74, 7); text(T[4], 86, 7);
  }

  function loop(t) {
    const dt = clamp((t - last) / 1000, 0, 1 / 30); last = t;
    update(dt); draw();
    raf = state == 'play' ? requestAnimationFrame(loop) : 0;
  }
  function go() {
    if (state == 'over') reset();
    if (state != 'play') { state = 'play'; last = performance.now(); raf = raf || requestAnimationFrame(loop); }
  }
  function pause() { cancelAnimationFrame(raf); raf = 0; left = right = 0; if (state == 'play') state = 'pause'; draw(); }
  const toX = e => clamp((e.offsetX * (devicePixelRatio || 1) - ox) / k, PW / 2, W - PW / 2);
  c.onpointerdown = e => { el.focus({ preventScroll: true }); go(); px = toX(e); };
  c.onpointermove = e => { if (state == 'play') px = toX(e); };
  function onKey(e) {
    const on = e.type == 'keydown', key = e.key;
    if (key == 'ArrowLeft' || key == 'a') left = +on;
    else if (key == 'ArrowRight' || key == 'd') right = +on;
    else if (key == ' ' || key == 'Enter') { if (on) state == 'play' ? pause() : go(); }
    else return;
    e.preventDefault();
    if (on && state != 'play' && key != ' ' && key != 'Enter') go();
  }
  el.addEventListener('keydown', onKey); el.addEventListener('keyup', onKey); el.addEventListener('blur', pause);
  reset(); fit();
  const ro = new ResizeObserver(fit); ro.observe(el);

  return {
    start: go, stop: pause,
    destroy() {
      pause(); ro.disconnect(); c.remove();
      el.removeEventListener('keydown', onKey); el.removeEventListener('keyup', onKey); el.removeEventListener('blur', pause);
    }
  };
};
