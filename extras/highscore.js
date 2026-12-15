/*! Gmlet "Highscore" extension v1.6.1 · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.highscore = function (id, el, o = {}) {
  // Starts the game `id` in `el`, with a highscore bar below it and the list at the end of every game.
  // o.url: address of highscore.php on your own site. Without it, the list only exists in this browser.
  // A small link to the Gmlets website (with the version) is shown above the list; credit: false removes it.
  const VERSION = '1.6.1';
  const de = /^de/.test(o.lang || document.documentElement.lang), TOP = 10;
  const T = de ? { title: 'Highscore', save: 'Eintragen', again: 'Nochmal', back: 'Zurück zum Spiel', roll: 'Anderen Namen würfeln', close: 'Schließen',
    you: 'Dein Ergebnis: ', dup: 'mit diesem Namen schon ', empty: 'Noch keine Einträge', local: 'Nur in diesem Browser', load: 'Wird geladen …', err: 'Highscore gerade nicht erreichbar', lost: 'Nur Siege kommen in die Liste' }
    : { title: 'Highscore', save: 'Save', again: 'Play again', back: 'Back to the game', roll: 'Roll another name', close: 'Close',
    you: 'Your result: ', dup: 'this name already has ', empty: 'No entries yet', local: 'Only in this browser', load: 'Loading …', err: 'Highscore not available right now', lost: 'Only wins make the list' };
  // Players roll a name instead of typing one, so nobody can enter anything indecent. Only the two positions
  // are stored, so both languages need the same order. If you change the number of words, change highscore.php too.
  const ADJ = (de ? 'Flotter,Verschlafener,Mutiger,Schlauer,Fröhlicher,Leiser,Tapferer,Lustiger,Geduldiger,Neugieriger,Gemütlicher,Funkelnder,Freundlicher,Höflicher,Kühner,Bunter,Goldener,Silberner,Tanzender,Singender,Fliegender,Hüpfender,Träumender,Lachender,Galaktischer,Kosmischer,Magischer,Legendärer,Königlicher,Eleganter,Genialer,Fleißiger,Hungriger,Pfiffiger,Zufriedener,Verblüffter,Entspannter,Sagenhafter,Rätselhafter,Flinker,Abenteuerlicher,Aufgeweckter,Ausgeschlafener,Begeisterter,Bescheidener,Charmanter,Eifriger,Einfallsreicher,Entschlossener,Fantastischer,Fairer,Geschickter,Glänzender,Glücklicher,Großartiger,Gutmütiger,Heiterer,Hilfsbereiter,Kreativer,Listiger,Musikalischer,Nachdenklicher,Optimistischer,Poetischer,Putziger,Rasanter,Ruhiger,Sanfter,Schneller,Staunender,Strahlender,Sportlicher,Tüftelnder,Treuer,Unermüdlicher,Verspielter,Vergnügter,Wachsamer,Wandernder,Winkender'
    : 'Speedy,Sleepy,Brave,Clever,Cheerful,Quiet,Gallant,Funny,Patient,Curious,Cozy,Sparkling,Friendly,Polite,Bold,Colourful,Golden,Silver,Dancing,Singing,Flying,Hopping,Dreaming,Laughing,Galactic,Cosmic,Magic,Legendary,Royal,Elegant,Brilliant,Busy,Hungry,Nifty,Happy,Puzzled,Relaxed,Fabulous,Mysterious,Swift,Adventurous,Bright,Rested,Thrilled,Modest,Charming,Eager,Inventive,Determined,Fantastic,Fair,Skilful,Shiny,Lucky,Great,Kind,Jolly,Helpful,Creative,Crafty,Musical,Thoughtful,Optimistic,Poetic,Cute,Rapid,Calm,Gentle,Fast,Amazed,Radiant,Sporty,Tinkering,Loyal,Tireless,Playful,Merry,Alert,Wandering,Waving').split(',');
  const ANI = (de ? 'Dachs,Otter,Fuchs,Igel,Bär,Wolf,Hase,Luchs,Hamster,Pinguin,Papagei,Frosch,Falke,Adler,Uhu,Specht,Storch,Rabe,Delfin,Oktopus,Krebs,Käfer,Elch,Hirsch,Tiger,Löwe,Leopard,Panda,Koala,Gepard,Waschbär,Maulwurf,Marder,Pfau,Schwan,Kranich,Seehund,Kakadu,Tukan,Drache,Alligator,Albatros,Bison,Dackel,Dalmatiner,Dingo,Fasan,Fink,Flamingo,Gecko,Goldfisch,Grashüpfer,Hai,Hummer,Husky,Jaguar,Kiwi,Kojote,Kolibri,Kondor,Kuckuck,Lachs,Leguan,Marienkäfer,Orca,Pelikan,Pudel,Puma,Salamander,Schmetterling,Schwertfisch,Seestern,Siebenschläfer,Skorpion,Spatz,Steinbock,Strauß,Tapir,Thunfisch,Zaunkönig'
    : 'Badger,Otter,Fox,Hedgehog,Bear,Wolf,Hare,Lynx,Hamster,Penguin,Parrot,Frog,Falcon,Eagle,Owl,Woodpecker,Stork,Raven,Dolphin,Octopus,Crab,Beetle,Moose,Stag,Tiger,Lion,Leopard,Panda,Koala,Cheetah,Raccoon,Mole,Marten,Peacock,Swan,Crane,Seal,Cockatoo,Toucan,Dragon,Alligator,Albatross,Bison,Dachshund,Dalmatian,Dingo,Pheasant,Finch,Flamingo,Gecko,Goldfish,Grasshopper,Shark,Lobster,Husky,Jaguar,Kiwi,Coyote,Hummingbird,Condor,Cuckoo,Salmon,Iguana,Ladybird,Orca,Pelican,Poodle,Puma,Salamander,Butterfly,Swordfish,Starfish,Dormouse,Scorpion,Sparrow,Ibex,Ostrich,Tapir,Tuna,Wren').split(',');
  const asc = id == 'quicktap' || id == 'paddle'; // here the shortest time wins
  const better = (a, b) => asc ? a < b : a > b;
  const fmt = s => id == 'quicktap' ? s + ' ms' : id == 'paddle' ? (s / 1000).toFixed(1).replace('.', de ? ',' : '.') + ' s' : String(s);
  const label = n => `${ADJ[n[0]]} ${ANI[n[1]]}`, same = (a, b) => a.join() == b.join();
  const valid = n => Array.isArray(n) && n.length > 1 && ADJ[n[0]] && ANI[n[1]];
  const rnd = n => Math.random() * n | 0;
  const read = (key, fallback) => { try { return JSON.parse(localStorage[key]) || fallback; } catch (e) { return fallback; } };

  // --- Storage: your server or this browser ------------------------------------
  let list = null, failed = false; // entries { n: [adjective, animal], s: score }, best first
  const clean = l => l.filter(e => e && valid(e.n) && e.s > 0).map(e => ({ n: e.n.slice(0, 2), s: +e.s })) // up to v1.3 names had a number
    .filter((e, i, all) => all.findIndex(x => same(x.n, e.n)) == i);
  const taken = n => list && list.some(e => same(e.n, n));
  function roll() { let n; do n = [rnd(ADJ.length), rnd(ANI.length)]; while (taken(n)); return n; }
  const own = read('gmletName', null); // the name saved last time is suggested again
  let name = valid(own) ? own.slice(0, 2) : roll(), mineYet = valid(own);
  function insert(l, e) { // every name appears once, with its best score
    const old = l.find(x => same(x.n, e.n));
    if (old && !better(e.s, old.s)) return l;
    l = l.filter(x => x != old); const i = l.findIndex(x => better(e.s, x.s));
    l.splice(i < 0 ? l.length : i, 0, e); return l.slice(0, TOP);
  }
  async function request(entry) {
    if (!o.url) {
      const all = read('gmletScores', {}); let l = clean(all[id] || []);
      if (entry) { all[id] = l = insert(l, entry); localStorage.gmletScores = JSON.stringify(all); }
      return l;
    }
    const r = await fetch(o.url + (o.url.includes('?') ? '&' : '?') + 'game=' + encodeURIComponent(id), entry
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entry) } : { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    return clean((await r.json()).list).slice(0, TOP);
  }
  let calls = 0;
  async function load(entry) {
    const call = ++calls; // only the latest answer counts
    try { const l = await request(entry); if (dead || call != calls) return; list = l; failed = false; if (entry) saved = mineYet = true; else if (!mineYet && taken(name)) name = roll(); }
    catch (e) { if (call != calls) return; failed = true; }
    if (!dead) { busy = false; render(); }
  }

  // --- Elements ------------------------------------------------------------------
  if (!document.getElementById('gmh-css')) document.head.insertAdjacentHTML('beforeend', `<style id="gmh-css">
.gmh-bar,.gmh-panel{box-sizing:border-box;font:13px/1.3 system-ui,sans-serif;color:var(--gm-fg,#222);background:var(--gm-bg,#fff)}
.gmh-bar{all:unset;box-sizing:border-box;display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;height:28px;padding:0 10px;cursor:pointer;
  font:600 12px/1 system-ui,sans-serif;color:var(--gm-fg,#222);background:var(--gm-bg,#fff)}
.gmh-bar span{white-space:nowrap}.gmh-bar span+span{overflow:hidden;text-overflow:ellipsis;font-weight:400;line-height:1.4;opacity:.75}
.gmh-panel{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;gap:6px;padding:8px 12px;outline:0}
.gmh-panel[hidden]{display:none}.gmh-head{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:15px}
.gmh-head a{margin-left:auto;padding:2px 10px;color:inherit;font-size:12px;font-weight:400;opacity:.75}.gmh-head small{display:inline-block;font-size:10px;opacity:.6}
.gmh-panel ol{flex:1;min-height:0;overflow:auto;margin:0;padding:0;list-style:none}
.gmh-panel li{display:flex;gap:8px;padding:2px 6px;border-radius:6px}.gmh-panel li b{width:1.6em;text-align:right}.gmh-panel li span{flex:1;min-width:0}.gmh-panel li em{font-style:normal}
.gmh-panel li.me{box-shadow:inset 0 0 0 2px var(--gm-accent,#e4572e);font-weight:700;padding:4px 6px}
.gmh-info{text-align:center;font-size:12px}.gmh-foot{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.gmh-panel button{all:unset;box-sizing:border-box;cursor:pointer;white-space:nowrap;padding:5px 10px;border-radius:8px;font-weight:600;border:2px solid var(--gm-accent,#e4572e)}
.gmh-panel button.main{background:var(--gm-accent,#e4572e);color:#fff}.gmh-panel .gmh-head button{border:0;padding:2px 6px}
.gmh-bar:focus-visible,.gmh-panel button:focus-visible{outline:2px solid currentColor;outline-offset:-2px}
</style>`);
  const make = (tag, cls, text, click) => {
    const d = document.createElement(tag); d.className = cls; d.textContent = text || '';
    if (click) { d.type = 'button'; d.onclick = () => performance.now() > lock && click(); } return d;
  };
  let lock = 0, score = null, saved = false, busy = false, dead = false, ended = false; // lock: ignore taps right after the game ended
  const filled = el.clientHeight > 0, gel = make('div', ''), bar = make('button', 'gmh-bar', '', () => open()), panel = make('div', 'gmh-panel');
  if (getComputedStyle(el).position == 'static') el.style.position = 'relative';
  el.style.isolation = 'isolate'; panel.hidden = true; panel.tabIndex = -1;
  if (filled) { gel.style.cssText = 'position:absolute;inset:0 0 28px'; bar.style.cssText = 'position:absolute;left:0;bottom:0'; }
  el.append(gel, bar, panel);

  function render() {
    bar.replaceChildren(make('span', '', '🏆 ' + T.title), make('span', '', list && list[0] ? `${fmt(list[0].s)} · ${label(list[0].n)}` : ''));
    if (panel.hidden) return;
    const mine = score > 0 && { n: name, s: score }, old = mine && list && list.find(e => same(e.n, name));
    const fits = mine && !saved && list && list.filter(e => !better(score, e.s)).length < TOP; // good enough for the list?
    const beaten = fits && old && !better(score, old.s), rows = fits && !beaten ? insert(list, mine) : list || [];
    const head = make('div', 'gmh-head', '🏆 ' + T.title), ol = make('ol', ''), foot = make('div', 'gmh-foot');
    const x = make('button', '', '✕', close); x.setAttribute('aria-label', T.close);
    if (o.credit !== false) {
      const a = make('a', '', 'Gmlets '); a.append(make('small', '', VERSION)); a.href = 'https://monsterminister.github.io/gmlets/'; a.target = '_blank'; a.rel = 'nofollow noopener'; head.append(a);
    }
    head.append(x);
    rows.forEach((e, i) => {
      const li = make('li', mine && same(e.n, name) && (fits || saved) ? 'me' : '');
      li.append(make('b', '', i + 1 + '.'), make('span', '', label(e.n)), make('em', '', fmt(e.s))); ol.append(li);
    });
    const info = failed ? (mine && !saved ? T.you + fmt(score) + ' · ' : '') + T.err : !list ? T.load : beaten ? `${T.you}${fmt(score)} · ${T.dup}${fmt(old.s)}` : ended && !score && id == 'paddle' ? T.lost
      : ended && !fits && !saved ? T.you + fmt(score) : !rows.length ? T.empty : o.url ? '' : T.local;
    if (fits) {
      const dice = make('button', '', '🎲', () => { if (!busy) { name = roll(); mineYet = false; render(); } }); dice.title = T.roll; dice.setAttribute('aria-label', T.roll); foot.append(dice);
      if (!beaten) foot.append(make('button', 'main', T.save, () => {
        if (busy) return; busy = true; localStorage.gmletName = JSON.stringify(name); load({ n: name, s: score });
      }));
    }
    foot.append(ended ? make('button', fits ? '' : 'main', T.again, () => { close(); game.start(); }) : make('button', 'main', T.back, close));
    panel.replaceChildren(head, ol, make('div', 'gmh-info', info), foot);
    const me = ol.querySelector('.me'); if (me) ol.scrollTop = me.offsetTop - ol.offsetTop - ol.clientHeight / 2 + 12;
    panel.focus({ preventScroll: true });
  }
  function open(result) { // with a result: the game has just ended
    ended = result !== undefined; score = ended ? result : null; saved = false;
    lock = ended ? performance.now() + 500 : 0;
    if (!ended) game.stop();
    panel.hidden = false; render(); if (!busy) load();
  }
  function close() { panel.hidden = true; gel.focus({ preventScroll: true }); }
  panel.onkeydown = e => {
    if (e.key == 'Escape') { e.stopPropagation(); if (performance.now() > lock) close(); }
    else if (e.target == panel && (e.key == ' ' || e.key.startsWith('Arrow'))) e.preventDefault(); // don't scroll the page
  };
  // While the list is open, the game below must not react (e.g. when a finger is lifted after the last swipe)
  const guard = e => { if (!panel.hidden) { e.stopImmediatePropagation(); e.preventDefault(); } };
  ['pointerdown', 'pointerup', 'keydown'].forEach(t => gel.addEventListener(t, guard, true));
  const focus = () => (panel.hidden ? gel : panel).focus({ preventScroll: true }); // el.focus() reaches the game
  if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
  el.addEventListener('focus', focus);

  const game = Gmlet[id](gel, { ...o, onEnd(s) { setTimeout(() => { if (!dead) open(s); }); if (o.onEnd) o.onEnd(s); } });
  render(); load();
  return {
    start() { if (!panel.hidden) close(); game.start(); }, stop: game.stop,
    destroy() { dead = true; game.destroy(); gel.remove(); bar.remove(); panel.remove(); el.removeEventListener('focus', focus); el.style.isolation = ''; }
  };
};
