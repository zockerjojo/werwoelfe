// Werkzeug: Eigene kleine Musikstücke für Morgen und Abend. Daraus sind die Dateien in musik/ erzeugt. Die Website selbst lädt diese Datei nicht.
// Noten: "D5:2" = Ton D5, zwei Achtel lang. "-:1" = Pause. "|" trennt Takte.
export const STUECKE = {
  licht: { n: 'Erstes Licht', z: 'morgen', bpm: 96, takt: 6, ton: 'D', solo: ['floete', 'geige'], mit: ['arp', 'bass', 'flaeche'], extra: 'voegel',
    A: ['D A Bm G D A G A', 'A4:2 D5:2 F#5:2|E5:4 C#5:2|D5:2 F#5:2 B5:2|B5:2 A5:2 G5:2|F#5:4 A5:2|E5:3 F#5:1 E5:2|D5:2 E5:2 G5:2|E5:6'],
    B: ['G D Em A G F#m Em A', 'B4:2 D5:2 G5:2|F#5:4 D5:2|E5:2 G5:2 B5:2|A5:6|B5:3 A5:1 G5:2|A5:3 F#5:1 C#5:2|E5:2 D5:2 B4:2|C#5:4 -:2'] },
  markt: { n: 'Markttag', z: 'morgen', bpm: 112, takt: 8, ton: 'G', solo: ['floete', 'laute'], mit: ['tanz', 'trommel'], extra: '',
    A: ['G F C G G F D G', 'G5:1 D5:1 G5:1 A5:1 B5:2 G5:2|A5:1 G5:1 F5:1 A5:1 C6:2 A5:2|G5:1 E5:1 C5:1 E5:1 G5:2 E5:2|D5:1 E5:1 G5:2 D5:4|G5:1 D5:1 G5:1 A5:1 B5:2 G5:2|A5:1 G5:1 F5:1 A5:1 C6:2 A5:2|F#5:1 G5:1 A5:1 F#5:1 D5:2 A5:2|G5:6 -:2'],
    B: ['Em D C G Em D C D', 'B5:2 G5:1 A5:1 B5:2 E5:2|A5:2 F#5:1 G5:1 A5:2 D5:2|G5:1 A5:1 G5:1 E5:1 C5:2 E5:2|D5:4 B4:4|B5:2 G5:1 A5:1 B5:2 E5:2|A5:2 F#5:1 G5:1 A5:2 D5:2|E5:1 G5:1 C6:1 B5:1 A5:2 G5:2|A5:6 -:2'] },
  nebel: { n: 'Nebel über den Feldern', z: 'morgen', bpm: 76, takt: 8, ton: 'A', solo: ['geige', 'floete'], mit: ['arp', 'flaeche'], extra: 'voegel',
    A: ['Am G D Am C G D Am', 'E5:4 A4:2 B4:2|D5:6 B4:2|A4:2 D5:2 F#5:4|E5:8|G5:4 E5:2 C5:2|D5:4 B4:4|F#5:3 E5:1 D5:2 B4:2|A4:8'],
    B: ['C D Em Am C D Em Em', 'G5:4 E5:4|F#5:4 A5:4|G5:3 F#5:1 E5:2 B4:2|C5:4 E5:4|G5:2 A5:2 G5:2 E5:2|F#5:4 D5:4|E5:8|-:8'] },
  brunnen: { n: 'Glockenspiel am Brunnen', z: 'morgen', bpm: 118, takt: 6, ton: 'F', solo: ['uhr', 'floete'], mit: ['walzer', 'schelle'], extra: '',
    A: ['F C Dm Bb F C Bb F', 'C6:2 A5:2 F5:2|G5:4 E5:2|F5:2 A5:2 D6:2|D6:2 Bb5:2 F5:2|C6:2 A5:2 C6:2|Bb5:2 G5:2 E5:2|D5:2 F5:2 Bb5:2|A5:4 -:2'],
    B: ['Dm Am Bb F Gm C F C', 'A5:2 D6:2 A5:2|C6:4 A5:2|Bb5:2 F5:2 D5:2|C5:2 F5:2 A5:2|G5:2 Bb5:2 D6:2|C6:2 Bb5:2 G5:2|A5:4 F5:2|G5:4 -:2'] },
  aufbruch: { n: 'Aufbruch ins Dorf', z: 'morgen', bpm: 100, takt: 6, ton: 'D', solo: ['laute', 'geige'], mit: ['bordun', 'tanz', 'trommel'], extra: '',
    A: ['Dm C Dm Am Dm C Am Dm', 'D5:2 E5:1 F5:2 D5:1|E5:2 C5:1 E5:3|F5:2 G5:1 A5:2 F5:1|E5:3 A4:3|D5:2 E5:1 F5:2 D5:1|E5:2 C5:1 E5:3|C5:2 B4:1 A4:2 C5:1|D5:5 -:1'],
    B: ['F C G Dm F C Am Dm', 'A5:2 F5:1 A5:2 C6:1|G5:2 E5:1 G5:3|B5:2 A5:1 G5:2 D5:1|F5:3 D5:3|A5:2 F5:1 A5:2 C6:1|G5:2 E5:1 G5:3|E5:2 C5:1 A4:2 C5:1|D5:5 -:1'] },
  hirte: { n: 'Hirtenlied', z: 'morgen', bpm: 88, takt: 8, ton: 'G', solo: ['floete', 'klarinette'], mit: ['bordun', 'arp'], extra: 'voegel',
    A: ['G Em C D G Em C G', 'D5:2 G5:2 B5:3 A5:1|G5:4 E5:4|E5:2 G5:2 A5:2 G5:2|D5:6 A4:2|D5:2 G5:2 B5:2 D6:2|B5:4 G5:4|A5:3 G5:1 E5:2 D5:2|G5:8'],
    B: ['C G Am D C G D D', 'G5:4 E5:4|D5:3 B4:1 D5:4|C5:2 E5:2 A5:4|F#5:4 D5:4|E5:2 G5:2 C6:4|B5:3 A5:1 G5:4|A5:2 B5:2 A5:2 F#5:2|D5:8'] },

  blutmond: { n: 'Blutmond-Walzer', z: 'abend', bpm: 88, takt: 6, ton: 'A', solo: ['cello', 'uhr'], mit: ['walzer', 'flaeche'], extra: 'wind',
    A: ['Am Dm E Am F Dm E Am', 'A4:2 C5:2 E5:2|F5:4 D5:2|G#4:2 B4:2 E5:2|C5:4 A4:2|A4:2 C5:2 F5:2|A5:3 F5:1 D5:2|E5:2 D5:2 B4:2|A4:6'],
    B: ['F C Dm Am Bb F E E', 'C5:2 F5:2 A5:2|G5:4 E5:2|F5:2 E5:2 D5:2|E5:4 C5:2|D5:2 F5:2 Bb5:2|A5:4 F5:2|E5:2 G#5:2 B5:2|G#5:6'] },
  schritte: { n: 'Schritte im Wald', z: 'abend', bpm: 98, takt: 8, ton: 'E', solo: ['klarinette', 'zupf'], mit: ['schleichen', 'besen'], extra: 'grillen',
    A: ['Em Em C B Em Em Am B', 'E5:1 -:1 G5:1 -:1 B5:1 A#5:1 B5:2|G5:1 F#5:1 E5:2 -:1 B4:1 E5:2|C5:1 -:1 E5:1 -:1 G5:1 F#5:1 G5:2|F#5:3 A5:1 B5:4|E5:1 -:1 G5:1 -:1 B5:1 A#5:1 B5:2|G5:1 F#5:1 E5:2 -:1 B4:1 E5:2|A5:1 -:1 E5:1 -:1 C5:1 B4:1 C5:2|B4:3 D#5:1 F#5:4'],
    B: ['Am Em F B Am Em F#m B', 'C5:2 -:1 E5:1 A5:2 G#5:1 A5:1|G5:2 -:1 E5:1 B4:4|A5:1 G5:1 F5:2 -:1 C5:1 F5:2|D#5:4 -:4|C5:2 -:1 E5:1 A5:2 B5:1 C6:1|B5:2 -:1 G5:1 E5:4|F#5:1 -:1 A5:1 -:1 C#5:2 E5:2|D#5:2 F#5:2 B5:4'] },
  kerze: { n: 'Kerzenlicht', z: 'abend', bpm: 70, takt: 8, ton: 'C', solo: ['floete', 'cello'], mit: ['arp', 'chor'], extra: 'grillen',
    A: ['Cm Ab Eb Bb Cm Ab Fm G', 'G4:4 C5:4|Eb5:6 C5:2|Bb4:4 G4:4|F4:8|G4:4 C5:4|Eb5:4 Ab5:4|Ab5:3 G5:1 F5:2 C5:2|D5:8'],
    B: ['Ab Eb Bb Cm Ab Eb Fm G', 'C5:4 Eb5:4|G5:6 Eb5:2|F5:4 D5:4|Eb5:8|C5:2 D5:2 Eb5:2 C5:2|Bb4:4 G4:4|Ab4:4 C5:4|B4:8'] },
  spieluhr: { n: 'Die alte Spieluhr', z: 'abend', bpm: 104, takt: 6, ton: 'D', solo: ['uhr', 'uhr'], mit: ['uhrbass', 'flaeche'], extra: 'wind', schief: 14,
    A: ['Dm A Dm Gm Dm Bb A Dm', 'F5:2 A5:2 D6:2|C#6:4 A5:2|D6:2 A5:2 F5:2|G5:2 Bb5:2 D6:2|A5:2 F5:2 D5:2|F5:2 D5:2 Bb5:2|A5:2 G5:2 E5:2|D5:6'],
    B: ['Gm Dm Eb A Gm Dm A A', 'Bb5:4 G5:2|A5:4 F5:2|G5:2 Eb5:2 Bb5:2|A5:4 E5:2|D6:2 Bb5:2 G5:2|F5:2 A5:2 D6:2|C#6:2 G5:2 E5:2|A5:6'] },
  rudel: { n: 'Das Rudel', z: 'abend', bpm: 82, takt: 8, ton: 'D', solo: ['cello', 'chorsolo'], mit: ['bordun', 'herz', 'chor'], extra: 'wind',
    A: ['Dm Eb Dm Cm Dm Eb Cm Dm', 'D4:4 A4:4|Bb4:3 A4:1 G4:4|F4:4 A4:4|G4:2 Eb4:2 C4:4|A4:4 D5:4|Eb5:3 D5:1 Bb4:4|C5:2 Bb4:2 G4:4|A4:8'],
    B: ['Gm Dm Eb Dm Gm Bb A A', 'D5:4 Bb4:4|A4:8|G4:2 Bb4:2 Eb5:4|D5:8|Bb4:4 D5:4|F5:4 D5:4|C#5:4 E5:4|A4:8'] },
  irrlicht: { n: 'Irrlichter', z: 'abend', bpm: 90, takt: 6, ton: 'B', solo: ['glas', 'floete'], mit: ['arp', 'flaeche'], extra: 'grillen',
    A: ['Bm G Bm F# G Em F# Bm', 'F#5:3 D5:3|B4:3 D5:3|F#5:2 G5:1 F#5:3|C#5:5 -:1|D5:2 E5:1 D5:2 B4:1|G5:3 E5:3|F#5:2 E5:1 C#5:2 A#4:1|B4:5 -:1'],
    B: ['Em Bm C F# Em Bm F# F#', 'G5:3 B5:3|F#5:3 D5:3|E5:2 G5:1 C5:3|A#4:5 -:1|B5:2 A5:1 G5:2 E5:1|D5:3 F#5:3|E5:3 C#5:3|F#5:5 -:1'] },
};

