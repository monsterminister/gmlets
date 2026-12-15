// Gmlets playground · MIT License · https://github.com/monsterminister/gmlets
const $ = s => document.querySelector(s);
const PROFILE = 'https://github.com/monsterminister', REPO = PROFILE + '/gmlets';
const OVERVIEW = 'https://monsterminister.github.io/'; // overview of all projects
const IDEA = REPO + '/issues/new?template=game-idea.yml';
const CDN = 'https://cdn.jsdelivr.net/gh/monsterminister/gmlets@1/'; // jsDelivr serves files straight from the GitHub repo, @1 = latest 1.x release
const ui = { data: null, meta: null, game: null, src: {}, tab: 'inline', size: 'tile', mode: 'normal', timer: 0 };

// --- Translations ----------------------------------------------------------
const I18N = {
  en: {
    tagline: 'Tiny games for waiting times. Copy, paste, play.',
    contribute: 'Suggest a game', moreProjects: 'More projects',
    introTitle: 'No dependencies, no build step, no external requests.',
    intro: 'Every game has the same API and adapts to its container.',
    controls: 'Controls:',
    sizeTile: 'Tile', sizePhone: 'Phone', sizeWide: 'Wide', sizeFull: 'Full',
    modeNormal: 'Normal', modeLoader: 'As loading screen', modeBored: "I'm bored", modeHighscore: 'With highscore', restart: '↻ Restart',
    tabCdn: 'One line (CDN)', tabInline: 'Inline', tabFile: 'As a file', tabLoader: 'Loading screen', tabBored: "I'm bored", tabHighscore: 'Highscore', tabApi: 'API', tabSource: 'Source',
    gamePage: 'Game page ↗',
    copy: 'Copy', copied: 'Copied ✓', dlJs: '⬇ .js file', dlHtml: '⬇ Demo HTML',
    footer: `© 2026 <a href="${OVERVIEW}">Martin Schenk</a> · Gmlets is <a href="${REPO}">open source on GitHub</a> (MIT). All games run locally in your browser, without tracking. · <a href="${OVERVIEW}">More projects</a>`,
    empty: 'Nothing here yet. Suggest a game?',
    lines: 'lines',
    infoCdn: 'One line, nothing to download: the game is loaded from jsDelivr, a free open source CDN. This sends a request to an external server; for strict privacy (GDPR) use Inline or As a file.',
    infoInline: 'Everything in one block: paste it into your HTML page, done.',
    infoFile: 'Download the .js file, put it next to your page and include it with src.',
    infoLoader: 'Example: show the game while something is loading and remove it with destroy() afterwards.',
    infoBored: `Ready to use, for waits without a loading bar: a support page while visitors are stuck in the hotline queue, a booking that takes a while, or plain boredom. After 3 minutes on your page a floating "I'm bored" button appears and opens the game. After 5 minutes of playing, and every 5 minutes after that, a reminder suggests getting back to work, a little more insistently each time. Time spent on the page without playing doesn't count. A small "Gmlets" link in the overlay leads to this project; credit: false removes it. For a random game from the whole collection, use the one-line CDN version instead: <script src="${CDN}extras/bored.js"></script><script>Gmlet.bored();</script>`,
    boredHint: "Imagine your website here, e.g. a support page while you're waiting in the hotline queue. Sped up for this demo: the button appears after 3 seconds instead of 3 minutes, the reminder after 20 seconds of playing instead of 5 minutes.",
    infoHighscore: 'A highscore list for your website: a bar below the game links to it, and it appears at the end of every game. Players roll a name with the dice instead of typing one, so nobody can enter anything indecent. Put highscore.php on your own web space (PHP, no database) and set its address as url. Without url, the list only exists in the browser of each player, as in this demo. A small "Gmlets" link above the list leads to this project; credit: false removes it.',
    infoApi: 'Every Gmlet has the same small API.',
    infoSource: 'The complete source code of the game.',
    installing: 'Installing …', simulated: 'Simulated loading, 20 seconds',
    done: 'Done!', whatNow: 'What now?', keep: 'Keep playing', close: 'Close',
    keepInfo: 'Done, you keep playing',
    closed: 'Installation complete.<br>The game was removed with <code>game.destroy()</code>.',
    again: 'Again',
    fatalTitle: 'Please open this page through a web server',
    fatalText: 'The playground loads the games with <code>fetch()</code>, which does not work via <code>file://</code>.',
    fatalOpen: 'Then open <a href="http://localhost:8080">http://localhost:8080</a>. The games themselves need no server, only this overview page.',
    waitText: 'One moment, almost there …',
    waitComment: '// As soon as your work is done (fetch, upload, calculation …):',
    waitFn: 'yourLoadingTask',
    api: id => `const game = Gmlet.${id}(element); // draws into the element, shows "tap to play"
const game = Gmlet.${id}(element, { lang: 'de' }); // optional: German texts

game.start();   // start right away (or resume)
game.stop();    // pause
game.destroy(); // remove everything: canvas, events, timers

/* Colours via CSS variables on the container (or a parent):
   #gmlet { --gm-fg: #222; --gm-bg: #fff; --gm-accent: #e4572e; }

   Size: the game fills its container. If the container has no
   height, the game sets a matching aspect ratio itself.

   Language: English by default, German if lang: 'de' is passed
   or the page has <html lang="de">. */`
  },
  de: {
    tagline: 'Mini-Spiele für Wartezeiten. Kopieren, einfügen, spielen.',
    contribute: 'Spiel vorschlagen', moreProjects: 'Weitere Projekte',
    introTitle: 'Ohne Abhängigkeiten, ohne Build, ohne externe Requests.',
    intro: 'Jedes Spiel hat dieselbe API und passt sich an seinen Container an.',
    controls: 'Steuerung:',
    sizeTile: 'Kachel', sizePhone: 'Handy', sizeWide: 'Breit', sizeFull: 'Voll',
    modeNormal: 'Normal', modeLoader: 'Als Ladebildschirm', modeBored: 'Mir ist langweilig', modeHighscore: 'Mit Highscore', restart: '↻ Neu laden',
    tabCdn: 'Eine Zeile (CDN)', tabInline: 'Inline', tabFile: 'Als Datei', tabLoader: 'Ladebildschirm', tabBored: 'Mir ist langweilig', tabHighscore: 'Highscore', tabApi: 'API', tabSource: 'Quellcode',
    gamePage: 'Spieleseite ↗',
    copy: 'Kopieren', copied: 'Kopiert ✓', dlJs: '⬇ .js-Datei', dlHtml: '⬇ Demo-HTML',
    footer: `© 2026 <a href="${OVERVIEW}">Martin Schenk</a> · Gmlets ist <a href="${REPO}">Open Source auf GitHub</a> (MIT). Alle Spiele laufen lokal im Browser, ohne Tracking. · <a href="${OVERVIEW}">Weitere Projekte</a>`,
    empty: 'Noch leer. Spiel vorschlagen?',
    lines: 'Zeilen',
    infoCdn: 'Eine Zeile, nichts herunterladen: Das Spiel kommt von jsDelivr, einem kostenlosen Open-Source-CDN. Dabei geht eine Anfrage an einen externen Server; wenn es DSGVO-streng sein soll, nimm Inline oder Als Datei.',
    infoInline: 'Alles in einem Block: einfach in deine HTML-Seite einfügen, fertig.',
    infoFile: 'Lade die .js-Datei herunter, leg sie neben deine Seite und binde sie mit src ein.',
    infoLoader: 'Beispiel: Spiel während eines Ladevorgangs zeigen und danach mit destroy() entfernen.',
    infoBored: `Fix fertig für Wartezeiten ohne Ladebalken: eine Supportseite, während man in der Warteschleife der Hotline hängt, eine Buchung, die dauert, oder einfach Langeweile. Nach 3 Minuten auf deiner Seite erscheint ein schwebender Button „Mir ist langweilig“ und öffnet das Spiel. Nach 5 Minuten Spielzeit, und danach alle 5 Minuten, kommt eine Erinnerung, wieder an die Arbeit zu gehen, jedes Mal etwas eindringlicher. Zeit auf der Seite ohne Spielen zählt nicht. Ein kleiner Link „Gmlets“ im Overlay führt zu diesem Projekt, credit: false entfernt ihn. Für ein zufälliges Spiel aus der ganzen Sammlung nimm die Ein-Zeilen-Variante per CDN: <script src="${CDN}extras/bored.js"></script><script>Gmlet.bored();</script>`,
    boredHint: 'Stell dir hier deine Webseite vor, z. B. eine Supportseite, während du in der Warteschleife der Hotline hängst. In dieser Demo geht alles schneller: Der Button erscheint nach 3 Sekunden statt nach 3 Minuten, die Erinnerung nach 20 Sekunden Spielzeit statt nach 5 Minuten.',
    infoHighscore: 'Eine Bestenliste für deine Webseite: Eine Leiste unter dem Spiel führt hin, und am Ende jedes Spiels erscheint sie von selbst. Namen werden gewürfelt statt eingetippt, so kann niemand etwas Unanständiges eintragen. Leg highscore.php auf deinen eigenen Webspace (PHP, ohne Datenbank) und gib die Adresse als url an. Ohne url gibt es die Liste nur im Browser des jeweiligen Spielers, so wie in dieser Demo. Ein kleiner Link „Gmlets“ über der Liste führt zu diesem Projekt, credit: false entfernt ihn.',
    infoApi: 'Jedes Gmlet hat dieselbe kleine API.',
    infoSource: 'Der komplette Quellcode des Spiels.',
    installing: 'Installation läuft …', simulated: 'Simulierter Ladevorgang, 20 Sekunden',
    done: 'Fertig!', whatNow: 'Was jetzt?', keep: 'Weiterspielen', close: 'Schließen',
    keepInfo: 'Fertig, du spielst weiter',
    closed: 'Installation abgeschlossen.<br>Das Spiel wurde mit <code>game.destroy()</code> entfernt.',
    again: 'Nochmal',
    fatalTitle: 'Bitte über einen Webserver öffnen',
    fatalText: 'Die Spielwiese lädt die Spiele per <code>fetch()</code>, und das klappt nicht über <code>file://</code>.',
    fatalOpen: 'Dann <a href="http://localhost:8080">http://localhost:8080</a> öffnen. Die Spiele selbst brauchen keinen Server, nur diese Übersichtsseite.',
    waitText: 'Einen Moment, gleich geht\'s los …',
    waitComment: '// Sobald deine Arbeit fertig ist (fetch, Upload, Berechnung …):',
    waitFn: 'deinLadevorgang',
    api: id => `const game = Gmlet.${id}(element); // zeichnet sich in das Element, zeigt "Tippen zum Spielen"
const game = Gmlet.${id}(element, { lang: 'de' }); // optional: deutsche Texte

game.start();   // Spiel sofort starten (oder fortsetzen)
game.stop();    // pausieren
game.destroy(); // komplett entfernen: Canvas, Events, Timer

/* Farben über CSS-Variablen am Container (oder einem Elternelement):
   #gmlet { --gm-fg: #222; --gm-bg: #fff; --gm-accent: #e4572e; }

   Größe: Das Spiel füllt den Container. Hat er keine Höhe,
   setzt das Spiel ein passendes Seitenverhältnis.

   Sprache: standardmäßig Englisch, Deutsch mit lang: 'de'
   oder wenn die Seite <html lang="de"> hat. */`
  }
};
const lang = () => document.documentElement.lang == 'de' ? 'de' : 'en';
const t = key => I18N[lang()][key];
const L = v => v && typeof v == 'object' ? v[lang()] || v.en : v; // pick language from {en, de}

