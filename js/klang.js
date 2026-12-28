// Morgen- und Abendmusik sowie die Extra-Geräusche sind eigene Dateien (musik/, klang/). Alles andere entsteht direkt im Browser.
import { effekt } from './effekte.js?v=59';
const TON = 36; // hochzählen, wenn sich Dateien in klang/ oder stimme/ ändern, sonst hören alle noch die alten
// Welche Stücke zu welcher Stimmung gehören. Jede Runde kommt ein anderes, alle im Raum hören dasselbe.
const MUSIK = { tag: ['licht', 'markt', 'nebel', 'brunnen', 'aufbruch', 'hirte'], nacht: ['blutmond', 'schritte', 'spieluhr', 'rudel'] };
export const mischen = (l, s) => { l = [...l]; let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; for (let i = l.length - 1; i > 0; i--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export class Klang {
constructor() { this.an = true; this.volA = 1; this.vol = 0.25; this.volG = 1; this.volS = 1; }
lautA(v) { this.volA = v; if (this.aus) this.aus.gain.value = v; } // Gesamtlautstärke: Alles geht vor dem Lautsprecher durch diesen einen Regler
lautG(v) { this.volG = v; if (this.gg) this.gg.gain.value = v; }
lautS(v) { this.volS = v; if (this.sg) this.sg.gain.value = v; }
laut(v) { this.vol = v; if (this.out) this.out.gain.value = v; }
ctx() {
if (!this.A) {
const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
const A = this.A = new AC(); this.aus = A.createGain(); this.aus.gain.value = this.volA; this.aus.connect(A.destination); const out = A.createGain(); out.gain.value = this.vol; this.out = out; const duck = this.duck = A.createGain(); out.connect(duck); duck.connect(this.aus); this.bus = A.createGain(); this.bus.connect(out);
const len = A.sampleRate * 3; const ir = A.createBuffer(2, len, A.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
const rv = A.createConvolver(); rv.buffer = ir; const wet = A.createGain(); wet.gain.value = 0.35; this.bus.connect(rv); rv.connect(wet); wet.connect(out);
const nb = this.noise = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
this.laden('uebergang'); this.laden('schuss');
}
if (this.A.state === 'suspended') this.A.resume();
return this.A;
}
tone(g, n, vol, dur, type, to, bend) {
const A = this.A, t = A.currentTime + 0.03, o = A.createOscillator(), e = A.createGain(), l = A.createBiquadFilter(); const f = (m) => 440 * Math.pow(2, (m - 69) / 12);
o.type = type; o.frequency.setValueAtTime(f(n), t); if (to) { o.frequency.linearRampToValueAtTime(f(to), t + dur * 0.35); o.frequency.setValueAtTime(f(to), t + dur * 0.6); o.frequency.linearRampToValueAtTime(f(bend || n), t + dur); }
l.type = 'lowpass'; l.frequency.value = type === 'sawtooth' ? 1300 : 4000;
e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + (to ? dur * 0.3 : 0.012)); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
o.connect(l); l.connect(e); e.connect(g); o.start(t); o.stop(t + dur + 0.05);
}
hiss(g, vol, dur, freq, q) { const A = this.A, t = A.currentTime + 0.01, s = A.createBufferSource(), b = A.createBiquadFilter(), e = A.createGain(); s.buffer = this.noise; b.type = 'bandpass'; b.frequency.setValueAtTime(freq, t); b.frequency.exponentialRampToValueAtTime(freq * 2.4, t + dur); b.Q.value = q; e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4); e.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b); b.connect(e); e.connect(g); s.start(t); s.stop(t + dur); }
sfx(k) {
if (this.stumm || (this.ruhig && k !== 'swish')) return;
if (!this.ctx() || !this.volG) return; this.fx(); if (!this.klein) { this.klein = this.A.createGain(); this.klein.gain.value = 0.3; this.klein.connect(this.gg); } const g = this.klein;
if (k === 'swish') this.datei('uebergang', 0.7);
if (k === 'flip') { this.hiss(g, 0.4, 0.35, 900, 0.7); [69, 76, 81].forEach((n, i) => setTimeout( () => this.tone(g, n, 0.12, 1.6, 'sine'), 500 + i * 90)); }
if (k === 'fertig') [[79, 0], [84, 130], [91, 260]].forEach(([n, d]) => setTimeout(() => { this.tone(g, n, 0.75, 1.1, 'sine'); this.tone(g, n + 12, 0.2, 0.7, 'triangle'); }, d));
if (k === 'tap') this.tone(g, 62, 0.12, 0.25, 'triangle');
if (k === 'kick') { this.tone(g, 40, 0.5, 0.5, 'sine', 28, 26); this.hiss(g, 0.3, 0.4, 200, 0.6); }
}
// Geräusch, das der Sprecher auslöst: unabhängig vom Musik-Schalter
geraeusch(n, v) { if (this.stumm) return; const A = this.ctx(); if (!A) return; if (n.startsWith('k:')) { this.datei(n.slice(2), v); return; } const g = A.createGain(); g.gain.value = v; g.connect(this.fx()); (this.gs ||= new Set()).add(g); const d = effekt(A, g, n); setTimeout(() => { g.disconnect(); this.gs.delete(g); }, (d + 3) * 1000); }
// Begrenzer, damit nichts übersteuert
fx() { if (!this.lim) { const c = this.lim = this.A.createDynamicsCompressor(); c.threshold.value = -3; c.knee.value = 3; c.ratio.value = 16; c.attack.value = 0.002; c.release.value = 0.1; c.connect(this.aus); this.gg = this.A.createGain(); this.gg.gain.value = this.volG; this.gg.connect(c); this.sg = this.A.createGain(); this.sg.gain.value = this.volS; this.sg.connect(c); } return this.gg; }
// Aufnahme des automatischen Sprechers aus stimme/. Die Musik wird solange leiser.
async stimme(n) { if (this.stumm || !this.volS) return; const A = this.ctx(); if (!A) return; const nr = this.stNr = (this.stNr || 0) + 1, b = await this.laden(n, 'stimme'); if (!b || nr !== this.stNr) return; this.fx(); this.st?.stop(); const s = this.st = A.createBufferSource(); s.buffer = b; s.connect(this.sg); const d = this.duck.gain; d.setTargetAtTime(0.3, A.currentTime, 0.15); s.onended = () => { if (this.st === s) { this.st = null; d.setTargetAtTime(1, A.currentTime, 0.5); } }; s.start(A.currentTime + 0.08); }
schweig() { this.stNr = (this.stNr || 0) + 1; try { this.st?.stop(); } catch { /* egal */ } }
// Extra-Geräusche aus klang/: einmal laden, dann im Speicher behalten
laden(n, ort = 'klang') { const d = this.dateien ||= {}, k = `${ort}/${n}`; return d[k] ||= fetch(`${k}.mp3?v=${TON}`).then((a) => { if (!a.ok) throw new Error(a.status); return a.arrayBuffer(); }).then((b) => this.A.decodeAudioData(b)).catch((e) => { delete d[k]; console.warn('Geräusch', k, e); return null; }); }
async datei(n, v) { const A = this.A, nr = this.stopNr; const b = await this.laden(n); if (!b || nr !== this.stopNr) return; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; g.gain.value = v; s.connect(g); g.connect(this.fx()); (this.gs ||= new Set()).add(g); s.onended = () => { g.disconnect(); this.gs.delete(g); }; s.start(); }
still() { this.stopNr = (this.stopNr || 0) + 1; for (const g of this.gs || []) g.gain.setTargetAtTime(0, this.A.currentTime, 0.05); }
// Was gleich gebraucht wird, schon holen: das Stück der nächsten Stimmung und Aufnahmen des Sprechers. So beginnt alles ohne Lücke.
async vorladen(m, raum, runde, aufnahmen = []) {
if (this.stumm || !this.A) return; for (const n of aufnahmen) if (this.volS) await this.laden(n, 'stimme');
if (!m || !this.an || !this.vol) return; const l = mischen(MUSIK[m], raum + m), name = l[(runde - 1) % l.length]; if (this.band?.name !== name && this.bereit?.name !== name) this.bereit = { name, roh: this.holen(name).catch(() => null) };
}
async holen(name) { const a = await fetch(`musik/${name}.mp3`); if (!a.ok) throw new Error(a.status); return a.arrayBuffer(); }
// Spielt das Stück der Runde. Nach einer Unterbrechung geht es an derselben Stelle weiter, am Ende folgt das nächste.
async stueck(m, raum, runde) {
const A = this.A, l = mischen(MUSIK[m], raum + m), key = raum + runde, st = this.pos ||= {}; if (st[m]?.key !== key) st[m] = { key, i: (Math.max(1, runde || 1) - 1) % l.length, t: 0 };
const p = st[m], g = A.createGain(); g.gain.value = 0.0001; g.connect(this.out); const me = this.grp = { g, n: [], m, t: 0 }, name = l[p.i];
try {
if (this.band?.name !== name) { const roh = (this.bereit?.name === name && await this.bereit.roh) || await this.holen(name); if (this.grp !== me) return; this.band = null; if (this.bereit?.name === name) this.bereit = null; const b = await new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 32000).decodeAudioData(roh); this.band = { name, b }; }
} catch (e) { console.warn('Musik', name, e); return; }
if (this.grp !== me) return; const s = A.createBufferSource(); s.buffer = this.band.b; if (p.t > s.buffer.duration - 5) p.t = 0; const los = A.currentTime + 0.05 - p.t; s.connect(g); s.start(A.currentTime + 0.05, p.t); g.gain.setValueAtTime(0.0001, A.currentTime); g.gain.exponentialRampToValueAtTime(1.15, A.currentTime + 1.8); me.n.push(s); me.name = name;
me.merken = () => { p.t = Math.max(0, A.currentTime - los); }; s.onended = () => { if (this.grp !== me) return; p.i = (p.i + 1) % l.length; p.t = 0; g.disconnect(); this.stueck(m, raum, runde); };
}
hush() { const o = this.grp; this.grp = null; if (!o) return; o.merken?.(); clearInterval(o.t); const t = this.A.currentTime; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(Math.max(o.g.gain.value, 0.0001), t); o.g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4); setTimeout(() => { o.n.forEach((x) => { try { x.stop(); } catch { /* schon zu Ende */ } }); o.g.disconnect(); }, 1600); }
play(m, raum = '', runde = 1) {
if (this.stumm || !this.vol) { this.hush(); return; }
const A = this.ctx(); if (!A || (this.grp && this.grp.m === m)) return; this.hush(); if (MUSIK[m]) { this.stueck(m, raum, runde); return; }
const t0 = A.currentTime, g = A.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(1, t0 + 2.2); g.connect(this.bus);
const S = {
lobby: { p: [45, 52, 57, 60], ms: 360, s: [69, 72, 76, 72, 71, 0, 67, 0, 65, 69, 72, 69, 64, 0, 68, 0], w: 0.02 },
karte: { p: [45, 51, 57], ms: 270, s: [57, 60, 63, 66, 69, 72, 75, 78, 75, 72, 69, 66, 63, 60, 0, 0], w: 0.03, heart: 4 },
wolf: { p: [36, 42, 43], ms: 420, s: [48, 0, 49, 0, 51, 0, 49, 0, 48, 0, 54, 0, 51, 0, 0, 0], w: 0.07, heart: 2, howl: 26 },
tod: { p: [33, 40, 45, 48], ms: 900, s: [0, 0, 64, 0, 63, 0, 60, 0], w: 0.05, bell: 4 } }[m];
const n = []; const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.connect(g);
const lfo = A.createOscillator(), la = A.createGain(); lfo.frequency.value = 0.09; la.gain.value = 160; lfo.connect(la); la.connect(lp.frequency); lfo.start(); n.push(lfo);
S.p.forEach((q) => [-6, 6].forEach((d) => { const o = A.createOscillator(), e = A.createGain(); o.type = 'sawtooth'; o.frequency.value = 440 * Math.pow(2, (q - 68) / 12); o.detune.value = d; e.gain.value = 0.035; o.connect(e); e.connect(lp); o.start(); n.push(o); }));
const ws = A.createBufferSource(), wf = A.createBiquadFilter(), we = A.createGain(); ws.buffer = this.noise; ws.loop = true; wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = 1.4; const wa = A.createGain(); wa.gain.value = 220; lfo.connect(wa); wa.connect(wf.frequency); we.gain.value = S.w * 1.6; ws.connect(wf); wf.connect(we); we.connect(g); ws.start(); n.push(ws);
let i = 0;
const tick = () => {
if (A.state !== 'running') return;
const q = S.s[i % S.s.length]; if (q) this.tone(g, q + 1, 0.13, 1.7, 'sine');
if (S.heart && i % (S.heart * 2) < 2) this.tone(g, 34, i % (S.heart * 2) ? 0.35 : 0.55, 0.28, 'sine', 28, 26);
if (S.howl && i % S.howl === 3) { this.tone(g, 57, 0.16, 3.4, 'triangle', 69, 60); this.tone(g, 57.2, 0.06, 3.6, 'sawtooth', 69.2, 60); }
if (S.bell && i % S.bell === 0) [45, 57, 64.2, 69.4, 76].forEach((b, j) => this.tone(g, b, 0.2 / (j + 1), 4 - j * 0.5, 'sine'));
i++;
};
this.grp = { g, n, m, t: setInterval(tick, S.ms) };
}
}
