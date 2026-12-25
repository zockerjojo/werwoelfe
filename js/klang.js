// Musik und Geräusche entstehen direkt im Browser, es gibt keine Musikdateien.
import { effekt } from './effekte.js?v=10';
export class Klang {
constructor() { this.an = true; this.vol = 0.25; }
laut(v) { this.vol = v; if (this.out) this.out.gain.value = v; }
ctx() {
if (!this.A) {
const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
const A = this.A = new AC(); const out = A.createGain(); out.gain.value = this.vol; this.out = out; out.connect(A.destination); this.bus = A.createGain(); this.bus.connect(out);
const len = A.sampleRate * 3; const ir = A.createBuffer(2, len, A.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
const rv = A.createConvolver(); rv.buffer = ir; const wet = A.createGain(); wet.gain.value = 0.35; this.bus.connect(rv); rv.connect(wet); wet.connect(out);
const nb = this.noise = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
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
if (!this.an || !this.ctx()) return; const g = this.bus;
if (k === 'swish') this.hiss(g, 0.35, 1.3, 260, 0.8);
if (k === 'flip') { this.hiss(g, 0.4, 0.35, 900, 0.7); [69, 76, 81].forEach((n, i) => setTimeout( () => this.tone(g, n, 0.12, 1.6, 'sine'), 500 + i * 90)); }
if (k === 'tap') this.tone(g, 62, 0.12, 0.25, 'triangle');
if (k === 'kick') { this.tone(g, 40, 0.5, 0.5, 'sine', 28, 26); this.hiss(g, 0.3, 0.4, 200, 0.6); }
}
// Geräusch, das der Sprecher auslöst: unabhängig vom Musik-Schalter
geraeusch(n, v) { const A = this.ctx(); if (!A) return; const g = A.createGain(); g.gain.value = v; g.connect(A.destination); (this.gs ||= new Set()).add(g); const d = effekt(A, g, n); setTimeout(() => { g.disconnect(); this.gs.delete(g); }, (d + 3) * 1000); }
still() { for (const g of this.gs || []) g.gain.setTargetAtTime(0, this.A.currentTime, 0.05); }
hush() { const o = this.grp; this.grp = null; if (!o) return; clearInterval(o.t); const t = this.A.currentTime; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(Math.max(o.g.gain.value, 0.0001), t); o.g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4); setTimeout(() => { o.n.forEach((x) => { try { x.stop(); } catch (e) {} }); o.g.disconnect(); }, 1600); }
play(m) {
const A = this.ctx(); if (!A || (this.grp && this.grp.m === m)) return; this.hush();
const K = 1, T = 'sine', V = 'C', t0 = A.currentTime, g = A.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(1, t0 + 2.2); g.connect(this.bus);
const S = {
lobby: { p: [45, 52, 57, 60], ms: 360, s: [69, 72, 76, 72, 71, 0, 67, 0, 65, 69, 72, 69, 64, 0, 68, 0], w: 0.02 },
karte: { p: [45, 51, 57], ms: 270, s: [57, 60, 63, 66, 69, 72, 75, 78, 75, 72, 69, 66, 63, 60, 0, 0], w: 0.03, heart: 4 },
nacht: { p: [38, 45, 50], ms: 680, s: [74, 0, 0, 69, 0, 0, 77, 0, 0, 0, 76, 0, 0, 0, 0, 0], w: 0.09, owl: 13 },
wolf: { p: [36, 42, 43], ms: 420, s: [48, 0, 49, 0, 51, 0, 49, 0, 48, 0, 54, 0, 51, 0, 0, 0], w: 0.07, heart: 2, howl: 26 },
tod: { p: [33, 40, 45, 48], ms: 900, s: [0, 0, 64, 0, 63, 0, 60, 0], w: 0.05, bell: 4 },
tag: { p: [50, 57, 62], ms: 290, s: [74, 77, 81, 79, 77, 76, 74, 72, 74, 0, 69, 72, 74, 0, 0, 0], w: 0.01, bird: 7 } }[m];
const n = []; const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = m === 'tag' ? 900 : 420; lp.connect(g);
const lfo = A.createOscillator(), la = A.createGain(); lfo.frequency.value = 0.09; la.gain.value = 160; lfo.connect(la); la.connect(lp.frequency); lfo.start(); n.push(lfo);
S.p.forEach((q) => [-6, 6].forEach((d) => { const o = A.createOscillator(), e = A.createGain(); o.type = 'sawtooth'; o.frequency.value = 440 * Math.pow(2, (q + K - 69) / 12); o.detune.value = d; e.gain.value = 0.035; o.connect(e); e.connect(lp); o.start(); n.push(o); }));
const ws = A.createBufferSource(), wf = A.createBiquadFilter(), we = A.createGain(); ws.buffer = this.noise; ws.loop = true; wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = 1.4; const wa = A.createGain(); wa.gain.value = 220; lfo.connect(wa); wa.connect(wf.frequency); we.gain.value = S.w * 1.6; ws.connect(wf); wf.connect(we); we.connect(g); ws.start(); n.push(ws);
let i = 0;
const tick = () => {
if (A.state !== 'running') return;
const q = S.s[i % S.s.length]; if (q) this.tone(g, q + K, T === 'sawtooth' ? 0.09 : 0.13, m === 'tag' ? 0.8 : 1.7, T);
if (S.heart && i % (S.heart * 2) < 2) this.tone(g, 34, i % (S.heart * 2) ? 0.35 : 0.55, 0.28, 'sine', 28, 26);
if (S.owl && i % S.owl === 5) { this.tone(g, 64, 0.1, 0.4, 'sine', 65, 63); setTimeout(() => this.grp && this.grp.m === m && this.tone(g, 64, 0.12, 0.9, 'sine', 65, 61), 520); }
if (S.howl && i % S.howl === 3) { this.tone(g, 57, 0.16, 3.4, 'triangle', 69, 60); this.tone(g, 57.2, 0.06, 3.6, 'sawtooth', 69.2, 60); }
if (S.bell && i % S.bell === 0) [45, 57, 64.2, 69.4, 76].forEach((b, j) => this.tone(g, b, 0.2 / (j + 1), 4 - j * 0.5, 'sine'));
if (S.bird && i % S.bird === 2) [0, 1, 2].forEach((j) => setTimeout(() => this.grp && this.grp.m === m && this.tone(g, 98 + j * 2, 0.03, 0.12, 'sine', 101 + j, 97), j * 130));
if (V === 'B' && i % 2 === 0) this.hiss(g, 0.05 + Math.random() * 0.06, 0.05, 1800 + Math.random() * 1500, 2);
i++;
};
this.grp = { g, n, m, t: setInterval(tick, S.ms) };
}
}
