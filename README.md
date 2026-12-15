# Gmlets ▚

**Tiny games for waiting times. Copy, paste, play.**

🎮 **Playground:** https://monsterminister.github.io/gmlets/ · 🧰 [More projects by Martin Schenk](https://monsterminister.github.io/) · 🇩🇪 [Deutsche Version](README.de.md)

Gmlets ("gamelets") are tiny open source browser games for loading screens, long uploads, installations or 404 pages. Every game is built so you can drop it into your own project with a few lines of code:

- **No dependencies**: no framework, no npm, no build step
- **No external requests**: no fonts, no CDN, no tracking (privacy friendly, works offline)
- **One API for all games**: `start()`, `stop()`, `destroy()`
- **Adapts to its container**, works with keyboard, mouse and touch
- **Customisable** colours via CSS variables
- **English and German** texts built in

## Quick start

The fastest way is one line from the jsDelivr CDN, nothing to download:

```html
<div id="gmlet" style="width:400px;height:300px"></div>
<script src="https://cdn.jsdelivr.net/gh/monsterminister/gmlets@1/games/snake/snake.js"></script>
<script>Gmlet.snake(document.getElementById('gmlet'));</script>
```

`@1` always gives you the latest 1.x release, so fixes arrive automatically but nothing breaks. Pin an exact version with `@1.0.0`, or use `@main` for the newest code.

This loads the file from an external server. If you want no external requests at all (e.g. for GDPR), use your own copy:

```html
<div id="gmlet" style="width:400px;height:300px"></div>
<script src="snake.js"></script>
<script>
  const game = Gmlet.snake(document.getElementById('gmlet'));
  // later, when loading is done:
  // game.destroy();
</script>
```

Every snippet can also be pasted straight into the `<script>` block, so you don't need an extra file at all.

## "I'm bored" button

For waits without a loading bar: a support page while visitors are stuck in the hotline queue, a booking that takes a while, or plain boredom. After a few minutes on your page (default 3), a floating "I'm bored" button appears. It opens a random Gmlet in an overlay. After 5 minutes of playing, and every 5 minutes after that, a reminder suggests getting back to work, with a choice to keep playing. Only playing time counts, and each reminder is a little more insistent than the last. A small "Gmlets" link in the overlay leads to this project, see `credit` below. With `mood: 'wait'` the reminders are written for people waiting, e.g. in a hotline queue, instead of people who should be working.

```html
<script src="https://cdn.jsdelivr.net/gh/monsterminister/gmlets@1/extras/bored.js"></script>
<script>Gmlet.bored();</script>
```

Options, all optional:

```js
Gmlet.bored({
  after: 180,              // seconds on the page (tab visible) until the button appears
  remind: 300,             // seconds of playing between reminders
  games: ['snake', 'cubehop'], // pick from these; default: all games
  mood: 'wait',            // reminder texts: 'work' (default, "back to work") or 'wait' (support page, hotline queue)
  credit: false,           // removes the small "Gmlets" link in the overlay
  lang: 'de'               // default: <html lang>, otherwise English
});
```

Without `games`, the button uses the Gmlets already on the page, or else loads a random one from the collection. For no external requests at all, paste `extras/bored.js` and the games you want into your page. The playground's "I'm bored" tab gives you that block ready to copy.

## Highscore list

An optional extension that works with every game: a bar below the game links to the highscore list, and the list appears at the end of every game. It belongs to your website, there is no central server. Players **roll a name with the dice** ("Sleepy Otter") instead of typing one, so nobody can enter anything indecent and nobody has to give their real name.

1. Put [`extras/highscore.php`](extras/highscore.php) on your web space. It needs PHP 7.4 or newer and write access to its folder, but no database.
2. Start the game through the extension:

```html
<div id="gmlet" style="width:400px;height:300px"></div>
<script src="https://cdn.jsdelivr.net/gh/monsterminister/gmlets@1/games/snake/snake.js"></script>
<script src="https://cdn.jsdelivr.net/gh/monsterminister/gmlets@1/extras/highscore.js"></script>
<script>Gmlet.highscore('snake', document.getElementById('gmlet'), { url: '/highscore.php' });</script>
```

- **Without `url`**, the list is kept in each player's browser. That also works on static sites such as GitHub Pages.
- **With the "I'm bored" button:** load `extras/highscore.js` as well and call `Gmlet.bored({ highscore: '/highscore.php' })`.
- **Ranking:** the highest score wins. In Quick Tap it is the shortest reaction time, in Paddle Duel the fastest win.
- **Deleting entries:** set `ADMIN_KEY` in `highscore.php` and open `highscore.php?admin`.
- **Privacy:** only the rolled name and the score are stored, no IP address, no time and no player id. The player's browser remembers the rolled name. (Your web server may still keep its usual log files.)
- **Link:** a small "Gmlets" link above the list leads to this project. `credit: false` removes it.
- **Cheating:** scores come from the browser and can be faked. The script only rejects implausible ones, so don't use the list for competitions with prizes.

## The playground

`index.html` is an overview where you can try every game, test it in different sizes, as a simulated loading screen and with the "I'm bored" button, and copy the code. The interface can be switched between English and German.

Run it locally (the overview loads the games with `fetch`, so it needs a web server):

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080>. For a public site, GitHub Pages or any static web space is enough.

Every game also has its own page (e.g. [games/snake/](https://monsterminister.github.io/gmlets/games/snake/)) with the embed code. These pages, the game list on the playground and `sitemap.xml` are generated from `games/games.json`:

```bash
python3 tools/build_pages.py
```

## Categories

| Category | Meaning |
|---|---|
| **Small Snippet** | One copy-and-paste block, up to 50 lines |
| **Medium Snippet** | One copy-and-paste block, up to 120 lines |
| **Large Snippet** | One copy-and-paste block, up to 250 lines |
| **Package** | Several files (JS, CSS, sounds) |
| **With assets** | With images, sprites or sounds, as a ZIP |

The snippet size (small, medium, large) is not set by hand: the playground counts the lines of each game.

## API

```js
const game = Gmlet.<id>(element, options); // draws into the element, waits for "tap to play"
game.start();   // start or resume
game.stop();    // pause (also happens automatically when the game loses focus)
game.destroy(); // remove everything: canvas, events, timers
```

Options (all optional):

| Option | Meaning |
|---|---|
| `lang` | `'en'` or `'de'`. Without it, the game uses `<html lang>` of the page and falls back to English. |
| `onEnd` | Function that is called with the score at the end of every game, e.g. `score => console.log(score)`. Quick Tap reports milliseconds, Paddle Duel the milliseconds until the win or 0 for a defeat. |

Colours:

```css
#gmlet { --gm-fg: #222; --gm-bg: #fff; --gm-accent: #e4572e; }
```

If the container has no height, the game sets a matching aspect ratio itself.

## Structure

```
index.html            playground
assets/               CSS and JS of the playground
games/games.json      list of all games and categories (texts in en/de)
games/<id>/<id>.js    one game
games/<id>/index.html the game's own page (generated)
extras/bored.js       the "I'm bored" button
extras/highscore.js   highscore list for all games
extras/highscore.php  stores the list on your own web space
tools/build_pages.py  generates the game pages and sitemap.xml
```

## Ideas and bugs

The games are curated, so pull requests are not merged. Game ideas and bug reports are very welcome as [issues](https://github.com/monsterminister/gmlets/issues/new/choose), see [CONTRIBUTING.md](CONTRIBUTING.md). The rules and a template for building your own Gmlets are in there too.

## License

[MIT](LICENSE): the code and games may be used, changed and included in your own projects (commercial ones too). Please keep the licence line at the top of each game file.

Made by [Martin Schenk](https://monsterminister.github.io/) · [More projects](https://monsterminister.github.io/)