init();

async function init() {
  try {
    ui.data = await (await fetch('games/games.json', { cache: 'no-cache' })).json();
  } catch (e) {
    $('#main').innerHTML = `<div class="fatal"><h2>${t('fatalTitle')}</h2><p>${t('fatalText')}</p>
      <pre>cd gmlets\npython3 -m http.server 8080</pre><p>${t('fatalOpen')}</p></div>`;
    return;
  }
  // Load all game sources up front: snippets are sorted into S/M/L by their line count
  await Promise.all(ui.data.games.map(async g => {
    ui.src[g.id] = await (await fetch(g.file, { cache: 'no-cache' })).text();
    if (g.category != 'snippet') return;
    const lines = ui.src[g.id].trim().split('\n').length, tiers = ui.data.categories.filter(c => c.maxLines);
    g.category = (tiers.find(c => lines <= c.maxLines) || tiers[tiers.length - 1]).id;
  }));
  for (const x of ['bored', 'highscore']) { // the extensions: "I'm bored" button and highscore list
    ui.src[x] = await (await fetch(`extras/${x}.js`, { cache: 'no-cache' })).text();
    const s = document.createElement('script'); s.textContent = ui.src[x]; document.head.append(s);
  }
  bindUi();
  applyLang();
  const id = location.hash.slice(1);
  select(ui.data.games.some(g => g.id == id) ? id : ui.data.games[0].id);
}

