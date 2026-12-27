// Spielregeln ohne Oberfläche und ohne Firebase, damit sie einzeln testbar sind.
export const ROLLEN = {
  Werwolf: { n: 'Werwolf', t: 'Wacht nachts mit den anderen Wölfen auf und wählt mit ihnen ein Opfer. Am Tag tust du so, als wärst du harmlos.', f: '#ff6a5c' }, Seherin: { n: 'Seherin', t: 'Jede Nacht darfst du die Karte eines Mitspielers ansehen.', f: '#b39bff' }, Hexe: { n: 'Hexe', t: 'Du hast Heiltränke und Gifttränke. Heilen rettet das Opfer der Wölfe, Gift tötet jemanden.', f: '#46d18b' },
  Jaeger: { n: 'Jäger', t: 'Wenn du stirbst, darfst du sofort noch jemanden mitnehmen.', f: '#ffa640' }, Amor: { n: 'Amor', t: 'In der ersten Nacht machst du zwei Spieler verliebt. Stirbt einer von beiden, stirbt der andere auch. Du siehst immer, wer die beiden sind.', f: '#ff86bf' }, Maedchen: { n: 'Kleines Mädchen', t: 'Du darfst heimlich blinzeln, während die Wölfe wach sind. Pass auf, dass sie es nicht merken.', f: '#7ee0e6' },
  Dieb: { n: 'Dieb', t: 'In der ersten Nacht darfst du deine Karte gegen eine von zwei Karten aus der Mitte tauschen.', f: '#d7e07a' }, Hauptmann: { n: 'Hauptmann', t: 'Wird vom Dorf gewählt. Seine Stimme zählt doppelt, und bei Gleichstand entscheidet er.', f: '#ffd24a' }, Dorfbewohner: { n: 'Dorfbewohner', t: 'Du hast keine Sonderkraft. Finde am Tag heraus, wer die Werwölfe sind, und stimme gegen sie.', f: '#6cb8ff' },
};
export const SCHRITTE = [
  { id: 'dieb', r: 'Dieb', nur1: true },
  { id: 'amor', r: 'Amor', nur1: true },
  { id: 'liebe', r: 'Amor', nur1: true }, // weckt die zwei Verliebten, nicht Amor
  { id: 'seherin', r: 'Seherin' },
  { id: 'wolf', r: 'Werwolf' },
  { id: 'hexe', r: 'Hexe' },
];
export const AUFGABE = { Dieb: 'dieb', Amor: 'amor', Seherin: 'seherin', Werwolf: 'wolf', Hexe: 'hexe', Maedchen: 'maedchen' };
export const STANDARD = { woelfe: 2, rollen: { Seherin: true, Hexe: true, Jaeger: true, Amor: false, Maedchen: false, Dieb: false, Hauptmann: true }, tag: true, chat: true, weiter: false, heil: 1, gift: 1, hexlaut: false, laut: 70, mm: 2, mc: 10, min: 5, auto: false, tisch: false, mikaus: false, einton: false, nurwolf: false, jsieg: false };

const rnd = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
export function mischen(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }

