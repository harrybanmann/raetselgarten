// Wortschmiede: 15x15, gegen den Computer. Joker: '*', gelegt als Kleinbuchstabe.
const N = 15, MID = 7, RACK = 7;
// die einzigen Wörter mit zwei Buchstaben, die gelten
const TWO = new Set('AB AD AH AM AN AS AU DA DU EH EI ER ES EX HA HE HI HO HU IM IN JA JE NA NE OB OH OM SO UH UM UR WO ZU'.split(' '));
const POINTS = { E:1,N:1,S:1,I:1,R:1,T:1,U:1,A:1,D:1, H:2,G:2,L:2,O:2, M:3,B:3,W:3,Z:3, C:4,F:4,K:4,P:4, 'Ä':6,J:6,'Ü':6,V:6, 'Ö':8,X:8, Q:10,Y:10, '*':0 };
const COUNT = { E:11,N:6,S:5,I:4,R:4,T:4,U:4,A:4,D:4, H:4,G:3,L:3,O:3, M:4,B:2,W:1,Z:1, C:2,F:2,K:2,P:1, 'Ä':1,J:1,'Ü':1,V:1, 'Ö':1,X:1, Q:1,Y:1, '*':2 };

// Bonusfelder, an beiden Achsen gespiegelt
const BONUS = {};
for (const [type, list] of Object.entries({ W3: '0,0 0,7', W2: '1,1 2,2 3,3 4,4 7,7', L3: '1,5 5,5', L2: '0,3 2,6 3,7 6,6' }))
  for (const p of list.split(' ')) {
    const [a, b] = p.split(',').map(Number);
    for (const [x, y] of [[a, b], [b, a]]) for (const i of [x, N - 1 - x]) for (const j of [y, N - 1 - y]) BONUS[j * N + i] = type;
  }

// board: Array(N*N) mit Buchstabe oder undefined; tiles: {Feld: Buchstabe}
// boost: {Buchstabe: Punktwert} für aufgewertete Steine
function checkMove(board, tiles, dict, boost = {}) {
  const cells = Object.keys(tiles).map(Number).sort((a, b) => a - b);
  if (!cells.length) return { error: 'Lege erst Buchstaben.' };
  const at = i => board[i] || tiles[i];
  const row = cells.every(c => Math.floor(c / N) === Math.floor(cells[0] / N));
  const col = cells.every(c => c % N === cells[0] % N);
  if (!row && !col) return { error: 'Alle Buchstaben in eine Reihe legen.' };
  const step = row ? 1 : N;
  for (let c = cells[0]; c <= cells[cells.length - 1]; c += step) if (!at(c)) return { error: 'Keine Lücken lassen.' };
  const empty = !board.some(Boolean);
  if (empty && !tiles[MID * N + MID]) return { error: 'Das erste Wort muss durch die Mitte.' };
  const near = c => [c - N, c + N, c % N ? c - 1 : -1, c % N < N - 1 ? c + 1 : -1].some(n => board[n]);
  if (!empty && !cells.some(near)) return { error: 'Das Wort muss anschließen.' };

  const words = [], seen = new Set(), used = new Set();
  let score = 0;
  for (const c of cells) for (const d of [1, N]) {
    const inLine = i => i >= 0 && i < N * N && (d === N || Math.floor(i / N) === Math.floor(c / N));
    let s = c;
    while (inLine(s - d) && at(s - d)) s -= d;
    if (seen.has(s + ':' + d)) continue;
    seen.add(s + ':' + d);
    let word = '', sum = 0, mult = 1, extra = 0;
    const line = [];
    for (let i = s; inLine(i) && at(i); i += d) {
      const bonus = tiles[i] ? BONUS[i] : undefined;
      word += at(i).toUpperCase();
      line.push(i);
      // 2× Buchstabe und 2× Wort geben zwei Punkte extra
      if (bonus === 'L2' || bonus === 'W2') extra += 2;
      sum += ((tiles[i] && boost[at(i)]) || POINTS[at(i)] || 0) * (bonus === 'L2' ? 2 : bonus === 'L3' ? 3 : 1);
      mult *= bonus === 'W2' ? 2 : bonus === 'W3' ? 3 : 1;
    }
    if (word.length > 1) { words.push(word); score += sum * mult + extra; line.forEach(i => used.add(i)); }
  }
  if (!words.length) return { error: 'Ein Wort braucht zwei Buchstaben.' };
  const unknown = words.find(w => w.length === 2 ? !TWO.has(w) : !dict.has(w));
  if (unknown) return { error: `${unknown} ist ein ungültiges Wort`, score: score + (cells.length === RACK ? 50 : 0), cells: [...used] };
  return { score: score + (cells.length === RACK ? 50 : 0), words, cells: [...used] };
}

