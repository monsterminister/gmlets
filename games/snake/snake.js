/*! Gmlet "Snake" · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.snake = function (el, o = {}) {
  const W = 20, H = 15, S = 10; // board size in cells, cell size
  const T = /^de/.test(o.lang || document.documentElement.lang) // texts: German or English
    ? ['Snake', 'Pause', 'Rekord', 'Taste oder Tippen zum Spielen']
    : ['Snake', 'Paused', 'Best', 'Press a key or tap to play'];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  let k, ox, oy, fg, bg, ac, t = 0, snake, dir, next, food, score, state = 'ready';
  let best = +localStorage.gmletSnake || 0;
  if (getComputedStyle(el).position == 'static') el.style.position = 'relative';
  if (!el.clientHeight) el.style.aspectRatio = W + '/' + H;
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
  el.tabIndex = 0; el.appendChild(c);

  const css = v => getComputedStyle(el).getPropertyValue(v).trim();
  function fit() {
    const r = devicePixelRatio || 1;
    c.width = el.clientWidth * r; c.height = el.clientHeight * r;
    k = Math.min(c.width / (W * S), c.height / (H * S));
    ox = (c.width - W * S * k) / 2; oy = (c.height - H * S * k) / 2;
    fg = css('--gm-fg') || '#222'; bg = css('--gm-bg') || '#fff'; ac = css('--gm-accent') || '#e4572e';
    draw();
  }
  const hits = p => snake.some(q => q.x == p.x && q.y == p.y);
  function reset() {
    snake = [{ x: 6, y: 7 }, { x: 5, y: 7 }, { x: 4, y: 7 }];
    dir = next = { x: 1, y: 0 }; score = 0; place();
  }
  function place() { do food = { x: Math.random() * W | 0, y: Math.random() * H | 0 }; while (hits(food)); }
  function step() {
    dir = next;
    const h = { x: (snake[0].x + dir.x + W) % W, y: (snake[0].y + dir.y + H) % H };
    if (hits(h)) {
      state = 'over';
      if (score > best) localStorage.gmletSnake = best = score;
      pause(); o.onEnd && o.onEnd(score); return;
    }
    snake.unshift(h);
    if (h.x == food.x && h.y == food.y) { score++; place(); } else snake.pop();
    draw();
  }
  function text(s, y, size) { x.font = `bold ${size}px system-ui,sans-serif`; x.fillText(s, W * S / 2, y); }
  function draw() {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    x.setTransform(k, 0, 0, k, ox, oy);
    x.globalAlpha = .07; x.fillStyle = fg; x.fillRect(0, 0, W * S, H * S); x.globalAlpha = 1;
    x.fillStyle = ac; x.fillRect(food.x * S + 2, food.y * S + 2, S - 4, S - 4);
    x.fillStyle = fg; snake.forEach(p => x.fillRect(p.x * S + .5, p.y * S + .5, S - 1, S - 1));
    x.globalAlpha = .6; x.textAlign = 'left'; x.font = '8px system-ui,sans-serif';
    x.fillText(`${score}  ·  ${T[2]} ${best}`, 4, 10); x.globalAlpha = 1;
    if (state == 'play') return;
    x.globalAlpha = .8; x.fillStyle = bg; x.fillRect(0, 0, W * S, H * S); x.globalAlpha = 1;
    x.fillStyle = fg; x.textAlign = 'center';
    text(state == 'over' ? `Game over · ${score}` : state == 'pause' ? T[1] : T[0], 68, 18);
    text(T[3], 88, 8);
  }

  function go() {
    if (state == 'over') reset();
    if (state != 'play') { state = 'play'; t = t || setInterval(step, 110); draw(); }
  }
  function pause() { clearInterval(t); t = 0; if (state == 'play') state = 'pause'; draw(); }
  function turn(dx, dy) { if (dx != -dir.x || dy != -dir.y) next = { x: dx, y: dy }; }
  const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
  function onKey(e) {
    const d = keys[e.key];
    if (!d && e.key != ' ' && e.key != 'Enter') return;
    e.preventDefault();
    if (e.key == ' ' && state == 'play') return pause();
    go(); if (d) turn(...d);
  }
  let sx = 0, sy = 0; // swipe on touch screens
  c.onpointerdown = e => { el.focus({ preventScroll: true }); sx = e.clientX; sy = e.clientY; };
  c.onpointerup = e => {
    const dx = e.clientX - sx, dy = e.clientY - sy;
    go();
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) Math.abs(dx) > Math.abs(dy) ? turn(Math.sign(dx), 0) : turn(0, Math.sign(dy));
  };
  el.addEventListener('keydown', onKey); el.addEventListener('blur', pause);
  reset(); fit();
  const ro = new ResizeObserver(fit); ro.observe(el);

  return {
    start: go, stop: pause,
    destroy() { pause(); ro.disconnect(); el.removeEventListener('keydown', onKey); el.removeEventListener('blur', pause); c.remove(); }
  };
};
