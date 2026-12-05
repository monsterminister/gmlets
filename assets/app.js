// Gmlets Spielwiese · MIT License
const $ = s => document.querySelector(s);
const ui = { data: null, meta: null, game: null, src: {}, tab: 'inline', size: 'tile', mode: 'normal', timer: 0 };

const TAB_INFO = {
  inline: 'Alles in einem Block: einfach in deine HTML-Seite einfügen, fertig.',
  file: 'Lade die .js-Datei herunter, leg sie neben deine Seite und binde sie mit src ein.',
  loader: 'Beispiel: Spiel während eines Ladevorgangs zeigen und danach mit destroy() entfernen.',
  api: 'Jedes Gamelet hat dieselbe kleine API.',
  source: 'Der komplette Quellcode des Spiels.'
};

init();

async function init() {
  try {
    ui.data = await (await fetch('games/games.json')).json();
  } catch (e) {
    $('#main').innerHTML = `<div class="fatal">
      <h2>Bitte über einen Webserver öffnen</h2>
      <p>Die Spielwiese lädt die Spiele per <code>fetch()</code>, und das klappt nicht über <code>file://</code>.</p>
      <pre>cd Gmlets\npython3 -m http.server 8080</pre>
      <p>Dann <a href="http://localhost:8080">http://localhost:8080</a> öffnen.
      Die Spiele selbst brauchen keinen Server, nur diese Übersichtsseite.</p></div>`;
    return;
  }
  renderList();
  bindUi();
  const id = location.hash.slice(1);
  select(ui.data.games.some(g => g.id == id) ? id : ui.data.games[0].id);
}

function renderList() {
  const { categories, games } = ui.data;
  $('#list').innerHTML = categories.map(cat => {
    const list = games.filter(g => g.category == cat.id);
    const items = list.length
      ? list.map(g => `<button class="game-btn" data-id="${g.id}"><b>${g.name}</b><span>${g.tags.join(' · ')}</span></button>`).join('')
      : `<a class="empty" href="https://github.com/monsterminister/gmlets/blob/main/CONTRIBUTING.md">Noch leer. Dein Spiel?</a>`;
    return `<section class="cat"><h3><span class="dot ${cat.id}"></span>${cat.name}<small>${list.length}</small></h3>
      <p>${cat.description}</p>${items}</section>`;
  }).join('');
  $('#list').onclick = e => { const b = e.target.closest('.game-btn'); if (b) select(b.dataset.id); };
}

async function select(id) {
  const meta = ui.data.games.find(g => g.id == id);
  ui.meta = meta;
  history.replaceState(null, '', '#' + id);
  document.querySelectorAll('.game-btn').forEach(b => b.classList.toggle('active', b.dataset.id == id));
  const cat = ui.data.categories.find(c => c.id == meta.category);
  $('#g-name').textContent = meta.name;
  $('#g-desc').textContent = meta.description;
  $('#g-controls').textContent = meta.controls;
  $('#g-cat').textContent = cat.name;
  $('#g-cat').className = 'badge ' + cat.id;
  document.title = `${meta.name} – Gmlets`;
  if (!ui.src[id]) {
    ui.src[id] = await (await fetch(meta.file)).text();
    await loadScript(meta.file);
  }
  if (ui.meta !== meta) return; // inzwischen wurde ein anderes Spiel gewählt
  mount(); renderCode(); renderStats();
}

const loadScript = src => new Promise((ok, fail) => {
  const s = document.createElement('script');
  s.src = src; s.onload = ok; s.onerror = fail; document.head.append(s);
});

// --- Vorschau ------------------------------------------------------------
function stopGame() {
  clearInterval(ui.timer);
  if (ui.game) ui.game.destroy();
  ui.game = null;
}

function mount() {
  stopGame();
  const frame = $('#frame');
  frame.className = 'frame size-' + ui.size;
  if (ui.mode == 'loader') {
    frame.innerHTML = `<div class="loader">
      <div class="loader-head"><span class="spinner"></span><span id="l-text">Installation läuft …</span></div>
      <div class="loader-game" id="game"></div>
      <div class="bar"><span id="l-bar"></span></div>
      <div class="loader-foot" id="l-foot"><span id="l-pct">0 %</span><span class="hint">Simulierter Ladevorgang, 20 Sekunden</span></div>
    </div>`;
    runLoader();
  } else {
    frame.innerHTML = '<div id="game" class="game"></div>';
  }
  ui.game = Gmlet[ui.meta.id]($('#game'));
  $('#game').focus({ preventScroll: true });
}

function runLoader() {
  const t0 = performance.now(), dur = 20000;
  ui.timer = setInterval(() => {
    const p = Math.min(1, (performance.now() - t0) / dur);
    $('#l-bar').style.width = p * 100 + '%';
    $('#l-pct').textContent = Math.floor(p * 100) + ' %';
    if (p == 1) { clearInterval(ui.timer); finishLoader(); }
  }, 100);
}