function applyLang() {
  document.querySelectorAll('[data-i18n]').forEach(n => n.textContent = t(n.dataset.i18n));
  document.querySelectorAll('[data-i18n-html]').forEach(n => n.innerHTML = t(n.dataset.i18nHtml));
  $('#lang').textContent = lang() == 'de' ? 'EN' : 'DE';
  renderList();
}

function renderList() {
  const { categories, games, tags } = ui.data;
  $('#list').innerHTML = categories.map(cat => {
    const list = games.filter(g => g.category == cat.id);
    const items = list.length
      ? list.map(g => `<button class="game-btn" data-id="${g.id}"><b>${L(g.name)}</b><span>${g.tags.map(x => L(tags[x]) || x).join(' · ')}</span></button>`).join('')
      : `<a class="empty" href="${IDEA}">${t('empty')}</a>`;
    return `<section class="cat"><h3><span class="dot ${cat.id}"></span>${L(cat.name)}<small>${list.length}</small></h3>
      <p>${L(cat.description)}</p>${items}</section>`;
  }).join('');
  if (ui.meta) markActive();
  $('#list').onclick = e => { const b = e.target.closest('.game-btn'); if (b) select(b.dataset.id); };
}

const markActive = () => document.querySelectorAll('.game-btn').forEach(b => b.classList.toggle('active', b.dataset.id == ui.meta.id));

