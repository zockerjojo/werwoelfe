// Kurze Geräusche für die Rollen. Alles wird im Browser erzeugt, es gibt keine Tondateien.
// effekt(A, ziel, name): A = AudioContext, ziel = Ausgang. Gibt die Länge in Sekunden zurück.
const hall = new WeakMap(), rausch = new WeakMap();
const lager = (m, A, f) => { if (!m.has(A)) m.set(A, f()); return m.get(A); };
const rauschen = (A) => lager(rausch, A, () => { const b = A.createBuffer(1, A.sampleRate * 3, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; });
const raumklang = (A) => lager(hall, A, () => { const n = A.sampleRate * 2.4, b = A.createBuffer(2, n, A.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += ((Math.random() * 2 - 1) - y) * (0.7 - 0.5 * i / n); d[i] = y * Math.pow(1 - i / n, 3); } } return b; });
const z = (a, b) => a + Math.random() * (b - a);

function werkzeug(A, ziel, nass) {
  const t0 = A.currentTime + 0.04, aus = A.createDynamicsCompressor(), ein = A.createGain(), h = A.createConvolver(), w = A.createGain();
  aus.threshold.value = -10; aus.ratio.value = 6; aus.attack.value = 0.002; aus.release.value = 0.12; ein.connect(aus); aus.connect(ziel); h.buffer = raumklang(A); w.gain.value = nass; ein.connect(h); h.connect(w); w.connect(aus);
  const huelle = (g, t, d, v, an, halt = 0) => { g.gain.setValueAtTime(0.0001, t0 + t); g.gain.exponentialRampToValueAtTime(v, t0 + t + an); if (halt) g.gain.setValueAtTime(v, t0 + t + Math.max(an, d * halt)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + t + d); };
  const filter = (typ, f, q = 0.8) => { const b = A.createBiquadFilter(); b.type = typ; b.frequency.value = f; b.Q.value = q; return b; };
  const kurve = (p, t, pts) => pts.forEach(([x, v], i) => (i ? p.exponentialRampToValueAtTime(v, t0 + t + x) : p.setValueAtTime(v, t0 + t + x)));
  return { A, t0, ein, filter, kurve,
    // Rauschen: f = Filterfrequenz am Anfang, f2 am Ende
    r(t, d, { typ = 'bandpass', f = 1000, f2 = f, q = 0.8, v = 0.3, an = 0.004 } = {}) { const s = A.createBufferSource(), b = filter(typ, f, q), g = A.createGain(); s.buffer = rauschen(A); s.loop = true; kurve(b.frequency, t, [[0, f], [d, f2]]); huelle(g, t, d, v, Math.min(an, d * 0.9)); s.connect(b); b.connect(g); g.connect(ein); s.start(t0 + t, z(0, 2)); s.stop(t0 + t + d + 0.02); },
    // Ton: f = Zahl oder Kurve [[Zeit, Hz], …]
    o(t, d, { w: form = 'sine', f = 440, v = 0.3, an = 0.006, lp = 0, vib = 0, vr = 5.5, nach = ein, halt = 0 } = {}) { const o = A.createOscillator(), g = A.createGain(); o.type = form; Array.isArray(f) ? kurve(o.frequency, t, f) : (o.frequency.value = f); if (vib) { const l = A.createOscillator(), a = A.createGain(); l.frequency.value = vr; a.gain.value = vib; l.connect(a); a.connect(o.frequency); l.start(t0 + t); l.stop(t0 + t + d); } huelle(g, t, d, v, Math.min(an, d * 0.9), halt); if (lp) { const b = filter('lowpass', lp); o.connect(b); b.connect(g); } else o.connect(g); g.connect(nach); o.start(t0 + t); o.stop(t0 + t + d + 0.02); } };
}
const blasen = (k, von, bis, n, tief = 1) => { for (let i = 0; i < n; i++) { const t = z(von, bis), f = z(170, 520) * tief, d = z(0.06, 0.16); k.o(t, d, { f: [[0, f], [d, f * z(1.8, 2.8)]], v: z(0.1, 0.32), an: 0.012 }); } };
const glocke = (k, t, f, v, d) => [[0.5, 0.5, 1], [1, 1, 0.8], [1.19, 0.6, 0.6], [1.5, 0.35, 0.5], [2, 0.5, 0.45], [2.51, 0.25, 0.3], [3.01, 0.15, 0.22]].forEach(([m, a, l]) => k.o(t, d * l, { f: f * m, v: v * a, an: 0.004 }));
const funkeln = (k, t, f, v = 0.12, d = 1.3) => { k.o(t, d, { f, v, an: 0.004 }); k.o(t, d * 0.5, { f: f * 2.76, v: v * 0.3, an: 0.002 }); };
const knall = (k, t, v = 1) => { k.r(t, 0.05, { typ: 'highpass', f: 2500, v: 0.9 * v, an: 0.001 }); k.r(t, 0.45, { typ: 'lowpass', f: 7000, f2: 250, v: 1.1 * v, an: 0.001 }); k.o(t, 0.4, { f: [[0, 170], [0.09, 65], [0.4, 36]], v: 1.2 * v, an: 0.002 }); };
const klick = (k, t, f = 2400, v = 0.4) => { k.r(t, 0.035, { f, q: 3, v, an: 0.001 }); k.o(t, 0.04, { w: 'square', f: f * 0.3, v: v * 0.25, an: 0.001 }); };
const holz = (k, t, v = 0.8) => { k.o(t, 0.13, { f: [[0, 420], [0.03, 230], [0.13, 170]], v, an: 0.001 }); k.r(t, 0.05, { f: 1100, q: 1.2, v: v * 0.8, an: 0.001 }); };

