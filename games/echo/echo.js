/*! Gmlet "Echo Blocks" · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.echo = function (el, o = {}) {
  const W = 200, H = 120, S = 44, X0 = 14, Y0 = 34, T = /^de/.test(o.lang || document.documentElement.lang) // board, block step, offset
    ? ['Gut zuschauen …', 'Du bist dran', 'Falsch', 'Rekord', 'Folge merken und nachtippen (1–4)']
    : ['Watch closely …', 'Your turn', 'Wrong', 'Best', 'Remember the order and repeat it (1–4)'];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  let k, ox, oy, fg, bg, ac, state = 'ready', seq = [], pos = 0, lit = -1, timer = 0, best = +localStorage.gmletEcho || 0;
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
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.setTransform(k, 0, 0, k, ox, oy); x.textAlign = 'center';
    for (let i = 0; i < 4; i++) { // four blocks with a darker base edge; a lit block glows in the accent colour
      x.fillStyle = i == lit ? ac : fg; x.globalAlpha = i == lit ? 1 : .2; x.fillRect(X0 + i * S, Y0, S - 8, S - 8);
      x.globalAlpha = .5; x.fillStyle = fg; x.fillRect(X0 + i * S, Y0 + S - 8, S - 8, 4);
      x.globalAlpha = 1; x.font = 'bold 10px system-ui,sans-serif'; x.fillText(i + 1, X0 + i * S + S / 2 - 4, Y0 + S / 2);
    }
    x.font = 'bold 12px system-ui,sans-serif';
    x.fillText({ show: T[0], input: `${T[1]} · ${pos}/${seq.length}`, over: `${T[2]} · ${Math.max(0, seq.length - 1)}` }[state] || 'Echo Blocks', W / 2, 20);
    x.font = '8px system-ui,sans-serif'; x.fillText(state == 'ready' || state == 'over' ? `${T[4]} · ${T[3]} ${best}` : '', W / 2, 100);
  }
  function show() { // play the sequence back, one block after the other
    state = 'show'; let i = 0; draw();
    const step = () => { lit = seq[i]; draw(); timer = setTimeout(() => { lit = -1; if (++i < seq.length) timer = setTimeout(step, 150); else { state = 'input'; pos = 0; } draw(); }, 420); };
    timer = setTimeout(step, 600);
  }
  function next() { seq.push(Math.random() * 4 | 0); show(); }
  function press(i) {
    if (state == 'ready' || state == 'over') { seq = []; return next(); }
    if (state != 'input' || i < 0) return;
    lit = i; clearTimeout(timer); timer = setTimeout(() => { lit = -1; draw(); }, 150);
    if (seq[pos] != i) { state = 'over'; if (seq.length - 1 > best) localStorage.gmletEcho = best = seq.length - 1; o.onEnd && o.onEnd(seq.length - 1); }
    else if (++pos == seq.length) next();
    draw();
  }
  function stop() { clearTimeout(timer); lit = -1; if (state == 'show' || state == 'input') state = 'ready'; draw(); }
  const onKey = e => { const n = +e.key; if (n >= 1 && n <= 4) press(n - 1); else if (e.key == ' ') { e.preventDefault(); press(-1); } };
  c.onpointerdown = e => { el.focus({ preventScroll: true }); const i = Math.floor(((e.offsetX * (devicePixelRatio || 1) - ox) / k - X0) / S); press(i >= 0 && i < 4 ? i : -1); };
  el.addEventListener('keydown', onKey); el.addEventListener('blur', stop);
  fit(); const ro = new ResizeObserver(fit); ro.observe(el);
  return { start() { press(-1); }, stop, destroy() { stop(); ro.disconnect(); c.remove(); el.removeEventListener('keydown', onKey); el.removeEventListener('blur', stop); } };
};