function renderHead() {
  const meta = ui.meta, cat = ui.data.categories.find(c => c.id == meta.category);
  $('#g-name').textContent = L(meta.name);
  $('#g-desc').textContent = L(meta.description);
  $('#g-controls').textContent = L(meta.controls);
  $('#g-cat').textContent = L(cat.name);
  $('#g-cat').className = 'badge ' + cat.id;
  $('#g-page').href = `games/${meta.id}/`;
  document.title = `${L(meta.name)} – Gmlets`;
}

function select(id) {
  const meta = ui.data.games.find(g => g.id == id);
  ui.meta = meta;
  history.replaceState(null, '', '#' + id);
  markActive(); renderHead();
  if (!window.Gmlet || !Gmlet[id]) { // run exactly the code that is shown, so preview and code view never differ
    const s = document.createElement('script');
    s.textContent = ui.src[id]; document.head.append(s);
  }
  mount(); renderCode(); renderStats();
}

// --- Preview ---------------------------------------------------------------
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
      <div class="loader-head"><span class="spinner"></span><span id="l-text">${t('installing')}</span></div>
      <div class="loader-game" id="game"></div>
      <div class="bar"><span id="l-bar"></span></div>
      <div class="loader-foot" id="l-foot"><span id="l-pct">0 %</span><span class="hint">${t('simulated')}</span></div>
    </div>`;
    runLoader();
  } else if (ui.mode == 'bored') {
    frame.innerHTML = `<div class="fake-page" id="fake"><i></i><i></i><i></i><i></i><p>${t('boredHint')}</p></div>`;
    ui.game = Gmlet.bored({ root: $('#fake'), games: [ui.meta.id], after: 3, remind: 20, lang: lang() });
    return;
  } else {
    frame.innerHTML = '<div id="game" class="game"></div>';
  }
  ui.game = ui.mode == 'highscore' ? Gmlet.highscore(ui.meta.id, $('#game'), { lang: lang() }) : Gmlet[ui.meta.id]($('#game'), { lang: lang() });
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
  $('#l-text').textContent = t('done');
  $('.spinner').classList.add('done');
  $('#l-foot').innerHTML = `<span>${t('whatNow')}</span><span class="loader-btns">
    <button class="btn small" id="l-keep">${t('keep')}</button>
    <button class="btn small primary" id="l-close">${t('close')}</button></span>`;
  $('#l-keep').onclick = () => { $('#l-foot').innerHTML = `<span>100 %</span><span class="hint">${t('keepInfo')}</span>`; $('#game').focus(); };
  $('#l-close').onclick = () => {
    stopGame();
    $('#frame').innerHTML = `<div class="loader-closed"><div class="check">✓</div>
      <p>${t('closed')}</p><button class="btn" id="l-again">${t('again')}</button></div>`;
    $('#l-again').onclick = mount;
  };
}

// --- Code view -------------------------------------------------------------
function snippets() {
  const { id, file } = ui.meta, src = ui.src[id].trim(), fileName = file.split('/').pop();
  const div = `<div id="gmlet" style="width:400px;height:300px"></div>`;
  const opts = lang() == 'de' ? ", { lang: 'de' }" : '';
  const call = `Gmlet.${id}(document.getElementById('gmlet')${opts})`;
  return {
    cdn: `${div}\n<script src="${CDN}${file}"></script>\n<script>${call};</script>`,
    inline: `${div}\n<script>\n${src}\n${call};\n</script>`,
    file: `${div}\n<script src="${fileName}"></script>\n<script>\n  ${call};\n</script>`,
    loader: `<div id="waiting" style="position:fixed;inset:0;display:grid;place-items:center;background:#fff">
  <div>
    <p>${t('waitText')}</p>
    <div id="gmlet" style="width:min(90vw,480px);aspect-ratio:4/3"></div>
  </div>