export const EFFEKTE = {
  schuss1: [0.5, 2.2, (k) => { knall(k, 0); k.r(0.3, 0.5, { typ: 'lowpass', f: 900, f2: 200, v: 0.22 }); k.r(0.62, 0.6, { typ: 'lowpass', f: 600, f2: 150, v: 0.1 }); }],
  heilen1: [0.35, 3, (k) => { k.r(0, 1.7, { typ: 'lowpass', f: 420, v: 0.1, an: 0.3 }); blasen(k, 0, 1.6, 26); [72, 76, 79, 84, 88, 91].forEach((n, i) => funkeln(k, 1.45 + i * 0.09, 440 * 2 ** ((n - 69) / 12), 0.14)); }],
  gift1: [0.3, 3, (k) => { k.r(0, 2, { typ: 'lowpass', f: 300, v: 0.16, an: 0.4 }); blasen(k, 0, 1.8, 24, 0.55); k.r(1.2, 1.5, { f: 5200, f2: 2600, q: 0.7, v: 0.13, an: 0.25 }); [45, 51, 57].forEach((n) => k.o(1.2, 1.7, { w: 'sawtooth', f: [[0, 440 * 2 ** ((n - 69) / 12)], [1.7, 440 * 2 ** ((n - 72) / 12)]], v: 0.09, an: 0.3, lp: 700 })); }],
  trank: [0.35, 2, (k) => { k.o(0, 0.09, { f: [[0, 260], [0.09, 640]], v: 0.6 }); k.r(0, 0.05, { f: 900, q: 2, v: 0.4, an: 0.001 }); for (let i = 0; i < 5; i++) { const t = 0.35 + i * 0.2; k.o(t, 0.14, { f: [[0, 190 + i * 16], [0.07, 330 + i * 18], [0.14, 210]], v: 0.4, an: 0.02 }); k.r(t, 0.12, { f: 500, v: 0.09, an: 0.03 }); } [2350, 3920, 5600].forEach((f, i) => k.o(1.5, 0.4 - i * 0.1, { f, v: 0.16 / (i + 1), an: 0.001 })); }],
  wolf2: [0.2, 2.1, (k) => { const am = k.A.createGain(), l = k.A.createOscillator(), a = k.A.createGain(); am.gain.value = 0.55; l.frequency.value = 27; a.gain.value = 0.45; l.connect(a); a.connect(am.gain); am.connect(k.ein); l.start(k.t0); l.stop(k.t0 + 1.4); k.o(0, 1.35, { w: 'sawtooth', f: [[0, 62], [0.7, 88], [1.35, 70]], v: 0.8, an: 0.3, lp: 650, nach: am }); k.o(0, 1.35, { w: 'square', f: [[0, 93], [0.7, 131], [1.35, 104]], v: 0.28, an: 0.35, lp: 1100, nach: am }); k.r(0.1, 1.2, { f: 420, f2: 800, v: 0.16, an: 0.5 }); [1.42, 1.62].forEach((t) => { klick(k, t, 1500, 0.8); k.r(t, 0.12, { f: 700, v: 0.5, an: 0.002 }); k.o(t, 0.14, { f: [[0, 160], [0.14, 60]], v: 0.6 }); }); }],
  seherin2: [0.7, 3.4, (k) => [[62, 0], [69, 0.25], [74, 0.5], [78, 0.75]].forEach(([n, t]) => { const f = 440 * 2 ** ((n - 69) / 12); k.o(t, 3 - t, { f, v: 0.16, an: 0.9, vib: 3, vr: 4 }); k.o(t, 3 - t, { f: f * 2.005, v: 0.06, an: 1.1, vib: 5, vr: 5 }); })],
  amor1: [0.4, 2.8, (k) => { k.o(0, 0.35, { w: 'sawtooth', f: [[0, 175], [0.35, 150]], v: 0.4, lp: 1500, an: 0.002, vib: 9, vr: 32 }); k.r(0.05, 0.4, { f: 900, f2: 3200, q: 1.4, v: 0.3, an: 0.15 }); holz(k, 0.46, 0.7); [65, 69, 72, 77, 81, 84].forEach((n, i) => k.o(0.7 + i * 0.1, 1.3, { w: 'triangle', f: 440 * 2 ** ((n - 69) / 12), v: 0.2, an: 0.004 })); }],
  maedchen2: [0.2, 2.6, (k) => { k.r(0, 0.32, { typ: 'highpass', f: 2600, f2: 4200, v: 0.3, an: 0.05 }); k.r(0.3, 0.7, { f: 1500, f2: 500, q: 0.5, v: 0.5, an: 0.05 }); k.r(0.6, 1.8, { typ: 'lowpass', f: 500, v: 0.12, an: 0.3 }); for (let i = 0; i < 16; i++) k.r(z(0.7, 2.2), 0.015, { typ: 'highpass', f: z(2000, 5000), v: z(0.08, 0.25), an: 0.001 }); }],
  dieb2: [0.2, 1.7, (k) => { for (let i = 0; i < 11; i++) k.r(i * 0.045, 0.04, { f: 1700 + i * 90, q: 0.9, v: 0.35, an: 0.003 }); k.r(0.75, 0.3, { f: 700, f2: 2800, v: 0.35, an: 0.12 }); holz(k, 1.08, 0.5); }],
  haupt1: [0.45, 2.6, (k) => [[60, 0, 0.16], [60, 0.17, 0.16], [64, 0.34, 0.16], [67, 0.51, 0.36], [64, 0.88, 0.17], [67, 1.06, 1.1]].forEach(([n, t, d]) => [0, 7, 12].forEach((p, j) => k.o(t, d, { w: 'sawtooth', f: 440 * 2 ** ((n + p - 12 * (j === 1) - 69) / 12), v: 0.17, an: 0.025, lp: 1900, halt: 0.6 })))],
  morgen2: [0.6, 3.6, (k) => [[0, 392], [0.55, 330], [1.1, 294], [1.65, 392]].forEach(([t, f]) => glocke(k, t, f, 0.26, 2))],
  tod2: [0.4, 2.8, (k) => { [[0, 57], [0.38, 56], [0.76, 55]].forEach(([t, n]) => [0, -12].forEach((p) => k.o(t, 0.36, { w: 'sawtooth', f: 440 * 2 ** ((n + p - 69) / 12), v: 0.24, an: 0.03, lp: 900 }))); [0, -12, 3].forEach((p) => k.o(1.14, 1.5, { w: 'sawtooth', f: 440 * 2 ** ((54 + p - 69) / 12), v: 0.22, an: 0.04, lp: 800, vib: 3 })); }],
  wahl2: [0.5, 2.4, (k) => [0, 0.45, 0.9, 1.05].forEach((t, i) => { k.o(t, 0.5, { f: [[0, 120], [0.08, 72], [0.5, 50]], v: i === 2 ? 0.7 : 1, an: 0.003 }); k.r(t, 0.06, { typ: 'lowpass', f: 900, v: 0.4, an: 0.001 }); })],
};
// Gleicht die Lautstärken untereinander an
const LAUT = { trank: 1.75, schuss1: 0.49, heilen1: 1.55, gift1: 1.76, wolf2: 0.87, seherin2: 1.58, amor1: 1.05, maedchen2: 2.11, dieb2: 1.57, haupt1: 1.32, morgen2: 0.89, tod2: 1.43, wahl2: 0.54 };
export function effekt(A, ziel, name) { const e = EFFEKTE[name]; if (!e) return 0; const g = A.createGain(); g.gain.value = LAUT[name] ?? 1; g.connect(ziel); e[2](werkzeug(A, g, e[0])); return e[1]; }