const STUFE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const klasse = (s) => STUFE[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
export const note = (s) => klasse(s) + 12 * (+s.at(-1) + 1);
export const akkord = (s) => { const r = klasse(s), m = s.endsWith('m'); return [r, r + (m ? 3 : 4), r + 7]; };
export const takte = (s) => s.split('|').map((t) => t.split(' ').map((x) => { const [n, d] = x.split(':'); return [n === '-' ? null : note(n), +d]; }));
const hz = (m) => 440 * 2 ** ((m - 69) / 12), zuf = (a, b) => a + Math.random() * (b - a);

const speicher = new WeakMap(); // je AudioContext: gezupfte Saiten und Rauschen
function vorrat(A) { let v = speicher.get(A); if (!v) { const n = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; speicher.set(A, v = { saiten: {}, rauschen: n }); } return v; }
// Gezupfte Saite (Karplus-Strong): klingt wie Harfe oder Laute, und braucht beim Abspielen kaum Leistung
function saite(A, m, art) {
  const v = vorrat(A), k = art + m; if (v.saiten[k]) return v.saiten[k]; const { hell, halt, len } = { harfe: { hell: 0.35, halt: 0.9985, len: 2.6 }, laute: { hell: 0.75, halt: 0.997, len: 1.8 }, zupf: { hell: 0.4, halt: 0.985, len: 0.6 }, bass: { hell: 0.22, halt: 0.997, len: 2 } }[art];
  const sr = A.sampleRate, f = hz(m), N = Math.max(2, Math.round(sr / f - 0.5)), L = Math.round(sr * len), b = A.createBuffer(1, L, sr), d = b.getChannelData(0); let y = 0, sum = 0;
  for (let i = 0; i < N; i++) { y += ((Math.random() * 2 - 1) - y) * hell; d[i] = y; sum += y; } let sp = 0; for (let i = 0; i < N; i++) { d[i] -= sum / N; sp = Math.max(sp, Math.abs(d[i])); } for (let i = 0; i < N; i++) d[i] *= 0.9 / sp;
  for (let i = N; i < L; i++) d[i] = halt * 0.5 * (d[i - N] + (i > N ? d[i - N - 1] : 0)); for (let i = 0; i < 2000; i++) d[L - 1 - i] *= i / 2000;
  return v.saiten[k] = { b, r: f / (sr / (N + 0.5)) };
}

// Ein Orchester an einem Ausgang. t = Startzeit, m = Tonhöhe, d = Dauer, v = Lautstärke
export function orchester(A, ziel, schief = 0) {
  const pan = (p) => { const x = A.createStereoPanner(); x.pan.value = p; x.connect(ziel); return x; }, L = pan(-0.35), R = pan(0.35), M = pan(0), LL = pan(-0.6), RR = pan(0.6);
  const huelle = (t, d, v, an, ab, nach) => { const g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(an, d * 0.6)); g.gain.setValueAtTime(v, t + Math.max(d * 0.75, Math.min(an, d * 0.6))); g.gain.linearRampToValueAtTime(0, t + d + ab); g.connect(nach); return g; };
  const osz = (t, e, f, typ, nach, vib = 0, ver = 0) => { const o = A.createOscillator(); o.type = typ; o.frequency.value = f; o.detune.value = ver; if (vib) { const l = A.createOscillator(), a = A.createGain(); l.frequency.value = zuf(4.6, 5.6); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vib, t + Math.min(0.7, (e - t) * 0.7)); l.connect(a); a.connect(o.detune); l.start(t); l.stop(e); } o.connect(nach); o.start(t); o.stop(e); };
  const tief = (f, nach, q = 0.5) => { const b = A.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = q; b.connect(nach); return b; };
  const rausch = (t, d, f, q, v, nach, an = 0.005, typ = 'bandpass') => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = vorrat(A).rauschen; s.loop = true; b.type = typ; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + an); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(g); g.connect(nach); s.start(t, zuf(0, 1.5)); s.stop(t + d + 0.02); };
  const zupfen = (art, p) => (t, m, d, v) => { const x = saite(A, m, art), s = A.createBufferSource(), g = A.createGain(); s.buffer = x.b; s.playbackRate.value = x.r * 2 ** (zuf(-3, 3) / 1200); g.gain.value = v; s.connect(g); g.connect(p); s.start(t); };
  const streicher = (p, hell, an) => (t, m, d, v) => { const g = huelle(t, d, v * 0.3, an, 0.18, p), f = tief(hell, g), f0 = hz(m); osz(t, t + d + 0.2, f0, 'sawtooth', f, 9, -5); osz(t, t + d + 0.2, f0, 'sawtooth', f, 7, 6); };
  const singen = (p, an) => (t, m, d, v) => { const g = huelle(t, d, v * 0.55, an, 0.5, p); [[640, 5, 1], [1080, 7, 0.55], [2600, 8, 0.12]].forEach(([f, q, a]) => { const b = A.createBiquadFilter(), x = A.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; x.gain.value = a; b.connect(x); x.connect(g); [-8, 7].forEach((c) => osz(t, t + d + 0.5, hz(m), 'sawtooth', b, 0, c)); }); };
  return {
    harfe: zupfen('harfe', L), laute: zupfen('laute', R), begleit: zupfen('laute', L), zupf: zupfen('zupf', R), zupfbass: zupfen('zupf', M), bass: zupfen('bass', M),
    geige: streicher(R, 2300, 0.11), cello: streicher(M, 1150, 0.14), flaeche: streicher(LL, 620, 0.6), chor: singen(RR, 0.7), chorsolo: singen(M, 0.16),
    floete(t, m, d, v) { const g = huelle(t, d, v * 0.5, 0.06, 0.09, M), f = hz(m); osz(t, t + d + 0.1, f, 'sine', g, 11); const h = A.createGain(); h.gain.value = 0.16; h.connect(g); osz(t, t + d + 0.1, f * 2, 'sine', h, 11); rausch(t, Math.min(d, 0.22), f * 1.5, 1.5, v * 0.11, M, 0.03); },
    klarinette(t, m, d, v) { const g = huelle(t, d * 0.9, v * 0.3, 0.035, 0.05, M); osz(t, t + d + 0.1, hz(m), 'square', tief(1250, g), 5); },
    uhr(t, m, d, v) { const s = schief ? zuf(-schief, schief) : 0; [[1, 1, 1.7], [2.99, 0.22, 0.6], [5.42, 0.12, 0.25]].forEach(([k, a, l]) => { const g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.5 * a, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + l); g.connect(R); osz(t, t + l, hz(m) * k, 'sine', g, 0, s); }); },
    glas(t, m, d, v) { const g = huelle(t, d, v * 0.42, 0.12, 0.7, R); osz(t, t + d + 0.7, hz(m), 'sine', g, 6); const h = A.createGain(); h.gain.value = 0.2; h.connect(g); osz(t, t + d + 0.7, hz(m) * 2.003, 'sine', h); },
    bordun(t, m, d, v) { const g = huelle(t, d, v * 0.12, 0.25, 0.3, LL), f = tief(900, g); [[0, 0], [7, 4], [12, -5]].forEach(([k, c]) => osz(t, t + d + 0.3, hz(m + k), 'sawtooth', f, 0, c)); },
    trommel(t, stark, d, v) { const g = A.createGain(), o = A.createOscillator(); o.frequency.setValueAtTime(stark ? 118 : 205, t); o.frequency.exponentialRampToValueAtTime(stark ? 62 : 150, t + 0.12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (stark ? 0.42 : 0.16)); o.connect(g); g.connect(M); o.start(t); o.stop(t + 0.45); rausch(t, 0.05, stark ? 500 : 1500, 0.8, v * 0.35, M); },
    schelle(t, stark, d, v) { rausch(t, stark ? 0.13 : 0.07, 6800, 1.2, v * (stark ? 0.5 : 0.28), R, 0.004, 'highpass'); },
    besen(t, stark, d, v) { rausch(t, 0.16, 3200, 0.7, v * (stark ? 0.4 : 0.22), R, 0.05); },
    vogel(t, v) { const n = 2 + Math.floor(Math.random() * 4), f0 = zuf(2300, 3600), p = Math.random() < 0.5 ? LL : RR; for (let i = 0; i < n; i++) { const a = t + i * zuf(0.11, 0.17), g = huelle(a, 0.07, v, 0.015, 0.03, p), o = A.createOscillator(); o.frequency.setValueAtTime(f0 * zuf(0.95, 1.1), a); o.frequency.exponentialRampToValueAtTime(f0 * zuf(1.15, 1.45), a + 0.09); o.connect(g); o.start(a); o.stop(a + 0.12); } },
    grille(t, v) { const p = Math.random() < 0.5 ? LL : RR, f = zuf(4100, 4500); for (let i = 0; i < 3; i++) { const g = huelle(t + i * 0.065, 0.03, v, 0.008, 0.015, p); osz(t + i * 0.065, t + i * 0.065 + 0.05, f, 'sine', g); } },
    wind(t, v) { rausch(t, 6.5, zuf(260, 480), 1.6, v, Math.random() < 0.5 ? LL : RR, 3); },
  };
}

