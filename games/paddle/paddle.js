/*! Gmlet "Paddle Duel" · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.paddle = function (el, o = {}) {
  const W = 200, H = 120, P = 24, WIN = 7; // board size, paddle height, points to win
  const T = /^de/.test(o.lang || document.documentElement.lang) // texts: German or English
    ? ['Paddle Duel', 'Pause', 'Gewonnen!', 'Verloren', `Maus, Finger oder ↑ ↓ · Wer zuerst ${WIN} hat`, 'Tippen oder Leertaste zum Spielen']
    : ['Paddle Duel', 'Paused', 'You win!', 'You lose', `Mouse, finger or ↑ ↓ · First to ${WIN}`, 'Tap or press space to play'];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  let k, ox, oy, fg, bg, ac, raf = 0, last = 0, state = 'ready', time, me, cpu, py, cy, b, up = 0, down = 0;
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
  function reset() { me = cpu = time = 0; py = cy = H / 2; serve(1); }
  function serve(d) { const a = Math.random() - .5; b = { x: W / 2, y: H / 2, vx: Math.cos(a) * 100 * d, vy: Math.sin(a) * 100 }; }
  function bounce(p, d) { // the angle depends on where the ball hits the paddle
    const s = Math.min(Math.hypot(b.vx, b.vy) * 1.07, 280), a = (b.y - p) / (P / 2);
    b.vx = Math.cos(a) * s * d; b.vy = Math.sin(a) * s;
  }
  function update(dt) {
    time += dt;
    py = clamp(py + (down - up) * 170 * dt, P / 2, H - P / 2);
    const target = b.vx > 0 ? b.y : H / 2; // the CPU follows the ball, but with limited speed
    cy = clamp(cy + clamp((target - cy) * 5, -80, 80) * dt, P / 2, H - P / 2);
    const px = b.x;
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y < 2 && b.vy < 0 || b.y > H - 2 && b.vy > 0) b.vy *= -1;
    if (b.vx < 0 && px >= 12 && b.x < 12 && Math.abs(b.y - py) < P / 2 + 2) { b.x = 12; bounce(py, 1); }
    if (b.vx > 0 && px <= W - 12 && b.x > W - 12 && Math.abs(b.y - cy) < P / 2 + 2) { b.x = W - 12; bounce(cy, -1); }
    if (b.x < -4) { cpu++; serve(-1); }
    if (b.x > W + 4) { me++; serve(1); }
    if (me == WIN || cpu == WIN) { state = 'over'; o.onEnd && o.onEnd(me == WIN ? Math.round(time * 1000) : 0); } // fastest win in ms, 0 = lost
  }
  function text(s, y, size) { x.font = `bold ${size}px system-ui,sans-serif`; x.fillText(s, W / 2, y); }
  function draw() {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    x.setTransform(k, 0, 0, k, ox, oy);
    x.fillStyle = fg; x.globalAlpha = .07; x.fillRect(0, 0, W, H);
    x.globalAlpha = .3; for (let y = 4; y < H; y += 10) x.fillRect(W / 2 - .5, y, 1, 5);
    x.globalAlpha = 1; x.fillRect(8, py - P / 2, 4, P); x.fillRect(W - 12, cy - P / 2, 4, P);
    x.textAlign = 'center'; x.font = 'bold 14px system-ui,sans-serif';
    x.fillText(me, W / 2 - 20, 18); x.fillText(cpu, W / 2 + 20, 18);
    x.fillStyle = ac; x.fillRect(b.x - 2, b.y - 2, 4, 4);
    if (state == 'play') return;
    x.globalAlpha = .8; x.fillStyle = bg; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = fg;
    text(state == 'over' ? (me > cpu ? T[2] : T[3]) : state == 'pause' ? T[1] : T[0], 56, 16);
    text(T[4], 76, 7);
    text(T[5], 88, 7);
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
  function pause() { cancelAnimationFrame(raf); raf = 0; up = down = 0; if (state == 'play') state = 'pause'; draw(); }
  const toY = e => clamp((e.offsetY * (devicePixelRatio || 1) - oy) / k, P / 2, H - P / 2);
  c.onpointerdown = e => { el.focus({ preventScroll: true }); go(); py = toY(e); };
  c.onpointermove = e => { if (state == 'play') py = toY(e); };
  function onKey(e) {
    const on = e.type == 'keydown', key = e.key;
    if (key == 'ArrowUp' || key == 'w') up = +on;
    else if (key == 'ArrowDown' || key == 's') down = +on;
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
