# Gmlets ▚

**Mini-Spiele für Wartezeiten. Kopieren, einfügen, spielen.**

🎮 **Spielwiese:** https://monsterminister.github.io/gmlets/ · 🧰 [Weitere Projekte von Martin Schenk](https://monsterminister.github.io/) · 🇬🇧 [English version](README.md)

Gmlets („Gamelets“) sind winzige Open-Source-Browserspiele für Ladebildschirme, lange Uploads, Installationen oder 404-Seiten. Jedes Spiel ist so gebaut, dass du es mit ein paar Zeilen Code in dein eigenes Projekt übernehmen kannst:

- **Ohne Abhängigkeiten**: kein Framework, kein npm, kein Build-Schritt
- **Ohne externe Requests**: keine Fonts, kein CDN, kein Tracking (DSGVO-freundlich, läuft offline)
- **Einheitliche API**: `start()`, `stop()`, `destroy()`
- **Passt sich an**: füllt seinen Container, funktioniert mit Tastatur, Maus und Touch
- **Anpassbar**: Farben über CSS-Variablen
- **Englisch und Deutsch** sind eingebaut

## Schnellstart

Am schnellsten geht es mit einer Zeile über das CDN jsDelivr, ganz ohne Download:

```html
<div id="gmlet" style="width:400px;height:300px"></div>
<script src="https://cdn.jsdelivr.net/gh/monsterminister/gmlets@1/games/snake/snake.js"></script>
<script>Gmlet.snake(document.getElementById('gmlet'), { lang: 'de' });</script>
```

`@1` liefert immer die neueste 1.x-Version: Fehlerbehebungen kommen automatisch, aber nichts geht kaputt. Eine feste Version bekommst du mit `@1.0.0`, den neuesten Stand mit `@main`.

Dabei wird die Datei von einem externen Server geladen. Wenn es ganz ohne externe Requests gehen soll (z. B. wegen DSGVO), nimm eine eigene Kopie:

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

## Button „Mir ist langweilig“

Für Wartezeiten ohne Ladebalken: eine Supportseite, während man in der Warteschleife der Hotline hängt, eine Buchung, die dauert, oder einfach Langeweile. Nach ein paar Minuten auf deiner Seite (Standard 3) erscheint ein schwebender Button „Mir ist langweilig“. Er öffnet ein zufälliges Gmlet in einem Overlay. Nach 5 Minuten Spielzeit, und danach alle 5 Minuten, kommt eine Erinnerung, wieder an die Arbeit zu gehen, mit der Wahl, weiterzuspielen. Es zählt nur die Spielzeit, und jede Erinnerung ist etwas eindringlicher als die vorige. Ein kleiner Link „Gmlets“ im Overlay führt zu diesem Projekt, siehe `credit` unten. Mit `mood: 'wait'` sind die Erinnerungen für Wartende geschrieben, z. B. in der Hotline-Warteschleife, statt für Leute, die eigentlich arbeiten sollten.

```html
<script src="https://cdn.jsdelivr.net/gh/monsterminister/gmlets@1/extras/bored.js"></script>
<script>Gmlet.bored();</script>
```

Optionen, alle optional:

```js
Gmlet.bored({
  after: 180,              // Sekunden auf der Seite (Tab sichtbar), bis der Button erscheint
  remind: 300,             // Sekunden Spielzeit zwischen den Erinnerungen
  games: ['snake', 'cubehop'], // aus diesen auswählen; Standard: alle Spiele
  mood: 'wait',            // Erinnerungstexte: 'work' (Standard, „zurück an die Arbeit“) oder 'wait' (Supportseite, Warteschleife)
  credit: false,           // entfernt den kleinen Link „Gmlets“ im Overlay
  lang: 'de'               // Standard: <html lang>, sonst Englisch
});
```

Ohne `games` nimmt der Button die Gmlets, die schon auf der Seite sind, oder lädt sonst ein zufälliges aus der Sammlung. Ganz ohne externe Requests geht es, wenn du `extras/bored.js` und die gewünschten Spiele direkt in deine Seite einfügst. Den fertigen Block zum Kopieren gibt es auf der Spielwiese im Tab „Mir ist langweilig“.

## Highscore

