<?php
/*
 * Gmlets highscore storage · MIT License · https://github.com/monsterminister/gmlets
 *
 * Put this file on your web space (PHP 7.4 or newer, no database needed) and pass its address to the extension:
 *   Gmlet.highscore('snake', element, { url: '/highscore.php' });
 * The scores are stored next to it in highscore-data.php, so PHP needs write access to this folder.
 * Only the rolled name (two numbers) and the score are stored: no IP address, no time, no player id.
 *
 * Scores are calculated in the browser and can be faked by anyone with some know-how. The limits below only catch
 * the clumsy attempts, so don't use this list for competitions with prizes.
 */
const ADMIN_KEY = '';      // at least 8 characters: opens highscore.php?admin, where you can delete entries
const KEEP = 10;           // entries per game
const RATE = 300;          // saved scores in 10 minutes, for all players together (so no IP address is needed)
const ADJECTIVES = 80;     // number of words in highscore.js
const ANIMALS = 80;
const GAMES = [            // id => [shortest time wins?, lowest, highest plausible score]
    'quicktap' => [true, 100, 10000], 'paddle' => [true, 10000, 3600000], // milliseconds
    'whack' => [false, 1, 150], 'echo' => [false, 1, 100], 'snake' => [false, 1, 297], 'blockrush' => [false, 1, 20000],
    'stacker' => [false, 1, 1000], 'bricks' => [false, 1, 5000], 'glider' => [false, 1, 5000], 'runner' => [false, 1, 30000],
    'cubehop' => [false, 1, 3000],
];
const FILE = __DIR__ . '/highscore-data.php';
const GUARD = "<?php exit; ?>\n"; // first line of the data file: nobody can read it in the browser

function fail(int $status, string $message): void {
    http_response_code($status);
    header('Content-Type: application/json');
    exit(json_encode(['error' => $message]));
}

/** Version 1.3 stored names with a number, and 1.3.0 also hashed IP addresses and times. Keeps only name and score. */
function convert(array $old): array {
    $scores = [];
    foreach ($old['scores'] as $game => $list) {
        $scores[$game] = [];
        foreach ($list as $e) { // best first, so the first entry of a name is the one to keep
            $n = array_slice($e['n'], 0, 2);
            if (!in_array($n, array_column($scores[$game], 'n'), true)) $scores[$game][] = ['n' => $n, 's' => $e['s']];
        }
    }
    return ['v' => 2, 'scores' => $scores, 'window' => $old['window']];
}

/** Reads the data; with $change, it is locked, changed and written back. */
function data(?callable $change = null): array {
    $empty = ['v' => 2, 'scores' => [], 'window' => [0, 0]]; // v: file format, window: start time and number of saved scores
    if (!$change && !is_file(FILE)) return $empty;
    $f = @fopen(FILE, $change ? 'c+' : 'r');
    if (!$f || !flock($f, $change ? LOCK_EX : LOCK_SH)) fail(500, 'storage not available');
    $raw = stream_get_contents($f);
    $data = $empty;
    if ($raw !== '') {
        $data = json_decode(substr($raw, strlen(GUARD)), true);
        if (!is_array($data)) fail(500, 'data file is damaged'); // never overwrite it silently
        $data += ['v' => 1] + $empty;
    }
    if (!$change && $data['v'] < 2) { // file from version 1.3: convert it once
        fclose($f);
        return data(fn($d) => $d);
    }
    if ($change) {
        if ($data['v'] < 2) $data = convert($data);
        $data = $change($data);
        rewind($f);
        ftruncate($f, 0);
        fwrite($f, GUARD . json_encode($data));
        fflush($f);
    }
    fclose($f);
    return $data;
}

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

// --- Admin page: delete entries -------------------------------------------------
if (isset($_GET['admin'])) {
    if (strlen(ADMIN_KEY) < 8) fail(403, 'set ADMIN_KEY (at least 8 characters) in highscore.php first');
    header('Content-Type: text/html; charset=utf-8');
    header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'");
    $key = is_string($_POST['key'] ?? null) ? $_POST['key'] : '';
    $ok = hash_equals(ADMIN_KEY, $key);
    if ($key !== '' && !$ok) sleep(1);
    echo '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Gmlets highscore</title>'
        . '<style>body{font:16px system-ui;max-width:640px;margin:2em auto;padding:0 1em}td{padding:2px 12px 2px 0}</style><h1>Gmlets highscore</h1><form method="post">';
    if (!$ok) exit('<label>Key <input type="password" name="key" autofocus></label> <button>Open</button></form>');
    $delete = is_string($_POST['delete'] ?? null) ? explode(':', $_POST['delete'], 2) : null; // "game:name"
    $data = data($delete && count($delete) === 2 ? function ($d) use ($delete) {
        [$game, $name] = $delete;
        $d['scores'][$game] = array_values(array_filter($d['scores'][$game] ?? [], fn($e) => implode('-', $e['n']) !== $name));
        return $d;
    } : null);
    echo '<input type="hidden" name="key" value="' . htmlspecialchars($key) . '">';
    foreach ($data['scores'] as $game => $list) {
        if (!$list) continue;
        echo '<h2>' . htmlspecialchars($game) . '</h2><table>';
        foreach ($list as $i => $e) {
            echo '<tr><td>' . ($i + 1) . '.<td>' . (int) $e['s']
                . '<td><button name="delete" value="' . htmlspecialchars($game . ':' . implode('-', $e['n'])) . '">Delete</button>';
        }
        echo '</table>';
    }
    exit('</form>');
}

// --- Highscore list ---------------------------------------------------------------
$game = is_string($_GET['game'] ?? null) ? $_GET['game'] : '';
if (!isset(GAMES[$game])) fail(404, 'unknown game');
[$asc, $min, $max] = GAMES[$game];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Requiring JSON keeps other websites from posting here through their visitors' browsers
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) fail(415, 'JSON expected');
    $in = json_decode((string) file_get_contents('php://input', false, null, 0, 500), true);
    $n = $in['n'] ?? null;
    $s = $in['s'] ?? null;
    if (!is_int($s) || $s < $min || $s > $max) fail(422, 'invalid score');
    if (!is_array($n) || array_keys($n) !== [0, 1] || array_filter($n, 'is_int') !== $n
        || $n[0] < 0 || $n[0] >= ADJECTIVES || $n[1] < 0 || $n[1] >= ANIMALS) fail(422, 'invalid name');

    $data = data(function ($d) use ($game, $asc, $n, $s) {
        // Rate limit for the whole list, counted without looking at who sends the score
        if ($d['window'][0] < time() - 600) $d['window'] = [time(), 0];
        if ($d['window'][1] >= RATE) fail(429, 'too many scores, try again later');
        $d['window'][1]++;

        // Every name appears once, with its best score; on a tie the older entry stays ahead
        $better = fn($a, $b) => $asc ? $a < $b : $a > $b;
        $list = $d['scores'][$game] ?? [];
        foreach ($list as $i => $e) {
            if ($e['n'] !== $n) continue;
            if (!$better($s, $e['s'])) return $d;
            array_splice($list, $i, 1);
            break;
        }
        $pos = 0;
        while ($pos < count($list) && !$better($s, $list[$pos]['s'])) $pos++;
        array_splice($list, $pos, 0, [['n' => $n, 's' => $s]]);
        $d['scores'][$game] = array_slice($list, 0, KEEP);
        return $d;
    });
} else {
    $data = data();
}
header('Content-Type: application/json');
echo json_encode(['list' => $data['scores'][$game] ?? []]);
