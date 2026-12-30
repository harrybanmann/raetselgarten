// WORT|Hinweis|Bild (optional)
const WORDS = `
APFEL|Obst vom Baum|🍎
BANANE|krumm und gelb|🍌
BIRNE|unten dick, oben schmal|🍐
KIRSCHE|rot, mit Stein|🍒
ZITRONE|sauer und gelb|🍋
ERDBEERE|Sommerfrucht|🍓
TRAUBE|wächst am Weinstock|🍇
ANANAS|Tropenfrucht mit Schopf|🍍
MELONE|große saftige Frucht|🍉
KAROTTE|Hasenfutter|🥕
PILZ|wächst im Wald|🍄
BROT|vom Bäcker|🍞
KÄSE|aus Milch gereift|🧀
EI|legt das Huhn|🥚
TORTE|zum Geburtstag|🎂
KEKS|süßes Gebäck|🍪
HONIG|von Bienen|🍯
TEE|heißes Getränk|🍵
MILCH|weißes Getränk|🥛
KATZE|sie schnurrt|🐈
HUND|er bellt|🐕
PFERD|Reittier|🐎
KUH|gibt Milch|🐄
SCHAF|liefert Wolle|🐑
MAUS|kleiner Nager|🐁
IGEL|stachelig|🦔
EULE|Vogel der Nacht|🦉
ENTE|Wasservogel|🦆
SCHWAN|weißer Wasservogel|🦢
FROSCH|er quakt|🐸
BIENE|sie summt|🐝
SPINNE|webt Netze|🕷️
SCHNECKE|trägt ihr Haus|🐌
ELEFANT|hat einen Rüssel|🐘
LÖWE|König der Tiere|🦁
TIGER|gestreifte Raubkatze|🐅
BÄR|liebt Honig|🐻
FUCHS|schlauer Rotpelz|🦊
HASE|Langohr|🐇
AFFE|klettert gern|🐒
WAL|größtes Meerestier|🐋
FISCH|lebt im Wasser|🐟
SONNE|scheint am Tag|☀️
MOND|scheint nachts|🌙
STERN|funkelt am Himmel|⭐
WOLKE|bringt Regen|☁️
REGEN|fällt nass herab|🌧️
BLITZ|kommt vor dem Donner|⚡
FEUER|heiß und hell|🔥
BAUM|hat Stamm und Krone|🌳
BLUME|blüht im Beet|🌼
ROSE|Blume mit Dornen|🌹
TULPE|Frühlingsblume|🌷
BLATT|fällt im Herbst|🍂
BERG|hoch mit Gipfel|⛰️
INSEL|Land im Meer|🏝️
HAUS|zum Wohnen|🏠
ZELT|Haus aus Stoff|⛺
AUTO|fährt auf vier Rädern|🚗
ZUG|fährt auf Schienen|🚆
RAD|Fortbewegung zum Treten|🚲
SCHIFF|fährt übers Meer|🚢
BOOT|kleines Wasserfahrzeug|⛵
UHR|zeigt die Zeit|⏰
BUCH|zum Lesen|📖
BRILLE|hilft beim Sehen|👓
HUT|Kopfbedeckung|🎩
SCHUH|passt an den Fuß|👞
HERZ|Zeichen der Liebe|❤️
RING|Schmuck am Finger|💍
KRONE|trägt die Königin|👑
SCHERE|schneidet Papier|✂️
KERZE|Licht aus Wachs|🕯️
LAMPE|macht Licht|💡
STUHL|zum Sitzen|🪑
BETT|zum Schlafen|🛏️
TÜR|Eingang zum Zimmer|🚪
BALL|rund zum Werfen|⚽
AUGE|damit sieht man|👁️
OHR|damit hört man|👂
NASE|damit riecht man|👃
HAND|hat fünf Finger|✋
ADER|Blutbahn|
AHORN|Baum im Wappen Kanadas|
ALPEN|Gebirge in Europa|
AMSEL|schwarzer Singvogel|
ANKER|hält das Schiff fest|
ARENA|Kampfplatz im Stadion|
ARIE|Lied in der Oper|
ATLAS|Buch voller Karten|
BACH|kleiner Fluss|
BALTRUM|kleinste Ostfriesische Insel|
BERLIN|Stadt an der Spree|
BESEN|Gerät zum Kehren|
BIBER|baut Dämme|
DAMPF|heißes Wasser als Gas|
DECKE|wärmt auf dem Sofa|
DONAU|Fluss durch Wien|
EBBE|Gegenteil von Flut|
ECHO|Widerhall|
EDEL|vornehm|
EFEU|Kletterpflanze|
EHE|Bund fürs Leben|
EIMER|Gefäß mit Henkel|
ELBE|Fluss durch Hamburg|
ERNTE|Einbringen der Feldfrüchte|
ESEL|störrisches Grautier|
ETAGE|Stockwerk|
FEDER|leichtes Vogelkleid|
FERIEN|schulfreie Zeit|
FLOTTE|viele Schiffe|
GABEL|hat Zinken|
GEIGE|Streichinstrument|
GLAS|zum Trinken, zerbrechlich|
HAFEN|Liegeplatz für Schiffe|
HECKE|lebender Zaun|
HEIDE|lila blühende Landschaft|
IDEE|Einfall|
INDIEN|Land am Ganges|
ITALIEN|Land in Stiefelform|
KAKAO|braunes Pulver|
KANU|Paddelboot|
KOMPASS|zeigt nach Norden|
LEITER|hat Sprossen|
LINDE|Baum mit Herzblättern|
MEER|große Salzwasserfläche|
NEBEL|Wolke am Boden|
NEST|Vogelheim|
NIL|Fluss in Ägypten|
OASE|Grün in der Wüste|
OFEN|darin wird gebacken|
OPER|Theater mit Gesang|
ORGEL|Instrument in der Kirche|
OSTEN|dort geht die Sonne auf|
PALME|Baum am Südseestrand|
PINSEL|Werkzeug des Malers|
RABE|großer schwarzer Vogel|
REGAL|Platz für Bücher|
REISE|Fahrt in den Urlaub|
RHEIN|Fluss an der Loreley|
SALZ|weißes Gewürz|
SAND|bedeckt den Strand|
SEGEL|fängt den Wind|
SEIDE|edler Stoff|
TAL|liegt zwischen Bergen|
TANNE|Nadelbaum|
TASSE|Gefäß für Kaffee|
TINTE|Flüssigkeit im Füller|
UFER|Rand des Flusses|
URLAUB|freie Tage|
USEDOM|zweitgrößte deutsche Ostseeinsel|
VASE|Gefäß für Blumen|
WIESE|Grasfläche|
ZAUN|trennt Gärten|
`.trim().split('\n').map(l => { const [w, c, e] = l.split('|'); return { w, c, e }; });
if (typeof module !== 'undefined') module.exports = WORDS;
