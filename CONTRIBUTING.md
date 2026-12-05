# Contributing a game

Thanks for helping out! So that every gmlet can be embedded the same way, there are a few simple rules.

## Rules for a gamelet

1. **One global name**: the game attaches itself as a function to `window.Gmlet`, e.g. `Gmlet.snake`. No other globals.
2. **Container, not page**: the function receives an element and only draws inside it. It fills the element completely and reacts to size changes (`ResizeObserver`).
3. **Same API**: the signature is `Gmlet.<id>(el, options = {})` and it returns `{ start, stop, destroy }`. `destroy()` really removes everything (canvas, event listeners, timers).
4. **Start screen**: after the call the game shows "tap to play" and only starts on input or on `start()`.
5. **Pause on blur**: when the element loses focus, the game pauses.
6. **Keyboard only inside the game**: keyboard events are handled on the element (`tabIndex = 0`), not on `document`. That way the page doesn't scroll by accident and several games don't interfere.
7. **Touch**: playable on phones without the page scrolling along (`touch-action: none`).
8. **Colours**: read `--gm-fg`, `--gm-bg`, `--gm-accent`, with sensible defaults.
9. **Languages**: the game name stays English everywhere. All other texts come in English and German. Use German if `options.lang` or `<html lang>` starts with `de`, otherwise English.
10. **No dependencies, no external requests**: no libraries, no external fonts, no tracking.
11. **Licence header**: first line `/*! Gmlet "Name" · MIT License · https://github.com/monsterminister/gmlets */`.
12. **Your own ideas**: genres and game mechanics are free to use, but please no clones of specific games with their names, characters or graphics.
13. **High scores** only in `localStorage`, under a unique key such as `gmletSnake`.
14. **Code comments in English.**

## Choosing a category

- **Snippet**: everything in one file that works as a single `<script>` block. Use `"category": "snippet"`; the playground sorts it into Small (up to 50 lines), Medium (up to 120) or Large Snippet (up to 250) by counting the lines.
- **Package** or **With assets**: several files in the folder `games/<id>/`. Describe in the pull request how to embed it.

## Template

```js
/*! Gmlet "My Game" · MIT License · https://github.com/monsterminister/gmlets */
window.Gmlet = window.Gmlet || {};
Gmlet.mygame = function (el, o = {}) {
  const W = 200, H = 120; // logical board size
  const T = /^de/.test(o.lang || document.documentElement.lang) // texts: German or English
    ? ['Pause', 'Tippen zum Spielen']
    : ['Paused', 'Tap to play'];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  let k, ox, oy, fg, bg, ac, raf = 0, state = 'ready';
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
  function draw() {
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    x.setTransform(k, 0, 0, k, ox, oy); // from here on, draw in logical units
    // …
  }
  function go() { /* start or resume */ }
  function pause() { /* pause */ }
  function onKey(e) { /* keyboard */ }

  el.addEventListener('keydown', onKey); el.addEventListener('blur', pause);
  fit();
  const ro = new ResizeObserver(fit); ro.observe(el);
  return {
    start: go, stop: pause,
    destroy() { pause(); ro.disconnect(); c.remove(); el.removeEventListener('keydown', onKey); el.removeEventListener('blur', pause); }
  };
};
```

## Registering the game

Add your game to `games/games.json`:

```json
{
  "id": "mygame",
  "file": "games/mygame/mygame.js",
  "category": "snippet",
  "tags": ["keyboard", "touch", "endless"],
  "name": "My Game",
  "description": { "en": "One sentence about the game.", "de": "Ein Satz, worum es geht." },
  "controls": { "en": "How to control it.", "de": "Wie man es steuert." }
}
```

The `id` must match the function name (`Gmlet.mygame`). Tags are keys from the `tags` list at the top of `games.json`; add a new one there if you need it. Then run `python3 tools/build_pages.py` to generate the game's own page and update the sitemap. Test the game in the playground in all sizes, in both languages and in "As loading screen" mode, then open a pull request.
