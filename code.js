// Codewort: 5 Buchstaben, 7 Versuche.
const TRIES = 7;
const TARGETS = ('APFEL BIRNE MELONE KATZE PFERD SCHAF BIENE TIGER FUCHS SONNE STERN WOLKE REGEN BLITZ FEUER BLUME TULPE BLATT INSEL KRONE KERZE LAMPE STUHL ' +
  'ANKER ATLAS BESEN BIBER DAMPF DECKE ERNTE ETAGE FEDER GABEL GEIGE HAFEN HECKE HEIDE KAKAO LINDE NEBEL ORGEL PALME REGAL REISE SEGEL SEIDE TANNE TASSE TINTE WIESE ' +
  'ABEND ALLEE AMPEL ANGEL BAUCH BECKE BEERE BLICK BODEN BOGEN BRIEF BRUST BUCHE BUTTER DACHS DAUER DIELE DRAHT EICHE EIMER ENGEL FARBE FASAN FEIER FELSEN FISCH FLAGGE FLUSS FROST FRUCHT ' +
  'GASSE GEIST GLANZ GRUND GURKE HAFER HAKEN HALLE HAUBE HEFTE HONIG HOTEL HUMOR JACKE JUBEL KABEL KAMEL KANNE KARTE KASSE KISTE KLANG KLEID KOCHE KOHLE KRAFT KRANZ KREIS KUGEL ' +
  'LACHS LAUCH LEDER LICHT LIEBE LIPPE LUCHS MAGEN MALER MAUER MILCH MONAT MOTTE MUSIK NACHT NADEL NAGEL NUDEL OLIVE ONKEL PAKET PAUSE PFAND PFEIL PILOT PIZZA PUDEL PUMPE PUPPE ' +
  'QUARK RADIO RASEN RAUCH REGEL RINDE RITTER ROBBE ROMAN RUDER SAFRAN SAHNE SALAT SALBE SCHAL SCHUH SEIFE SENF SOCKE SOFA SPIEL STADT STAUB STEIN STIEL STIFT STIRN STOFF STROH STURM SUPPE ' +
  'TAFEL TANTE TAUBE TEICH TIMER TISCH TORTE TRAUM TREUE TRUHE TUNNEL VATER VOGEL WAAGE WAGEN WAFFEL WANNE WATTE WELLE WESPE WINDE WOLLE WURST ZANGE ZEBRA ZEILE ZIEGE ZWEIG ZWERG')
  .split(' ').filter(w => w.length === 5);

// 'g' richtige Stelle, 'y' anderswo, 'x' nicht (mehr) enthalten
function mark(guess, target) {
  const res = Array(5).fill('x'), rest = [];
  for (let i = 0; i < 5; i++) if (guess[i] === target[i]) res[i] = 'g'; else rest.push(target[i]);
  for (let i = 0; i < 5; i++) {
    const at = rest.indexOf(guess[i]);
    if (res[i] === 'x' && at >= 0) { res[i] = 'y'; rest.splice(at, 1); }
  }
  return res.join('');
}
if (typeof module !== 'undefined') module.exports = { mark, TARGETS, TRIES };

// ---------- Oberfläche ----------
let popAt = 0;
let code, entry = Array(5).fill(''), at = 0, note = '', anim = '';

async function openCode() {
  kind = null;
  if (!await loadDict()) return;
  try { code = JSON.parse(localStorage.raetselgartenCode); } catch {}
  code ||= { level: 1, guesses: [] };
  entry = Array(5).fill(''); at = 0; note = '';
  drawCode();
}

const target = () => TARGETS[code.level * 7919 % TARGETS.length];
const done = () => code.guesses.includes(target()) || code.guesses.length >= TRIES;
const saveCode = () => localStorage.raetselgartenCode = JSON.stringify(code);