export function kartenListe(cfg, anzahl) {
  const extra = Object.keys(cfg.rollen || {}).filter((r) => cfg.rollen[r] && r !== 'Hauptmann');
  const brauch = anzahl + (cfg.rollen?.Dieb ? 2 : 0);
  const dorf = brauch - extra.length - cfg.woelfe;
  return { brauch, dorf, ok: dorf >= 0 && anzahl >= 3 && cfg.woelfe * 2 < anzahl, karten: dorf >= 0 ? [...Array(cfg.woelfe).fill('Werwolf'), ...extra, ...Array(dorf).fill('Dorfbewohner')] : [] };
}
// fest = { uid: Rolle } nur für Testrunden: diese Spieler bekommen genau diese Rolle.
export function austeilen(cfg, uids, fest = {}) {
  const { karten, ok } = kartenListe(cfg, uids.length); if (!ok) return null;
  const rest = mischen(karten), rollen = {}, fehlt = []; const f = uids.filter((u) => fest[u]);
  f.forEach((u) => { rollen[u] = fest[u]; const i = rest.indexOf(fest[u]); if (i >= 0) rest.splice(i, 1); else fehlt.push(u); });
  // Fehlt eine Karte im Stapel, fällt dafür eine andere weg: erst Dorfbewohner, dann Sonderrollen, der letzte Wolf zuletzt.
  fehlt.forEach(() => { let i = rest.indexOf('Dorfbewohner'); if (i < 0) i = rest.findIndex((r) => r !== 'Werwolf'); if (i < 0) i = 0; rest.splice(i, 1); });
  const offen = uids.filter((u) => !fest[u]); offen.forEach((u, i) => { rollen[u] = rest[i]; });
  // Liegen beim Dieb alle Werwölfe in der Mitte, tauscht ein zufälliger Spieler seine Karte mit einer davon. So hat jeder dieselbe Chance und es bleibt bei der eingestellten Zahl.
  const mitte = rest.slice(offen.length); if (!Object.values(rollen).includes('Werwolf')) {
    const i = mitte.indexOf('Werwolf'), wer = offen.filter((u) => rollen[u] !== 'Dieb'), u = wer[rnd(wer.length || 1)]; if (u && i >= 0) [rollen[u], mitte[i]] = [mitte[i], rollen[u]]; else if (u) rollen[u] = 'Werwolf';
  }
  return { rollen, mitte, ohneWolf: !Object.values(rollen).includes('Werwolf') };
}
// Macht zu viele Rollen passend: erst weniger Wölfe, dann Sonderrollen von hinten ausschalten.
export function passend(cfg, anzahl) {
  const c = { ...cfg, rollen: { ...cfg.rollen } }; c.woelfe = Math.max(1, Math.min(c.woelfe, Math.ceil(anzahl / 2) - 1));
  for (const r of ['Dieb', 'Maedchen', 'Amor', 'Jaeger', 'Hexe', 'Seherin']) { if (kartenListe(c, anzahl).ok) break; if (c.woelfe > 1 && anzahl < 7) c.woelfe = 1; if (kartenListe(c, anzahl).ok) break; if (c.rollen[r]) c.rollen[r] = false; }
  return c;
}
// Wer hat die meisten Stimmen? Gibt alle Spitzenreiter zurück.
export function auszaehlen(stimmen, gewicht = {}) {
  const z = {}; Object.entries(stimmen || {}).forEach(([von, an]) => { if (an) z[an] = (z[an] || 0) + (gewicht[von] || 1); });
  const max = Math.max(0, ...Object.values(z)); return { z, max, top: Object.keys(z).filter((u) => z[u] === max && max > 0) };
}
// Liebeskummer: stirbt einer, stirbt der andere mit.
export function mitLiebe(liste, liebe, tot) {
  const alle = [...new Set(liste)].filter((u) => u && !tot[u]);
  if (liebe && liebe.length === 2) { const [a, b] = liebe; if (alle.includes(a) && !alle.includes(b) && !tot[b]) alle.push(b); else if (alle.includes(b) && !alle.includes(a) && !tot[a]) alle.push(a); }
  return alle;
}
// weiter = auch bei Überzahl der Wölfe weiterspielen, bis nur noch Wölfe leben
// jsieg = Jäger und noch einer vom Dorf gegen den letzten Werwolf: Das Dorf gewinnt ('jaeger'), außer der Wolf gehört zum Liebespaar
export function sieger(rollen, tot, liebe, weiter = false, jsieg = false) {
  const leb = Object.keys(rollen).filter((u) => !tot[u]); const w = leb.filter((u) => rollen[u] === 'Werwolf');
  if (!leb.length) return 'niemand';
  if (liebe && leb.length === 2 && liebe.every((u) => leb.includes(u)) && w.length === 1) return 'liebe';
  if (!w.length) return 'dorf'; if (jsieg && leb.length === 3 && w.length === 1 && leb.some((u) => rollen[u] === 'Jaeger') && !(liebe && liebe.includes(w[0]) && liebe.every((u) => leb.includes(u)))) return 'jaeger'; if (weiter ? w.length === leb.length : w.length * 2 >= leb.length) return 'wolf'; return null;
}
// Wer darf wem Ton und Bild schicken? p = { phase, tag(Kamera erlaubt), host, tot, ich:{task,pack,auch}, mod }
export function darfSenden(p, ich, an) {
  const m = (p.mod || {})[ich] || {}, host = ich === p.host, totI = !!p.tot[ich], totA = !!p.tot[an], nacht = p.phase === 'nacht';
  const wolf = nacht && p.ich.task === 'wolf' && !totI;
  let ton, bild;
  // Sprecher: Kamera immer für alle. Flüstern (leise): nachts hören ihn nur die, die wach sind.
  if (host) { ton = !(nacht && p.leise) || !!(p.auf || {})[an]; bild = true; }
  else if (p.phase === 'lobby' || p.phase === 'ende') { ton = true; bild = true; }
  else { ton = totI ? totA : !nacht; bild = an === p.host || (nacht ? (wolf && ((p.ich.pack || {})[an] || p.ich.auch === an)) || (!totI && p.ich.task === 'liebe' && p.ich.love === an) : p.tag); }
  return { ton: !!ton && !m.m && !p.mikaus, bild: !!bild && !m.c };
}
// Wen darf ich gerade sehen und hören?
export function darfEmpfangen(p, ich, von) {
  const m = (p.mod || {})[von] || {}, host = ich === p.host, nacht = p.phase === 'nacht', frei = p.phase === 'lobby' || p.phase === 'ende', totI = !!p.tot[ich], totV = !!p.tot[von];
  let ton, bild;
  if (von === p.host) { ton = !(nacht && p.leise) || (!!p.ich.task && !totI); bild = true; }
  else if (frei) { ton = true; bild = true; }
  else { ton = totV ? totI : !nacht; bild = host || (nacht ? !totI && ((p.ich.task === 'wolf' && !!(p.ich.pack || {})[von]) || p.ich.task === 'maedchen' || (p.ich.task === 'liebe' && p.ich.love === von)) : p.tag); }
  return { ton: !!ton && !m.m && !p.mikaus, bild: !!bild && !m.c };
}
