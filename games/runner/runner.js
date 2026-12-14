/*! Gmlet "Hopper" · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.runner = function (el, o = {}) {
  const W = 300, H = 100, G = 82;          // board size, ground level
  const GRAV = 1100, JUMP = 330, SIZE = 10, PX = 30; // gravity, jump force, player size, player x
  const T = /^de/.test(o.lang || document.documentElement.lang) // texts: German or English
    ? ['Hopper', 'Pause', 'Autsch!', 'Rekord', 'Leertaste, ↑ oder Tippen zum Springen']
    : ['Hopper', 'Paused', 'Ouch!', 'Best', 'Space, ↑ or tap to jump'];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  let k, ox, oy, fg, bg, ac, raf = 0, last = 0, state = 'ready', overAt = 0;
  let p, obs, speed, dist, next, stars;
  let best = +localStorage.gmletRunner || 0;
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
  function reset() {
    p = { y: G - SIZE, vy: 0, rot: 0 };
    obs = []; speed = 130; dist = 0; next = 150;
    stars = Array.from({ length: 14 }, () => ({ x: Math.random() * W, y: 6 + Math.random() * (G - 36), s: .1 + Math.random() * .3 }));
  }
  const score = () => Math.floor(dist / 10);
  const onGround = () => p.y >= G - SIZE - .1;

  // --- Game logic ---------------------------------------------------------
  function jump() { if (onGround()) p.vy = -JUMP; }
  function cut() { if (p.vy < -120) p.vy = -120; } // short tap = small jump
  function spawn() {
    obs.push({ x: W + 4, w: 6 + Math.random() * 14, h: 10 + Math.random() * 15 });
    next = speed * (.55 + Math.random() * .9) + 40; // gaps grow with speed
  }
  function update(dt) {
    speed = Math.min(speed + 5 * dt, 340); dist += speed * dt;
    p.vy += GRAV * dt; p.y += p.vy * dt;
    if (p.y >= G - SIZE) { p.y = G - SIZE; p.vy = 0; p.rot = Math.round(p.rot / (Math.PI / 2)) * Math.PI / 2; }
    else p.rot += 7 * dt;
    if ((next -= speed * dt) <= 0) spawn();
    obs.forEach(o => o.x -= speed * dt);
    obs = obs.filter(o => o.x + o.w > -5);
    stars.forEach(s => { s.x -= speed * s.s * dt; if (s.x < -2) s.x += W + 4; });
    for (const o of obs) { // collision, with 2 units of tolerance
      if (PX + 2 < o.x + o.w && PX + SIZE - 2 > o.x && p.y + SIZE - 2 > G - o.h) {
        state = 'over'; overAt = performance.now();
        if (score() > best) localStorage.gmletRunner = best = score();
      }
    }
    if (state == 'over') o.onEnd && o.onEnd(score());
  }

  // --- Drawing ------------------------------------------------------------
  function text(s, y, size) { x.font = `bold ${size}px system-ui,sans-serif`; x.fillText(s, W / 2, y); }
  function draw() {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    x.setTransform(k, 0, 0, k, ox, oy);
    x.fillStyle = fg;
    x.globalAlpha = .25; stars.forEach(s => x.fillRect(s.x, s.y, 2, 2));
    x.globalAlpha = 1; x.fillRect(0, G, W, 1);
    x.globalAlpha = .35;
    for (let i = 0; i < 18; i++) x.fillRect(((i * 41 - dist) % W + W) % W, G + 4 + (i % 3) * 4, 6, 1);
    x.globalAlpha = 1;
    obs.forEach(o => x.fillRect(o.x, G - o.h, o.w, o.h));
    x.save(); x.translate(PX + SIZE / 2, p.y + SIZE / 2); x.rotate(p.rot);
    x.fillStyle = ac; x.fillRect(-SIZE / 2, -SIZE / 2, SIZE, SIZE); x.restore();
    x.globalAlpha = .6; x.textAlign = 'right'; x.font = '8px system-ui,sans-serif';
    x.fillText(`${score()}  ·  ${T[3]} ${best}`, W - 4, 10); x.globalAlpha = 1;
    if (state == 'play') return;
    x.globalAlpha = .8; x.fillStyle = bg; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = fg;
    x.textAlign = 'center';
    text(state == 'over' ? `${T[2]} · ${score()}` : state == 'pause' ? T[1] : T[0], 42, 16);
    text(T[4], 60, 8);
  }

  // --- Loop and controls --------------------------------------------------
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
    if (state == 'play') return jump();
    if (state == 'over' && performance.now() - overAt < 500) return; // no accidental restart
    go(); jump();
  }
  function onKey(e) {
    const jumpKey = e.key == ' ' || e.key == 'ArrowUp' || e.key == 'w';
    if (e.key == 'p' || e.key == 'Escape') { if (e.type == 'keydown') pause(); return; }
    if (!jumpKey) return;
    e.preventDefault();
    if (e.type == 'keyup') cut(); else if (!e.repeat) press();
  }
  c.onpointerdown = () => { el.focus({ preventScroll: true }); press(); };
  c.onpointerup = cut;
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