function finishLoader() {
  $('#l-text').textContent = 'Fertig!';
  $('.spinner').classList.add('done');
  $('#l-foot').innerHTML = `<span>Was jetzt?</span><span class="loader-btns">
    <button class="btn small" id="l-keep">Weiterspielen</button>
    <button class="btn small primary" id="l-close">Schließen</button></span>`;
  $('#l-keep').onclick = () => { $('#l-foot').innerHTML = '<span>100 %</span><span class="hint">Fertig, du spielst weiter</span>'; $('#game').focus(); };
  $('#l-close').onclick = () => {
    stopGame();
    $('#frame').innerHTML = `<div class="loader-closed"><div class="check">✓</div>
      <p>Installation abgeschlossen.<br>Das Spiel wurde mit <code>game.destroy()</code> entfernt.</p>
      <button class="btn" id="l-again">Nochmal</button></div>`;
    $('#l-again').onclick = mount;
  };
}

// --- Code-Ansicht --------------------------------------------------------
function snippets() {
  const { id, file, name } = ui.meta, src = ui.src[id].trim(), fileName = file.split('/').pop();
  const div = `<div id="gmlet" style="width:400px;height:300px"></div>`;
  return {
    inline: `${div}\n<script>\n${src}\nGmlet.${id}(document.getElementById('gmlet'));\n</script>`,
    file: `${div}\n<script src="${fileName}"></script>\n<script>\n  Gmlet.${id}(document.getElementById('gmlet'));\n</script>`,
    loader: `<div id="warten" style="position:fixed;inset:0;display:grid;place-items:center;background:#fff">
  <div>
    <p>Einen Moment, gleich geht's los …</p>
    <div id="gmlet" style="width:min(90vw,480px);aspect-ratio:4/3"></div>
  </div>
</div>
<script src="${fileName}"></script>
<script>
  const game = Gmlet.${id}(document.getElementById('gmlet'));

  // Sobald deine Arbeit fertig ist (fetch, Upload, Berechnung …):
  deinLadevorgang().then(() => {
    game.destroy();
    document.getElementById('warten').remove();
  });
</script>`,
    api: `const game = Gmlet.${id}(element); // zeichnet sich in das Element, zeigt "Tippen zum Spielen"

game.start();   // Spiel sofort starten (oder fortsetzen)
game.stop();    // pausieren
game.destroy(); // komplett entfernen: Canvas, Events, Timer

/* Farben über CSS-Variablen am Container (oder einem Elternelement):
   #gmlet { --gm-fg: #222; --gm-bg: #fff; --gm-accent: #e4572e; }

   Größe: Das Spiel füllt den Container. Hat er keine Höhe,
   setzt das Spiel ein passendes Seitenverhältnis. */`,
    source: src
  };
}

function renderCode() {
  $('#code').textContent = snippets()[ui.tab];
  $('#tab-info').textContent = TAB_INFO[ui.tab];
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab == ui.tab));
}

const fmt = n => n < 1024 ? n + ' B' : (n / 1024).toFixed(1).replace('.', ',') + ' kB';

async function renderStats() {
  const src = ui.src[ui.meta.id];
  let gz = '–';
  if (window.CompressionStream) {
    const stream = new Blob([src]).stream().pipeThrough(new CompressionStream('gzip'));
    gz = fmt((await new Response(stream).blob()).size);
  }
  $('#stats').innerHTML = `<span><b>${src.trim().split('\n').length}</b> Zeilen</span>
    <span><b>${fmt(new Blob([src]).size)}</b></span><span><b>${gz}</b> gzip</span>`;
}

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { // Fallback für ältere Browser
    const t = document.createElement('textarea');
    t.value = text; document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
  }
}

// --- Bedienung -----------------------------------------------------------
function bindUi() {
  const seg = (sel, attr, fn) => $(sel).onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    $(sel).querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    fn(b.dataset[attr]);
  };
  seg('#sizes', 'size', v => { ui.size = v; $('#frame').className = 'frame size-' + v; });
  seg('#modes', 'mode', v => { ui.mode = v; mount(); });
  $('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) { ui.tab = b.dataset.tab; renderCode(); } };
  $('#restart').onclick = mount;

  $('#theme').onclick = () => {
    const t = document.documentElement.dataset.theme == 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = localStorage.gmletsTheme = t;
    if (ui.meta) mount(); // Spiele lesen ihre Farben beim Start
  };

  $('#copy').onclick = async () => {
    await copy($('#code').textContent);
    $('#copy').textContent = 'Kopiert ✓';
    setTimeout(() => $('#copy').textContent = 'Kopieren', 1500);
  };
  $('#dl-js').onclick = () => download(ui.meta.file.split('/').pop(), ui.src[ui.meta.id], 'text/javascript');
  $('#dl-html').onclick = () => download(ui.meta.id + '-demo.html', `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${ui.meta.name} – Gmlet</title>
</head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif">
${snippets().inline}
</body>
</html>
`, 'text/html');
}
