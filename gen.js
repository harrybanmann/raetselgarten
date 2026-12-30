// Erzeugt aus Level-Nummer immer dasselbe Gitter. swedish=true: Hinweisfeld vor jedem Wort.
const W = 9, H = 11, MAXWORDS = 12;

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

// Mehrere Versuche, das vollste Gitter gewinnt.
function generate(level, swedish, words) {
  const rand = rng(level * 7919 + (swedish ? 13 : 1));
  let best;
  for (let t = 0; t < 30 && !(best && best.words.length === MAXWORDS); t++) {
    const p = attempt(rand, swedish, words);
    if (!best || p.words.length > best.words.length) best = p;
  }
  return best;
}

function attempt(rand, swedish, words) {
  const pool = words.map(w => [rand(), w]).sort((a, b) => a[0] - b[0]).map(x => x[1])
    .filter(x => x.w.length >= 2 && x.w.length <= (swedish ? W - 1 : W));
  const letters = {}, clues = {}, blocked = {}, placed = [];
  const key = (x, y) => x + ',' + y;
  const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

  function score(word, x, y, dir) {
    const dx = dir === 'h' ? 1 : 0, dy = 1 - dx, n = word.length;
    if (!inside(x, y) || !inside(x + dx * (n - 1), y + dy * (n - 1))) return -1;
    const before = key(x - dx, y - dy), after = key(x + dx * n, y + dy * n);
    if (swedish && (!inside(x - dx, y - dy) || (clues[before] && clues[before][dir] !== undefined))) return -1;
    if (letters[before] || letters[after]) return -1;
    let cross = 0;
    for (let i = 0; i < n; i++) {
      const cx = x + dx * i, cy = y + dy * i, k = key(cx, cy), l = letters[k];
      if (clues[k] || blocked[k]) return -1;
      if (l) { if (l.ch !== word[i] || l[dir]) return -1; cross++; }
      else if (letters[key(cx + dy, cy + dx)] || letters[key(cx - dy, cy - dx)]) return -1;
    }
    return cross === n || (placed.length && !cross) ? -1 : cross;
  }

  pool.unshift(...pool.splice(pool.findIndex(x => x.w.length >= 6), 1));

  for (const item of pool) {
    if (placed.length >= MAXWORDS) break;
    let best = [], top = -1;
    for (const dir of ['h', 'v']) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const s = score(item.w, x, y, dir);
      if (s > top) { top = s; best = [{ x, y, dir }]; } else if (s === top) best.push({ x, y, dir });
    }
    if (top < 0) continue;
    const { x, y, dir } = best[Math.floor(rand() * best.length)];
    const dx = dir === 'h' ? 1 : 0, dy = 1 - dx;
    const cells = [...item.w].map((ch, i) => {
      const k = key(x + dx * i, y + dy * i);
      (letters[k] ||= { ch })[dir] = true;
      return k;
    });
    const before = key(x - dx, y - dy);
    if (swedish) (clues[before] ||= {})[dir] = placed.length; else blocked[before] = true;
    blocked[key(x + dx * item.w.length, y + dy * item.w.length)] = true;
    placed.push({ ...item, x, y, dir, cells });
  }
  return { w: W, h: H, letters, clues, words: placed };
}
if (typeof module !== 'undefined') module.exports = generate;
