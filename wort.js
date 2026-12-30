// Wortschmiede: 13x13, gegen den Computer. Joker: '*', gelegt als Kleinbuchstabe.
const N = 13, MID = 6, RACK = 7;
const POINTS = { E:1,N:1,S:1,I:1,R:1,T:1,U:1,A:1,D:1, H:2,G:2,L:2,O:2, M:3,B:3,W:3,Z:3, C:4,F:4,K:4,P:4, 'Ä':6,J:6,'Ü':6,V:6, 'Ö':8,X:8, Q:10,Y:10, '*':0 };
const COUNT = { E:15,N:9,S:7,I:8,R:6,T:6,U:6,A:5,D:4, H:4,G:3,L:3,O:3, M:4,B:2,W:1,Z:1, C:2,F:2,K:2,P:1, 'Ä':1,J:1,'Ü':1,V:1, 'Ö':1,X:1, Q:1,Y:1, '*':2 };

// Bonusfelder, an beiden Achsen gespiegelt
const BONUS = {};
for (const [type, list] of Object.entries({ W3: '0,0 0,6', W2: '1,1 2,2 3,3', L3: '1,4 4,4', L2: '0,3 2,6 3,5 5,6' }))
  for (const p of list.split(' ')) {
    const [a, b] = p.split(',').map(Number);
    for (const [x, y] of [[a, b], [b, a]]) for (const i of [x, N - 1 - x]) for (const j of [y, N - 1 - y]) BONUS[j * N + i] = type;
  }

// board: Array(N*N) mit Buchstabe oder undefined; tiles: {Feld: Buchstabe}
// gold: {Feld: Zusatzpunkte} für vergoldete Steine
function checkMove(board, tiles, dict, gold = {}) {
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
      extra += (tiles[i] && gold[i]) || 0;
      sum += (POINTS[at(i)] || 0) * (bonus === 'L2' ? 2 : bonus === 'L3' ? 3 : 1);
      mult *= bonus === 'W2' ? 2 : bonus === 'W3' ? 3 : 1;
    }
    if (word.length > 1) { words.push(word); score += sum * mult + extra; line.forEach(i => used.add(i)); }
  }
  if (!words.length) return { error: 'Ein Wort braucht zwei Buchstaben.' };
  const unknown = words.find(w => !dict.has(w));
  if (unknown) return { error: `„${unknown}“ kenne ich nicht.` };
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

function newGame(rand = Math.random) {
  const bag = Object.entries(COUNT).flatMap(([l, n]) => Array(n).fill(l));
  for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  return { board: Array(N * N).fill(''), bag, me: bag.splice(0, RACK), ai: bag.splice(0, RACK), score: { me: 0, ai: 0 }, idle: 0, over: false, msg: 'Du beginnst.' };
}

// ein gelegter Joker liegt im Bänkchen als '*'
const onRack = l => l === l.toLowerCase() && l !== '*' ? '*' : l;

// move = null heißt passen; swap = Buchstaben gehen zurück in den Beutel
function play(g, who, move, swap) {
  const rack = g[who];
  if (move) {
    for (const [c, l] of Object.entries(move.tiles)) { g.board[c] = l; rack.splice(rack.indexOf(onRack(l)), 1); }
    g.score[who] += move.score;
    g.idle = 0;
  } else {
    g.idle++;
    if (swap) { for (const l of swap) rack.splice(rack.indexOf(l), 1); }
  }
  rack.push(...g.bag.splice(0, RACK - rack.length));
  if (swap) { g.bag.push(...swap); g.bag.sort(() => Math.random() - 0.5); }
  if (!rack.length || g.idle >= 6) {
    g.over = true;
    for (const p of ['me', 'ai']) g.score[p] -= g[p].reduce((s, l) => s + POINTS[l], 0);
  }
}

const GOLD = 3, FREE_HINTS = 2, HINT_WAIT = 10 * 60 * 1000;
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

if (typeof module !== 'undefined') module.exports = { checkMove, findMoves, newGame, play, hintWait, parseMeaning, POINTS, N, HINT_WAIT };

// ---------- Oberfläche ----------
let dict, game, tiles = {}, picked = null, busy = false, popped = [], flying = [];

async function loadDict() {
  if (dict) return true;
  app.replaceChildren(el('div', { className: 'sub', style: 'margin-top:40vh;font-size:20px', textContent: 'Wörterbuch wird geladen …' }));
  try { dict = new Set((await (await fetch('woerter.txt')).text()).split('\n')); return true; }
  catch { app.replaceChildren(el('button', { className: 'card', style: 'margin-top:30vh', onclick: home }, 'Wörterbuch fehlt. Zurück')); }
}

