// Kleiner QR-Code-Macher: Text als Bytes, Fehlerkorrektur M (15 % dürfen unlesbar sein), bis 106 Zeichen. Läuft im Browser, keine fremde Seite erfährt den Raum-Code.
// Je Größe (Version 1 bis 6): Fehlerkorrektur-Bytes je Block, Anzahl Blöcke, Daten-Bytes je Block
const GROESSEN = [null, [10, 1, 16], [16, 1, 28], [26, 1, 44], [18, 2, 32], [24, 2, 43], [16, 4, 27]];
const mal = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; }; // Malnehmen im Zahlenraum der Fehlerkorrektur
const MASKEN = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3), (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2];

export function qrFeld(text) {
  const b = [...new TextEncoder().encode(text)], v = GROESSEN.findIndex((g) => g && g[1] * g[2] - 2 >= b.length); if (v < 1) throw new Error('Text ist zu lang für den QR-Code'); const [ec, bl, dl] = GROESSEN[v], n = 17 + 4 * v;
  // Daten: Art, Länge, Text, dann auffüllen
  const bits = [], dazu = (w, l) => { for (let i = l - 1; i >= 0; i--) bits.push((w >>> i) & 1); }; dazu(4, 4); dazu(b.length, 8); b.forEach((x) => dazu(x, 8)); dazu(0, Math.min(4, bl * dl * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const d = []; for (let i = 0; i < bits.length; i += 8) d.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0xec; d.length < bl * dl; p ^= 0xfd) d.push(p);
  // Fehlerkorrektur je Block, danach alle Blöcke verschränken
  const teiler = Array(ec).fill(0); teiler[ec - 1] = 1; for (let i = 0, w = 1; i < ec; i++, w = mal(w, 2)) for (let j = 0; j < ec; j++) teiler[j] = mal(teiler[j], w) ^ (j + 1 < ec ? teiler[j + 1] : 0);
  const teile = Array.from({ length: bl }, (_, i) => d.slice(i * dl, (i + 1) * dl)), pruef = teile.map((t) => { const r = Array(ec).fill(0); for (const x of t) { const f = x ^ r.shift(); r.push(0); teiler.forEach((k, i) => { r[i] ^= mal(k, f); }); } return r; });
  const folge = []; for (let i = 0; i < dl; i++) teile.forEach((t) => folge.push(t[i])); for (let i = 0; i < ec; i++) pruef.forEach((t) => folge.push(t[i]));
  // Feste Muster: Linien, drei Ecken, kleines Quadrat, Platz für die Kennung
  const m = Array.from({ length: n }, () => Array(n).fill(0)), fest = Array.from({ length: n }, () => Array(n).fill(false)), setze = (x, y, w) => { if (x >= 0 && y >= 0 && x < n && y < n) { m[y][x] = +w; fest[y][x] = true; } };
  for (let i = 0; i < n; i++) { setze(6, i, i % 2 === 0); setze(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const a = Math.max(Math.abs(x), Math.abs(y)); setze(cx + x, cy + y, a !== 2 && a !== 4); }
  if (v > 1) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) setze(n - 7 + x, n - 7 + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  const kennung = (maske) => { let r = maske; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const k = ((maske << 10) | r) ^ 0x5412, w = (i) => (k >>> i) & 1; for (let i = 0; i < 6; i++) setze(8, i, w(i)); setze(8, 7, w(6)); setze(8, 8, w(7)); setze(7, 8, w(8)); for (let i = 9; i < 15; i++) setze(14 - i, 8, w(i)); for (let i = 0; i < 8; i++) setze(n - 1 - i, 8, w(i)); for (let i = 8; i < 15; i++) setze(8, n - 15 + i, w(i)); setze(8, n - 8, 1); }; kennung(0);
  // Daten im Zickzack von rechts unten einfüllen
  let i = 0; for (let r = n - 1; r >= 1; r -= 2) { if (r === 6) r = 5; for (let s = 0; s < n; s++) for (let j = 0; j < 2; j++) { const x = r - j, y = ((r + 1) & 2) === 0 ? n - 1 - s : s; if (!fest[y][x]) { m[y][x] = i < folge.length * 8 ? (folge[i >>> 3] >>> (7 - (i & 7))) & 1 : 0; i++; } } }
  // Von acht Mustern das nehmen, das Kameras am besten lesen
  const dreh = (k) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fest[y][x] && MASKEN[k](x, y) === 0) m[y][x] ^= 1; };
  const note = () => { let s = 0, dunkel = 0; const zeile = (g) => { let t = ''; for (let q = 0; q < n; q++) t += g(q); for (const l of t.match(/0{5,}|1{5,}/g) || []) s += l.length - 2; for (let q = 0; q + 11 <= n; q++) { const a = t.slice(q, q + 11); if (a === '10111010000' || a === '00001011101') s += 40; } }; for (let y = 0; y < n; y++) { zeile((q) => m[y][q]); zeile((q) => m[q][y]); for (let x = 0; x < n; x++) { dunkel += m[y][x]; if (x && y && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x] && m[y][x] === m[y - 1][x - 1]) s += 3; } } return s + Math.floor(Math.abs((dunkel * 20) / (n * n) - 10)) * 10; };
  let gut = 0, best = Infinity; for (let k = 0; k < 8; k++) { kennung(k); dreh(k); const s = note(); if (s < best) { best = s; gut = k; } dreh(k); } kennung(gut); dreh(gut); return m;
}
// Als Bild mit hellem Rand (4 Felder), den Kameras zum Erkennen brauchen
export function qrBild(text) {
  const m = qrFeld(text), n = m.length; let p = ''; m.forEach((z, y) => { for (let x = 0; x < n; x++) if (z[x] && !z[x - 1]) { let l = 1; while (z[x + l]) l++; p += `M${x + 4} ${y + 4}h${l}v1h-${l}z`; } });
  return `<svg class="qrb" viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="QR-Code mit der Adresse des Raums"><rect width="${n + 8}" height="${n + 8}" fill="#fff"/><path d="${p}" fill="#1b1036"/></svg>`;
}
