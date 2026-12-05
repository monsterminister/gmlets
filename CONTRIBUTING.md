# Ein Spiel beitragen

Danke, dass du mitmachst! Damit sich alle Gmlets gleich einbinden lassen, gelten ein paar einfache Regeln.

## Regeln für ein Gamelet

1. **Ein globaler Name**: Das Spiel hängt sich als Funktion an `window.Gmlet` an, z. B. `Gmlet.snake`. Sonst keine globalen Variablen.
2. **Container statt Seite**: Die Funktion bekommt ein Element und zeichnet nur dort hinein. Sie füllt das Element komplett und reagiert auf Größenänderungen (`ResizeObserver`).
3. **Gleiche API**: Die Funktion gibt `{ start, stop, destroy }` zurück. `destroy()` entfernt wirklich alles (Canvas, Event-Listener, Timer).
4. **Startbildschirm**: Nach dem Aufruf zeigt das Spiel „Tippen zum Spielen“ und startet erst bei einer Eingabe oder bei `start()`.
5. **Pause bei Fokusverlust**: Verliert das Element den Fokus, pausiert das Spiel.
6. **Tastatur nur im Spiel**: Tastatur-Events werden am Element abgefangen (`tabIndex = 0`), nicht am `document`. So scrollt die Seite nicht ungewollt und mehrere Spiele stören sich nicht.
7. **Touch**: Auf dem Handy spielbar, ohne dass die Seite mitscrollt (`touch-action: none`).
8. **Farben**: `--gm-fg`, `--gm-bg`, `--gm-accent` lesen, mit sinnvollen Standardwerten.
9. **Keine Abhängigkeiten, keine externen Requests**: keine Bibliotheken, keine Fonts von außen, kein Tracking.
10. **Lizenzkopf**: erste Zeile `/*! Gmlet "Name" · Gmlets · MIT License */`.
11. **Eigene Ideen**: Genres und Spielprinzipien sind frei, aber bitte keine Nachbauten konkreter Spiele mit deren Namen, Figuren oder Grafiken.
12. **Highscores** nur in `localStorage` und unter einem eindeutigen Schlüssel, z. B. `gmletSnake`.

## Kategorie wählen

- **Snippet**: Alles in einer Datei, rund 80 Zeilen. Muss als einzelner `<script>`-Block funktionieren.
- **Single-File**: eine Datei, darf länger sein.
- **Paket** oder **Mit Assets**: mehrere Dateien im Ordner `games/<id>/`. Beschreibe im Pull Request, wie man es einbindet.

## Vorlage

```js
/*! Gmlet "Mein Spiel" · Gmlets · MIT License */
window.Gmlet = window.Gmlet || {};
Gmlet.meinspiel = function (el) {
  const W = 200, H = 120; // logische Spielfeldgröße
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
    x.setTransform(k, 0, 0, k, ox, oy); // ab hier in logischen Einheiten zeichnen
    // …
  }
  function go() { /* starten bzw. fortsetzen */ }
  function pause() { /* pausieren */ }
  function onKey(e) { /* Tastatur */ }

  el.addEventListener('keydown', onKey); el.addEventListener('blur', pause);
  fit();
  const ro = new ResizeObserver(fit); ro.observe(el);
  return {
    start: go, stop: pause,
    destroy() { pause(); ro.disconnect(); c.remove(); el.removeEventListener('keydown', onKey); el.removeEventListener('blur', pause); }
  };
};
```

## Eintragen

Füge dein Spiel in `games/games.json` hinzu:

```json
{
  "id": "meinspiel",
  "name": "Mein Spiel",
  "file": "games/meinspiel/meinspiel.js",
  "category": "snippet",
  "tags": ["Tastatur", "Touch", "Endlos"],
  "description": "Ein Satz, worum es geht.",
  "controls": "Wie man es steuert."
}
```

Die `id` muss gleich dem Funktionsnamen sein (`Gmlet.meinspiel`). Teste das Spiel in der Spielwiese in allen Größen und im Modus „Als Ladebildschirm“, dann schick einen Pull Request.
