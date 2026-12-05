# Gmlets ▚

**Mini-Spiele für Wartezeiten. Kopieren, einfügen, spielen.**

🎮 **Spielwiese:** https://monsterminister.github.io/gmlets/ · 🇬🇧 [English version](README.md)

Gmlets („Gamelets“) sind winzige Open-Source-Browserspiele für Ladebildschirme, lange Uploads, Installationen oder 404-Seiten. Jedes Spiel ist so gebaut, dass du es mit ein paar Zeilen Code in dein eigenes Projekt übernehmen kannst:

- **Ohne Abhängigkeiten**: kein Framework, kein npm, kein Build-Schritt
- **Ohne externe Requests**: keine Fonts, kein CDN, kein Tracking (DSGVO-freundlich, läuft offline)
- **Einheitliche API**: `start()`, `stop()`, `destroy()`
- **Passt sich an**: füllt seinen Container, funktioniert mit Tastatur, Maus und Touch
- **Anpassbar**: Farben über CSS-Variablen
- **Englisch und Deutsch** sind eingebaut

## Schnellstart

```html
<div id="gmlet" style="width:400px;height:300px"></div>
<script src="snake.js"></script>
<script>
  const game = Gmlet.snake(document.getElementById('gmlet'), { lang: 'de' });
  // später, wenn das Laden fertig ist:
  // game.destroy();
</script>
```

Jedes Snippet kannst du auch direkt in den `<script>`-Block kopieren. Dann brauchst du gar keine zusätzliche Datei.

## Sprache

Die Spiele zeigen ihre Texte standardmäßig auf Englisch. Deutsch bekommst du mit der Option `{ lang: 'de' }` oder automatisch, wenn deine Seite `<html lang="de">` hat. Die Spielwiese lässt sich oben rechts zwischen Englisch und Deutsch umschalten.

## Die Spielwiese

`index.html` ist eine Übersicht, in der du alle Spiele ausprobieren, in verschiedenen Größen und als simulierten Ladebildschirm testen und den Code kopieren kannst.

Lokal starten (die Übersicht lädt die Spiele per `fetch`, darum braucht sie einen Webserver):

```bash
python3 -m http.server 8080
```

Dann <http://localhost:8080> öffnen.

## Kategorien

| Kategorie | Bedeutung |
|---|---|
| **Small Snippet** | Ein Copy-Paste-Block, bis 50 Zeilen |
| **Medium Snippet** | Ein Copy-Paste-Block, bis 120 Zeilen |
| **Large Snippet** | Ein Copy-Paste-Block, bis 250 Zeilen |
| **Paket** | Mehrere Dateien (JS, CSS, Sounds) |
| **Mit Assets** | Mit Bildern, Sprites oder Sounds, als ZIP |

Die Snippet-Größe (Small, Medium, Large) wird nicht von Hand vergeben: Die Spielwiese zählt die Zeilen jedes Spiels.

## API

```js
const game = Gmlet.<id>(element, optionen); // zeichnet sich in das Element, wartet auf "Tippen zum Spielen"
game.start();   // starten bzw. fortsetzen
game.stop();    // pausieren (passiert auch automatisch, wenn das Spiel den Fokus verliert)
game.destroy(); // alles entfernen: Canvas, Events, Timer
```

Farben:

```css
#gmlet { --gm-fg: #222; --gm-bg: #fff; --gm-accent: #e4572e; }
```

Hat der Container keine Höhe, setzt das Spiel selbst ein passendes Seitenverhältnis.

## Mitmachen

Neue Spiele sind sehr willkommen, siehe [CONTRIBUTING.md](CONTRIBUTING.md) (auf Englisch).

## Lizenz

[MIT](LICENSE): Code und Spiele dürfen frei verwendet, verändert und in eigene Projekte (auch kommerzielle) übernommen werden. Die Lizenzzeile im Kopf jeder Spieldatei sollte erhalten bleiben.