// Gleicht die Soloinstrumente in der Lautstärke an
const STAERKE = { floete: 0.9, geige: 1.4, cello: 1.5, klarinette: 1.15, laute: 1.8, zupf: 2.2, uhr: 1.6, glas: 0.9, chorsolo: 2.2 };
// Macht aus einem Stück eine Liste von Ereignissen [Zeit, Funktion]. Jeder Durchlauf ist etwas anders.
function partitur(s, O) {
  const e = [], acht = 30 / s.bpm, T = s.takt, drei = T === 6, grund = 36 + ((klasse(s.ton) + 12) % 12); let t = 0.05; const [s1, s2] = s.solo, tieferSolo = { cello: -12, chorsolo: 0, zupf: 0, klarinette: 0, laute: 0 };
  const rein = (z, n, m, d, v) => e.push([Math.max(0, z + zuf(-0.007, 0.007)), () => O[n](Math.max(0, z), m, d, v * zuf(0.88, 1.08))]); // Zeit wird beim Abspielen verschoben
  const lage = (ak) => { let b = ak[0]; while (b < 0) b += 12; b += 36; if (b > 45) b -= 12; const q = [0, 1, 2].map((i) => ((ak[i] % 12) + 12) % 12).flatMap((k) => [48 + k, 60 + k, 72 + k]).filter((m) => m >= 52 && m <= 74).sort((x, y) => x - y); return { b, q }; };
  const begleitung = (ak, k, dicht) => {
    const { b, q } = lage(ak), am = (i) => t + i * acht, an = (n) => s.mit.includes(n);
    if (an('arp')) { const w = (k + Math.floor(k / 4)) % 2 ? (drei ? [0, 2, 4, 3, 4, 2] : [0, 2, 3, 4, 5, 4, 3, 2]) : (drei ? [0, 1, 3, 4, 3, 1] : [0, 1, 3, 2, 4, 3, 2, 1]); rein(am(0), 'harfe', b + 12, 0, 0.42); w.forEach((x, i) => rein(am(i), 'harfe', q[x % q.length], 0, i ? 0.25 : 0.32)); }
    if (an('bass')) rein(am(0), 'bass', b, 0, 0.42);
    if (an('walzer')) { rein(am(0), 'bass', k % 2 ? b + 7 : b, 0, 0.5); [2, 4].forEach((i) => q.slice(1, 4).forEach((m, j) => rein(am(i) + j * 0.012, 'begleit', m, 0, 0.13))); }
    if (an('uhrbass')) { rein(am(0), 'uhr', b + 24, 0, 0.3); [2, 4].forEach((i) => rein(am(i), 'uhr', q[(i / 2 + k) % q.length] + 12, 0, 0.14)); }
    if (an('tanz')) { (drei ? [0, 3] : [0, 4]).forEach((i, j) => rein(am(i), 'bass', j ? b + 7 : b, 0, 0.5)); (drei ? [2, 5] : dicht ? [2, 3, 6, 7] : [2, 6]).forEach((i) => q.slice(1, 4).forEach((m, j) => rein(am(i) + j * 0.009, 'begleit', m, 0, i % 2 && !drei ? 0.09 : 0.14))); }
    if (an('schleichen')) { [[0, b + 12], [3, b + 19], [4, b + 12], [6, k % 2 ? b + 18 : b + 15]].forEach(([i, m]) => rein(am(i), 'zupfbass', m, 0, 0.5)); if (dicht) [2, 5].forEach((i) => rein(am(i), 'zupf', q[2 + (k % 2)], 0, 0.22)); }
    if (an('flaeche') && dicht) q.slice(0, 3).forEach((m) => rein(t, 'flaeche', m, T * acht * 0.98, 0.16));
    if (an('chor') && dicht) q.slice(1, 4).forEach((m) => rein(t, 'chor', m, T * acht * 0.95, 0.17));
    if (an('bordun') && k % 2 === 0) rein(t, 'bordun', grund + 12, T * acht * 2 - 0.1, 0.5);
    if (an('trommel')) (drei ? [[0, 1], [2, 0], [3, 1], [5, 0]] : k % 4 === 3 ? [[0, 1], [3, 0], [4, 1], [6, 0], [7, 0]] : [[0, 1], [3, 0], [4, 1], [6, 0]]).forEach(([i, h]) => rein(am(i), 'trommel', h, 0, h ? 0.32 : 0.14));
    if (an('herz')) { rein(am(0), 'trommel', 1, 0, 0.5); rein(am(1), 'trommel', 1, 0, 0.28); if (dicht) { rein(am(4), 'trommel', 1, 0, 0.36); rein(am(7), 'trommel', 0, 0, 0.12); } }
    if (an('schelle') && dicht) [0, 2, 4].forEach((i) => rein(am(i), 'schelle', i ? 0 : 1, 0, 0.16));
    if (an('besen')) [2, 6].forEach((i) => rein(am(i), 'besen', i === 6 ? 1 : 0, 0, 0.2));
  };
  const melodie = (tak, wer, leise = 1, okt = 0) => { let z = t; const ver = (tieferSolo[wer] || 0) + okt; tak.forEach(([m, d], i) => { if (m !== null) { const D = d * acht; rein(z, wer, m + ver, D * 0.96, 0.34 * leise * (i ? 1 : 1.1) * (STAERKE[wer] || 1)); if (d >= 4 && wer === 'floete' && Math.random() < 0.3) rein(z - acht * 0.28, wer, m + ver + 2, acht * 0.25, 0.2 * leise); } z += d * acht; }); };
  const teil = (k, { solo, zwei, dicht = true, von = 0, bis = 8, okt = 0 } = {}) => { const ak = s[k][0].split(' ').map(akkord), me = takte(s[k][1]); for (let i = von; i < bis; i++) { begleitung(ak[i], i, dicht); if (solo) melodie(me[i], solo, 1, okt); if (zwei) melodie(me[i], zwei, 0.5, zwei === 'cello' || zwei === 'chorsolo' ? 0 : -12); t += T * acht; } };
  teil('A', { bis: 4, dicht: false }); teil('A', { solo: s1, dicht: false }); teil('B', { solo: s1 }); teil('A', { solo: s2 });
  if (Math.random() < 0.5) teil('B', { bis: 4 }); teil('B', { solo: s2 }); teil('A', { solo: s1, zwei: s2 === s1 ? 'glas' : s2 });
  const { b, q } = lage(akkord(s.A[0].split(' ').at(s.ton === 'D' && s.n === 'Erstes Licht' ? 0 : -1))); const ende = s.mit.includes('uhrbass') ? 'uhr' : s.mit.includes('schleichen') ? 'zupfbass' : 'harfe'; [b + 12, ...q.slice(0, 5)].forEach((m, i) => rein(t + i * 0.09, ende, m, 0, 0.36)); const ganz = t + 3.2;
  for (let z = zuf(1, 5); s.extra && z < ganz - 5; z += s.extra === 'voegel' ? zuf(4, 9) : s.extra === 'grillen' ? zuf(1.1, 2.6) : zuf(6, 10)) { const x = z; e.push([x, () => s.extra === 'voegel' ? O.vogel(x, 0.022) : s.extra === 'grillen' ? O.grille(x, 0.011) : O.wind(x, 0.09)]); }
  return { e: e.sort((x, y) => x[0] - y[0]), dauer: ganz };
}