function press(c) {
  if (done()) return;
  note = ''; anim = '';
  const word = entry.join('');
  if (c === '⌫') { if (!entry[at] && at) at--; entry[at] = ''; }
  else if (c !== '✓') {
    entry[at] = c; anim = 'pop'; popAt = at;
    // weiter zum nächsten freien Feld
    const free = [1, 2, 3, 4].map(i => (at + i) % 5).find(i => !entry[i]);
    at = free ?? Math.min(at + 1, 4);
  }
  else if (word.length < 5) note = 'Das Wort braucht 5 Buchstaben.';
  else if (!dict.has(word)) note = `„${word}“ kenne ich nicht.`;
  else { code.guesses.push(word); entry = Array(5).fill(''); at = 0; anim = 'flip'; saveCode(); }
  drawCode();
}

function drawCode() {
  const keys = {}, rank = 'xyg';
  const rows = Array.from({ length: TRIES }, (_, r) => {
    const g = code.guesses[r], m = g && mark(g, target());
    if (g) [...g].forEach((ch, i) => { if (rank.indexOf(m[i]) >= rank.indexOf(keys[ch] || 'x')) keys[ch] = m[i]; });
    const active = r === code.guesses.length && !done(), text = g || (active ? entry : '');
    const a = i => anim === 'flip' && r === code.guesses.length - 1 ? ' flip' : anim === 'pop' && r === code.guesses.length && i === popAt ? ' pop' : '';
    return Array.from({ length: 5 }, (_, i) => el(active ? 'button' : 'span', { className: 'box ' + (m ? m[i] : '') + (active && i === at ? ' at' : '') + a(i), textContent: text[i] || '', style: `animation-delay:${a(i) === ' flip' ? i * 140 : 0}ms`,
      ...(active ? { ariaLabel: `Feld ${i + 1}`, onclick: () => { at = i; anim = ''; drawCode(); } } : {}) }));
  });
  const won = code.guesses.includes(target());
  const message = won ? `🌸 Geknackt in ${code.guesses.length} Versuchen!` : done() ? `Das Wort war ${target()}.` : note || `Noch ${TRIES - code.guesses.length} Versuche`;
  app.replaceChildren(
    el('header', {}, el('button', { textContent: '‹', ariaLabel: 'Zurück', onclick: home }), el('span', { textContent: `Codewort ${code.level}` }), el('span', { style: 'width:40px' })),
    el('div', { id: 'clue', textContent: message }),
    el('div', { id: 'wrap' }, el('div', { id: 'code' }, ...rows.flat())),
    // nicht erraten: das richtige Wort groß zeigen
    ...(done() && !won ? [el('div', { id: 'solution' }, 'Gesucht war', el('b', { textContent: target() }))] : []),
    ...(done() ? [el('button', { className: 'act', id: 'what', textContent: 'Was bedeutet das?', onclick: () => overlay('Bedeutung', meaningBox(target())) })] : []),
    ...(done() ? [el('button', { className: 'card', textContent: 'Nächstes Wort', onclick: () => { code = { level: code.level + 1, guesses: [] }; saveCode(); drawCode(); } })]
      : [el('button', { id: 'check', textContent: 'Prüfen ✓', className: entry.every(Boolean) ? 'ready' : '', onclick: () => press('✓') }),
        ...['QWERTZUIOPÜ', 'ASDFGHJKLÖÄ', 'YXCVBNM⌫'].map(r => el('div', { className: 'row' },
          ...[...r].map(c => el('button', { textContent: c, className: keys[c] || '', ariaLabel: c === '⌫' ? 'Löschen' : c, onclick: () => press(c) }))))]));
}

globalThis.addEventListener?.('keydown', e => {
  if (!document.getElementById('code') || e.metaKey || e.ctrlKey) return;
  if (e.key === 'Enter') { e.preventDefault(); press('✓'); }
  else if (e.key === 'Backspace') press('⌫');
  else if (/^[a-zäöü]$/i.test(e.key)) press(e.key.toUpperCase());
});