</div>
<script src="${fileName}"></script>
<script>
  const game = ${call};

  ${t('waitComment')}
  ${t('waitFn')}().then(() => {
    game.destroy();
    document.getElementById('waiting').remove();
  });
</script>`,
    bored: `<script>\n${ui.src.bored.trim()}\n\n${src}\n\n// seconds on the page until the button appears, seconds of playing between reminders,\n// mood: 'work' (\"back to work\") or 'wait' (support page, hotline queue)\nGmlet.bored({ after: 180, remind: 300, mood: 'work'${lang() == 'de' ? ", lang: 'de'" : ''} });\n</script>`,
    highscore: `${div}\n<script>\n${ui.src.highscore.trim()}\n\n${src}\n\n// url: where you put highscore.php; leave it out for a list in this browser only\nGmlet.highscore('${id}', document.getElementById('gmlet'), { url: '/highscore.php'${lang() == 'de' ? ", lang: 'de'" : ''} });\n</script>`,
    api: t('api')(id),
    source: src
  };
}

const TAB_INFO = { cdn: 'infoCdn', inline: 'infoInline', file: 'infoFile', loader: 'infoLoader', bored: 'infoBored', highscore: 'infoHighscore', api: 'infoApi', source: 'infoSource' };
function renderCode() {
  $('#code').textContent = snippets()[ui.tab];
  $('#tab-info').textContent = t(TAB_INFO[ui.tab]);
  $('#dl-php').hidden = ui.tab != 'highscore';
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab == ui.tab));
}

const fmt = n => {
  const kb = (n / 1024).toFixed(1);
  return n < 1024 ? n + ' B' : (lang() == 'de' ? kb.replace('.', ',') : kb) + ' kB';
};

async function renderStats() {
  const src = ui.src[ui.meta.id];
  let gz = '–';
  if (window.CompressionStream) {
    const stream = new Blob([src]).stream().pipeThrough(new CompressionStream('gzip'));
    gz = fmt((await new Response(stream).blob()).size);
  }
  $('#stats').innerHTML = `<span><b>${src.trim().split('\n').length}</b> ${t('lines')}</span>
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
  catch (e) { // fallback for older browsers
    const tx = document.createElement('textarea');
    tx.value = text; document.body.append(tx); tx.select(); document.execCommand('copy'); tx.remove();
  }
}

// --- Controls --------------------------------------------------------------
function bindUi() {
  const seg = (sel, attr, fn) => $(sel).onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    $(sel).querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    fn(b.dataset[attr]);
  };
  seg('#sizes', 'size', v => { ui.size = v; $('#frame').className = 'frame size-' + v; });
  seg('#modes', 'mode', v => {
    ui.mode = v; mount();
    // show the matching code: loading screen, "I'm bored" and highscore have their own tab, Normal goes back to Inline
    const tab = v == 'normal' ? (['loader', 'bored', 'highscore'].includes(ui.tab) ? 'inline' : ui.tab) : v;
    if (tab != ui.tab) { ui.tab = tab; renderCode(); }
  });
  $('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) { ui.tab = b.dataset.tab; renderCode(); } };
  $('#restart').onclick = mount;

  $('#theme').onclick = () => {
    const th = document.documentElement.dataset.theme == 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = localStorage.gmletsTheme = th;
    if (ui.meta) mount(); // games read their colours on start
  };
  $('#lang').onclick = () => {
    document.documentElement.lang = localStorage.gmletsLang = lang() == 'de' ? 'en' : 'de';
    applyLang();
    if (ui.meta) { renderHead(); mount(); renderCode(); renderStats(); }
  };

  $('#copy').onclick = async () => {
    await copy($('#code').textContent);
    $('#copy').textContent = t('copied');
    setTimeout(() => $('#copy').textContent = t('copy'), 1500);
  };
  $('#dl-js').onclick = () => download(ui.meta.file.split('/').pop(), ui.src[ui.meta.id], 'text/javascript');
  $('#dl-html').onclick = () => download(ui.meta.id + '-demo.html', `<!DOCTYPE html>
<html lang="${lang()}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${L(ui.meta.name)} – Gmlet</title>
</head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif">
${snippets().inline}
</body>
</html>
`, 'text/html');
}