function count(letters) { const c = {}; for (const l of letters) c[l] = (c[l] || 0) + 1; return c; }
// passt word in den Vorrat?
function fits(word, have) {
  let jokers = have['*'] || 0;
  for (let i = 0; i < word.length; i++) {
    let need = 1;
    for (let j = 0; j < i; j++) if (word[j] === word[i]) need++;
    if (need > (have[word[i]] || 0) && !jokers--) return false;
  }
  return true;
}

// alle Züge des Computers, beste zuerst
function findMoves(board, rack, dict) {
  const all = count([...rack, ...board.filter(Boolean).map(l => l.toUpperCase())]);
  const cand = [];
  for (const w of dict) if (w.length <= 9 && fits(w, all)) cand.push(w);
  const empty = !board.some(Boolean), moves = [];
  for (const d of [1, N]) for (let line = 0; line < N; line++) {
    const idx = Array.from({ length: N }, (_, i) => d === 1 ? line * N + i : i * N + line);
    const off = d === 1 ? N : 1;
    const used = empty ? line === MID : idx.some(c => board[c] || board[c - off] || board[c + off]);
    if (!used) continue;
    const have = count([...rack, ...idx.map(c => board[c].toUpperCase()).filter(Boolean)]);
    for (const w of cand) {
      if (!fits(w, have)) continue;
      next: for (let s = 0; s + w.length <= N; s++) {
        if (board[idx[s - 1]] || board[idx[s + w.length]]) continue;
        const tiles = {}, left = count(rack);
        let n = 0;
        for (let i = 0; i < w.length; i++) {
          const c = idx[s + i];
          if (board[c]) { if (board[c].toUpperCase() !== w[i]) continue next; }
          else if (left[w[i]]) { left[w[i]]--; tiles[c] = w[i]; n++; }
          else if (left['*']) { left['*']--; tiles[c] = w[i].toLowerCase(); n++; }
          else continue next;
        }
        if (!n) continue;
        const r = checkMove(board, tiles, dict);
        if (!r.error) moves.push({ tiles, ...r });
      }
    }
  }
  return moves.sort((a, b) => b.score - a.score);
}

// drei Buchstaben zählen in diesem Spiel für dich mehr
function pickBoost(rand) {
  const pool = ['A', 'E', 'N', 'S', 'R', 'T', 'D', 'H', 'G', 'L', 'M'];
  return Object.fromEntries([0, 1, 2].map(() => { const l = pool.splice(Math.floor(rand() * pool.length), 1)[0]; return [l, POINTS[l] + 6]; }));
}

function newGame(rand = Math.random) {
  const bag = Object.entries(COUNT).flatMap(([l, n]) => Array(n).fill(l));
  for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  return { board: Array(N * N).fill(''), bag, me: bag.splice(0, RACK), ai: bag.splice(0, RACK), score: { me: 0, ai: 0 }, idle: 0, over: false, boost: pickBoost(rand), msg: 'Deine Runde läuft' };
}

// ein gelegter Joker liegt im Bänkchen als '*'
const onRack = l => l === l.toLowerCase() && l !== '*' ? '*' : l;

// move = null ohne swap heißt passen; swap = diese Steine gehen zurück in den Beutel
function play(g, who, move, swap) {
  const rack = g[who];
  if (move) {
    for (const [c, l] of Object.entries(move.tiles)) { g.board[c] = l; rack.splice(rack.indexOf(onRack(l)), 1); }
    g.score[who] += move.score;
  }
  for (const l of swap || []) rack.splice(rack.indexOf(l), 1);
  g.idle = move || swap ? 0 : g.idle + 1;
  rack.push(...g.bag.splice(0, RACK - rack.length));
  if (swap) { g.bag.push(...swap); g.bag.sort(() => Math.random() - 0.5); }
  // Ende: alle Steine weg, oder beide haben zweimal in Folge gepasst
  if (!rack.length || g.idle >= 4) {
    g.over = true;
    const value = p => g[p].reduce((s, l) => s + POINTS[l], 0);
    const other = who === 'me' ? 'ai' : 'me';
    if (!rack.length) g.score[who] += value(other);
    for (const p of ['me', 'ai']) g.score[p] -= value(p);
  }
}

