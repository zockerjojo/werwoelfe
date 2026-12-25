// Extra-Geräusche für den Sprecher: [Datei in klang/, Name, Symbol, Anzahl Fassungen]. Bei mehreren (glas1, glas2 …) wählt der Sprecher-Browser zufällig, alle hören dieselbe.
export const KLAENGE = [
  ['wolf', 'Wolfsgeheul', 'Werwolf'], ['glas', 'Glas zerspringt', 'glas', 3], ['fluester', 'Leises Geflüster', 'fluester'],
  ['blubb', 'Trank blubbert', 'Hexe'], ['lache', 'Fernes Hexenlachen', 'hexhut'], ['eule', 'Eule', 'eule'],
  ['donner', 'Donner', 'blitz'], ['tuer', 'Knarrendes Tor', 'tuer'],
  ['herz', 'Herzschlag', 'herz'], ['kraehe', 'Krähen', 'kraehe'],
  ['uhr', 'Kirchturmuhr', 'glocke'], ['wind', 'Wind', 'wind'],
  ['klopf', 'Klopfen', 'klopf'], ['dun', 'Spannung', 'bumm'],
];
// Alle übrigen Sounds: [Name im Code, Anzeige, Symbol]
export const SOUNDS = {
  'Von allein': [['nacht1', 'Es wird Nacht', 'moon'], ['morgen2', 'Es wird Tag', 'sun'], ['k:schuss', 'Schuss des Jägers', 'Jaeger']],
  Rollen: [['trank', 'Hexe: ein Trank', 'Hexe'], ['heilen1', 'Hexe heilt', 'Hexe'], ['gift1', 'Hexe vergiftet', 'Hexe'], ['wolf2', 'Werwölfe', 'Werwolf'], ['seherin2', 'Seherin', 'Seherin'], ['amor1', 'Amor', 'Amor'], ['maedchen2', 'Kleines Mädchen', 'Maedchen'], ['dieb2', 'Dieb', 'Dieb'], ['haupt1', 'Hauptmann', 'Hauptmann'], ['tod2', 'Jemand stirbt', 'skull'], ['wahl2', 'Abstimmung', 'hand']],
  Stimmung: KLAENGE.map(([n, t, i]) => [`k:${n}`, t, i]),
};
// Lautstärke je Sound in Prozent, wenn der Sprecher nichts anderes einstellt (fehlt = 100)
export const PEGEL = { 'k:wolf': 45 };
// k:glas2 gehört zu k:glas
export const stamm = (n) => { const k = KLAENGE.find((x) => x[3] && new RegExp(`^k:${x[0]}\\d$`).test(n)); return k ? `k:${k[0]}` : n; };