async function openWords() {
  kind = null;
  try { game = JSON.parse(localStorage.raetselgartenWort); } catch {}
  if (!game || game.over) game = newGame();
  game.gold ||= []; game.shiny ||= [];
  tiles = {}; picked = null;
  if (!await loadDict()) return;
  drawWords();
}

const saveGame = () => localStorage.raetselgartenWort = JSON.stringify(game);

function finish(move, swap) {
  game.gold ||= []; game.shiny ||= [];
  const before = [...game.me];
  if (move) {
    for (const i of goldIndexes()) {
      const c = Object.keys(tiles).find(k => tiles[k].i === i);
      if (c === undefined) continue;
      game.gold.splice(game.gold.indexOf(game.me[i]), 1);
      game.shiny.push(Number(c));
    }
    game.last = { who: 'me', score: move.score, cells: move.cells, placed: [] };
  }
  play(game, 'me', move, swap);
  // nachgezogene Steine werden ab und zu vergoldet
  const old = count(before);
  if (move) for (const l of Object.values(letters()).map(onRack)) old[l]--;
  for (const l of swap || []) old[l]--;
  for (const l of game.me) {
    if (old[l] > 0) old[l]--;
    else if (l !== '*' && Math.random() < 0.15) game.gold.push(l);
  }
  tiles = {}; picked = null; busy = true;
  game.msg = 'Gegner überlegt …';
  drawWords();
  setTimeout(() => {
    if (!game.over) {
      const moves = findMoves(game.board, game.ai, dict);
      // nicht immer der beste Zug, damit man gewinnen kann
      const m = moves[Math.floor(moves.length * 0.12)] || null;
      popped = flying = m ? Object.keys(m.tiles).map(Number).sort((a, b) => a - b) : [];
      if (m) game.last = { who: 'ai', score: m.score, cells: m.cells, placed: flying };
      play(game, 'ai', m, !m && game.bag.length >= game.ai.length ? [...game.ai] : undefined);
      game.msg = m ? `Gegner legt ${m.words[0]} für ${m.score} Punkte` : 'Gegner passt.';
    }
    if (game.over) game.msg = game.score.me >= game.score.ai ? '🌸 Du hast gewonnen!' : 'Der Gegner gewinnt.';
    busy = false;
    saveGame();
    if (document.getElementById('board')) drawWords();
  }, 50);
}

function overlay(title, ...kids) {
  const o = el('div', { id: 'overlay', onclick: e => { if (e.target === o) o.remove(); } },
    el('div', {}, el('h2', { textContent: title }), ...kids, el('button', { className: 'act', textContent: 'Schließen', onclick: () => o.remove() })));
  app.append(o);
}

function showBag() {
  const have = count(game.bag);
  overlay(`Noch ${game.bag.length} Steine im Beutel`, el('div', { className: 'bag' }, ...Object.keys(POINTS).map(l =>
    el('span', { className: have[l] ? '' : 'none' }, el('b', { textContent: l === '*' ? '🃏' : l }), ` ${have[l] || 0}`))));
}

// welche Plätze im Bänkchen sind vergoldet
function goldIndexes() {
  const left = count(game.gold || []);
  return game.me.flatMap((l, i) => left[l] > 0 ? (left[l]--, [i]) : []);
}
const goldCells = () => {
  const g = goldIndexes();
  return Object.fromEntries(Object.entries(tiles).filter(([, t]) => g.includes(t.i)).map(([c]) => [c, GOLD]));
};

async function fetchMeaning(word) {
  const own = WORDS.find(x => x.w === word);
  if (own) return [own.c];
  for (const page of [word[0] + word.slice(1).toLowerCase(), word.toLowerCase()]) {
    const r = await (await fetch(`https://de.wiktionary.org/w/api.php?action=parse&prop=wikitext&format=json&formatversion=2&origin=*&redirects=1&page=${encodeURIComponent(page)}`)).json();
    const found = parseMeaning(r.parse?.wikitext || '');
    if (found.length) return found;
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
    const moves = findMoves(game.board, game.me, dict);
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
      popped = Object.keys(m.tiles).map(Number);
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
  if (b) { b.textContent = hintLabel(); b.disabled = busy || game.over || !!hintWait(game); }
}, 1000);

// Stein i vom Bänkchen auf Feld c; der Joker fragt erst nach dem Buchstaben
function put(i, c) {
  const set = l => { tiles[c] = { i, l }; picked = null; popped = [c]; drawWords(); };
  if (game.me[i] !== '*') return set(game.me[i]);
  drawWords();
  overlay('Welcher Buchstabe?', el('div', { className: 'bag' }, ...Object.keys(POINTS).filter(l => l !== '*').map(l =>
    el('button', { textContent: l, onclick: () => set(l.toLowerCase()) }))));
}

