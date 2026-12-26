// Extra-Geräusche für den Sprecher: [Datei in klang/, Name, Symbol, Anzahl Fassungen, Gruppe]. Bei mehreren (glas1, glas2 …) wählt der Sprecher-Browser zufällig, alle hören dieselbe.
export const GRUPPEN = ['Spielmomente', 'Tiere', 'Unheimliches', 'Dorf und Wetter'];
export const KLAENGE = [
  ['wolf', 'Wolfsgeheul', 'Werwolf', 1, 'Tiere'], ['glas', 'Glas zerspringt', 'glas', 3, 'Unheimliches'], ['fluester', 'Leises Geflüster', 'fluester', 1, 'Unheimliches'],
  ['blubb', 'Trank blubbert', 'Hexe', 1, 'Unheimliches'], ['lache', 'Fernes Hexenlachen', 'hexhut', 1, 'Unheimliches'], ['eule', 'Eule', 'eule', 1, 'Tiere'],
  ['donner', 'Donner', 'blitz', 1, 'Dorf und Wetter'], ['tuer', 'Knarrendes Tor', 'tuer', 1, 'Dorf und Wetter'],
  ['herz', 'Herzschlag', 'herz', 1, 'Spielmomente'], ['kraehe', 'Krähen', 'kraehe', 1, 'Tiere'],
  ['uhr', 'Kirchturmuhr', 'glocke', 1, 'Dorf und Wetter'], ['wind', 'Wind', 'wind', 1, 'Dorf und Wetter'],
  ['klopf', 'Klopfen', 'klopf', 1, 'Dorf und Wetter'], ['dun', 'Spannung', 'bumm', 1, 'Spielmomente'],
];
// Lautstärke je Sound in Prozent, vom Betreiber einzeln abgehört und festgelegt (fehlt = 100). "k:" = Datei aus klang/
const PEGEL = { nacht1: 120, seherin2: 90, 'k:wolf': 45, 'k:fluester': 70, 'k:blubb': 30, 'k:lache': 30, 'k:eule': 50, 'k:tuer': 65, 'k:herz': 125, 'k:kraehe': 25, 'k:wind': 30, 'k:klopf': 30 };
export const pegel = (n) => (PEGEL[n] ?? 100) / 100;
