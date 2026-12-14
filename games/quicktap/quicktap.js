/*! Gmlet "Quick Tap" · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.quicktap = function (el, o = {}) {
  const W = 200, H = 120, T = /^de/.test(o.lang || document.documentElement.lang) // texts: German or English
    ? ['Warte auf die Farbe …', 'Jetzt!', 'Zu früh!', 'Rekord', 'Tippen oder Leertaste zum Starten']
    : ['Wait for the colour …', 'Now!', 'Too soon!', 'Best', 'Tap or press space to start'];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  let k, ox, oy, fg, bg, ac, state = 'ready', t0 = 0, ms = 0, timer = 0, best = +localStorage.gmletQuicktap || 0;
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
  function text(s, y, size) { x.font = `bold ${size}px system-ui,sans-serif`; x.fillText(s, W / 2, y); }
  function draw() {
    const go = state == 'go', idle = state != 'wait' && !go;
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.setTransform(k, 0, 0, k, ox, oy);
    x.fillStyle = go ? ac : fg; x.globalAlpha = go ? 1 : .07; x.fillRect(0, 0, W, H);
    x.globalAlpha = 1; x.fillStyle = go ? bg : fg; x.textAlign = 'center';
    text({ wait: T[0], go: T[1], early: T[2], result: ms + ' ms' }[state] || 'Quick Tap', 58, 16);
    if (idle) { text(T[4], 78, 8); text(`${T[3]}: ${best ? best + ' ms' : '–'}`, 92, 8); }
  }
  function press() { // every tap moves on to the next step
    clearTimeout(timer);
    if (state == 'wait') state = 'early';
    else if (state == 'go') { ms = Math.round(performance.now() - t0); if (!best || ms < best) localStorage.gmletQuicktap = best = ms; state = 'result'; o.onEnd && o.onEnd(ms); }
    else { state = 'wait'; timer = setTimeout(() => { state = 'go'; t0 = performance.now(); draw(); }, 1000 + Math.random() * 2500); }
    draw();
  }
  function stop() { clearTimeout(timer); if (state == 'wait' || state == 'go') state = 'ready'; draw(); }
  const onKey = e => { if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); if (!e.repeat) press(); } };
  c.onpointerdown = () => { el.focus({ preventScroll: true }); press(); };
  el.addEventListener('keydown', onKey); el.addEventListener('blur', stop);
  fit(); const ro = new ResizeObserver(fit); ro.observe(el);
  return {
    start() { if (state != 'wait' && state != 'go') press(); }, stop,
    destroy() { stop(); ro.disconnect(); c.remove(); el.removeEventListener('keydown', onKey); el.removeEventListener('blur', stop); }
  };
};
