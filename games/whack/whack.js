/*! Gmlet "Whack-a-Block" · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.whack = function (el, o = {}) {
  const W = 200, H = 120, S = 36, X0 = 46, Y0 = 12, T = /^de/.test(o.lang || document.documentElement.lang) // board, cell, grid offset
    ? ['Zeit um', 'Rekord', 'Block antippen oder Ziffern 1–9', 'Tippen zum Starten (30 s)']
    : ["Time's up", 'Best', 'Tap the block or press 1–9', 'Tap to start (30 s)'];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  let k, ox, oy, fg, bg, ac, state = 'ready', score = 0, end = 0, cur = -1, until = 0, timer = 0, best = +localStorage.gmletWhack || 0;
  if (getComputedStyle(el).position == 'static') el.style.position = 'relative'; // fill the container
  if (!el.clientHeight) el.style.aspectRatio = W + '/' + H;
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none'; el.tabIndex = 0; el.appendChild(c);
  const css = v => getComputedStyle(el).getPropertyValue(v).trim();
  function fit() {
    const r = devicePixelRatio || 1; c.width = el.clientWidth * r; c.height = el.clientHeight * r;
    k = Math.min(c.width / W, c.height / H); ox = (c.width - W * k) / 2; oy = (c.height - H * k) / 2;
    fg = css('--gm-fg') || '#222'; bg = css('--gm-bg') || '#fff'; ac = css('--gm-accent') || '#e4572e';
    draw();
  }
  function draw() {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.setTransform(k, 0, 0, k, ox, oy);
    for (let i = 0; i < 9; i++) { // each cell is a block; the active one pops up
      const X = X0 + i % 3 * S, Y = Y0 + (i / 3 | 0) * S, up = i == cur ? 4 : 0;
      x.fillStyle = i == cur ? ac : fg; x.globalAlpha = i == cur ? 1 : .15; x.fillRect(X, Y + 4 - up, S - 4, S - 8);
      x.globalAlpha = .45; x.fillStyle = fg; x.fillRect(X, Y + S - 4 - up, S - 4, up + 4); x.globalAlpha = 1;
    }
    x.fillStyle = fg; x.font = 'bold 10px system-ui,sans-serif'; x.textAlign = 'left'; x.fillText(score, 6, 14);
    x.textAlign = 'right'; x.fillText(state == 'play' ? Math.ceil((end - performance.now()) / 1000) + ' s' : `${T[1]} ${best}`, W - 6, 14);
    if (state == 'play') return;
    x.globalAlpha = .8; x.fillStyle = bg; x.fillRect(0, 0, W, H); x.globalAlpha = 1; x.fillStyle = fg; x.textAlign = 'center';
    x.font = 'bold 16px system-ui,sans-serif'; x.fillText(state == 'over' ? `${T[0]} · ${score}` : 'Whack-a-Block', W / 2, 56);
    x.font = 'bold 8px system-ui,sans-serif'; x.fillText(T[2], W / 2, 74); x.fillText(T[3], W / 2, 86);
  }
  function tick() { // a new block pops up when the old one times out; it gets faster with every hit
    const n = performance.now();
    if (n > end) { state = 'over'; cur = -1; if (score > best) localStorage.gmletWhack = best = score; stop(); o.onEnd && o.onEnd(score); }
    else if (n > until) { let i; do i = Math.random() * 9 | 0; while (i == cur); cur = i; until = n + Math.max(450, 1100 - score * 20); }
    draw();
  }
  function go() { if (state != 'play') { state = 'play'; score = 0; cur = -1; until = 0; end = performance.now() + 30000; timer = timer || setInterval(tick, 50); } }
  function stop() { clearInterval(timer); timer = 0; if (state == 'play') { state = 'ready'; cur = -1; } draw(); }
  function hit(i) { if (state != 'play') return go(); if (i == cur) { score++; cur = -1; until = 0; draw(); } }
  const onKey = e => { const n = +e.key; if (n >= 1 && n <= 9) hit((2 - ((n - 1) / 3 | 0)) * 3 + (n - 1) % 3); else if (e.key == ' ') { e.preventDefault(); go(); } }; // numpad layout
  c.onpointerdown = e => {
    el.focus({ preventScroll: true });
    const r = devicePixelRatio || 1, cx = Math.floor(((e.offsetX * r - ox) / k - X0) / S), cy = Math.floor(((e.offsetY * r - oy) / k - Y0) / S);
    hit(cx >= 0 && cx < 3 && cy >= 0 && cy < 3 ? cy * 3 + cx : -1);
  };
  el.addEventListener('keydown', onKey); el.addEventListener('blur', stop); fit(); const ro = new ResizeObserver(fit); ro.observe(el);
  return { start: go, stop, destroy() { stop(); ro.disconnect(); c.remove(); el.removeEventListener('keydown', onKey); el.removeEventListener('blur', stop); } };
};
