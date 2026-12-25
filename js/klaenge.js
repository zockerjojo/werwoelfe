// Extra-Geräusche für den Sprecher: [Datei in klang/, Name, Symbol, Anzahl Fassungen]. Bei mehreren (glas1, glas2 …) wählt der Sprecher-Browser zufällig, alle hören dieselbe.
export const KLAENGE = [
  ['wolf', 'Wolfsgeheul', 'Werwolf'], ['glas', 'Glas zerspringt', 'glas', 3], ['fluester', 'Leises Geflüster', 'fluester'],
  ['blubb', 'Trank blubbert', 'Hexe'], ['lache', 'Fernes Hexenlachen', 'hexhut'], ['eule', 'Eule', 'eule'],
  ['donner', 'Donner', 'blitz'], ['tuer', 'Knarrendes Tor', 'tuer'],
  ['herz', 'Herzschlag', 'herz'], ['kraehe', 'Krähen', 'kraehe'],
  ['uhr', 'Kirchturmuhr', 'glocke'], ['wind', 'Wind', 'wind'],
  ['klopf', 'Klopfen', 'klopf'], ['dun', 'Spannung', 'bumm'],
];
// Lautstärke je Sound in Prozent, vom Betreiber einzeln abgehört und festgelegt (fehlt = 100). "k:" = Datei aus klang/
const PEGEL = { nacht1: 120, seherin2: 90, 'k:wolf': 45, 'k:fluester': 70, 'k:blubb': 30, 'k:lache': 30, 'k:eule': 50, 'k:tuer': 65, 'k:herz': 125, 'k:kraehe': 25, 'k:wind': 30, 'k:klopf': 30 };
export const pegel = (n) => (PEGEL[n] ?? 100) / 100;