const FREE_HINTS = 2, HINT_WAIT = 10 * 60 * 1000;
// Millisekunden bis zum nächsten Hinweis
const hintWait = (g, now = Date.now()) => (g.hints || 0) < FREE_HINTS ? 0 : Math.max(0, g.hintAt + HINT_WAIT - now);

// Bedeutungen aus dem Wikitext von de.wiktionary
function parseMeaning(text) {
  const block = text.split('{{Bedeutungen}}')[1];
  if (!block) return [];
  const out = [];
  for (const line of block.split('\n').slice(1)) {
    if (!line.startsWith(':')) { if (out.length) break; continue; }
    out.push(line.replace(/^:+\s*(\[[^\]]*\])?\s*/, '')
      .replace(/<ref[^>]*\/>|<ref[\s\S]*?(<\/ref>|$)|<!--[\s\S]*?-->/g, '')
      .replace(/\{\{K\|([^{}]*)\}\}/g, (_, a) => a.split('|').filter(x => !x.includes('=')).join(', ') + ':')
      .replace(/\{\{[^{}]*\}\}/g, '')
      .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
      .replace(/''+/g, '').trim());
  }
  return out.filter(Boolean).slice(0, 3);
}
const baseForm = text => text.match(/\{\{Grundformverweis[^|}]*\|([^|}#]+)/)?.[1].trim();

if (typeof module !== 'undefined') module.exports = { checkMove, findMoves, newGame, play, hintWait, parseMeaning, baseForm, POINTS, N, HINT_WAIT, zoomTo };

// ---------- Oberfläche ----------
let dict, common, game, tiles = {}, picked = null, busy = false, popped = [], flying = [], swapping = null, shown = { me: 0, ai: 0 }, zoomed = {};
const KEY = 'raetselgartenWort2';

async function loadDict() {
  if (dict) return true;
  app.replaceChildren(el('div', { className: 'sub', style: 'margin-top:40vh;font-size:20px', textContent: 'Wörterbuch wird geladen …' }));
  // dict: alles, was du legen darfst; common: daraus die geläufigen Wörter für Gegner und Hinweis
  const read = async f => new Set((await (await fetch(f)).text()).split('\n'));
  try { [common, dict] = [await read('haeufig.txt'), await read('woerter.txt')]; return true; }
  catch { app.replaceChildren(el('button', { className: 'card', style: 'margin-top:30vh', onclick: home }, 'Wörterbuch fehlt. Zurück')); }
}

async function openWords() {
  kind = null;
  game = null;
  try { game = JSON.parse(localStorage[KEY]); } catch {}
  tiles = {}; picked = null; swapping = null;
  if (!await loadDict()) return;
  if (!game || game.over) return startGame();
  shown = { ...game.score };
  drawWords();
}

const saveGame = () => localStorage[KEY] = JSON.stringify(game);

function startGame() {
  game = newGame(); shown = { ...game.score };
  tiles = {}; picked = null; swapping = null;
  saveGame(); drawWords();
  overlay('Steine verbessert!', el('div', { className: 'boost' }, ...Object.entries(game.boost).map(([l, v], i) =>
    el('span', { className: 'gold pop', style: `animation-delay:${i * .2}s` }, l, el('sup', { textContent: v })))),
    el('p', { className: 'mean', textContent: 'Diese Steine zählen in diesem Spiel für dich mehr.' }));
}

function toast(text) {
  const t = el('div', { className: 'toast', textContent: text });
  document.body.append(t);
  setTimeout(() => t.remove(), 1600);
}

function finish(move, swap) {
  if (move) game.last = { who: 'me', score: move.score, cells: move.cells, placed: [] };
  play(game, 'me', move, swap);
  tiles = {}; picked = null; swapping = null; busy = true;
  game.msg = move ? `Du hast ${move.words[0]} für ${move.score} Punkte gelegt` : swap ? `Du hast ${swap.length} Steine getauscht` : 'Du hast deine Runde gepasst';
  saveGame();
  drawWords();
  setTimeout(() => {
    if (!game.over) {
      const moves = findMoves(game.board, game.ai, common);
      // nicht immer der beste Zug, damit man gewinnen kann
      const m = moves[Math.floor(moves.length * 0.12)] || null;
      popped = flying = m ? Object.keys(m.tiles).map(Number).sort((a, b) => a - b) : [];
      if (m) game.last = { who: 'ai', score: m.score, cells: m.cells, placed: flying };
      const out = !m && game.bag.length >= RACK ? [...game.ai] : undefined;
      play(game, 'ai', m, out);
      game.msg = m ? `Gegner hat ${m.words[0]} für ${m.score} Punkte gelegt` : out ? 'Gegner hat getauscht' : 'Gegner hat seine Runde gepasst';
      if (!m && !out && document.getElementById('board')) toast('Gegner hat gepasst');
    }
    busy = false;
    saveGame();
    if (document.getElementById('board')) { drawWords(); if (game.over) showEnd(); }
  }, 1100);
}

function showEnd() {
  const { me, ai } = game.score, won = me >= ai;
  const player = (icon, name, n) => el('div', {}, el('span', { className: 'avatar', textContent: icon }), el('p', { textContent: name }), el('b', { textContent: n }));
  overlay(won ? 'Gewonnen! 🎉' : 'Der Gegner gewinnt', el('div', { className: 'vs end' }, player('🌷', 'Du', me), el('i', { textContent: 'VS' }), player('🦔', 'Gegner', ai)),
    el('button', { className: 'act ok wide', textContent: 'Neues Spiel', onclick: () => { document.getElementById('overlay').remove(); startGame(); } }));
  if (won) document.getElementById('overlay').append(...Array.from({ length: 60 }, (_, i) =>
    el('i', { className: 'confetti', style: `left:${Math.random() * 100}%;background:hsl(${i * 47},80%,60%);animation-delay:${Math.random() * 1.5}s` })));
}

function overlay(title, ...kids) {
  document.getElementById('overlay')?.remove();
  const o = el('div', { id: 'overlay', onclick: e => { if (e.target === o) o.remove(); } },
    el('div', {}, el('h2', { textContent: title }), ...kids, el('button', { className: 'act', textContent: 'Schließen', onclick: () => o.remove() })));
  app.append(o);
}

function showBag() {
  const have = count(game.bag);
  overlay(`Noch ${game.bag.length} Steine im Beutel`, el('div', { className: 'bag' }, ...Object.keys(POINTS).map(l =>
    el('span', { className: have[l] ? '' : 'none' }, el('b', { textContent: l === '*' ? '🃏' : l }), ` ${have[l] || 0}`))));
}

// Stein i vom Bänkchen auf Feld c; der Joker fragt erst nach dem Buchstaben
function put(i, c) {
  const set = l => { document.getElementById('overlay')?.remove(); tiles[c] = { i, l }; picked = null; popped = [c]; drawWords(); };
  if (game.me[i] !== '*') return set(game.me[i]);
  drawWords();
  overlay('Welcher Buchstabe?', el('div', { className: 'bag' }, ...Object.keys(POINTS).filter(l => l !== '*').map(l =>
    el('button', { textContent: l, onclick: () => set(l.toLowerCase()) }))));
}

// alle Wörter, die durch Feld c laufen
function wordsAt(c) {
  const at = i => game.board[i];
  return [1, N].flatMap(d => {
    const inLine = i => i >= 0 && i < N * N && (d === N || Math.floor(i / N) === Math.floor(c / N));
    let s = c, w = '';
    while (inLine(s - d) && at(s - d)) s -= d;
    for (let i = s; inLine(i) && at(i); i += d) w += at(i).toUpperCase();
    return w.length > 1 ? [w] : [];
  });
}

async function fetchText(page) {
  const r = await (await fetch(`https://de.wiktionary.org/w/api.php?action=parse&prop=wikitext&format=json&formatversion=2&origin=*&redirects=1&page=${encodeURIComponent(page)}`)).json();
  return r.parse?.wikitext || '';
}

async function fetchMeaning(word) {
  const own = WORDS.find(x => x.w === word);
  if (own) return [own.c];
  for (const page of [word[0] + word.slice(1).toLowerCase(), word.toLowerCase()]) {
    const text = await fetchText(page);
    const found = parseMeaning(text);
    if (found.length) return found;
    const base = baseForm(text);
    if (base) {
      const of = parseMeaning(await fetchText(base));
      if (of.length) return [`Form von „${base}“`, ...of];
    }
  }
  return [];
}

function meaningBox(word) {
  const text = el('div', { className: 'mean', textContent: 'Suche …' });
  const none = () => text.replaceChildren('Keine Erklärung gefunden. ', el('a', { textContent: 'Im Wiktionary suchen', target: '_blank', rel: 'noopener', href: 'https://de.wiktionary.org/w/index.php?search=' + encodeURIComponent(word[0] + word.slice(1).toLowerCase()) }));
  fetchMeaning(word).then(f => f.length ? text.replaceChildren(...f.map(t => el('p', { textContent: t }))) : none(), none);
  return el('div', {}, el('b', { textContent: word }), text);
}

// alle Wörter, die durch Feld c laufen
function wordsAt(c) {
  const at = i => game.board[i];
  return [1, N].flatMap(d => {
    const inLine = i => i >= 0 && i < N * N && (d === N || Math.floor(i / N) === Math.floor(c / N));
    let s = c, w = '';
    while (inLine(s - d) && at(s - d)) s -= d;
    for (let i = s; inLine(i) && at(i); i += d) w += at(i).toUpperCase();
    return w.length > 1 ? [w] : [];
  });
}

function wordHint() {
  if (busy || game.over || hintWait(game)) return;
  busy = true; tiles = {}; picked = null;
  game.msg = 'Suche einen Zug …';
  drawWords();
  setTimeout(() => {
    const moves = findMoves(game.board, game.me, common);
    const m = moves[0];
    busy = false;
    if (!m) game.msg = 'Kein Zug möglich. Tausche ein paar Steine.';
    else {
      const free = [...game.me];
      for (const [c, l] of Object.entries(m.tiles)) {
        const i = free.indexOf(onRack(l));
        free[i] = null;
        tiles[c] = { i, l };
      }
      popped = Object.keys(m.tiles).map(Number); swapping = null;
      game.hints = (game.hints || 0) + 1; game.hintAt = Date.now();
    }
    saveGame();
    if (document.getElementById('board')) drawWords();
  }, 50);
}

function hintLabel() {
  const ms = hintWait(game), s = Math.ceil(ms / 1000);
  if (ms) return `⏳ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const free = FREE_HINTS - (game.hints || 0);
  return free > 0 ? `💡 ${free}` : '💡';
}

if (typeof document !== 'undefined') setInterval(() => {
  const b = document.getElementById('hint');
  if (b) { b.firstChild.textContent = hintLabel(); b.disabled = busy || game.over || !!hintWait(game); }
}, 1000);

function tapBoard(c) {
  if (game.board[c]) {
    const found = wordsAt(c);
    if (found.length) overlay('Bedeutung', ...found.map(meaningBox));
    return;
  }
  if (busy || game.over || swapping) return;
  if (tiles[c]) { delete tiles[c]; drawWords(); }
  else if (picked !== null) put(picked, c);
}

// Ziehen mit dem Finger: vom Bänkchen aufs Brett, verschieben oder zurück
function drag(e, i, from) {
  if (busy || game.over || swapping) return;
  const x = e.clientX, y = e.clientY;
  let ghost;
  const move = ev => {
    if (!ghost && Math.hypot(ev.clientX - x, ev.clientY - y) < 8) return;
    if (!ghost) document.body.append(ghost = el('div', { className: 'ghost', textContent: game.me[i] === '*' ? '🃏' : game.me[i] }));
    // Stein schwebt über dem Finger, damit man das Feld sieht
    Object.assign(ghost.style, { left: ev.clientX + 'px', top: ev.clientY - 36 + 'px' });
  };
  const end = ev => {
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', end);
    removeEventListener('pointercancel', end);
    if (!ghost) return;
    ghost.remove();
    if (ev.type === 'pointercancel') return;
    const target = document.elementFromPoint(ev.clientX, ev.clientY - 36)?.closest('[data-c]');
    const c = target && Number(target.dataset.c);
    if (target && (game.board[c] || (tiles[c] && c !== from))) return;
    const old = from === undefined ? undefined : tiles[from];
    if (old) delete tiles[from];
    if (!target) return drawWords();
    if (old) { tiles[c] = old; drawWords(); } else put(i, c);
  };
  addEventListener('pointermove', move);
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
}

const letters = () => Object.fromEntries(Object.entries(tiles).map(([c, t]) => [c, t.l]));
function tile(l, cls, props, value = POINTS[l]) {
  const joker = l === '*' || (l && l === l.toLowerCase());
  return el('button', { className: cls + (joker ? ' joker' : ''), ...props },
    l === '*' ? '🃏' : l.toUpperCase(), ...(l && !joker ? [el('sup', { textContent: value })] : []));
}

// ✓ ohne gelegte Steine fragt, ob man passen will
function submit(move) {
  if (move && !move.error) return finish({ ...move, tiles: letters() });
  if (move) return toast(move.error);
  overlay('Diese Runde passen?', el('p', { className: 'mean', textContent: 'Lege Steine aufs Brett oder passe.' }),
    el('button', { className: 'act ok wide', textContent: 'Passen', onclick: () => finish(null) }));
}

function drawScore() {
  const box = (who, icon, name) => el('div', { className: 'player ' + who + ((who === 'ai') === busy && !game.over ? ' turn' : '') },
    el('span', { className: 'avatar', textContent: icon }), el('div', {}, el('b', { id: 'score-' + who, textContent: shown[who] }), el('small', { textContent: name })));
  return el('div', { className: 'vs' }, box('me', '🌷', 'Du'), el('i', { textContent: 'VS' }), box('ai', '🦔', 'Gegner'));
}

// Punkte zählen sichtbar hoch
function countUp() {
  for (const who of ['me', 'ai']) {
    const from = shown[who], to = game.score[who];
    if (from === to) continue;
    shown[who] = to;
    const b = document.getElementById('score-' + who), t0 = performance.now();
    b.textContent = from; b.classList.add('bump');
    const step = t => {
      const p = Math.min((t - t0) / 700, 1);
      b.textContent = Math.round(from + (to - from) * p);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}

function drawWords() {
  const move = Object.keys(tiles).length ? checkMove(game.board, letters(), dict, game.boost) : null;
  // je mehr Punkte, desto heller leuchtet das Wort
  const lit = move?.cells ? move : move ? null : game.last;
  const badge = move?.cells ? Math.max(...Object.keys(tiles).map(Number)) : -1;
  const board = el('div', { id: 'board' });
  for (let c = 0; c < N * N; c++) {
    const l = game.board[c] || tiles[c]?.l;
    if (l) {
      const on = lit?.cells.includes(c);
      const cls = ['c t', tiles[c] && 'cur', tiles[c] && game.boost[l] && 'gold', on && 'lit', move?.error && tiles[c] && 'bad',
        game.last?.who === 'ai' && game.last.placed.includes(c) && 'last',
        flying.includes(c) ? 'fly' : popped.includes(c) && 'pop'].filter(Boolean).join(' ');
      const style = (on ? `--g:${Math.min(lit.score, 50)};` : '') + (flying.includes(c) ? `animation-delay:${flying.indexOf(c) * 0.45}s` : '');
      board.append(tile(l, cls, { style, onclick: () => tapBoard(c), onpointerdown: tiles[c] ? e => drag(e, tiles[c].i, c) : null }, (tiles[c] && game.boost[l]) || POINTS[l]));
    }
    else board.append(el('button', { className: 'c ' + (BONUS[c] || ''), textContent: c === MID * N + MID ? '★' : (BONUS[c] || '').replace(/(.)(.)/, '$2$1'), onclick: () => tapBoard(c) }));
    board.lastChild.dataset.c = c;
    if (c === badge) board.lastChild.append(el('em', { className: move.error ? 'bad' : '', textContent: move.score, style: (c % N === N - 1 ? 'right:0;' : '') + (c >= N * (N - 1) ? 'bottom:auto;top:-7px' : '') }));
  }
  popped = []; flying = [];
  const usedRack = new Set(Object.values(tiles).map(t => t.i));
  const off = busy || game.over;
  const tool = (icon, label, fn, disabled, id) => el('button', { className: 'tool', id: id || '', disabled: off || !!disabled, onclick: fn }, el('span', { textContent: icon }), el('small', { textContent: label }));
  const message = move ? move.error || `Lege ${move.words.join(', ')} für ${move.score} Punkte` : swapping ? 'Markiere die Steine zum Tauschen' : game.msg;
  const rack = el('div', { className: 'row', id: 'rack' }, ...game.me.map((l, i) => {
    const used = usedRack.has(i);
    return tile(used ? '' : l, [picked === i && 'sel', swapping?.has(i) && 'swap', !used && game.boost[l] && 'gold'].filter(Boolean).join(' '), {
      onpointerdown: e => { if (!used) drag(e, i); },
      onclick: () => {
        if (used || off) return;
        if (swapping) swapping.has(i) ? swapping.delete(i) : swapping.add(i);
        else picked = i;
        drawWords();
      },
    }, game.boost[l] || POINTS[l]);
  }));
  const bar = swapping
    ? [el('button', { className: 'act', textContent: 'Abbrechen', onclick: () => { swapping = null; drawWords(); } }),
      el('button', { className: 'act ok', textContent: `${swapping.size} tauschen`, disabled: !swapping.size, onclick: () => finish(null, [...swapping].map(i => game.me[i])) })]
    : [tool('🎒', 'Beutel', showBag),
      // Tauschen geht nur, solange noch 7 Steine im Beutel sind
      tool('🔁', 'Tauschen', () => { tiles = {}; picked = null; swapping = new Set(); drawWords(); }, game.bag.length < RACK),
      el('button', { className: 'act ok', textContent: '✓', ariaLabel: 'Einreichen', disabled: off, onclick: () => submit(move) }),
      move ? tool('↩️', 'Zurück', () => { tiles = {}; drawWords(); })
        : tool('🔀', 'Mischen', () => { game.me.sort(() => Math.random() - 0.5); picked = null; popped = []; saveGame(); drawWords(); }),
      tool(hintLabel(), 'Hinweis', wordHint, hintWait(game), 'hint')];
  app.replaceChildren(
    el('header', {}, el('button', { textContent: '‹', ariaLabel: 'Zurück', onclick: home }),
      el('span', { className: 'status' + (move?.error ? ' bad' : ''), textContent: message }),
      el('span', { style: 'width:40px' })),
    drawScore(),
    el('div', { id: 'wrap' }, el('div', { id: 'zoom' }, board)),
    el('div', { className: 'left', textContent: `${game.bag.length} Buchstaben übrig` }),
    rack,
    el('div', { className: 'row bar' }, ...(game.over ? [el('button', { className: 'act ok', textContent: 'Neues Spiel', onclick: startGame })] : bar)));
  zoomBoard(board, move?.cells);
  countUp();
}

// Ausschnitt, der alle Felder mit einem Feld Rand zeigt: Vergrößerung und Ursprung in Prozent
function zoomTo(cells) {
  const xs = cells.map(c => c % N), ys = cells.map(c => Math.floor(c / N));
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) + 3;
  const scale = Math.max(1, Math.min(1.7, N / span));
  const at = v => {
    const rest = 1 - 1 / scale, left = (Math.min(...v) + Math.max(...v) + 1) / 2 / N - 0.5 / scale;
    return rest ? Math.min(1, Math.max(0, left / rest)) * 100 : 50;
  };
  return { scale, x: at(xs), y: at(ys) };
}

// beim Legen ans Wort heranzoomen, auch an die schon liegenden Buchstaben des Worts
function zoomBoard(board, word = []) {
  const placed = Object.keys(tiles).map(Number);
  const z = placed.length ? zoomTo([...placed, ...word]) : null;
  const next = z ? { at: `${z.x}% ${z.y}%`, scale: z.scale } : {};
  // neu gezeichnetes Brett startet im alten Zustand, damit man die Bewegung sieht
  const set = to => { board.style.transformOrigin = to.at || zoomed.at || '50% 50%'; board.style.transform = to.at ? `scale(${to.scale})` : 'none'; };
  set(zoomed);
  board.offsetWidth;
  board.style.transition = 'transform .35s ease, transform-origin .35s ease';
  set(next);
  zoomed = next;
}