function tapBoard(c) {
  if (game.board[c]) {
    const found = wordsAt(c);
    if (found.length) overlay('Bedeutung', ...found.map(meaningBox));
    return;
  }
  if (busy || game.over) return;
  if (tiles[c]) { delete tiles[c]; drawWords(); }
  else if (picked !== null) put(picked, c);
}

// Ziehen mit dem Finger: vom Bänkchen aufs Brett, verschieben oder zurück
function drag(e, i, from) {
  if (busy || game.over) return;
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
function tile(l, cls, props) {
  const joker = l === '*' || (l && l === l.toLowerCase());
  return el('button', { className: cls + (joker ? ' joker' : ''), ...props },
    l === '*' ? '🃏' : l.toUpperCase(), ...(l && !joker ? [el('sup', { textContent: POINTS[l] })] : []));
}

function drawWords() {
  const move = Object.keys(tiles).length ? checkMove(game.board, letters(), dict, goldCells()) : null;
  const gold = goldIndexes(), golden = goldCells();
  // je mehr Punkte, desto heller leuchtet das Wort
  const shown = move ? (move.error ? null : move) : game.last;
  const board = el('div', { id: 'board' });
  for (let c = 0; c < N * N; c++) {
    const l = game.board[c] || tiles[c]?.l;
    if (l) {
      const lit = shown?.cells.includes(c);
      const cls = ['c t', tiles[c] && 'cur', (golden[c] || game.shiny?.includes(c)) && 'gold', lit && 'lit',
        game.last?.who === 'ai' && game.last.placed.includes(c) && 'last',
        flying.includes(c) ? 'fly' : popped.includes(c) && 'pop'].filter(Boolean).join(' ');
      const style = (lit ? `--g:${Math.min(shown.score, 50)};` : '') + (flying.includes(c) ? `animation-delay:${flying.indexOf(c) * 0.45}s` : '');
      board.append(tile(l, cls, { style, onclick: () => tapBoard(c), onpointerdown: tiles[c] ? e => drag(e, tiles[c].i, c) : null }));
    }
    else board.append(el('button', { className: 'c ' + (BONUS[c] || ''), textContent: c === MID * N + MID ? '★' : (BONUS[c] || '').replace(/(.)(.)/, '$2$1'), onclick: () => tapBoard(c) }));
    board.lastChild.dataset.c = c;
  }
  popped = []; flying = [];
  const usedRack = new Set(Object.values(tiles).map(t => t.i));
  const act = (label, fn, off) => el('button', { className: 'act', textContent: label, disabled: busy || !!off, onclick: fn });
  app.replaceChildren(
    el('header', {}, el('button', { textContent: '‹', ariaLabel: 'Zurück', onclick: home }),
      el('span', { textContent: `Du ${game.score.me}  :  ${game.score.ai} Gegner` }),
      el('span', {},
        el('button', { id: 'hint', textContent: hintLabel(), ariaLabel: 'Hinweis', disabled: busy || game.over || !!hintWait(game), onclick: wordHint }), ' ',
        el('button', { textContent: `🎒 ${game.bag.length}`, ariaLabel: 'Steine im Beutel', onclick: showBag }))),
    el('div', { id: 'clue', textContent: move ? move.error || `${move.words.join(', ')}: ${move.score} Punkte` : game.msg }),
    el('div', { id: 'wrap' }, board),
    el('div', { className: 'row', id: 'rack' }, ...game.me.map((l, i) =>
      tile(usedRack.has(i) ? '' : l, [picked === i && 'sel', !usedRack.has(i) && gold.includes(i) && 'gold'].filter(Boolean).join(' '), { onpointerdown: e => { if (!usedRack.has(i)) drag(e, i); }, onclick: () => { if (!usedRack.has(i)) { picked = i; drawWords(); } } }))),
    el('div', { className: 'row' }, ...(game.over ? [act('Neues Spiel', () => { game = newGame(); saveGame(); tiles = {}; drawWords(); })] : [
      act('Zurück', () => { tiles = {}; drawWords(); }),
      // getauscht werden die gelegten Steine
      act('Tauschen', () => {
        const l = Object.values(letters()).map(onRack);
        if (!l.length) { game.msg = 'Zum Tauschen erst Steine aufs Brett legen.'; return drawWords(); }
        finish(null, l);
      }, game.bag.length < 1),
      act('Passen', () => finish(null)),
      el('button', { className: 'act ok', textContent: '✓', ariaLabel: 'Wort legen', disabled: busy || !move || !!move.error, onclick: () => finish({ ...move, tiles: letters() }) })])));
}