// Gleicht die Lautstärken der Stücke an
const LAUT = {};
// Spielt ein Stück ab. fertig() wird am Ende gerufen. Rückgabe: { stop(sekunden), dauer }
export function spiele(A, ziel, name, fertig = () => {}) {
  const s = STUECKE[name], aus = A.createGain(); aus.gain.value = LAUT[name] ?? 1; aus.connect(ziel); const start = A.currentTime + 0.1; let schieb = 0;
  // Das Orchester rechnet in Stückzeit, hier kommt die Startzeit dazu
  const O = orchester(A, aus, s.schief), P = {}; for (const k in O) P[k] = (z, ...r) => O[k](Math.max(A.currentTime, start + schieb + z), ...r);
  const { e, dauer } = partitur(s, P); let i = 0, zu = false; const offline = typeof OfflineAudioContext !== 'undefined' && A instanceof OfflineAudioContext;
  const weiter = () => { if (zu) return; const jetzt = A.currentTime - start - schieb; if (i < e.length && jetzt - e[i][0] > 0.3) schieb += jetzt - e[i][0]; while (i < e.length && (offline || e[i][0] < A.currentTime - start - schieb + 1.6)) e[i++][1](); if (!offline && i >= e.length && A.currentTime > start + schieb + dauer) { stop(0.1); fertig(); } };
  const uhr = offline ? 0 : setInterval(weiter, 250); weiter();
  function stop(sek = 1.4) { if (zu) return; zu = true; clearInterval(uhr); const t = A.currentTime; aus.gain.cancelScheduledValues(t); aus.gain.setValueAtTime(aus.gain.value, t); aus.gain.linearRampToValueAtTime(0, t + sek); setTimeout(() => aus.disconnect(), sek * 1000 + 200); }
  return { stop, dauer, wo: () => Math.max(0, A.currentTime - start - schieb) };
}
// Mischt eine Liste für alle Spieler gleich, wenn der Schlüssel gleich ist (z. B. Raum + Runde)
export function reihenfolge(zeit, schluessel = '') { const l = Object.keys(STUECKE).filter((k) => STUECKE[k].z === zeit); let h = 7; for (const c of String(schluessel)) h = (h * 31 + c.charCodeAt(0)) >>> 0; for (let i = l.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; }
