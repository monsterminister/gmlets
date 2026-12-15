/*! Gmlet "I'm bored" button v1.6.1 · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.bored = (base => function (o = {}) {
  // After `after` seconds on the page (only while the tab is visible) a floating button appears.
  // It opens a random Gmlet; every `remind` seconds of playing, a reminder asks to stop, a little more insistently each time.
  // A small link to the Gmlets website (with the version) is shown in the overlay; credit: false removes it.
  const VERSION = '1.6.1';
  const after = o.after ?? 180, remind = o.remind ?? 300, root = o.root || document.body, fixed = !o.root;
  base = o.base || base || 'https://cdn.jsdelivr.net/gh/monsterminister/gmlets@1/';
  const de = /^de/.test(o.lang || document.documentElement.lang);
  // Reminder texts: [message, button that closes, button that keeps playing]; mood 'work' (default) or 'wait' (support page, hotline queue)
  const NAG = {
    work: de ? [['Du spielst seit {t}. Zurück an die Arbeit?', 'Zurück an die Arbeit', 'Noch eine Runde'],
      ['Schon {t}. Deine To-do-Liste vermisst dich.', 'Ok, ok, ich schau eh schon beschäftigt', 'Nur noch kurz'],
      ['{t}! Das ist jetzt offiziell eine Pause.', 'Na gut, ich geh ja schon', 'Hab ich mir verdient'],
      ['{t}. Ich bin nicht böse, nur enttäuscht.', 'Jetzt wirklich arbeiten', 'Trotzdem weiterspielen']]
    : [["You've been playing for {t}. Back to work?", 'Back to work', 'One more round'],
      ['{t} already. Your to-do list misses you.', 'Okay, okay, looking busy now', 'Just a bit longer'],
      ['{t}! This is officially a break now.', "Fine, I'm going", 'I deserve this'],
      ["{t}. I'm not angry, just disappointed.", 'Back to work, for real', 'Keep playing anyway']],
    wait: de ? [['Du spielst seit {t}. Die Warteschleife zieht sich, gell?', 'Passt, danke', 'Weiterspielen'],
      ['Schon {t}. Die Hotline-Musik kannst du jetzt auswendig.', 'Ok, ok, ich summ eh schon mit', 'Noch eine Runde'],
      ['{t}! Du bist sicher gleich dran. Wahrscheinlich.', 'Ich hör lieber zu', 'Bis dahin spiel ich'],
      ['{t}. Bei dem Highscore sollte eigentlich die Hotline dich anrufen.', 'Genug für heute', 'Ich wart eh noch']]
    : [["You've been playing for {t}. Long queue, huh?", "Thanks, that's enough", 'Keep playing'],
      ['{t} already. You know the hold music by heart now.', "Okay, okay, I'm humming along", 'One more round'],
      ["{t}! You're next in line. Probably.", "I'd better listen", "I'll play till then"],
      ['{t}. With that high score, the hotline should be calling you.', 'Enough for today', 'Still on hold anyway']]
  };
  const T = { nag: NAG[o.mood] || NAG.work, ...(de ? { btn: 'Mir ist langweilig', next: '🎲 Anderes Spiel', close: 'Schließen', min: 'Minuten', sec: 'Sekunden' }
    : { btn: "I'm bored", next: '🎲 Other game', close: 'Close', min: 'minutes', sec: 'seconds' }) };
  if (!document.getElementById('gmb-css')) document.head.insertAdjacentHTML('beforeend', `<style id="gmb-css">
.gmb-btn,.gmb-back{font:600 14px/1.2 system-ui,sans-serif;z-index:2147483000}
.gmb-btn{position:fixed;right:16px;bottom:16px;display:flex;align-items:center;border-radius:99px;
  background:var(--gm-accent,#e4572e);color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.25);animation:gmb-in .5s ease-out,gmb-float 3s ease-in-out .5s infinite}
.gmb-btn button{all:unset;cursor:pointer;padding:10px 6px 10px 16px}.gmb-btn button+button{padding:10px 12px 10px 6px;opacity:.7}
.gmb-back{position:fixed;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.5)}
.gmb-panel{width:min(92%,640px);background:var(--gm-bg,#fff);color:var(--gm-fg,#222);border-radius:12px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.35)}
.gmb-bar{display:flex;justify-content:space-between;padding:4px}
.gmb-bar button,.gmb-nag button{all:unset;cursor:pointer;padding:6px 10px;border-radius:8px}.gmb-bar button+button,.gmb-bar a{margin-left:auto}.gmb-bar a{padding:6px 10px;color:inherit;font-size:12px;font-weight:400;opacity:.75}.gmb-bar small{display:inline-block;font-size:10px;opacity:.6}.gmb-bar button:hover{background:rgba(127,127,127,.15)}
.gmb-game{position:relative;aspect-ratio:5/3}
.gmb-nag{position:absolute;inset:0;z-index:1;display:grid;place-content:center;gap:12px;padding:16px;text-align:center;background:var(--gm-bg,#fff)}
.gmb-back [hidden]{display:none!important}.gmb-nag p{margin:0;font-size:16px}.gmb-nag div{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.gmb-nag button{border:2px solid var(--gm-accent,#e4572e)}.gmb-nag button:first-child{background:var(--gm-accent,#e4572e);color:#fff}
@keyframes gmb-in{from{transform:translateY(120px)}}@keyframes gmb-float{50%{transform:translateY(-6px) rotate(-2deg)}}
</style>`);
  const credit = o.credit === false ? '' : `<a href="https://monsterminister.github.io/gmlets/" target="_blank" rel="nofollow noopener">Gmlets <small>${VERSION}</small></a>`;
  const make = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; if (!fixed) d.style.position = 'absolute'; return d; };
  let btn, back, game, gel, games, last, seen = [], idle = 0, play = 0, next = remind, level = 0, gone = false;

  function show() {
    btn = make('gmb-btn', `<button>🥱 ${T.btn}</button><button aria-label="${T.close}">✕</button>`);
    btn.firstChild.onclick = open;
    btn.lastChild.onclick = () => { btn.remove(); btn = null; gone = true; }; // dismissed for this page view
    root.append(btn);
  }
  async function open() {
    if (btn) { btn.remove(); btn = null; }
    if (back) return;
    back = make('gmb-back', `<div class="gmb-panel"><div class="gmb-bar"><button>${T.next}</button>${credit}<button aria-label="${T.close}">✕</button></div>
      <div class="gmb-game"><div class="gmb-nag" hidden><p></p><div><button></button><button></button></div></div></div></div>`);
    back.onclick = e => { if (e.target == back) close(); }; // braces: returning false would block links and the Tab key
    back.onkeydown = e => { if (e.key == 'Escape') close(); };
    const [nextBtn, x] = back.querySelectorAll('.gmb-bar button');
    nextBtn.onclick = pick; x.onclick = close;
    root.append(back);
    games = games || o.games || Object.keys(Gmlet).filter(k => !['bored', 'highscore'].includes(k) && typeof Gmlet[k] == 'function');
    if (!games.length) try { games = (await (await fetch(base + 'games/games.json')).json()).games.map(g => g.id); } catch (e) { return close(); }
    nextBtn.hidden = games.length < 2;
    pick();
  }
  async function pick() {
    const box = back.querySelector('.gmb-game');
    let pool = games.filter(g => !seen.includes(g)); // every game once before any comes back
    if (!pool.length) { seen = []; pool = games.filter(g => g != last); }
    const id = last = pool[Math.random() * pool.length | 0] || games[0]; seen.push(id);
    if (!Gmlet[id]) await new Promise((ok, fail) => { // load the game from base, e.g. jsDelivr
      const s = document.createElement('script'); s.src = `${base}games/${id}/${id}.js`; s.onload = ok; s.onerror = fail; document.head.append(s);
    }).catch(() => {});
    if (!back || !Gmlet[id]) return;
    if (game) { game.destroy(); gel.remove(); }
    gel = document.createElement('div'); gel.style.cssText = 'position:absolute;inset:0'; box.append(gel);
    const opts = { lang: de ? 'de' : 'en', url: o.highscore, credit: false }; // o.highscore: address of highscore.php, needs extras/highscore.js
    game = o.highscore && Gmlet.highscore ? Gmlet.highscore(id, gel, opts) : Gmlet[id](gel, opts);
    gel.focus({ preventScroll: true });
  }
  function nag() {
    const n = back.querySelector('.gmb-nag'), [text, work, more] = T.nag[Math.min(level++, T.nag.length - 1)];
    const time = play < 60 ? `${play} ${T.sec}` : `${Math.round(play / 60)} ${T.min}`;
    next = play + remind; // also when the player stops now and comes back later on the same page
    game && game.stop();
    n.querySelector('p').textContent = text.replace('{t}', time);
    const [a, b] = n.querySelectorAll('button'); a.textContent = work; b.textContent = more;
    a.onclick = close;
    b.onclick = () => { n.hidden = true; gel && gel.focus(); };
    n.hidden = false; a.focus();
  }
  function close() {
    if (game) game.destroy(); if (back) back.remove();
    game = back = null; idle = 0; // the button comes back after another `after` seconds
  }
  const tick = setInterval(() => {
    if (document.hidden) return;
    if (back) { if (back.querySelector('.gmb-nag').hidden && ++play >= next) nag(); }
    else if (!btn && !gone && ++idle >= after) show();
  }, 1000);
  return { open, close, destroy() { clearInterval(tick); close(); if (btn) btn.remove(); btn = null; } };
})(document.currentScript && document.currentScript.src.replace(/extras\/bored\.js.*$/, ''));