Eine optionale Erweiterung für alle Spiele: Eine Leiste unter dem Spiel führt zur Bestenliste, und am Ende jedes Spiels erscheint sie von selbst. Die Liste gehört zu deiner Webseite, einen zentralen Server gibt es nicht. Namen werden **gewürfelt** („Verschlafener Otter“) statt eingetippt. So kann niemand etwas Unanständiges eintragen, und niemand muss den echten Namen angeben.

1. Leg [`extras/highscore.php`](extras/highscore.php) auf deinen Webspace. Nötig sind PHP ab 7.4 und Schreibrechte im Ordner, aber keine Datenbank.
2. Starte das Spiel über die Erweiterung:

```html
<div id="gmlet" style="width:400px;height:300px"></div>
<script src="https://cdn.jsdelivr.net/gh/monsterminister/gmlets@1/games/snake/snake.js"></script>
<script src="https://cdn.jsdelivr.net/gh/monsterminister/gmlets@1/extras/highscore.js"></script>
<script>Gmlet.highscore('snake', document.getElementById('gmlet'), { url: '/highscore.php', lang: 'de' });</script>
```

- **Ohne `url`** liegt die Liste nur im Browser des jeweiligen Spielers. Das geht auch auf statischen Seiten wie GitHub Pages.
- **Mit dem Button „Mir ist langweilig“:** zusätzlich `extras/highscore.js` laden und `Gmlet.bored({ highscore: '/highscore.php' })` aufrufen.
- **Wertung:** Die höchste Punktezahl gewinnt. Bei Quick Tap zählt die kürzeste Reaktionszeit, bei Paddle Duel der schnellste Sieg.
- **Einträge löschen:** `ADMIN_KEY` in `highscore.php` setzen und `highscore.php?admin` öffnen.
- **Datenschutz:** Gespeichert werden nur der gewürfelte Name und die Punkte, keine IP-Adresse, kein Zeitpunkt und keine Kennung des Spielers. Den gewürfelten Namen merkt sich der Browser des Spielers. (Die üblichen Logdateien deines Webservers sind davon unabhängig.)
- **Link:** Über der Liste steht ein kleiner Link „Gmlets“ zu diesem Projekt. Mit `credit: false` verschwindet er.
- **Schummeln:** Die Punkte kommen aus dem Browser und lassen sich fälschen. Das Script weist nur unplausible Werte ab, für Gewinnspiele ist die Liste also nicht geeignet.

## Die Spielwiese

`index.html` ist eine Übersicht, in der du alle Spiele ausprobieren, in verschiedenen Größen, als simulierten Ladebildschirm und mit dem Button „Mir ist langweilig“ testen und den Code kopieren kannst.

Lokal starten (die Übersicht lädt die Spiele per `fetch`, darum braucht sie einen Webserver):

```bash
python3 -m http.server 8080
```

Dann <http://localhost:8080> öffnen.

Jedes Spiel hat außerdem eine eigene Seite (z. B. [games/snake/](https://monsterminister.github.io/gmlets/games/snake/)) mit dem Code zum Einbinden. Diese Seiten, die Spieleliste auf der Spielwiese und die `sitemap.xml` werden aus `games/games.json` erzeugt:

```bash
python3 tools/build_pages.py
```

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

Mit der Option `onEnd: punkte => …` bekommst du am Ende jedes Spiels den Punktestand. Quick Tap meldet Millisekunden, Paddle Duel die Millisekunden bis zum Sieg oder 0 bei einer Niederlage.

Farben:

```css
#gmlet { --gm-fg: #222; --gm-bg: #fff; --gm-accent: #e4572e; }
```

Hat der Container keine Höhe, setzt das Spiel selbst ein passendes Seitenverhältnis.

## Ideen und Fehler

Die Spiele werden kuratiert, Pull Requests werden daher nicht übernommen. Spielideen und Fehlermeldungen sind als [Issue](https://github.com/monsterminister/gmlets/issues/new/choose) sehr willkommen, siehe [CONTRIBUTING.md](CONTRIBUTING.md) (auf Englisch). Dort stehen auch die Regeln und eine Vorlage, falls du eigene Gmlets für deine Projekte bauen willst.

## Lizenz

[MIT](LICENSE): Code und Spiele dürfen frei verwendet, verändert und in eigene Projekte (auch kommerzielle) übernommen werden. Die Lizenzzeile im Kopf jeder Spieldatei sollte erhalten bleiben.

Gemacht von [Martin Schenk](https://monsterminister.github.io/) · [Weitere Projekte](https://monsterminister.github.io/)
