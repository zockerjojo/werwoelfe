import { fb, fbLaden, setzDb, stelle, hole, aendern } from './daten.js?v=59';
import { Konto, gutesBild } from './konto.js?v=59';
import { Bestenliste } from './bestenliste.js?v=59';
import { FILME } from './filme.js?v=59';
import { ROLLEN, SCHRITTE, AUFGABE, STANDARD, kartenListe, austeilen, passend, auszaehlen, mitLiebe, sieger, darfSenden, darfEmpfangen } from './spiel.js?v=59';
import { Netz } from './rtc.js?v=59';
import { Klang, mischen as tonfolge } from './klang.js?v=59';
import { KLAENGE, GRUPPEN, pegel } from './klaenge.js?v=59';
import { TEXTE, FRAU, PROBE, aufnahme, satz, WACH, SCHLAF, SIEG, ATMO } from './stimme.js?v=59';
import { SYMBOLE } from './symbole.js?v=59';
import { qrBild } from './qr.js?v=59';

const KONFIG = { apiKey: 'AIzaSyD_Xwd_Qm47Pz9jD7-8jOCx1FB_Sj9o-fI', authDomain: 'werwolf-blutmond.firebaseapp.com', databaseURL: 'https://werwolf-blutmond-default-rtdb.europe-west1.firebasedatabase.app', projectId: 'werwolf-blutmond', appId: '1:334393031721:web:195e960499e6492351f038' };
const MAX = 20;
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${n}"/></svg>`;
// Trankflaschen: heil = grün mit Kreuz, gift = lila mit Totenkopf, sonst neutral
const flasche = (art, k = 'fla') => `<svg class="${k}" viewBox="0 0 120 162" aria-hidden="true"><use href="#flk" color="${{ heil: '#35d07c', gift: '#b04be0' }[art] || '#ffb7a0'}"/>${art === 'heil' ? '<path d="M50 76h20v18h18v20H70v18H50v-18H32V94h18z" fill="#fff" stroke="#1b1036" stroke-width="4"/>' : art === 'gift' ? '<svg x="24" y="70" width="72" height="72" viewBox="0 0 24 24" color="#fff"><use href="#i-skull"/></svg>' : '<path d="M44 90c0-20 34-20 34 0 0 14-16 12-16 26M62 130v2" fill="none" stroke="#1b1036" stroke-width="9" stroke-linecap="round"/>'}</svg>`;
// Karten und Hintergrund sind fertige Bilder (gebaut mit werkzeug/bilder.py), denn manche Handys malen Zeichnungen fehlerhaft.
// Nach der Startseite werden alle geladen und in „vorrat“ festgehalten, damit sie beim Umdrehen sofort da sind. Klappt eins nicht, wird es nochmal versucht.
const FILM = 2; // hochzählen, wenn sich Videos in filme/ ändern
const BILD = 2, bildAdr = (n) => `bilder/${n}.webp?b=${BILD}`, bild = (r) => `<img src="${bildAdr(r)}" alt="" draggable="false">`, vorrat = {};
const bildLaden = (n, mal = 0) => new Promise((ok) => {
  const i = vorrat[n] = new Image(); i.onload = () => { if (mal) document.querySelectorAll(`img[src="${bildAdr(n)}"]`).forEach((x) => { if (!x.naturalWidth) x.src = bildAdr(n); }); ok(i); };
  i.onerror = () => { if (mal < 5) setTimeout(() => bildLaden(n, mal + 1).then(ok), 1500 * (mal + 1)); else ok(null); }; i.src = bildAdr(n);
});
async function bilderLaden() {
  bildLaden('nacht'); await bildLaden('back'); bahnenBauen(); await Promise.all([...Object.keys(ROLLEN), 'Kein', 'Sprecher', 'Sprecherin'].map((k) => bildLaden(k)));
  const t = await bildLaden('tag'); if (t) { t.alt = ''; t.className = 'tg'; $('#szene').append(t); }
}
const knopf = (a, i, t, k = '', x = '') => `<button type="button" class="r ${k}" data-a="${a}" title="${t}" aria-label="${t}" ${x}>${ic(i)}</button>`;
const schalter = (a, an, was) => knopf(a, an ? a : `${a}x`, `${was} ${an ? 'ausschalten' : 'einschalten'}`, an ? '' : 'aus'); // Mikrofon und Kamera
const gross = (a, i, t, k = '', x = '') => `<button type="button" class="g ${k}" data-a="${a}" ${x}>${ic(i)}<span>${t}</span></button>`;
$('#defs').innerHTML = SYMBOLE;

const klang = new Klang();
const lager = { g: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, s: (k, v) => { try { localStorage.setItem(k, v); } catch { /* egal */ } } };
for (const [k, f] of [['vol', 'vol'], ['volg', 'volG'], ['vols', 'volS'], ['vola', 'volA']]) { const w = lager.g(k); if (w !== null && w !== '' && isFinite(w)) klang[f] = Math.min(1.5, Math.max(0, w / 100)); }
let auth = null, ich = null, netz = null, sid = null, ab = [], uhrVersatz = 0;
let R = leer(); // Daten des Raums
const L = { fer: null, schuss: 0, fest: {}, lobzu: lager.g('lobzu') === '1', codezu: lager.g('codezu') === '1', raum: null, name: lager.g('name') || '', code: '', mic: lager.g('mic') !== '0', cam: false, sel: [], menu: null, frage: null, phase: null, um: false, news: null, newsBis: 0, blinzel: false, zeig: false, warn: false, laedt: false, pins: (lager.g('pins') || '').split(',').filter(Boolean) };
const medien = { ton: null, bild: null, tonId: lager.g('tonid') || '', bildId: '', nr: 0, wieder: false }; // nr: zählt mit, damit ein überholtes Öffnen des Mikrofons nichts mehr anschaltet
function leer() { return { host: null, cfg: null, players: {}, pub: null, votes: {}, priv: {}, sec: null, act: {}, wchat: {} }; }

const pfad = (p) => stelle(`rooms/${L.raum}/${p}`);
const schreib = (u) => fb.update(stelle(`rooms/${L.raum}`), entwirr(u)).catch((e) => { console.error(e); melde('Das hat nicht geklappt. Prüfe deine Verbindung.'); });
// leitet = dieser Browser führt das Spiel (Raum-Ersteller). Mit automatischem Sprecher (cfg.auto) spielt er selbst mit: Dann ist ein Platzhalter der Sprecher, und bin() ist für niemanden wahr.
const ROBO = 'botmod', leitet = () => R.host === ich && !L.gast, auto = () => !!R.cfg?.auto, sprecher = () => (auto() ? ROBO : R.host);
// tisch = Glühwürmchen im Schlaf, mikaus = niemand hört Mikrofone, einton = Musik, Geräusche und Sprecher nur aus dem Gerät des Raum-Erstellers
const mikaus = () => !!R.cfg?.mikaus, einton = () => !!R.cfg?.einton;
const tisch = () => !!R.cfg?.tisch;
const bin = () => leitet() && !auto() && !(R.priv.role && laeuft()) /* wer selbst eine Karte hat, sieht nie die Ansicht des Sprechers */, tot = () => R.pub?.dead || {}, phase = () => R.pub?.phase || 'lobby';
const spieler = () => Object.keys(R.players).filter((u) => u !== sprecher() && u !== ROBO && !(R.pub?.mensch && u === R.pub.vertritt)).sort((a, b) => (R.players[a].t || 0) - (R.players[b].t || 0) || (a < b ? -1 : 1));
const gesehen = (u) => !!R.players[u]?.bot || (!!R.pub?.spiel && R.players[u]?.ges === R.pub.spiel);
const lebend = () => spieler().filter((u) => !tot()[u] && (phase() === 'lobby' || !R.sec || R.sec.rollen?.[u]));
const nam = (u) => (u === ROBO && R.players[u] ? sprecherKarte() : R.players[u]?.name || '?'), online = (u) => R.players[u]?.on !== false;
// Discord-Name, wenn jemand mit verknüpftem Discord hier anders heißt. Der Spielname fasst nur 14 Zeichen, gekürzt gilt deshalb als gleich.
const dcZu = new Set(), dcName = (u) => { const q = R.players[u], d = u.startsWith('dc') && typeof q?.dcn === 'string' ? q.dcn.trim() : ''; return d && !d.toLowerCase().startsWith(String(q.name).trim().toLowerCase()) ? d : ''; };
// Namen gibt es je Raum nur einmal, Groß- und Kleinschreibung egal. Wer gerade nicht verbunden ist, zählt nicht mit, sonst käme man nach einem Abbruch nicht mit seinem Namen zurück.
const eng = (t) => String(t || '').trim().replace(/\s+/g, ' '), norm = (t) => eng(t).toLowerCase(), nameWeg = (n, leute, ohne) => Object.keys(leute || {}).find((u) => u !== ohne && leute[u]?.on !== false && norm(leute[u]?.name) === norm(n));
const sauber = (t) => eng(t).slice(0, 14), nameFehler = (n) => (!n ? 'Gib deinen Namen ein.' : nameWeg(n, R.players, ich) ? `Den Namen „${n}“ gibt es hier schon.` : '');
const erkl = (r) => (r === 'Seherin' && R.cfg?.nurwolf ? 'Jede Nacht erfährst du von einem Mitspieler, ob er ein Werwolf ist oder nicht.' : ROLLEN[r].t);
const jetzt = () => Date.now() + uhrVersatz, minuten = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const wuerfel = (n) => Math.floor(Math.random() * n), zufall = (a) => a[wuerfel(a.length)], menge = (l) => Object.fromEntries(l.map((x) => [x, true]));
let mt; function melde(t) { const m = $('#meldung'); m.textContent = t; m.classList.add('da'); clearTimeout(mt); mt = setTimeout(() => m.classList.remove('da'), 4200); }

// ---------- Verbindung zu Firebase
// Die Anmeldung bleibt im Browser gespeichert: Wer den Tab schließt und wiederkommt, ist derselbe Spieler und behält seine Karte.
// Ist am PC schon ein Tab in einem Raum, bekommt ein zweiter daneben eine eigene Anmeldung nur für diesen Tab (für Testrunden). Am Handy übernimmt immer der neueste Tab.
const authKey = `firebase:authUser:${KONFIG.apiKey}:[DEFAULT]`, ersterTab = () => { try { return JSON.parse(localStorage.getItem(authKey))?.uid || ''; } catch { return ''; } };
let loslassen = null; const freigeben = () => { loslassen?.(); loslassen = null; };
const besetzen = () => new Promise((ok) => { if (loslassen || !navigator.locks) { ok(true); return; } const c = new AbortController(); setTimeout(() => c.abort(), 600); navigator.locks.request('werwolf', { signal: c.signal }, () => new Promise((frei) => { loslassen = frei; ok(true); })).catch(() => ok(false)); });
async function merken() {
  const hier = [fb.browserSessionPersistence, fb.inMemoryPersistence]; let fest = null, tab = null; try { fest = localStorage.getItem(authKey); tab = sessionStorage.getItem(authKey); } catch { return hier; }
  if ((matchMedia('(pointer: fine)').matches && !(await besetzen())) || (tab && fest)) return hier;
  if (tab) try { localStorage.setItem(authKey, tab); sessionStorage.removeItem(authKey); } catch { return hier; }
  return [fb.browserLocalPersistence, ...hier];
}
// Verbindung zu Firebase: wird nur einmal aufgebaut, auch wenn zwei Stellen gleichzeitig danach fragen. Ohne Discord meldet sich der Browser anonym an.
let gebaut = null, anonym = null; const aufbauen = () => (gebaut ||= (async () => {
  await fbLaden(); const app = fb.initializeApp(KONFIG), emu = location.hostname === 'localhost' && new URLSearchParams(location.search).has('emu'); auth = fb.initializeAuth(app, { persistence: await merken() }); freigeben();
  const d = fb.getDatabase(app); if (emu) { fb.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); fb.connectDatabaseEmulator(d, '127.0.0.1', 9000); }
  await auth.authStateReady(); setzDb(d); fb.onValue(stelle('.info/serverTimeOffset'), (s) => { uhrVersatz = s.val() || 0; });
})().catch((e) => { gebaut = null; throw e; }));
async function verbinden() { await aufbauen(); if (!auth.currentUser) await (anonym ||= fb.signInAnonymously(auth).finally(() => { anonym = null; })); if (ich !== auth.currentUser.uid) { ich = auth.currentUser.uid; konto.hoeren(); } }
// Mit der Eintrittskarte vom Helfer anmelden. Hatte dieser Browser vorher ohne Discord schon eine Freigabe oder Anfrage, wird der alte Eintrag gelöscht und true gemeldet.
async function anmelden(karte) {
  await aufbauen(); const alt = auth.currentUser?.isAnonymous ? auth.currentUser : null; let gefragt = false;
  if (alt) try { const [r, f] = await Promise.all([hole(`rechte/${alt.uid}`), hole(`anfragen/${alt.uid}`)]); gefragt = !!r || !!f; if (gefragt || f === false) await aendern(Object.fromEntries(['rechte', 'anfragen', 'leute'].map((p) => [`${p}/${alt.uid}`, null]))); } catch (e) { console.warn('alter Eintrag', e.code || e.message); }
  await fb.signInWithCustomToken(auth, karte); ich = auth.currentUser.uid; return gefragt;
}
// Abmelden und das Konto bei Firebase löschen. Liegt die Anmeldung länger zurück, braucht es dafür vorher eine frische Karte.
async function abmelden() {
  await aufbauen(); const u = auth.currentUser; ich = null; if (!u) return;
  try { await fb.deleteUser(u); } catch (e) { console.warn('Konto löschen', e.code); try { await fb.signInWithCustomToken(auth, await konto.frisch(await u.getIdToken())); await fb.deleteUser(auth.currentUser); } catch (f) { console.warn('Konto löschen', f.code || f.message); await fb.signOut(auth); } }
}
// Läuft gerade eine Runde, in der ich mitspiele? Mit einer anderen Anmeldung wäre meine Karte weg.
async function mittendrin() {
  const c = letzterRaum(); if (!c) return false;
  try { await verbinden(); const [p, m] = await Promise.all([hole(`rooms/${c}/pub/phase`), hole(`rooms/${c}/players/${ich}`)]); return !!m && !!p && !['lobby', 'ende'].includes(p); } catch { return false; }
}
// Aus dem Startfenster in Discord gekommen (#dc=…): Der eigene Raum wird dort angezeigt, damit die anderen beitreten können.
const dcFenster = (() => { const m = /^#dc=([a-f0-9]{24})$/.exec(location.hash); try { if (m) { history.replaceState(null, '', location.pathname + location.search); sessionStorage.setItem('dcf', m[1]); } return sessionStorage.getItem('dcf') || ''; } catch { return m?.[1] || ''; } })();
function dcZeigen() { if (!dcFenster || !L.raum || R.host !== ich || L.dcr === L.raum) return; L.dcr = L.raum; fb.set(stelle(`aktiv/${dcFenster}`), { c: L.raum, t: fb.serverTimestamp() }).catch((e) => { console.warn('Discord-Fenster', e.code || e.message); }); }
const DATEN = () => (location.hostname === 'localhost' && new URLSearchParams(location.search).has('emu') ? 'http://127.0.0.1:9000' : KONFIG.databaseURL);
const beste = Bestenliste({ ic, esc, gross, knopf, lager, gutesBild, setz: (e, h) => setz(e, h), dialog: (h, k) => dialog(h, k), profil: () => konto.profil(), ich: () => ich, verknuepfen: () => konto.verknuepfen(), db: DATEN() });
const konto = Konto({ rangWeg: () => beste.weg(), rangNeu: () => beste.auffrischen(), ic, esc, gross, knopf, lager, L, verbinden, anmelden, abmelden, mittendrin, setz: (e, h) => setz(e, h), melde: (t) => melde(t), dialog: (h, k) => dialog(h, k), zu: () => K.zu(), malen: () => malen(), ich: () => ich, direkt: () => direkt(), gehe: (u) => { if (location.hostname === 'localhost' && window.__gehe) window.__gehe(u); else location.href = u; }, helfer: location.hostname === 'localhost' ? 'http://localhost:8124/' : '' });
const neuerCode = () => { const z = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', a = new Uint32Array(5); crypto.getRandomValues(a); return [...a].map((x) => z[x % z.length]).join(''); };
const gesperrt = () => { try { return JSON.parse(lager.g('gesperrt')) || []; } catch { return []; } }, letzterRaum = () => { const [c, t] = (lager.g('raum') || '').split('/'); return c && Date.now() - t < 6 * 3600000 ? c : ''; };
const meldung = (e) => (/^[A-ZÄÖÜ].*\.$/.test(e.message) && !e.code ? e.message : 'Verbindung hat nicht geklappt. Versuch es nochmal.');
const voll = ({ leute, host }) => !leute?.[ich] && Object.keys(leute || {}).filter((u) => u !== host && u !== ROBO).length >= MAX;
// Darf ich in diesen Raum? Wenn nicht, kommt der Grund als Fehler zurück
async function pruefen(c) {
  const [host, ban, leute, ph] = await Promise.all(['host', `ban/${ich}`, 'players', 'pub/phase'].map((p) => hole(`rooms/${c}/${p}`)));
  if (!host) { if (letzterRaum() === c) lager.s('raum', ''); throw new Error('Diesen Raum gibt es nicht.'); } if (ban || gesperrt().includes(c)) throw new Error('Du wurdest aus diesem Raum entfernt.'); return { host, leute, ph };
}
async function rein(neu) {
  if (L.laedt) return; L.name = sauber(L.name); if (!L.name) { melde('Gib zuerst deinen Namen ein.'); $('#name')?.focus(); return; }
  const c = L.code.trim().toUpperCase(); if (!neu && !/^[A-Z0-9]{5}$/.test(c)) { melde('Der Raum-Code hat 5 Zeichen.'); $('#code')?.focus(); return; }
  L.laedt = true; malen(); lager.s('name', L.name); let doppelt = false;
  try {
    await verbinden(); if (L.mic && !medien.ton && !(L.gast && mikaus())) await tonHolen();
    if (neu) {
      let code; for (let i = 0; i < 6; i++) { code = neuerCode(); if (!(await hole(`rooms/${code}/host`))) break; }
      L.raum = code; await fb.set(pfad('host'), ich); await aendern({ [`rooms/${code}/cfg`]: STANDARD, [`rooms/${code}/pub`]: { phase: 'lobby', round: 0 }, [`raeume/${code}`]: fb.serverTimestamp() }); // raeume: Liste mit Zeit, damit alte Räume gelöscht werden können
    } else {
      const r = await pruefen(c), { leute, ph } = r; if (!leute?.[ich] && ph !== 'lobby') throw new Error(leute?.[ersterTab()] ? 'Du spielst schon in einem anderen Tab mit.' : 'Die Runde läuft schon. Warte auf die nächste.'); if (voll(r)) throw new Error('Der Raum ist voll.');
      if (nameWeg(L.name, leute, ich)) { doppelt = true; throw new Error(`Den Namen „${L.name}“ gibt es hier schon. Nimm bitte einen anderen.`); }
      L.raum = c;
    }
    await betreten(); if (!$('#dialog').hidden) K.zu();
  } catch (e) { console.error(e); if (L.gast && doppelt) { if ($('#nfehler')) $('#nfehler').textContent = e.message; doppelt = false; } else { if (L.gast) gastEnde(); L.raum = null; freigeben(); melde(meldung(e)); } }
  L.laedt = false; malen(); if (doppelt) { $('#name')?.focus(); $('#name')?.select(); }
}
// ---------- Einladungs-Link oder QR-Code: gleich in die Lobby, erst dort wird nach dem Namen gefragt
// Bis man auf „Mitspielen“ tippt, schaut man nur zu (L.gast) und steht noch nicht im Raum. Der Tipp ist auch nötig, weil Browser ohne ihn keinen Ton abspielen.
let warteAb = null;
async function direkt() {
  const c = L.code; if (L.laedt || L.raum || !/^[A-Z0-9]{5}$/.test(c)) { L.oeffne = false; malen(); return; } L.laedt = L.oeffne = true; malen(); let dann = null;
  try {
    await verbinden(); const r = await pruefen(c), da = r.leute?.[ich];
    if (r.ph === 'lobby') { if (voll(r)) throw new Error('Der Raum ist voll.'); zuschauen(c); dann = frageName; } else if (da) { L.name = da.name; dann = () => dialog(`<h1>Willkommen zurück</h1><p>Deine Runde läuft noch.</p><div class="kn">${gross('rein', 'go', 'Weiterspielen')}${gross('zu', 'zur', 'Zurück', 'leer')}</div>`); }
    else if (r.leute?.[ersterTab()]) throw new Error('Du spielst schon in einem anderen Tab mit.'); else dann = () => warten(c);
  } catch (e) { console.error(e); melde(meldung(e)); }
  L.laedt = L.oeffne = false; malen(); dann?.();
}
function zuschauen(c) {
  L.raum = c; L.gast = true; R = leer(); L.phase = null; L.news = null; const h = (p, f) => ab.push(fb.onValue(pfad(p), (x) => { if (f(x.val()) !== false) geaendert(); }, (e) => console.warn(p, e.code)));
  h('host', (v) => { if (!v && R.host && !L.laedt) { gastEnde('Der Raum wurde geschlossen.'); return false; } R.host = v; return true; }); h('cfg', (v) => { R.cfg = v; }); h('players', (v) => { R.players = v || {}; });
  h('pub', (v) => { if (v && v.phase !== 'lobby' && !L.laedt) { gastEnde(); warten(c); return false; } R.pub = v; return true; });
}
function gastEnde(t) { raus(t); if (!$('#dialog').hidden) K.zu(); }
// Die Runde läuft schon: hier warten, dann geht es von selbst in die Lobby
function warten(c) {
  dialog(`<h1>Die Runde läuft schon</h1><p>Lass die Seite offen. Sobald die Runde vorbei ist, kommst du in die Lobby.</p><div class="kn">${gross('zu', 'zur', 'Zurück', 'leer')}</div>`);
  let aus = false; const ab1 = fb.onValue(stelle(`rooms/${c}/pub/phase`), (s) => { const p = s.val(); if (aus || (p && p !== 'lobby')) return; aus = true; K.zu(); if (p) { L.code = c; direkt(); } else melde('Der Raum wurde geschlossen.'); }, () => {});
  if (aus) ab1(); else warteAb = () => { aus = true; ab1(); };
}
function frageName() {
  dialog(`<h1>Wie heißt du?</h1><label class="ein">${gutesBild(konto.bild()) ? `<img class="av" src="${konto.bild()}" alt="">` : ic('user')}<span class="vs">Dein Name</span><input id="gname" maxlength="14" placeholder="Dein Name" value="${esc(L.name)}" autocomplete="off"></label><p id="nfehler" role="alert"></p><div id="gmk"></div><div id="gja"></div>${konto.verknuepfen()}${gross('zu', 'zur', 'Zurück', 'leer')}`, 'gastf'); gastMalen();
  if (!L.name.trim()) $('#gname').focus(); else $('#gja .g').focus({ preventScroll: true });
}
function gastMalen() {
  if (!L.gast || !$('#gja')) return; const kn = (a, an, n, i) => `<button type="button" class="g kl2 ${an ? '' : 'leer'}" data-a="${a}" aria-pressed="${an}">${ic(an ? i : `${i}x`)}${n} ${an ? 'an' : 'aus'}</button>`;
  setz($('#gmk'), `${mikaus() ? '' : kn('mic', L.mic, 'Mikrofon', 'mic')}${kn('cam', L.cam, 'Kamera', 'cam')}`); setz($('#gja'), gross('gastja', 'go', L.laedt ? 'Moment …' : 'Mitspielen', '', L.laedt ? 'disabled' : ''));
}
async function betreten() {
  if (ersterTab() === ich) besetzen();
  sid = Math.random().toString(36).slice(2, 10); R = L.gast ? { ...leer(), host: R.host, cfg: R.cfg, players: R.players, pub: R.pub } : leer(); L.phase = null; L.news = null;
  const mein = pfad(`players/${ich}`), vor = (await fb.get(mein)).val(); const da = () => ({ ges: vor?.ges ?? null, gw: vor?.gw ?? null, name: L.name, mic: L.mic && !!medien.ton, cam: L.cam && !!medien.bild, bild: konto.bild(), dcn: konto.profil()?.name?.slice(0, 40) || null, on: true, sid, t: vor?.t || fb.serverTimestamp() });
  await fb.set(mein, da()); if (L.gast) { ab.forEach((f) => f()); ab = []; L.gast = false; } lager.s('raum', `${L.raum}/${Date.now()}`); history.replaceState(null, '', `${location.pathname}${location.search}#${L.raum}`);
  netz = new Netz({ ich, sid, senden: (u, m) => fb.set(pfad(`sig/${u}/${ich}`), m).catch(() => {}), onStream: strom });
  netz.regel = (u) => (R.pub ? darfSenden(lage(), ich, u) : { ton: false, bild: false }); tracks();
  const h = (p, f) => { const s = fb.onValue(pfad(p), (x) => { f(x.val()); geaendert(); }, (e) => console.warn(p, e.code)); ab.push(s); return s; };
  let extra = [], war = false, warWolf = false;
  const mehr = () => {
    const w = bin() || !!R.priv.wolf; if (leitet() === war && w === warWolf) return; if (leitet() && !war) { G = {}; H.letzte = ''; } war = leitet(); warWolf = w; extra.forEach((f) => f()); extra = []; if (!war) { R.sec = null; R.act = {}; }
    const e = (p, f) => extra.push(fb.onValue(pfad(p), (x) => { f(x.val()); geaendert(); }, (er) => console.warn(p, er.code)));
    if (war) { e('sec', (v) => { const erst = !R.sec; R.sec = v; if (erst) handeln(); }); e('act', (v) => { R.act = v || {}; handeln(); }); } if (w) e('wchat', (v) => { R.wchat = v || {}; chatMalen(); }); else R.wchat = {};
  };
  ab.push(() => extra.forEach((f) => f()));
  h('host', (v) => { const alt = R.host; if (alt && !v) { lager.s('raum', ''); raus('Der Raum wurde geschlossen.'); return; } R.host = v; mehr(); if (alt && alt !== v) { L.ueb = 0; L.uebNein = false; melde(v === ich ? 'Du leitest jetzt den Raum.' : `${nam(v)} leitet jetzt den Raum.`); } }); h('cfg', (v) => { R.cfg = v; mikRegel(); mehr(); });
  h('players', (v) => {
    const drin = R.players[ich], m = v?.[ich]; R.players = v || {}; if (drin && !m && R.host) { const w = L.raum; setTimeout(() => { if (L.raum === w && !R.players[ich]) raus(phase() === 'lobby' ? 'Du bist nicht mehr im Raum.' : 'Die Runde hat ohne dich angefangen.'); }, 500); return; } // rausgeworfen: das meldet „ban“ weiter unten
    if (m && m.sid !== sid) { raus('Du spielst jetzt in einem anderen Tab oder auf einem anderen Gerät weiter.'); return; } // derselbe Spieler hat sich woanders neu angemeldet
    if (m?.on === false && L.da) fb.update(mein, { on: true, weg: null }); namenPruefen();
  });
  h('pub', (v) => { R.pub = v; namenPruefen(); }); h('votes', (v) => { R.votes = v || {}; }); h(`priv/${ich}`, (v) => { R.priv = v || {}; mehr(); }); h(`ban/${ich}`, (v) => { if (v) { lager.s('gesperrt', JSON.stringify([...gesperrt().slice(-19), L.raum])); lager.s('raum', ''); raus('Der Sprecher hat dich entfernt.'); } });
  h(`sig/${ich}`, (v) => { if (!v || !netz) return; for (const [u, m] of Object.entries(v)) { fb.remove(pfad(`sig/${ich}/${u}`)).catch(() => {}); netz.empfangen(u, m); } });
  // Bricht die Verbindung ab, trägt der Server selbst ein, dass und seit wann man weg ist. Nach einem Abbruch wartet die Spielleitung kurz, bis klar ist, ob inzwischen jemand übernommen hat.
  let neuDa = true; ab.push(fb.onValue(stelle('.info/connected'), (s) => {
    clearTimeout(L.daUhr); if (!s.val() || !L.raum) { L.da = false; L.ohne ||= Date.now(); return; } L.ohne = 0; fb.onDisconnect(mein).update({ on: false, weg: fb.serverTimestamp() }); if (R.players[ich]) fb.update(mein, { on: true, weg: null });
    L.daUhr = setTimeout(() => { L.da = true; geaendert(); }, neuDa ? 0 : 1500); neuDa = false;
  })); ab.push(() => { clearTimeout(L.daUhr); L.da = false; L.ohne = 0; fb.onDisconnect(mein).cancel().catch(() => {}); });
}
function raus(t) {
  if (!L.raum) return; freigeben(); tonWeg(); medien.bild?.stop(); medien.bild = null; medien.eigen = null; L.cam = false; const war = L.raum; ab.forEach((f) => f()); ab = []; netz?.ende(); netz = null; L.raum = null; L.gast = false; L.wartet = false; L.einst = false; L.kbox = false; L.phase = null; L.ziel = null; L.ansage = 0; ansageWeg(); klang.stumm = klang.ruhig = false; L.sel = []; L.menu = null; L.code = war; R = leer(); kach.forEach((k) => k.el.remove()); kach.clear(); history.replaceState(null, '', location.pathname + location.search); $('#lider').className = ''; if (t) melde(t); malen();
}
// Kommen zwei mit demselben Namen gleichzeitig, bekommt der Spätere eine Zahl dazu. Alte, getrennte Einträge mit demselben Namen räumt der Raum-Ersteller weg.
function namenPruefen() {
  const P = R.players, m = P[ich]; if (!L.raum || !R.pub || phase() !== 'lobby' || !m?.name) return;
  if (leitet()) { const alt = Object.keys(P).filter((u) => P[u].on === false && u !== ich && nameWeg(P[u].name, P, u)); if (alt.length) schreib(Object.fromEntries(alt.map((u) => [`players/${u}`, null]))); }
  const u = nameWeg(m.name, P, ich); if (!u || !((m.t || 0) > (P[u].t || 0) || ((m.t || 0) === (P[u].t || 0) && ich > u))) return;
  let i = 2, neu; do neu = `${m.name.slice(0, 11).trim()} ${i++}`; while (nameWeg(neu, P, ich)); L.name = neu; fb.update(pfad(`players/${ich}`), { name: neu }).catch(() => {}); melde(`„${m.name}“ gibt es hier schon. Du heißt jetzt „${neu}“.`);
}
// Verlassen: Mitten in der Runde bleibt man als „weg“ im Raum und kann mit dem Code zurück. Der Raum-Ersteller kann den Raum offen lassen, dann übernimmt der nächste Spieler.
const laeuft = () => ['karte', 'nacht', 'morgen', 'tag'].includes(phase()), da = (u) => !!R.players[u] && !R.players[u].bot && online(u), nachfolger = () => spieler().find((u) => u !== ich && da(u));
async function verlassen(offen) {
  const h = leitet(), z = h && offen ? nachfolger() : null, raum = stelle(`rooms/${L.raum}`), mein = pfad(`players/${ich}`), r = phase() !== 'lobby', weg = { on: false, weg: fb.serverTimestamp(), mic: false, cam: false, raus: r || null };
  const u = z ? { host: z, ...(r ? { ...vertretung(ich), ...Object.fromEntries(Object.entries(weg).map(([k, v]) => [`players/${ich}/${k}`, v])) } : { [`players/${ich}`]: null, 'pub/vertritt': null, 'pub/mensch': null }) } : null;
  raus(); if (!r || (h && !z)) lager.s('raum', ''); try { if (h && !z) await aendern({ [`rooms/${raum.key}`]: null, [`raeume/${raum.key}`]: null }).then(() => dcFenster && fb.remove(stelle(`aktiv/${dcFenster}`)).catch(() => {})); else if (z) await fb.update(raum, u); else if (r) await fb.update(mein, weg); else await fb.remove(mein); } catch (e) { console.warn(e); fb.update(mein, weg).catch(() => {}); }
}
// ---------- Der Raum-Ersteller ist weg: Sein Browser führt das Spiel, also muss ein anderer übernehmen
const AUTO = { name: 'Sprecher', bot: true, on: true, mic: false, cam: false, t: 0 };
// Die Uhr stand still und läuft weiter: Ende und Anfang um die Pause verschieben
const uhrWeiter = () => { const p = R.pub, d = jetzt() - p.tHalt; return { 'pub/tHalt': null, 'pub/tEnd': p.tEnd ? Math.max(p.tEnd, p.tHalt) + d : null, 'pub/tAb': p.tAb ? p.tAb + d : null }; };
// vertritt = für wen gerade jemand anders den Raum führt. mensch = es war ein echter Sprecher, solange leitet der automatische
function vertretung(alt) {
  const m = !auto() && laeuft();
  return { 'pub/vertritt': R.pub.vertritt || alt, ...(m ? { 'pub/mensch': true, 'pub/leise': null, 'cfg/auto': true, [`players/${ROBO}`]: AUTO } : {}), ...(R.pub.tHalt ? uhrWeiter() : {}) };
}
const hostWeg = () => !!L.raum && !L.gast && !!R.pub && !!R.host && R.host !== ich && !online(R.host), wegSeit = () => (R.players[R.host]?.weg ? (jetzt() - R.players[R.host].weg) / 1000 : 0);
const vonSelbst = () => auto() && phase() !== 'lobby'; // mit automatischem Sprecher geht es von allein weiter, sonst entscheiden die Spieler per Knopf
async function uebernehmen() {
  const alt = R.host; if (!hostWeg() || Date.now() - (L.ueb || 0) < (L.uebNein ? 30000 : 6000)) return; L.ueb = Date.now(); const u = vertretung(alt);
  try { const e = await fb.runTransaction(pfad('host'), (h) => (h === alt ? ich : h === null ? null : undefined), { applyLocally: false }); if (e.committed && e.snapshot.val() === ich) await schreib(u); } catch (e) { console.warn('Übernahme', e.code || e.message); if (hostWeg()) { L.uebNein = true; malen(); } }
}
// Ist der ursprüngliche Ersteller wieder da, bekommt er den Raum zurück: ein echter Sprecher sofort, sonst nach der Runde
function hostPruefen() {
  if (!L.raum || !R.pub || !R.cfg) return; if (!L.da) { malen(); return; } const v = R.pub.vertritt, m = R.pub.mensch;
  if (leitet() && v) {
    const u = { 'pub/vertritt': null, 'pub/mensch': null }, voll = { ...u, ...(m ? { 'cfg/auto': false, [`players/${ROBO}`]: null, 'pub/ansage': null, 'pub/frist': null } : {}) };
    if (v === ich) schreib(voll); else if (!R.players[v]) schreib(u); else if (!online(v) || (laeuft() && !m)) L.rueck = 0; else if (Date.now() - (L.rueck ||= Date.now()) > 2500) { L.rueck = 0; schreib({ host: v, ...voll }); }
  }
  if (leitet() && !auto() && laeuft() && R.priv.role) schreib(vertretung(null)); // beim Übernehmen abgebrochen: nachholen
  if (!hostWeg()) return; const i = v === ich ? 0 : spieler().filter(da).indexOf(ich); if ((vonSelbst() || v === ich) && i >= 0 && wegSeit() > 20 + i * 6) uebernehmen(); malen();
}
setInterval(hostPruefen, 1000);
// Hinweis an derselben freien Stelle wie die Untertitel: Der Raum-Ersteller oder die eigene Verbindung ist weg
// Am Tag mit automatischem Sprecher: Wer fehlt seit mehr als acht Sekunden?
const fehlen = () => (L.raum && !L.gast && R.pub && auto() && phase() === 'tag' ? lebend().filter((u) => { const q = R.players[u]; return q && !q.bot && q.on === false && q.weg && jetzt() - q.weg > 8000; }) : []);
function wegHtml() {
  const h = (t, k = '') => `<div>${ic('wifi')}<span>${t}</span>${k}</div>`; if (L.raum && L.ohne && Date.now() - L.ohne > 4000) return h('Keine Verbindung. Es wird weiter versucht.');
  if (!hostWeg()) { const f = fehlen(); return f.length ? h(`${f.map((u) => esc(nam(u))).join(', ')} ${f.length > 1 ? 'sind weg und scheiden' : 'ist weg und scheidet'} bald aus.`) : ''; }
  if (wegSeit() < 4) return ''; const s = wegSeit(), n = esc(nam(R.host)), b = (t) => (L.uebNein ? '' : gross('uebernehmen', 'go', t, 'kl2'));
  if (vonSelbst()) return h(L.uebNein ? `${n} ist weg. Das Spiel wartet.` : `${n} ist weg. Gleich übernimmt ein anderes Gerät.`); if (laeuft()) return h('Der Sprecher ist weg. Das Spiel wartet.', s > 20 ? b('Automatisch weiterspielen') : '');
  return h(`${n} ist gerade nicht da.`, s > 45 ? b('Raum übernehmen') : '');
}

// ---------- Mikrofon und Kamera
const gum = (c) => navigator.mediaDevices?.getUserMedia ? navigator.mediaDevices.getUserMedia(c) : Promise.reject(new Error('nicht möglich'));
const mikro = async () => (await gum({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...(medien.tonId ? { deviceId: medien.tonId } : {}) } })).getAudioTracks()[0];
async function tonHolen() {
  medien.ton?.stop(); medien.ton = null; medien.wieder = false; const nr = ++medien.nr;
  try { const t = await mikro(); if (nr !== medien.nr) { t.stop(); return; } medien.ton = t; L.mic = true; } catch { if (nr !== medien.nr) return; L.mic = false; melde('Mikrofon nicht verfügbar. Erlaube es im Browser neben der Adresse.'); } tracks();
}
// Aus heißt ganz freigeben, nicht nur stumm: Solange das Mikrofon offen ist, bleiben Bluetooth-Kopfhörer im dumpfen Telefon-Modus.
function tonWeg() { medien.nr++; medien.wieder = false; const t = medien.ton; medien.ton = null; tracks(); t?.stop(); }
// „Mikrofone für alle aus“ gibt es ebenfalls frei. Danach geht es nur bei denen wieder an, bei denen es vorher an war.
function mikRegel() { if (!L.raum || L.gast) return; if (mikaus()) { if (medien.ton) { tonWeg(); medien.wieder = true; sagen(); } } else if (medien.wieder) tonHolen().then(sagen); }
async function bildHolen() { try { medien.bild?.stop(); const s = await gum({ video: { width: { ideal: 320 }, height: { ideal: 320 }, aspectRatio: { ideal: 1 }, frameRate: handy() ? { ideal: 12, max: 15 } : { ideal: 20, max: 24 }, facingMode: 'user', ...(medien.bildId ? { deviceId: medien.bildId } : {}) } }); medien.bild = s.getVideoTracks()[0]; L.cam = true; } catch { medien.bild = null; L.cam = false; melde('Kamera nicht verfügbar. Erlaube sie im Browser neben der Adresse.'); } tracks(); }
function tracks() { if (medien.ton) medien.ton.enabled = L.mic; medien.eigen = medien.bild ? new MediaStream([medien.bild]) : null; if (netz) { netz.ton = medien.ton; netz.bild = L.cam ? medien.bild : null; netz.anwenden(); } }
async function micUm() {
  const drin = L.raum && !L.gast, an = drin ? !medien.ton : !L.mic; lager.s('mic', an ? '1' : '0');
  if (an && drin) await tonHolen(); else { L.mic = an; if (!an) tonWeg(); } /* vor dem Raum wird nur gemerkt, geöffnet wird es erst beim Mitspielen */ sagen();
}
async function camUm() { if (L.cam) { L.cam = false; medien.bild?.stop(); medien.bild = null; tracks(); } else await bildHolen(); sagen(); }
function sagen() { if (L.raum && !L.gast) fb.update(pfad(`players/${ich}`), { mic: L.mic && !!medien.ton, cam: L.cam && !!medien.bild }).catch(() => {}); malen(); }
// Enthaltung = Stimme für den Sprecher. Er steht nie zur Wahl, und die Datenbank erlaubt nur echte Mitspieler als Ziel.
const enthAnz = (n) => (n ? ` <b class="enthz" title="${n} enthalten sich">${n}</b>` : '');
const istEnth = (an) => an === sprecher() || an === ROBO || (!!R.pub?.mensch && an === R.pub.vertritt); // auch nach einem Wechsel des Sprechers mitten in der Wahl
const stimmen = () => Object.fromEntries(Object.entries(R.votes).filter(([, an]) => !istEnth(an))), enthalten = () => Object.entries(R.votes).filter(([u, an]) => istEnth(an) && !tot()[u]).length;
const lage = () => ({ phase: phase(), tag: R.cfg?.tag !== false, mikaus: mikaus(), host: sprecher(), tot: tot(), mod: R.pub?.mod, leise: !!R.pub?.leise, auf: R.sec?.auf, ich: { task: R.priv.task, pack: R.priv.pack, auch: R.priv.auch, love: R.priv.love } });

// ---------- Aufgaben des Sprechers: sein Browser leitet das Spiel
const auf = () => R.sec?.auf || {};
const schlaf = (u, x) => { for (const k of ['task', 'data', 'auch']) u[`priv/${x}/${k}`] = null; u[`sec/auf/${x}`] = null; u[`act/${x}`] = null; };
const schlafAlle = (u) => { Object.keys(auf()).forEach((x) => schlaf(u, x)); u['sec/auf'] = null; u.act = null; };
// Aufgabe erledigt, bleibt aber wach: Schlafen schickt nur der Sprecher
const erledigt = (u, x) => { u[`priv/${x}/data/fertig`] = true; u[`act/${x}`] = null; };
const wecken = (u, x, task, data = null) => { u[`priv/${x}/task`] = task; u[`priv/${x}/data`] = data; u[`sec/auf/${x}`] = task; u[`act/${x}`] = null; };
const mitRolle = (r) => lebend().filter((x) => R.sec.rollen[x] === r);
// Wen weckt dieser Schritt? Bei der Liebe sind es die zwei Verliebten, sonst alle mit der Rolle
const leuteFuer = (id) => (id === 'liebe' ? (R.sec.love || []).filter((x) => lebend().includes(x)) : mitRolle(SCHRITTE.find((s) => s.id === id).r));
const verliebt = (u) => { const [p, q] = R.sec.love || []; if (p && q) { u[`priv/${p}/love`] = q; u[`priv/${q}/love`] = p; } };
const stand = () => (R.sec ? sieger(Object.fromEntries(Object.entries(R.sec.rollen || {}).filter(([u]) => R.players[u] || tot()[u])), tot(), R.sec.love, R.cfg.weiter, R.cfg.jsieg) : null);
// Was beim Start und nach der Runde stehen bleibt: Vertretung, gesperrte Kameras und Mikrofone, wer die Geräusche hört
const bleibt = () => Object.fromEntries(['vertritt', 'mensch', 'mod', 'hoer'].map((k) => [k, R.pub[k] || null]));
const tagesZeit = (m = R.cfg.min ?? 5) => ({ 'pub/tAb': m ? null : jetzt(), 'pub/tEnd': m ? jetzt() + m * 60000 : null }); // ohne Zeitlimit (0) zählt die Uhr hoch
const H = {
  start() {
    for (const q of Object.keys(botSeit)) delete botSeit[q]; const u = {}; spieler().forEach((x) => { if (!online(x)) u[`players/${x}`] = null; }); const da = spieler().filter(online);
    const a = austeilen(R.cfg, da, da.some(istBot) ? L.fest : {}); if (!a) { startHilfe(da.length); return; } if (a.ohneWolf) { melde('Mindestens ein Spieler muss Werwolf sein.'); return; } const pack = menge(da.filter((x) => a.rollen[x] === 'Werwolf'));
    u.priv = Object.fromEntries(da.map((x) => [x, { role: a.rollen[x], ...(a.rollen[x] === 'Werwolf' ? { wolf: true, pack } : {}) }]));
    u.sec = { rollen: a.rollen, mitte: a.mitte, heil: R.cfg.heil ?? 1, gift: R.cfg.gift ?? 1, step: null }; u.act = null; u.votes = null; u.wchat = null;
    u.pub = { phase: 'karte', round: 0, spiel: Date.now(), ...(da.some(istBot) ? {} : { echt: true }) /* ohne Testspieler: zählt für die Bestenliste */, ...bleibt() }; schreib(u); fb.set(stelle(`raeume/${L.raum}`), fb.serverTimestamp()).catch(() => {});
  },
  nacht() { const u = { 'pub/phase': 'nacht', 'pub/leise': null, 'pub/round': (R.pub.round || 0) + 1, 'pub/vote': null, 'pub/tEnd': null, 'pub/tAb': null, 'pub/tHalt': null, 'pub/news': null, votes: null, 'sec/opfer': null, 'sec/gerettet': null, 'sec/giftAn': null, 'sec/fertig': null, 'sec/step': null, 'sec/tote': null, 'sec/schuss': null, 'sec/mit': null, 'sec/seher': null, 'sec/ruf': null, 'sec/regie': null, 'sec/ja': null }; schlafAlle(u); schreib(u); },
  wolfEnde() { // true = kann weitergehen
    if (R.sec.step !== 'wolf' || R.sec.fertig?.wolf) return true; const st = {}; mitRolle('Werwolf').forEach((x) => { if (R.act[x]?.v && R.act[x].v !== '-') st[x] = R.act[x].v; }); const { top } = auszaehlen(st);
    if (top.length !== 1 && !L.warn && mitRolle('Werwolf').length) { L.warn = true; melde(top.length ? 'Die Wölfe sind sich nicht einig. Nochmal klicken: Zufall entscheidet.' : 'Die Wölfe haben noch kein Opfer. Nochmal klicken: Es gibt keins.'); return false; }
    L.warn = false; return { opfer: top.length ? zufall(top) : null };
  },
  schritt(id) {
    if (id === 'liebe' && bin() && !R.sec.love) { melde('Amor hat noch niemanden verliebt gemacht.'); return; } const w = H.wolfEnde(); if (!w) return; const u = {}; schlafAlle(u); const opfer = w.opfer !== undefined ? w.opfer : R.sec.opfer || null; if (w.opfer !== undefined) { u['sec/opfer'] = opfer; u['sec/fertig/wolf'] = true; }
    u['sec/step'] = id; const leute = leuteFuer(id); if (id === 'liebe') verliebt(u); if (!R.sec.fertig?.[id]) leute.forEach((x) => wecken(u, x, id, H.daten(id, opfer)));
    if (id === 'wolf' && !R.sec.fertig?.wolf) { const m = mitRolle('Maedchen')[0]; if (m) { wecken(u, m, 'maedchen', { pack: menge(leute) }); leute.forEach((x) => { u[`priv/${x}/auch`] = m; }); } } schreib(u);
  },
  daten(id, opfer) { return id === 'dieb' ? { mitte: R.sec.mitte } : id === 'hexe' ? { opfer: opfer || null, heil: +R.sec.heil || 0, gift: +R.sec.gift || 0, h: R.sec.gerettet || null, g: R.sec.giftAn || null, da: true } : { da: true }; },
  schlafen() { if (phase() !== 'nacht') return; const w = H.wolfEnde(); if (!w) return; const u = {}; schlafAlle(u); if (w.opfer !== undefined) { u['sec/opfer'] = w.opfer; u['sec/fertig/wolf'] = true; } u['sec/step'] = null; schreib(u); },
  einzeln(x) { if (phase() !== 'nacht' || tot()[x]) return; const u = {}; if (auf()[x]) schlaf(u, x); else { const t = AUFGABE[R.sec.rollen[x]]; const ok = t && t !== 'maedchen' && !R.sec.fertig?.[t] && !(R.pub.round > 1 && SCHRITTE.find((q) => q.id === t)?.nur1); wecken(u, x, ok ? t : 'frei', ok ? H.daten(t, R.sec.opfer) : null); if (ok) u['sec/step'] = t; } schreib(u); },
  toeten(u, liste) { const alle = mitLiebe(liste, R.sec.love, tot()).filter((x) => R.sec.rollen[x]); alle.forEach((x) => { u[`pub/dead/${x}`] = R.sec.rollen[x]; if (R.sec.rollen[x] === 'Jaeger') wecken(u, x, 'jaeger', { da: true }); }); const c = R.pub.cap; if (c && alle.includes(c) && R.sec.rollen[c] !== 'Jaeger') wecken(u, c, 'erbe', { da: true }); return alle.map((x) => ({ u: x, r: R.sec.rollen[x] })); },
  neuig(u, kind, liste) { u['pub/news'] = { id: Date.now(), kind, liste: liste.length ? liste : null }; },
  hauptmann(u, x) { u['pub/cap'] = x; H.neuig(u, 'cap', [{ u: x, r: 'Hauptmann' }]); },
  leise() { if (phase() === 'nacht') schreib({ 'pub/leise': R.pub.leise ? null : true }); },
  morgen() { const w = H.wolfEnde(); if (!w) return; const u = { 'pub/leise': null }; schlafAlle(u); verliebt(u); /* falls sie nachts niemand geweckt hat */ const op = w.opfer !== undefined ? w.opfer : R.sec.opfer; const l = [R.sec.gerettet ? null : op, R.sec.giftAn].filter(Boolean); const tote = mitLiebe(l, R.sec.love, tot()).filter((x) => R.sec.rollen[x]); u['sec/tote'] = tote.length ? Object.fromEntries(tote.map((x) => [x, R.sec.rollen[x]])) : null; u['pub/news'] = { id: Date.now(), kind: 'nacht', offen: auto() && !tote.length ? null : true }; /* automatischer Sprecher: Ist niemand gestorben, steht es sofort da */ u['pub/phase'] = 'morgen'; const j = tote.find((x) => R.sec.rollen[x] === 'Jaeger'); if (j) wecken(u, j, 'jaeger', { da: true, weg: tote }); schreib(u); },
  // Stirbt der Jäger nachts, schießt er zuerst. Solange kann der Sprecher noch niemanden zeigen.
  jaegerZielt: () => phase() === 'morgen' && Object.keys(auf()).find((x) => auf()[x] === 'jaeger'),
  ohneSchuss() { const x = H.jaegerZielt(); if (!x) return; const u = {}; schlaf(u, x); schreib(u); },
  // Der Sprecher bestimmt, wer als Nächstes gezeigt wird. Erst dann gilt der Spieler für alle als tot. Wen der Jäger erschossen hat (sec/mit), erfährt auch der Sprecher erst, wenn er den Jäger zeigt.
  zeigen(x) { const r = R.sec.tote?.[x], da = R.pub.news?.liste || []; if (phase() !== 'morgen' || (x && !r) || H.jaegerZielt()) return; const u = {}; if (x) { u[`sec/tote/${x}`] = null; u[`pub/dead/${x}`] = r; } const l = x ? [...da, { u: x, r }] : null, n = u['pub/news'] = { id: Date.now(), kind: 'nacht', liste: l };
    const z = r === 'Jaeger' && R.sec.mit?.[R.sec.schuss] && !tot()[R.sec.schuss] && R.sec.schuss; if (z) { l.push({ u: z, r: R.sec.mit[z] }); u[`pub/dead/${z}`] = R.sec.mit[z]; n.schuss = { von: x, u: z }; Object.keys(R.sec.mit).forEach((q) => { if (q !== z && !tot()[q]) u[`sec/tote/${q}`] = R.sec.mit[q]; }); u['sec/mit'] = null; }
    schreib(u); },
  tag() { if (R.sec.tote || R.pub.news?.offen) return; const u = {}, c = R.pub.cap; if (c && R.pub.news?.liste?.some((x) => x.u === c)) wecken(u, c, 'erbe', { da: true }); schreib({ ...u, 'pub/phase': 'tag', 'pub/tHalt': null, ...tagesZeit() }); },
  halt() { schreib(R.pub.tHalt ? uhrWeiter() : { 'pub/tHalt': jetzt() }); },
  zeit(e) { schreib({ 'pub/tEnd': Math.max(R.pub.tHalt || jetzt(), R.pub.tEnd || 0) + (+e.v || 1) * 60000 }); },
  wahl(kind, bis) { schreib({ votes: null, 'pub/vote': { open: true, kind, id: Date.now() }, ...(bis ? { 'pub/tHalt': null, 'pub/tAb': null, 'pub/tEnd': bis } : {}) }); },
  zaehlen() {
    const k = R.pub.vote?.kind, g = k === 'tag' && R.pub.cap && !tot()[R.pub.cap] ? { [R.pub.cap]: 2 } : {}, { top } = auszaehlen(stimmen(), g), u = { 'pub/vote': null, ...(k ? { [`sec/regie/${k}`]: true } : {}), ...(k === 'tag' ? { 'pub/gewaehlt': R.pub.round } : {}) };
    if (auto() && k === 'cap' && top.length > 1) top.splice(0, top.length, zufall(top)); if (!top.length) { if (auto()) { if (k !== 'cap') sprich(20); } else melde(enthalten() ? 'Alle haben sich enthalten. Niemand wird gewählt.' : 'Es gab keine Stimmen.'); } else if (top.length > 1) { if (k === 'cap') melde('Gleichstand. Startet die Wahl nochmal.'); else if (R.pub.cap && !tot()[R.pub.cap]) { L.stichAus = Object.fromEntries(top.map((x, i) => [i, x])); u['pub/gewaehlt'] = R.pub.round + .5; wecken(u, R.pub.cap, 'stich', { unter: top }); if (!auto()) melde('Gleichstand. Der Hauptmann entscheidet.'); } else if (auto()) sprich(20); else melde('Gleichstand. Niemand stirbt, oder ihr stimmt nochmal ab.'); }
    else if (k === 'cap') H.hauptmann(u, top[0]); else H.neuig(u, 'tag', H.toeten(u, top)); schreib(u);
  },
  ende(w) { const u = { 'pub/phase': 'ende', 'pub/win': w, 'pub/alle': R.sec.rollen, 'pub/love': R.sec.love || null, 'pub/vote': null, 'pub/news': null }; schlafAlle(u); schreib(u); },
  neu() { schreib({ pub: { phase: 'lobby', round: 0, ...bleibt() }, sec: null, priv: null, act: null, votes: null, wchat: null }); },
  kick(x) { const u = { [`players/${x}`]: null, [`ban/${x}`]: true, [`votes/${x}`]: null }; if (R.sec?.rollen?.[x]) { if (!tot()[x]) u[`pub/dead/${x}`] = R.sec.rollen[x]; schlaf(u, x); if (R.pub.cap === x) u['pub/cap'] = null; } klang.sfx('kick'); schreib(u); },
  mod(x, k) { return schreib({ [`pub/mod/${x}/${k}`]: R.pub.mod?.[x]?.[k] ? null : true }); },
  cfg(p, v) { schreib({ [`cfg/${p}`]: v }); },
};
// Firebase erlaubt in einem Rutsch keinen Pfad zusammen mit seinem Unterpfad.
function entwirr(u) { if (u.act === null) for (const k of Object.keys(u)) if (k.startsWith('act/')) delete u[k]; if (u['sec/auf'] === null) { const s = {}; for (const k of Object.keys(u)) if (k.startsWith('sec/auf/')) { if (u[k]) s[k.slice(8)] = u[k]; delete u[k]; } if (Object.keys(s).length) u['sec/auf'] = s; } if (u['sec/fertig'] === null) for (const k of Object.keys(u)) if (k.startsWith('sec/fertig/')) delete u[k]; return u; }
// ---------- Testspieler: der Browser des Sprechers spielt für sie
const istBot = (x) => !!R.players[x]?.bot, bots = () => spieler().filter(istBot);
const BOTNAMEN = ['Anna', 'Bernd', 'Carla', 'Dirk', 'Elif', 'Fritz', 'Gina', 'Hugo', 'Inga', 'Jakob', 'Kira', 'Luis', 'Mara', 'Nils', 'Olga', 'Piet', 'Rana', 'Sven', 'Tina', 'Udo'];
function botsDazu(n) { const u = {}, frei = BOTNAMEN.map((b, i) => [b, `bot${i}`]).filter(([b, id]) => !R.players[id] && !nameWeg(`Test ${b}`, R.players)).slice(0, Math.min(n, MAX - spieler().length)); frei.forEach(([b, id], i) => { u[`players/${id}`] = { name: `Test ${b}`, bot: true, on: true, mic: false, cam: false, t: jetzt() + i }; u[`ban/${id}`] = null; }); if (frei.length) schreib(u); else melde('Der Raum ist voll.'); }
// Erklärt, warum es nicht losgeht, und bietet passende Rollen an
function startHilfe(n) {
  if (n < 3) { const weg = spieler().filter((u) => !online(u)).length; dialog(`<h1>Noch zu wenige Spieler</h1><p>Ihr braucht mindestens 3 Spieler${auto() ? '' : ', dazu den Sprecher'}. Gerade ${n === 1 ? 'ist 1 Spieler' : `sind ${n} Spieler`} verbunden.${weg ? ` ${weg} ${weg === 1 ? 'ist' : 'sind'} gerade nicht verbunden.` : ''}</p><div class="kn">${gross('testrunde', 'dice', 'Mit Testspielern auffüllen')}${gross('zu', 'x', 'Schließen', 'leer')}</div>`); return; }
  const c = passend(R.cfg, n), k = kartenListe(c, n); const l = [`${c.woelfe} ${c.woelfe === 1 ? 'Werwolf' : 'Werwölfe'}`, ...Object.keys(c.rollen).filter((q) => c.rollen[q]).map((q) => ROLLEN[q].n), ...(k.dorf ? [`${k.dorf} Dorfbewohner`] : [])];
  dialog(`<h1>Zu viele Rollen</h1><p>Für ${n} Spieler sind zu viele Rollen oder Werwölfe eingestellt. So würde es passen:</p><p><b>${l.join(', ')}</b></p><div class="kn">${gross('passt', 'cards', 'So starten')}${gross('zu', 'x', 'Selbst ändern', 'leer', 'data-u="einst"')}</div>`);
}
function rolleGeben(u) { const da = ['Werwolf', 'Dorfbewohner', ...Object.keys(ROLLEN).filter((q) => !['Werwolf', 'Dorfbewohner', 'Hauptmann'].includes(q) && R.cfg.rollen[q])]; dialog(`<h1>Rolle für ${esc(nam(u))}</h1><p>Nur für Testrunden. Ohne Auswahl wird zufällig verteilt.</p><div class="rol">${da.map((q) => `<div><button type="button" class="karte ${L.fest[u] && L.fest[u] !== q ? 'aus' : ''}" style="--f:${ROLLEN[q].f}" data-a="fest" data-u="${u}" data-v="${q}" aria-pressed="${L.fest[u] === q}" title="${ROLLEN[q].n}">${bild(q)}</button>${ROLLEN[q].n}</div>`).join('')}</div><div class="kn">${gross('fest', 'dice', 'Zufällig', '', `data-u="${u}" data-v=""`)}${gross('zu', 'x', 'Schließen', 'leer')}</div>`); }
const testet = () => leitet() && phase() === 'lobby' && bots().length > 0;
const botSeit = {};
function botsSpielen() {
  if (!L.raum || !leitet() || !R.sec || !R.pub || !L.da) return; const u = {}, leb = lebend(), p = phase(); const reif = (k, ms) => { botSeit[k] ??= Date.now() + ms * (0.7 + Math.random() * 0.6); return Date.now() > botSeit[k]; };
  for (const [x, t] of Object.entries(auf())) {
    if (!istBot(x)) continue; const k = `${R.pub.round}${t}${x}`; const andere = leb.filter((q) => q !== x); const m = (o) => { u[`act/${x}`] = { task: t, ...o }; };
    if (t === 'wolf') { if (R.sec.fertig?.wolf) continue; const w = mitRolle('Werwolf'), echt = w.find((q) => !istBot(q)); const ziele = leb.filter((q) => R.sec.rollen[q] !== 'Werwolf'); if (!echt) L.botZiel = L.botZiel?.r === R.pub.round && ziele.includes(L.botZiel.u) ? L.botZiel : { r: R.pub.round, u: zufall(ziele) }; const v = echt ? R.act[echt]?.v : L.botZiel.u; if (v && R.act[x]?.v !== v && reif(k, 2500)) m({ v, ok: true }); continue; }
    if ((p === 'nacht' && R.sec.fertig?.[t]) || t === 'maedchen' || t === 'frei' || R.act[x] || (t === 'erbe' && Date.now() < L.newsBis) || !reif(k, 3000)) continue;
    if (t === 'dieb') m({ ok: true, pick: (R.sec.mitte || []).every((q) => q === 'Werwolf') ? 0 : zufall([-1, 0, 1]) }); if (t === 'liebe') m({ ok: true }); if (t === 'amor') { const a = zufall(leb); m({ love: [a, zufall(leb.filter((q) => q !== a))] }); }
    if (t === 'seherin') m({ look: zufall(andere) }); if (t === 'hexe') m({ n: Date.now(), ok: true, heil: Math.random() < 0.3, gift: null }); if (t === 'jaeger' || t === 'erbe') m({ u: zufall(andere.filter((q) => !R.sec.tote?.[q])) || null }); if (t === 'stich') m({ u: zufall(Object.values(L.stichAus || {}).filter((q) => leb.includes(q))) || zufall(andere) });
  }
  const v = R.pub.vote; if (p === 'tag' && v?.open) { const nr = `v${R.pub.round}${v.kind}${v.id || ''}`; for (const x of bots()) if (!tot()[x] && !R.votes[x] && reif(nr + x, 3500)) u[`votes/${x}`] = Math.random() < 0.15 ? sprecher() : zufall(v.kind === 'cap' ? leb : leb.filter((q) => q !== x)); }
  if (Object.keys(u).length) schreib(u);
}
setInterval(botsSpielen, 700);
// Blinzelt das kleine Mädchen, tauchen bei den Wölfen Augen auf seiner Karte auf. Sie werden mit jedem Blick und alle vier Sekunden beim Schauen gleichmäßig deutlicher
// und verblassen, solange es die Augen zu hat. Damit beide Seiten eine Chance haben, machen bis BLICK.gleich zwei falsche Karten genauso mit, danach verschwinden sie langsam.
// Zum Vergleich: Nach 13 Sekunden (erster Buchstabe) steht es bei etwa .3, nach 23 Sekunden (beide) bei etwa .45. Jede Nacht fängt es bei null an.
const BLICK = { auf: .08, weiter: .07, gleich: .4, allein: .8, ruhe: 5, weg: .01 };
const verblasst = (w, t) => Math.max(0, w - Math.max(0, (jetzt() - t) / 1000 - BLICK.ruhe) * BLICK.weg);
function geblinzelt(m, a) {
  const nr = `${R.pub.spiel}/${R.pub.round}`; if (G.blick?.nr !== nr) G.blick = { nr, w: 0, t: 0, p: 0 }; const b = G.blick; if (b.p === a.peek) return null; b.p = a.peek;
  b.w = Math.min(1, verblasst(b.w, b.t) + (a.weiter ? BLICK.weiter : BLICK.auf)); b.t = jetzt(); const rund = (x) => Math.round(x * 100) / 100, o = { [m]: rund(b.w) };
  // Es sind das ganze Spiel über dieselben falschen Karten, sonst wüsste man in der zweiten Nacht, welche immer dabei ist
  const salz = JSON.stringify(R.sec.rollen), falsch = lebend().filter((x) => x !== m && R.sec.rollen[x] !== 'Werwolf').sort((p, q) => streu(`blick/${p}/${salz}`) - streu(`blick/${q}/${salz}`)).slice(0, 2);
  falsch.forEach((x, i) => { const f = [.92, 1.08][(streu(`mal/${salz}`) + i) % 2], w = b.w <= BLICK.gleich ? b.w * f : BLICK.gleich * f * (BLICK.allein - b.w) / (BLICK.allein - BLICK.gleich); o[x] = rund(Math.max(0, w)); }); return o;
}
let dran = false;
function handeln() {
  if (dran || !leitet() || !R.sec) return; dran = true; try { const ja = { ...(R.sec.ja || {}) };
    for (const [x, a] of Object.entries(R.act)) {
      const t = auf()[x]; if (!t || a.task !== t) continue; const u = {}, leb = lebend(); if (phase() === 'nacht' && t !== 'hexe' && R.sec.fertig?.[t]) continue;
      if (t === 'dieb') { const m = R.sec.mitte || []; if (a.pick === 0 || a.pick === 1) { const neu = m[a.pick]; u[`sec/rollen/${x}`] = neu; u[`sec/mitte/${a.pick}`] = 'Dieb'; u[`priv/${x}/role`] = neu; if (neu === 'Werwolf') { u[`priv/${x}/wolf`] = true; const w = [...mitRolle('Werwolf'), x]; w.forEach((q) => { u[`priv/${q}/pack`] = menge(w); }); } } u['sec/fertig/dieb'] = true; erledigt(u, x); }
      else if (t === 'amor') { const [p, q] = a.love || []; if (!p || !q || p === q || !leb.includes(p) || !leb.includes(q)) continue; u['sec/love'] = [p, q]; u[`priv/${x}/paar`] = [p, q]; u['sec/fertig/amor'] = true; erledigt(u, x); }
      else if (t === 'liebe') { if (!a.ok) continue; ja[x] = true; u[`sec/ja/${x}`] = true; if (leuteFuer('liebe').every((q) => ja[q])) u['sec/fertig/liebe'] = true; erledigt(u, x); }
      else if (t === 'seherin') { if (a.look && !R.sec.fertig?.seherin && R.sec.rollen[a.look]) { u[`priv/${x}/data/seen`] = { u: a.look, r: R.cfg.nurwolf && R.sec.rollen[a.look] !== 'Werwolf' ? 'Kein' : R.sec.rollen[a.look] }; u[`priv/${x}/gesehen/${a.look}`] = u[`priv/${x}/data/seen`].r; u['sec/seher'] = a.look; u['sec/fertig/seherin'] = true; erledigt(u, x); } else continue; }
      // Die Hexe kann bis zum Schlafen alles ändern: Jede Meldung (a.n) beschreibt den ganzen Stand, zurückgezogene Tränke kommen wieder in den Vorrat
      else if (t === 'hexe') { if (!a.n || a.n === R.sec.hexn) continue; const hv = (+R.sec.heil || 0) + (R.sec.gerettet ? 1 : 0), gv = (+R.sec.gift || 0) + (R.sec.giftAn ? 1 : 0), h = !!(a.heil && hv && R.sec.opfer), g = a.gift && gv && leb.includes(a.gift) ? a.gift : null, d = `priv/${x}/data/`;
        u['sec/hexn'] = a.n; u['sec/gerettet'] = h || null; u['sec/heil'] = hv - (h ? 1 : 0); u['sec/giftAn'] = g; u['sec/gift'] = gv - (g ? 1 : 0); u['sec/fertig/hexe'] = a.ok ? true : null; u[d + 'h'] = h || null; u[d + 'g'] = g; u[d + 'heil'] = u['sec/heil']; u[d + 'gift'] = u['sec/gift']; u[d + 'fertig'] = a.ok ? true : null; }
      else if (t === 'maedchen') { u[`act/${x}`] = null; const o = geblinzelt(x, a); if (o) mitRolle('Werwolf').forEach((w) => { if (auf()[w] === 'wolf') u[`priv/${w}/data/blick`] = { t: jetzt(), o }; }); }
      else if (t === 'jaeger' && phase() === 'morgen') { schlaf(u, x); const schon = R.sec.tote || {}; if (a.u && leb.includes(a.u) && !schon[a.u]) { mitLiebe([a.u], R.sec.love, { ...tot(), ...schon }).filter((q) => R.sec.rollen[q]).forEach((q) => { u[`sec/mit/${q}`] = R.sec.rollen[q]; }); u['sec/schuss'] = a.u; } }
      else if (t === 'jaeger') { schlaf(u, x); if (a.u && leb.includes(a.u)) { const l = H.toeten(u, [a.u]); H.neuig(u, 'jaeger', l); u['pub/news'].schuss = { von: x, u: a.u }; } const c = R.pub.cap; if (c && tot()[c]) wecken(u, c, 'erbe', { da: true }); }
      else if (t === 'erbe') { if (!leb.includes(a.u)) continue; H.hauptmann(u, a.u); schlaf(u, x); }
      else if (t === 'stich' && a.k) { u['pub/gewaehlt'] = R.pub.round; schlaf(u, x); if (auto()) sprich(20); else melde('Der Hauptmann enthält sich. Niemand stirbt.'); }
      else if (t === 'stich') { if (!leb.includes(a.u)) continue; u['pub/gewaehlt'] = R.pub.round; schlaf(u, x); H.neuig(u, 'tag', H.toeten(u, [a.u])); }
      else continue; schreib(u);
    }
    const w = mitRolle('Werwolf').filter((x) => auf()[x] === 'wolf'); if (w.length && !R.sec.fertig?.wolf) {
      const st = {}; w.forEach((x) => { if (R.act[x]?.v) st[x] = R.act[x].v; }); const j = JSON.stringify(st); const u = {};
      const ziele = [...new Set(Object.values(st).filter((q) => q !== '-'))]; // wer sich enthält, überlässt den anderen die Wahl
      if (w.length === mitRolle('Werwolf').length && w.every((x) => R.act[x]?.ok) && ziele.length < 2) { u['sec/opfer'] = ziele[0] || null; u['sec/fertig/wolf'] = true; w.forEach((x) => erledigt(u, x)); H.letzte = ''; schreib(u); }
      else if (j !== H.letzte) { H.letzte = j; w.forEach((x) => { u[`priv/${x}/data/st`] = st; }); schreib(u); }
    }
  } finally { dran = false; }
}

// ---------- Automatischer Sprecher: läuft im Browser des Raum-Erstellers und benutzt dieselben Aufgaben wie der menschliche Sprecher
let G = {}; const FRIST = { wolf: 90, amor: 60, liebe: 30, dieb: 60, seherin: 60, hexe: 60 };
// Welche Fassung eines Satzes in dieser Runde dran ist. Bei allen gleich berechnet, damit jeder sie vorher laden kann. Sind nur manche aufgenommen, kommen nur die.
function fassung(n, r) { const x = TEXTE[n], alle = [x.t, ...(x.mehr || [])].map((_, i) => i + 1), da = alle.filter((v) => x.da[v - 1]), l = tonfolge(da.length ? da : alle, `${L.raum}${R.pub.spiel || ''}${n}`); return l[r % l.length]; }
function sprich(n) { const v = fassung(n, R.pub.round || 0), d = dauer(n, v); schreib({ 'pub/ansage': { id: Date.now(), n, v } }); G.frei = Date.now() + d + 700; G.still = Date.now() + d + 400; return d; }
// Passendes Geräusch: höchstens drei je Nacht und zwei je Tag, nie in eine Ansage hinein, nie zweimal kurz hintereinander dasselbe
const atmo0 = { zuletzt: [], t: 0 };
function atmo(ort, nach = 0) { const [chance, liste] = ATMO[ort], d = liste.filter((x) => !atmo0.zuletzt.includes(x)); if (Math.random() > chance || !d.length || (G.nAtmo || 0) >= (phase() === 'nacht' ? 3 : 2)) return; G.plan = { n: zufall(d), um: Date.now() + nach }; }
function atmoSpielen(t) { const x = G.plan; if (!x || t < x.um || t < (G.still || 0)) return; G.plan = null; if (t - atmo0.t < 14000) return; atmo0.t = t; atmo0.zuletzt = [x.n, ...atmo0.zuletzt].slice(0, 4); G.nAtmo = (G.nAtmo || 0) + 1; K.klang({ v: x.n }); }
const zuletzt = (...n) => n.includes(R.pub.ansage?.n); // Das wurde gerade schon angesagt (jemand hat mitten im Spiel übernommen)
const REGIE = {
  karte(t) {
    if (!G.s) { G.s = 1; if (!zuletzt(1)) { sprich(1); return; } } const fehlt = lebend().some((u) => !gesehen(u) && online(u));
    if ((fehlt || t - G.seit < 9000) && t - G.seit < 120000) return; if (!G.gut) { G.gut = 1; G.frei = t + 2500; return; } H.nacht();
  },
  nacht(t) {
    if (!G.s) { G.s = 1; if (!R.sec.step && !R.sec.ruf && !R.sec.fertig && !zuletzt(2)) { const d = sprich(2); atmo('nacht', d + 300); G.frei += G.plan ? 2600 : 900; return; } } // mitten in der Nacht übernommen: nicht nochmal von vorn
    const id = R.sec.step;
    if (id) { // jemand ist dran
      const leute = leuteFuer(id); if (!G.bis) { const d = leute.length ? FRIST[id] * 1000 : 9000; G.bis = t + d; schreib({ 'pub/frist': jetzt() + d }); } const weg = leute.length && !leute.some(online); if (weg) G.bis = Math.min(G.bis, t + 12000);
      if (R.sec.fertig?.[id]) G.fs ||= t; else G.fs = 0; if (!(G.fs && t - G.fs > (id === 'hexe' ? 3000 : 4200)) && t < G.bis) return;
      L.warn = true; H.schlafen(); L.warn = false; G.plan = null; G.bis = G.fs = 0; schreib({ 'pub/frist': null }); sprich(SCHLAF[id]); G.frei += 900; return;
    }
    const naechster = SCHRITTE.find((s) => !R.sec.ruf?.[s.id] && !R.sec.fertig?.[s.id] && /* fertig ohne Aufruf: war noch beim echten Sprecher dran */ (!s.nur1 || R.pub.round === 1) && (R.cfg.rollen[s.r] || s.r === 'Werwolf') && (mitRolle(s.r).length || (R.sec.mitte || []).includes(s.r)));
    if (!naechster) { L.warn = true; H.morgen(); L.warn = false; return; }
    // Liegt die Rolle in der Mitte (Dieb), wird sie trotzdem gerufen, sonst wüssten alle Bescheid
    const n = naechster.id, da = leuteFuer(n).length, d = sprich(WACH[n]), bis = d + (da ? FRIST[n] * 1000 : 9000 + Math.random() * 8000); G.bis = t + bis; G.fs = 0; H.schritt(n); schreib({ [`sec/ruf/${n}`]: true, 'pub/frist': jetzt() + d + FRIST[n] * 1000 }); if (ATMO[n]) atmo(n, d + 1200);
  },
  morgen(t) {
    if (H.jaegerZielt()) { if (!G.j) { G.j = t; schreib({ 'pub/frist': jetzt() + 45000 }); } if (t - G.j > 45000) H.ohneSchuss(); return; }
    const tote = Object.keys(R.sec.tote || {}); if (!G.s && !R.pub.news?.liste && !zuletzt(8, 9)) { G.s = 1; const d = sprich(tote.length ? 8 : 9); if (tote.length) { atmo('tote', d); if (G.plan) G.frei += 1800; } return; }
    if (tote.length) { const x = tote.includes(R.sec.opfer) ? R.sec.opfer : tote.includes(R.sec.giftAn) ? R.sec.giftAn : tote[0], s = R.sec.schuss && R.sec.tote[x] === 'Jaeger'; H.zeigen(x); G.frei = t + (s ? SCHUSS.ende + 2000 : 6500); return; }
    if (R.pub.news?.offen) { H.zeigen(''); G.frei = t + 3500; return; } H.tag();
  },
  tag(t) {
    const au = Object.entries(auf()), g = R.sec.regie || {};
    if (au.length) { const [x, a] = au[0]; if (G.a !== x + a) { G.a = x + a; G.at = t; schreib({ 'pub/frist': jetzt() + 60000 }); G.frei = t + (a === 'stich' ? 0 : R.pub.news?.schuss ? SCHUSS.ende + 1000 : 5500); G.sag = { jaeger: 17, erbe: 18, stich: 19 }[a]; return; } if (G.sag) { sprich(G.sag); G.sag = 0; return; }
      if (t - G.at > 60000 || (!online(x) && t - G.at > 12000)) { const u = {}; schlaf(u, x); if (a === 'stich') u['pub/gewaehlt'] = R.pub.round; if (a === 'erbe') { const n = zufall(lebend()); if (n) H.hauptmann(u, n); else u['pub/cap'] = null; } if (a === 'jaeger' && R.pub.cap && tot()[R.pub.cap]) wecken(u, R.pub.cap, 'erbe', { da: true }); schreib(u); } return; }
    if (G.a) { G.a = ''; G.frei = t + (R.pub.news?.schuss ? SCHUSS.ende + 2000 : 6500); return; }
    const sg = stand(); if (sg) { if (!G.sg) { G.sg = 1; G.frei = t + 1500; return; } H.ende(sg); return; }
    const v = R.pub.vote; if (v?.open) {
      G.vb ||= t + 60000; const l = lebend().filter(online); if (l.every((u) => R.votes[u])) G.av ||= t; else G.av = 0;
      if (!(G.av && t - G.av > 3500) && (R.pub.tEnd ? !zuSpaet() : t < G.vb)) return; G.frei = t + 6500; G.vb = G.av = 0; schreib({ [`sec/regie/${v.kind}`]: true, ...(v.kind === 'cap' ? tagesZeit() : {}) }); H.zaehlen(); return; }
    if (g.tag) { H.nacht(); return; }
    if (R.cfg.rollen.Hauptmann && !R.pub.cap && !g.cap) { if (!G.c) { G.c = 1; G.frei = t + 1500; return; } const d = sprich(16); G.vb = t + d + 60000; H.wahl('cap', jetzt() + d + 60000); return; }
    if (!G.dis) { G.dis = 1; atmo('tag', 25000 + Math.random() * 60000); } if (R.pub.tHalt && !G.jetzt) return;
    if (G.jetzt || (R.pub.tEnd && jetzt() > R.pub.tEnd - wahlZeit())) { const sofort = G.jetzt; G.jetzt = false; G.plan = null; const d = sprich(10); G.vb = t + d + 60000; H.wahl('tag', sofort ? jetzt() + d + 60000 : wahlEnde()); atmo('wahl', d + 4000); }
  },
  ende() { const n = SIEG[R.pub.win]; if (!G.s && n) { G.s = 1; if (!zuletzt(n)) sprich(n); } },
};
// Wer eine laufende Runde verlässt oder die Verbindung verliert, hat Zeit zurückzukommen. Danach scheidet er aus, sonst würde das Spiel zum Beispiel nie enden, wenn der letzte Werwolf gegangen ist.
// Bei einem echten Sprecher entscheidet der das selbst (Rauswerfen).
const GEDULD = { raus: 45, weg: 180 };
const zuLangeWeg = (x) => { const q = R.players[x]; return !q || (q.on === false && !!q.weg && jetzt() - q.weg > (q.raus ? GEDULD.raus : GEDULD.weg) * 1000); };
function gegangen(p) {
  if (!['tag', 'nacht', 'karte'].includes(p)) return false; const x = lebend().filter((q) => R.sec.rollen[q] && !istBot(q) && zuLangeWeg(q)); if (!x.length) return false;
  const neu = { ...tot(), ...Object.fromEntries(x.map((q) => [q, R.sec.rollen[q]])) }, sg = sieger(R.sec.rollen, neu, R.sec.love, R.cfg.weiter, R.cfg.jsieg);
  if (p !== 'tag' && !sg) return false; /* nachts merkt man es erst am Tag, außer das Spiel ist damit entschieden */ if (p === 'tag' && Date.now() < L.newsBis) return false;
  const u = {}; x.forEach((q) => { u[`pub/dead/${q}`] = R.sec.rollen[q]; u[`votes/${q}`] = null; schlaf(u, q); if (R.pub.cap === q) u['pub/cap'] = null; });
  if (p === 'tag') H.neuig(u, 'fort', x.map((q) => ({ u: q, r: R.sec.rollen[q] }))); schreib(u); G.frei = Date.now() + (p === 'tag' ? 6500 : 800); if (p !== 'tag') setTimeout(() => { if (leitet() && stand()) H.ende(stand()); }, 600); return true;
}
function regie() {
  if (!L.raum || !leitet() || !auto() || !R.pub || !R.sec || dran || !L.da) return; const p = phase(), nr = `${R.pub.spiel}/${R.pub.round}/${p}`, t = Date.now();
  if (G.nr !== nr) G = { nr, seit: t, frei: t + (p === 'tag' ? 1500 : 2400) }; atmoSpielen(t); if (t >= G.frei && !gegangen(p)) REGIE[p]?.(t);
}
setInterval(regie, 300);
// Die Tageszeit läuft ab: In der letzten Minute ist die Abstimmung offen (bei nur einer Minute in der letzten halben). Bei 0:00 zählen die abgegebenen Stimmen, dann wird es Nacht.
const wahlZeit = () => (R.cfg?.min === 1 ? 30000 : 60000), wahlEnde = () => Math.max(R.pub.tEnd || 0, jetzt() + wahlZeit() - 1500), zuSpaet = () => !!R.pub?.tEnd && !R.pub.tHalt && jetzt() >= R.pub.tEnd;
let tagFrei = 0; // Beim automatischen Sprecher erledigt das die Regie oben
function tagesUhr() {
  if (!L.raum || !leitet() || auto() || !R.pub?.tEnd || R.pub.tHalt || !R.sec || dran || !L.da || phase() !== 'tag') return; const t = Date.now(), v = R.pub.vote, m = R.cfg.min ?? 5;
  if (Object.keys(auf()).length) { tagFrei = t + SCHUSS.ende + 2000; return; } // Jäger, Nachfolger oder Stichwahl laufen noch
  if (v?.open) { if (!zuSpaet()) return; tagFrei = t + 6500; H.zaehlen(); if (v.kind === 'cap') schreib({ 'pub/tEnd': jetzt() + (m || 5) * 60000 }); return; }
  if (t < tagFrei || stand()) return;
  if (!R.sec.regie?.tag) { if (jetzt() > R.pub.tEnd - wahlZeit()) { H.wahl('tag', wahlEnde()); melde('Die Abstimmung ist offen. Bei 0:00 zählen die Stimmen und es wird Nacht.'); } } else if (zuSpaet()) H.nacht();
}
setInterval(tagesUhr, 300);

// ---------- Anzeige
let geplant = false;
function geaendert() { if (netz && R.pub) netz.abgleich(R.players); if (geplant) return; geplant = true; requestAnimationFrame(() => { geplant = false; wechsel(); malen(); }); }
let letzteAufgabe = null;
const lautstark = (n) => (R.cfg?.laut ?? 70) / 100 * pegel(n);
// Wer die Geräusche hört: pub/hoer = { aus: Grundeinstellung "keiner", x: { einzelne Spieler, für die das Gegenteil gilt } }. Der Sprecher hört mit, solange überhaupt jemand hört.
const hoert = (u) => !!R.pub?.hoer?.aus === !!R.pub?.hoer?.x?.[u], hoertWer = () => (spieler().length ? spieler().some(hoert) : !R.pub?.hoer?.aus), hoereIch = () => (bin() ? hoertWer() : hoert(ich));
const spielen = (n) => { if (hoereIch()) klang.geraeusch(n, lautstark(n)); };
function geraeusche(neuDa) { if (!R.pub) return; klang.stumm = einton() && !leitet(); klang.ruhig = einton() && ['nacht', 'morgen'].includes(phase()); ansage(neuDa); const h = hoereIch(); if (L.hoerte && !h) klang.still(); L.hoerte = h; const t = R.pub.ton; if (L.ton === (t?.id || 0)) return; L.ton = t?.id || 0; if (neuDa || !t) return; if (t.n) spielen(t.n); else klang.still(); }
// Der automatische Sprecher spricht: Alle hören dieselbe Aufnahme und lesen den Satz mit
let ansageUhr; const ansageWeg = () => { clearTimeout(ansageUhr); $('#ansage').classList.remove('da'); document.documentElement.classList.remove('spricht'); klang.schweig(); };
function ansage(neuDa) {
  const a = R.pub.ansage, e = $('#ansage'); if (L.ansage === (a?.id || 0)) return; L.ansage = a?.id || 0; if (!a) ansageWeg(); if (neuDa || !a || !TEXTE[a.n]) return;
  if (TEXTE[a.n].da[a.v - 1]) klang.stimme(aufnahme(a.n, a.v, frau())); e.innerHTML = `${ic('horn')}<span>${satz(a.n, a.v)}</span>`; e.classList.add('da'); document.documentElement.classList.add('spricht'); clearTimeout(ansageUhr); ansageUhr = setTimeout(() => { e.classList.remove('da'); document.documentElement.classList.remove('spricht'); }, dauer(a.n, a.v) + 900);
}
// Jeder wählt seine Stimme selbst (nur auf diesem Gerät). Das Spiel wartet deshalb immer auf die längere der beiden Aufnahmen.
const frauFertig = () => Object.keys(TEXTE).every((n) => TEXTE[n].da.every((_, i) => FRAU[n]?.[i]));
const frau = () => lager.g('stimme') === 'frau';
const sprecherKarte = () => (frau() ? 'Sprecherin' : 'Sprecher');
// Hörprobe in der Lobby: spielt den Satz der gewählten Stimme, ein zweiter Tipp hält ihn an. Solange ihre Aufnahme fehlt, kommt nur ein Hinweis, denn sonst spräche bei ihr der Mann.
let hoerUhr; const hoerAus = () => { clearTimeout(hoerUhr); L.hoerp = false; }, hoerDa = () => !frau() || !!FRAU[PROBE.n]?.[0];
function hoerprobe() {
  if (L.hoerp) { hoerAus(); klang.schweig(); return; } if (!hoerDa()) { melde('Die Sprecherin ist noch nicht aufgenommen.'); return; }
  if (klang.stumm) { melde('Der Ton kommt gerade nur aus einem Gerät.'); return; } if (!klang.volS || !klang.volA) { melde('Die Sprecher-Stimme ist stumm. Du kannst sie in den Einstellungen lauter machen.'); return; }
  klang.ctx(); klang.stimme(aufnahme(PROBE.n, 1, frau())); L.hoerp = true; hoerUhr = setTimeout(() => { hoerAus(); malen(); }, (frau() ? FRAU[PROBE.n] : PROBE.da)[0] + 400);
}
const dauer = (n, v) => Math.max(TEXTE[n].da[v - 1] || 0, FRAU[n]?.[v - 1] || 0) || 1600 + satz(n, v).length * 45;
// Alle Geräusche des Sprechers: [Name im System, Bild, Text, gerade passend]
function klangListe() {
  const S = R.sec || {}, n = phase() === 'nacht';
  const rollen = [...(R.cfg.hexlaut ? [['heilen1', flasche('heil'), 'Hexe heilt', n && S.gerettet], ['gift1', flasche('gift'), 'Hexe vergiftet', n && S.giftAn]] : [['trank', flasche(''), 'Hexe: Trank', n && (S.gerettet || S.giftAn)]]),
    ['wolf2', ic('Werwolf'), 'Werwölfe'], ...[['Seherin', 'seherin2'], ['Amor', 'amor1'], ['Maedchen', 'maedchen2'], ['Dieb', 'dieb2'], ['Hauptmann', 'haupt1'], ['Jaeger', 'k:schuss']].map(([q, k]) => [k, ic(q), ROLLEN[q].n])];
  const alle = [...KLAENGE.map(([k, t, i, , g]) => [`k:${k}`, ic(i), t, false, g]), ['tod2', ic('skull'), 'Jemand stirbt', false, 'Spielmomente'], ['wahl2', ic('hand'), 'Abstimmung', false, 'Spielmomente']];
  return [...rollen.map((x) => [x[0], x[1], x[2], x[3], 'Rollen']), ...GRUPPEN.flatMap((g) => alle.filter((x) => x[4] === g))];
}
// Leiste des Sprechers: anfangs nur der Ordner mit der Note, dazu kommt, was er anheftet
function pultHtml() {
  if (!L.raum || !R.cfg || !bin()) return ''; const alle = klangListe(), fest = L.pins.map((n) => alle.find((x) => x[0] === n)).filter(Boolean), h = hoertWer();
  return `<div class="pult">${fest.length ? `<div class="pins">${fest.map(([n, i, t, da]) => `<button type="button" class="r kl ${da ? 'da' : ''}" data-a="klang" data-v="${n}" title="${t}" aria-label="Geräusch: ${t}">${i}</button>`).join('')}</div><i class="trenn"></i>` : ''}<button type="button" class="r kl mehr ${L.kbox ? 'an' : ''}" data-a="kbox" aria-expanded="${!!L.kbox}" title="Alle Geräusche" aria-label="Alle Geräusche">${ic('note')}</button><button type="button" class="r kl ${h ? '' : 'zu'}" data-a="hoeralle" aria-pressed="${h}" title="${h ? 'Geräusche für alle ausschalten' : 'Geräusche für alle einschalten'}" aria-label="${h ? 'Geräusche für alle ausschalten' : 'Geräusche für alle einschalten'}">${ic(h ? 'ohr' : 'ohrx')}</button><button type="button" class="r kl aus" data-a="klangaus" title="Geräusch stoppen" aria-label="Geräusch stoppen">${ic('x')}</button><input type="range" id="tonv" min="0" max="100" value="${R.cfg.laut ?? 70}" title="Lautstärke der Geräusche für alle" aria-label="Lautstärke der Geräusche für alle"></div>${L.kbox ? `<div class="kbox pan"><div class="kk">${ic('note')}<h2>Geräusche</h2>${knopf('kbox', 'x', 'Schließen')}</div>${['Rollen', ...GRUPPEN].map((g) => `<h3>${g}</h3><div class="kg">${alle.filter((x) => x[4] === g).map(([n, i, t, da]) => { const f = L.pins.includes(n); return `<div class="kz"><button type="button" class="${da ? 'da' : ''}" data-a="klang" data-v="${n}">${i}<span>${t}</span></button><button type="button" class="nadel ${f ? 'an' : ''}" data-a="pin" data-v="${n}" aria-pressed="${f}" title="${f ? 'Aus der Leiste nehmen' : 'An die Leiste heften'}" aria-label="${t}: ${f ? 'aus der Leiste nehmen' : 'an die Leiste heften'}">${ic('pin')}</button></div>`; }).join('')}</div>`).join('')}</div>` : ''}`;
}
// Kurz nach jedem Wechsel schon holen, was danach kommt: das nächste Musikstück und die Aufnahmen des Sprechers.
// Von jedem Satz nur die Fassung der Runde. In der Lobby steht das neue Spiel noch nicht fest, daher dort alle Fassungen der Begrüßung.
const aufnahmen = (r) => Object.keys(TEXTE).map((n) => [n, fassung(n, r)]).filter(([n, v]) => TEXTE[n].da[v - 1]).map(([n, v]) => aufnahme(n, v, frau()));
function vorladen() {
  if (!L.raum || !R.pub || navigator.connection?.saveData) return; const p = phase(), r = R.pub.round || 0;
  klang.vorladen({ karte: 'nacht', nacht: 'tag', tag: 'nacht' }[p], `${L.raum}${R.pub.spiel || ''}`, p === 'nacht' ? r : r + 1, !auto() ? [] : p === 'lobby' ? TEXTE[1].da.map((_, i) => aufnahme(1, i + 1, frau())) : aufnahmen(p === 'nacht' ? r : r + 1));
}
// Der Schuss des Jägers läuft bei allen gleich ab (Zeiten in ms, die Bewegungen dazu stehen in stil.css): Im Ton fällt der Schuss nach 0,8 Sekunden, im Bild nach 3,1.
const SCHUSS = { ton: 2300, ende: 6500 };
// Wach und fertig mit der Aktion? null = hat nichts zu bestätigen
function istFertig(u) { const t = auf()[u], f = R.sec?.fertig || {}; return !t || ['frei', 'maedchen'].includes(t) ? null : !!(f[t] || (t === 'liebe' && R.sec.ja?.[u]) || (t === 'wolf' && R.act[u]?.ok)); }
const FERTIG = { dieb: 'Dieb ist fertig', amor: 'Amor ist fertig', liebe: 'Verliebte sind fertig', seherin: 'Seherin ist fertig', wolf: 'Werwölfe sind fertig', hexe: 'Hexe ist fertig' };
const fertigWach = () => Object.values(auf()).find((t) => R.sec?.fertig?.[t] && FERTIG[t]);
// Ein Ton nur für den Sprecher, sobald jemand fertig ist. Am selben Tisch bleibt er aus, dort würden ihn alle hören.
function fertigTon() {
  if (!bin() || phase() !== 'nacht' || !R.sec) { L.fer = null; return; } const f = Object.keys(R.sec.fertig || {}), wach = Object.values(auf()), neu = L.fer && f.some((t) => !L.fer.includes(t) && wach.includes(t)); L.fer = f;
  if (neu && !einton()) { klang.sfx('fertig'); try { navigator.vibrate?.([70, 60, 70]); } catch { /* egal */ } }
}
function wechsel() {
  dcZeigen();
  const p = phase(), neuDa = L.phase === null; geraeusche(neuDa); const k = `${R.pub?.spiel}/${R.pub?.round}/${p}/${auto()}`; if (L.vor !== k) { L.vor = k; clearTimeout(vorladen.t); vorladen.t = setTimeout(vorladen, ['lobby', 'karte'].includes(p) ? 300 : 6000); } if (L.phase !== p && R.pub) { lager.s('raum', `${L.raum}/${Date.now()}`); L.sel = []; L.menu = null; L.einst = false; L.warn = false; if (neuDa) { L.phase = p; L.um = false; } else if (L.ziel !== p) { L.ziel = p; klang.sfx('swish'); const auto = { morgen: 'morgen2', nacht: 'nacht1' }[p]; if (auto) setTimeout(() => spielen(auto), 500); const weiter = () => { if (!L.raum || !L.ziel) return; L.phase = L.ziel; L.ziel = null; L.um = false; malen(); stimmung(); }; kartenregen(weiter); } }
  const t = R.priv.task || null; if (t !== letzteAufgabe) { letzteAufgabe = t; L.sel = []; L.gift = false; L.heil = false; L.blinzel = false; L.klick = false; L.wfest = L.wnix = false; if (t === 'hexe') { const d = R.priv.data || {}; L.heil = !!d.h; L.gift = !!d.g; if (d.g) L.sel = [d.g]; } }
  const n = R.pub?.news; if (n && L.news !== n.id) { L.news = n.id; const d = n.schuss ? SCHUSS.ende + (n.kind === 'nacht' ? 0 : 1500) : n.kind === 'cap' ? 4200 : 6000; L.newsBis = Date.now() + d; setTimeout(malen, Math.max(d, 6000) + 100); if (n.liste) klang.sfx('flip'); if (n.schuss && !neuDa) { L.schuss = n.id; setTimeout(() => { if (R.pub?.news?.id === n.id) spielen('k:schuss'); }, SCHUSS.ton); } }
  fertigTon();
  const seen = R.priv.data?.seen?.u; if (seen && L.seen !== seen) klang.sfx('flip'); L.seen = seen; stimmung();
}
function stimmung() { if (!klang.an || !klang.A) return; const p = L.phase || 'lobby', n = R.pub?.news, frisch = n && n.kind !== 'cap' && Date.now() < L.newsBis; klang.play(!L.raum || p === 'lobby' ? 'lobby' : p === 'karte' ? 'karte' : p === 'nacht' ? ((einton() && auto() ? R.pub?.ansage?.n === 5 : ['wolf', 'maedchen'].includes(R.priv.task) || (bin() && R.sec?.step === 'wolf')) ? 'wolf' : 'nacht') : p === 'morgen' ? (n?.liste ? 'tod' : 'tag') : frisch ? 'tod' : 'tag', `${L.raum || ''}${R.pub?.spiel || ''}`, R.pub?.round || 1); }
// Fünf fertige Kartenbahnen, einmal gezeichnet und immer wieder benutzt. Beim Wechsel bewegen sich nur diese fünf Flächen.
// Der Bildwechsel passiert, während alles verdeckt ist und stillsteht. So sieht man keinen Hänger.
let bahnen = [], bahnMass = '';
// Handy: eigene Größen, hochkant und quer
const hoch = () => document.documentElement.classList.contains('hoch'), handy = () => document.documentElement.classList.contains('handy');
function format() { const w = innerWidth, h = innerHeight, c = document.documentElement.classList, tippt = ['INPUT'].includes(document.activeElement?.tagName) && document.activeElement.type !== 'range'; if (tippt && c.contains('handy') && w === format.w) return; format.w = w; const ha = Math.min(w, h) < 560 || w < 760; c.toggle('handy', ha); c.toggle('hoch', ha && h >= w); c.toggle('quer', ha && h < w); }
format();
async function bahnenBauen() {
  const i = vorrat.back; if (!i?.naturalWidth) return; const mass = `${innerWidth}x${innerHeight}`; if (mass === bahnMass || regen) return; bahnMass = mass;
  await i.decode(); const an = hoch() ? 3 : 5, s = Math.ceil(innerWidth / an), zl = Math.ceil(innerHeight / s) + 1;
  bahnen = Array.from({ length: an }, (_, x) => x).map((x) => { const c = document.createElement('canvas'); c.width = 256; c.height = 256 * zl; const g = c.getContext('2d', { alpha: false }); g.fillStyle = '#170c38'; g.fillRect(0, 0, 256, c.height); for (let y = 0; y < zl; y++) g.drawImage(i, 5, y * 256 + 5, 246, 246); c.style.cssText = `left:${x * s}px;top:${x % 2 ? -Math.round(s / 2) : 0}px;width:${s + 1}px;height:${s * zl}px`; return c; }); $('#wisch').replaceChildren(...bahnen);
}
let regen = false; const regenAn = () => lager.g('regen') !== '0';
async function kartenregen(wechseln) {
  if (regen || !bahnen.length || !regenAn() || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) { wechseln(); return; }
  regen = true; const h = Math.round(innerHeight * 1.05 + innerWidth / (hoch() ? 3 : 5)), folge = [0, 3, 1, 4, 2]; let bilder = 0, zeit = 0, misst = true, vor = 0;
  const messen = (t) => { if (!misst) return; if (vor) { bilder++; zeit += t - vor; } vor = t; requestAnimationFrame(messen); }; requestAnimationFrame(messen);
  const fahrt = (von, bis, d, e) => { const an = bahnen.map((c, x) => c.animate([{ transform: `translate3d(0,${von}px,0)` }, { transform: `translate3d(0,${bis}px,0)` }], { duration: d, delay: folge[x] * 40, easing: e, fill: 'both' })); return [an, Promise.race([Promise.all(an.map((a) => a.finished)).catch(() => {}), new Promise((ok) => setTimeout(ok, d + 700))])]; };
  $('#wisch').classList.add('an'); const [rein, da] = fahrt(-h, 0, 380, 'cubic-bezier(.25,.8,.35,1)'); await da; misst = false; if (bilder > 3 && document.hasFocus()) { const zu = zeit / bilder > 45; lager.s('zaeh', zu ? String((+lager.g('zaeh') || 0) + 1) : '0'); if (zu && +lager.g('zaeh') >= 3) lager.s('regen', '0'); }
  try { wechseln(); } catch (e) { console.warn(e); } await new Promise((ok) => { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 90))); setTimeout(ok, 500); });
  const [raus2, weg] = fahrt(0, h, 360, 'cubic-bezier(.55,0,.85,.5)'); await weg; $('#wisch').classList.remove('an'); [...rein, ...raus2].forEach((a) => a.cancel()); regen = false; bahnenBauen(); malen();
}
const kach = new Map(), stroeme = new Map();
function strom(u, s) { if (s) stroeme.set(u, s); else stroeme.delete(u); const k = kach.get(u); if (k) haengen(k, u); malen(); }
// Lautstärke je Mitspieler, nur für dieses Gerät (0 bis 200 Prozent). Gemerkt wird sie am Namen, weil die Kennung bei jedem Besuch neu ist.
let stimmVol = {}; try { stimmVol = JSON.parse(lager.g('stimmen')) || {}; } catch { /* leer */ }
const volName = (u) => (R.players[u]?.name || '').trim().toLowerCase(), volVon = (u) => stimmVol[volName(u)] ?? 100;
const volKann = (() => { const a = document.createElement('audio'); a.volume = .5; return a.volume === .5; })(); // iPhones lassen die Lautstärke am Abspieler nicht zu
let stimmBus = null;
function stimmeStellen(k, u, hoeren) {
  const v = volVon(u) / 100, alle = klang.volA, s = k.a.srcObject; let g = false; // der Verstärker hängt schon hinter der Gesamtlautstärke, der normale Abspieler nicht
  // Lauter als normal (und am iPhone auch leiser) geht nur über den Verstärker, sonst reicht der normale Abspieler
  if (hoeren && s && v > 0 && (v > 1 || (v * alle < 1 && !volKann)) && klang.ctx()?.state === 'running') try {
    const A = klang.A; if (!stimmBus) { stimmBus = A.createDynamicsCompressor(); stimmBus.threshold.value = -8; stimmBus.ratio.value = 12; stimmBus.connect(klang.aus); }
    if (k.qs !== s) { k.q?.disconnect(); k.q = A.createMediaStreamSource(s); k.g ||= A.createGain(); k.q.connect(k.g); k.g.connect(stimmBus); k.qs = s; } g = true;
  } catch { k.qs = null; }
  if (k.g) k.g.gain.value = g ? v : 0; if (volKann) k.a.volume = Math.min(1, v * alle); k.a.muted = !hoeren || g || v * alle === 0;
}
const kannVol = (u) => u !== ich && u !== ROBO && !!R.players[u] && !R.players[u].bot && !mikaus();
// Lautsprecher vor jedem Regler: ein Tipp macht stumm, der nächste stellt die alte Lautstärke wieder her
const stummKn = (an, was) => `<button type="button" class="stu ${an ? '' : 'zu'}" data-a="stumm" aria-pressed="${!an}" title="${an ? 'Stummschalten' : 'Ton wieder an'}" aria-label="${was}: ${an ? 'stummschalten' : 'Ton wieder an'}">${ic(an ? 'snd' : 'sndx')}</button>`;
const stimmRegler = (u, name) => `<label class="reg">${stummKn(volVon(u) > 0, name)}<span>${name}</span><input type="range" data-stimme="${u}" min="0" max="200" step="5" value="${volVon(u)}" aria-label="Lautstärke von ${esc(nam(u))}"><b>${volVon(u)}</b></label>`;
function haengen(k, u) { const s = u === ich ? medien.eigen : stroeme.get(u); if (k.v.srcObject !== (s || null)) { k.v.srcObject = s || null; if (s) k.v.play().catch(() => {}); } if (u !== ich && k.a.srcObject !== (s || null)) { k.a.srcObject = s || null; if (s) k.a.play().catch(() => {}); } }
// Augen des kleinen Mädchens, nur für wache Wölfe. Wie deutlich sie sind, ändert sich langsam (Übergang in stil.css).
const AUGEN = '<svg viewBox="0 0 100 100" aria-hidden="true"><g><path d="M15 51Q32 31 47 51Q32 67 15 51ZM53 51Q68 31 85 51Q68 67 53 51Z" fill="#fffbe8" stroke="#1b1036" stroke-width="2.6" stroke-linejoin="round"/><circle cx="31.500" cy="50" r="8" fill="#5cc6d0"/><circle cx="68.500" cy="50" r="8" fill="#5cc6d0"/><circle cx="31.500" cy="50" r="4.200" fill="#1b1036"/><circle cx="68.500" cy="50" r="4.200" fill="#1b1036"/><circle cx="34" cy="47" r="1.900" fill="#fff"/><circle cx="71" cy="47" r="1.900" fill="#fff"/><path d="M18 43L13 38M25 38L22 32M82 43L87 38M75 38L78 32" stroke="#fffbe8" stroke-width="2.600" stroke-linecap="round"/></g></svg>';
const blickAuf = (u) => { const b = R.priv.data?.blick; return b?.o?.[u] && wach() && R.priv.task === 'wolf' && !R.priv.data.fertig ? verblasst(b.o[u], b.t) : 0; };
function kachel(u) {
  let k = kach.get(u); if (k) return k; const el = document.createElement('div'); el.className = 'k neu'; el.dataset.u = u;
  el.innerHTML = `<button type="button" class="feld" data-a="kachel" data-u="${u}"><div class="dreh"><div class="seite vorn"><span class="kb"></span><video autoplay playsinline muted></video><i class="blick"></i></div><div class="seite hin"></div></div></button><div class="zu"></div><div class="name"></div><div class="mz"></div><audio autoplay></audio>`;
  k = { el, v: el.querySelector('video'), a: el.querySelector('audio'), kb: el.querySelector('.kb'), bl: el.querySelector('.blick'), hin: el.querySelector('.hin'), zu: el.querySelector('.zu'), nm: el.querySelector('.name'), mz: el.querySelector('.mz'), f: el.querySelector('.feld') };
  k.v.addEventListener('resize', malen); k.v.addEventListener('playing', malen); $('#kacheln').append(el); kach.set(u, k); setTimeout(() => el.classList.remove('neu'), 900); return k;
}
const setz = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
const pp = () => L.phase || phase(), zielt = () => pp() === 'morgen' && R.priv.task === 'jaeger' && !bin();
const wach = () => pp() === 'nacht' && !!R.priv.task && !tot()[ich];
const schlaeft = () => pp() === 'nacht' && !bin() && !tot()[ich] && !R.priv.task, totNacht = () => tisch() && pp() === 'nacht' && !bin() && !!tot()[ich];
// Werwölfe sehen die ganze Runde über, wer noch zu ihnen gehört. Die Seherin behält jede Karte, die sie angesehen hat (Rolle oder „Kein“ für kein Werwolf).
const rudel = (u) => u !== ich && R.priv.role === 'Werwolf' && !!R.priv.pack?.[u] && !['lobby', 'karte'].includes(pp()), gesehenVon = (u) => (['lobby', 'karte'].includes(pp()) ? null : R.priv.gesehen?.[u] || null);
function rolleVon(u) { const d = tot()[u]; if (d) return d; if (R.pub?.alle) return R.pub.alle[u]; if (bin()) return R.sec?.rollen?.[u]; if (u === ich) return R.priv.role; if (R.priv.data?.seen?.u === u) return null; if (rudel(u)) return 'Werwolf'; return null; }
function waehlbar(u) {
  const t = R.priv.task, d = R.priv.data || {}, p = pp(); if (!R.players[u] || u === sprecher() || u === ROBO) return false; if (testet()) return true; if (bin()) return p === 'nacht' && !tot()[u]; if (tot()[u]) return false;
  if (t === 'jaeger' || t === 'erbe') return u !== ich && !(d.weg || []).includes(u); if (t === 'stich') return (d.unter || []).includes(u);
  if (p === 'nacht' && d.fertig && t !== 'hexe') return false;
  if (p === 'nacht' && !tot()[ich]) { if (t === 'amor') return true; if (t === 'seherin') return u !== ich && !d.seen && !L.klick; if (t === 'wolf') return !R.priv.pack?.[u]; if (t === 'hexe') return !!L.gift && u !== ich; }
  return p === 'tag' && !!R.pub.vote?.open && !zuSpaet() && !tot()[ich] && (R.pub.vote.kind === 'cap' || u !== ich);
}
// Kamera des Sprechers: Wo gerade keine Kacheln zu sehen sind (Schlafen, eigene Karte, Morgen), steht sie klein in der Ecke.
// Der automatische Sprecher hat keine Kamera, dafür steht dort nachts immer sein Bild.
const roboDa = () => !!L.raum && !L.gast && auto() && pp() === 'nacht' && !!R.players[ROBO];
function sprecherBild(ohneKachel, p) {
  const e = $('#sprecher'), v = e.querySelector('video'), robo = roboDa(), s = stroeme.get(sprecher()), an = !robo && L.raum && !bin() && ohneKachel && !!R.players[sprecher()]?.cam && !!s && !!s.getVideoTracks().length;
  if (v.srcObject !== (an ? s : null)) { v.srcObject = an ? s : null; if (an) v.play().catch(() => {}); } setz(e.querySelector('div'), robo ? bild(sprecherKarte()) : ''); v.hidden = robo;
  e.hidden = !robo && (!an || !v.videoWidth); e.classList.toggle('robo', robo); e.classList.toggle('dabei2', robo && !ohneKachel); e.classList.toggle('oben', p === 'karte'); e.querySelector('span').textContent = robo || an ? nam(sprecher()) : '';
}
// Mikrofon und Kamera sitzen an der eigenen Karte. Ist die gerade nicht zu sehen (Schlafen, Morgen, Meldungen, Glühwürmchen in der Lobby), stehen sie so lange oben.
const eigeneKn = () => (mikaus() ? '' : schalter('mic', L.mic && medien.ton, 'Mikrofon')) + schalter('cam', L.cam, 'Kamera');
const kachelnDa = (p = pp()) => !!L.raum && !!R.pub && (p !== 'morgen' || zielt()) && (p !== 'karte' || bin()) && !schlaeft() && !totNacht() && !(['maedchen', 'liebe'].includes(R.priv.task) && p === 'nacht') && !(R.priv.task === 'dieb' && p === 'nacht' && !R.priv.data?.fertig);
const verdeckt = () => wartet() || L.zeig || (pp() === 'tag' && !!R.pub.news && R.pub.news.kind !== 'nacht' && Date.now() < L.newsBis);
const ohneKarte = () => !!L.raum && !L.gast && !!R.pub && !(kachelnDa() && !verdeckt() && (spieler().includes(ich) || (ich === sprecher() && pp() !== 'nacht')));
function kachelnMalen() {
  if (L.raum && !R.pub) { $('#kacheln').style.visibility = 'hidden'; return; }
  const p = pp(), box = $('#kacheln'); const da = kachelnDa(p);
  const liste = L.raum ? [...(R.players[sprecher()] && (p !== 'nacht' || (!bin() && R.players[sprecher()].cam)) ? [sprecher()] : []), ...spieler()] : [];
  for (const [u, k] of kach) if (!R.players[u]) { k.q?.disconnect(); k.g?.disconnect(); k.el.remove(); kach.delete(u); }
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), W = innerWidth / rem, HH = innerHeight / rem; const chat = !$('#chat').hidden, ch = $('#chat').offsetHeight / rem + 1.4, hx = R.priv.task === 'hexe' && wach();
  const hd = handy(), pan = $('#leiste').firstElementChild, lu = hd ? (pan ? $('#leiste').offsetTop + pan.offsetHeight : 4.4 * rem) / rem : 0; if (hd) document.documentElement.style.setProperty('--lu', lu + 'rem');
  const frei = p === 'lobby' && L.lobzu && !L.einst, ez = hoch() && p === 'lobby' ? 3.7 : 0; /* frei: Übersicht weggeschoben, ez: am Handy steht der Raum-Code in einer eigenen Zeile */ const hl = frei && hoch() ? HH - 6.2 - ez : Math.min(HH * (ez ? .36 : .42), liste.length > 8 ? 25 : liste.length > 4 ? 21 : 13), unten = hoch() && p !== 'lobby' ? (bin() ? 4.6 : auto() || document.documentElement.classList.contains('ut') ? 6.7 : .6) : .6; if (hd) document.documentElement.style.setProperty('--hl', 4.6 + ez + hl + 'rem');
  const oben = hx ? 18.6 : bin() && p === 'nacht' ? Math.max(14, pan ? 4.8 + pan.offsetHeight / rem + 1.5 : 0) : 12.8;
  const fl = hoch() ? (p === 'lobby' ? { x: 1, y: 4.8 + ez, w: W - (frei ? 4.2 : 2), h: hl - .4 } : { x: 1, y: lu + (chat ? ch : 1.3), w: W - 2, h: HH - lu - (chat ? ch : 1.3) - unten }) : hd && p !== 'lobby' ? { x: 1.5, y: lu + 1.2, w: W - (chat ? 25 : 3), h: HH - lu - 1.6 } : p === 'lobby' ? { x: 1.5, y: 5.8, w: W - (frei ? 5 : 43), h: HH - 7 } : { x: 1.5, y: oben, w: W - (chat ? 25 : 3), h: HH - oben - .8 };
  sprecherBild(!da, p); if (da && roboDa()) { if (hoch()) fl.h -= 7.2; else fl.w -= hd ? 9.4 : 11.4; } // Platz für das Sprecher-Bild unten rechts
  const n = liste.length; let best = { s: 0 }; for (let r = 1; r <= Math.min(n, hoch() ? 10 : 5); r++) { const c = Math.ceil(n / r), s = Math.min(fl.w / c - 1.3, fl.h / r - (hd ? 2.9 : 3.5), frei ? 22 : 16); if (s > best.s) best = { s, r, c }; }
  const L0 = lage(), zst = R.pub?.vote?.open ? auszaehlen(stimmen(), {}).z : R.priv.task === 'wolf' || (bin() && R.sec?.step === 'wolf' && !R.sec.fertig?.wolf && p === 'nacht') ? auszaehlen(bin() ? Object.fromEntries(Object.entries(R.act).map(([k, a]) => [k, a.v])) : { ...(R.priv.data?.st || {}), ...(L.sel[0] ? { [ich]: L.sel[0] } : {}) }).z : {};
  box.style.visibility = da ? 'visible' : 'hidden'; box.classList.toggle('viele', n > 8);
  for (const [u, k] of kach) k.el.hidden = !liste.includes(u);
  liste.forEach((u, i) => {
    const k = kachel(u), q = R.players[u], d = tot()[u], r = rolleVon(u), host = u === sprecher(), m = R.pub.mod?.[u] || {}; haengen(k, u);
    const emp = u === ich ? { ton: false, bild: !m.c && (p !== 'nacht' || bin() || R.priv.task === 'wolf') } : darfEmpfangen(L0, ich, u); stimmeStellen(k, u, emp.ton && u !== ich);
    const cam = emp.bild && q.cam && !!k.v.srcObject && k.v.videoWidth > 0 && (u === ich ? L.cam : true);
    const zei = Math.floor(i / best.c), sp = i % best.c, inZ = Math.min(best.c, n - zei * best.c), sx = fl.w / best.c, x = fl.x + (fl.w - inZ * sx) / 2 + sp * sx + (sx - best.s) / 2, hz = Math.min(fl.h / best.r, best.s + (hd ? 3.2 : 4.2)), a = sp - (inZ - 1) / 2, y = fl.y + (fl.h - hz * best.r) / 2 + zei * hz + .6 + a * a * .05;
    const t = R.priv.task, seen = R.priv.data?.seen?.u === u, sel = L.sel.includes(u) || (bin() && !!auf()[u] && p === 'nacht') || (R.pub.vote?.open && !host && R.votes[ich] === u);
    k.el.style.setProperty('--s', best.s + 'rem'); k.el.style.transform = `translate(${x}rem,${y}rem) rotate(${sel || seen || L.menu === u ? 0 : a * .6}deg)`;
    const eigen = u === ich && p !== 'lobby'; const rand = d ? '#8d8d99' : host ? '#ffb7a0' : (eigen || bin() || R.pub.alle || rudel(u)) && r ? ROLLEN[r].f : '#5a3a9a'; k.el.style.setProperty('--rand', rand); k.el.style.setProperty('--sf', t === 'amor' ? '#ff86bf' : t === 'hexe' ? '#c56bf0' : '#ffe08a');
    // Tot ohne Kamera: echte Rolle. Lebend ohne Kamera: immer die Rückseite. Nur der Sprecher sieht die Rolle.
    const front = u === ROBO ? sprecherKarte() : host ? 'back' : d || R.pub.alle?.[u] || (bin() && p !== 'lobby' && r) || (!seen && gesehenVon(u)) || 'back'; setz(k.kb, bild(front)); const bl = blickAuf(u); if (bl) setz(k.bl, AUGEN); if (k.bw !== bl) { k.bw = bl; k.el.style.setProperty('--bl', bl.toFixed(3)); k.el.style.setProperty('--blv', `-${streu(u) % 5000}ms`); } if (seen) setz(k.hin, bild(R.priv.data.seen.r));
    const c = k.el.classList; const an = (x2, w) => c.toggle(x2, !!w); an('bild', cam); an('ich', u === ich); an('tot', d); an('sel', sel && !seen); an('um', seen); an('gross', seen); an('wahl', waehlbar(u)); an('weg', q.on === false); an('ruht', bin() && p === 'nacht' && !d && !auf()[u]); an('erledigt', bin() && p === 'nacht' && !d && istFertig(u));
    k.f.setAttribute('aria-label', nam(u) + (d ? ', tot' : waehlbar(u) ? ' auswählen' : '')); k.f.disabled = false;
    let z = ''; const zeigR = d || R.pub.alle?.[u] || (bin() && p !== 'lobby') || rudel(u) || eigen; const gs = !d && !seen && !zeigR ? gesehenVon(u) : null; if (gs) z += `<span class="ab or" style="background:${ROLLEN[gs]?.f || '#5fd39a'}" title="Von dir gesehen: ${ROLLEN[gs]?.n || 'kein Werwolf'}">${ic(ROLLEN[gs] ? gs : 'ok')}</span>`;
    if (zeigR && r) z += `<span class="ab or" style="background:${d ? '#a5a5b0' : ROLLEN[r].f}" title="${ROLLEN[r].n}">${ic(r)}</span>`; if (host && !(u === ROBO && p === 'lobby')) z += `<span class="ab or" style="background:var(--acc)" title="Sprecher">${ic('horn')}</span>`;
    if (testet() && !host) z += L.fest[u] ? `<span class="ab or" style="background:${ROLLEN[L.fest[u]].f}" title="Bekommt: ${ROLLEN[L.fest[u]].n}">${ic(L.fest[u])}</span>` : `<span class="ab or" style="background:var(--cr)" title="Zufällige Rolle">${ic('dice')}</span>`;
    if (d) z += `<span class="ab ol" style="background:#c9c9d2;color:#62626e" title="Tot">${ic('skull')}</span>`; else if (bin() && p === 'nacht' && !auf()[u]) z += `<span class="ab ol" style="background:#3a2a78;color:var(--cr)" title="Schläft">${ic('eyex')}</span>`; else if (bin() && p === 'nacht' && istFertig(u) !== null) z += istFertig(u) ? `<span class="erl">${ic('ok')}Fertig</span>` : `<span class="ab ol" style="background:#ffe08a" title="Ist noch dran">${ic('time')}</span>`; else if (q.on === false) z += `<span class="ab ol" style="background:#ff8f84" title="Verbindung weg">${ic('wifi')}</span>`;
    if (p === 'karte' && bin() && !host) z += `<span class="ab ol" style="background:${gesehen(u) ? '#8df0b0' : '#ff8f84'}" title="${gesehen(u) ? 'Hat die Karte angesehen' : 'Hat die Karte noch nicht angesehen'}">${ic(gesehen(u) ? 'ok' : 'time')}</span>`;
    if (bin() && R.sec && (p === 'nacht' || p === 'morgen')) { const e = []; if (R.sec.seher === u) e.push(['#b39bff', 'Seherin', 'Von der Seherin angesehen']); if (R.sec.opfer === u) e.push(['#ff6a5c', 'paw', 'Opfer der Werwölfe']); if (R.sec.gerettet && R.sec.opfer === u) e.push(['#46d18b', 'Hexe', 'Von der Hexe geheilt']); if (R.sec.giftAn === u) e.push(['#c56bf0', 'skull', 'Von der Hexe vergiftet']); if (e.length) z += `<span class="abr">${e.map(([f, i, t2]) => `<span class="ab" style="background:${f}${i === 'skull' ? ';color:#fff' : ''}" title="${t2}">${ic(i)}</span>`).join('')}</span>`; }
    if (R.pub.cap === u) z += `<span class="ab om" style="background:#ffd24a" title="Hauptmann">${ic('Hauptmann')}</span>`;
    const paar = R.priv.love === u || (R.priv.love && u === ich) || R.priv.paar?.includes(u) || (bin() && p !== 'lobby' && R.sec?.love?.includes(u)) || R.pub.love?.includes(u); if (paar || (t === 'amor' && L.sel.includes(u))) z += `<span class="ab ur" style="background:#ff86bf" title="Verliebt">${ic('liebe')}</span>`; an('liebt', paar); an('probt', u === ROBO && p === 'lobby' && L.hoerp);
    if (zst[u]) z += `<span class="st ${L.sel.includes(u) || R.votes[ich] === u ? 'm' : ''}">${ic(R.pub.vote?.open ? 'hand' : 'paw')}${zst[u]}</span>`;
    if ((t === 'jaeger' || (t === 'stich')) && L.sel.includes(u)) z += `<span class="ziel">${ic('Jaeger')}</span>`;
setz(k.zu, z);
    // Fenster an der Karte (PC): Lautstärke für jeden, dazu die Knöpfe des Raum-Erstellers. Am Handy öffnet sich dafür ein Dialog.
    const mb = Math.max(best.s, 15.5), rechts = fl.x + fl.w + 1; k.el.style.setProperty('--mb', mb + 'rem'); k.el.style.setProperty('--mx', Math.min(Math.max(x + best.s / 2 - mb / 2, .8), rechts - mb) - x + 'rem');
    setz(k.mz, L.menu !== u || u === ich ? '' : `<div class="men"><div class="mt"><b>${esc(q.name)}${dcName(u) ? `<small>Discord: ${esc(dcName(u))}</small>` : ''}</b>${knopf('menu', 'x', 'Schließen', 'kl', `data-u="${u}"`)}</div>${kannVol(u) ? `<label class="mv" title="Lautstärke">${ic('snd')}<input type="range" data-stimme="${u}" min="0" max="200" step="5" aria-label="Lautstärke von ${esc(q.name)}"><b>100</b></label>` : ''}${leitet() && !host ? `<div class="mk">${knopf('modc', m.c ? 'camx' : 'cam', m.c ? 'Kamera wieder erlauben' : 'Kamera ausschalten', 'kl ' + (m.c ? 'aus' : ''), `data-u="${u}"`)}${knopf('modm', m.m ? 'micx' : 'mic', m.m ? 'Mikrofon wieder erlauben' : 'Mikrofon ausschalten', 'kl ' + (m.m ? 'aus' : ''), `data-u="${u}"`)}${knopf('kick', L.frage === u ? 'ok' : 'kick', L.frage === u ? 'Wirklich rauswerfen' : 'Rauswerfen', 'kl ' + (L.frage === u ? 'aus' : ''), `data-u="${u}"`)}${p === 'lobby' && !q.bot ? knopf('geben', 'horn', auto() ? 'Raum übergeben' : 'Zum Sprecher machen', 'kl', `data-u="${u}"`) : ''}</div>` : ''}</div>`);
    { const r = k.mz.querySelector('input'); if (r && document.activeElement !== r) { r.value = volVon(u); r.nextElementSibling.textContent = volVon(u); } }
    const zi = u === ich && !mikaus() ? '' : ic(u === ROBO ? 'horn' : q.bot ? 'dice' : mikaus() ? 'user' : q.mic && !m.m ? 'mic' : 'micx'), av = gutesBild(q.bild), dn = dcName(u); /* wer sein Discord verknüpft hat, bekommt sein Bild an den Namen */
    const zu = dcZu.has(u); /* Tipp aufs Namensschild klappt den Discord-Namen weg und wieder auf, nur auf diesem Gerät */
    setz(k.nm, `<span class="${av ? 'mitav' : ''}"${dn && av ? ` role="button" tabindex="0" data-a="dcn" data-u="${u}" aria-expanded="${!zu}" title="Discord: ${esc(dn)}"` : ''}>${av ? `<img class="av" src="${q.bild}" alt=""><i>${esc(nam(u))}${dn && !zu ? `<small>DC: ${esc(dn)}</small>` : ''}</i>${mikaus() ? '' : zi}` : `${zi}${esc(nam(u))}`}</span>${bin() && !host ? `<button type="button" class="oh ${hoert(u) ? '' : 'zu'}" data-a="hoer" data-u="${u}" aria-pressed="${hoert(u)}" title="${hoert(u) ? 'Hört die Geräusche' : 'Hört keine Geräusche'}" aria-label="${esc(nam(u))} ${hoert(u) ? 'hört die Geräusche' : 'hört keine Geräusche'}">${ic(hoert(u) ? 'ohr' : 'ohrx')}</button>` : ''}${(leitet() && !host && u !== ich) || kannVol(u) ? `<button type="button" data-a="menu" data-u="${u}" title="${leitet() ? 'Verwalten' : 'Lautstärke'}" aria-label="${esc(nam(u))}: ${leitet() ? 'verwalten' : 'Lautstärke'}">${ic(L.menu === u ? 'x' : 'gear')}</button>` : ''}${u === ROBO && p === 'lobby' && !L.gast ? `<button type="button" class="hoerp" data-a="hoerprobe" aria-pressed="${!!L.hoerp}" title="${L.hoerp ? 'Anhalten' : 'Stimme anhören'}" aria-label="${L.hoerp ? 'Hörprobe anhalten' : 'Stimme anhören'}">${ic(L.hoerp ? 'pegel' : 'snd')}</button>` : ''}${u === ich ? eigeneKn() : ''}${u === ich && p === 'lobby' ? `<button type="button" class="stift" data-a="name" title="Namen ändern" aria-label="Deinen Namen ändern">${ic('stift')}</button>` : ''}`);
  });
}
// Minispiel am selben Tisch: Wer schläft, tippt Glühwürmchen an. So fällt nicht auf, wer gerade wach ist und tippt.
const P = { an: false, n: 0, nr: 0, uhr: 0, zeit: 0 }; // zeit = Punkte beim Warten in der Lobby, sie werden nie gespeichert oder gesendet
// Punkte gelten für das ganze Spiel. Erst am Ende gehen sie an alle, sonst könnte man an wenigen Punkten erkennen, wer nachts wach war.
const merkP = (w) => { if (w) lager.s(`gw-${ich}`, w); return lager.g(`gw-${ich}`) || ''; };
function punkteMelden() {
  if (!R.pub || !tisch() || bin()) return; if (P.nr !== R.pub.spiel && R.pub.spiel) { const [nr, n] = merkP().split('/'); P.nr = R.pub.spiel; P.n = +nr === P.nr ? +n || 0 : 0; }
  if (phase() === 'ende' && R.pub.echt && P.nr && P.nr === R.pub.spiel && P.best !== P.nr) { P.best = P.nr; beste.melden(P.nr, P.n, L.raum); }
  const alt = R.players[ich]?.gw; if (phase() !== 'ende' || !P.nr || !R.players[ich] || alt?.s === P.nr || P.fort === P.nr) return; P.fort = P.nr; fb.update(pfad(`players/${ich}`), { gw: { s: P.nr, n: P.n, sum: (alt?.sum || 0) + P.n } }).catch(() => { P.fort = 0; });
}
// Rangliste: nach dem Spiel die Punkte dieser Runde, in der Lobby alle Runden zusammen
function rangHtml(ende) {
  if (!tisch() || !R.pub) return ''; const l = Object.entries(R.players).filter(([, q]) => q.gw && (ende ? q.gw.s === R.pub.spiel && q.gw.n : q.gw.sum)).map(([u, q]) => ({ u, w: ende ? q.gw.n : q.gw.sum })).sort((a, b) => b.w - a.w); if (!l.length) return '';
  const platz = (x) => 1 + l.filter((y) => y.w > x.w).length, zeig = l.filter((x, i) => i < 3 || x.u === ich); return `<div class="rang"><b>${ic('gw')}${ende ? 'Glühwürmchen' : 'Glühwürmchen gesamt'}</b>${zeig.map((x) => `<span class="p${platz(x)} ${x.u === ich ? 'du' : ''}">${platz(x)}. ${esc(nam(x.u))} <b>${x.w}</b></span>`).join('')}</div>`;
}
// Glühwürmchen mit Punkten gibt es nur nachts: für alle, die schlafen, und für Tote. In der Lobby kann man zum Zeitvertreib fangen, das endet von selbst, wenn die Runde beginnt.
const inLobby = () => !!L.raum && !L.gast && !!R.pub && phase() === 'lobby', wartet = () => !!L.wartet && inLobby();
const punkteArt = () => L.raum && R.pub && !regen && (wartet() || (tisch() && (schlaeft() || totNacht())));
function punkteMalen() {
  const e = $('#punkte'), w = wartet(); if (L.wartet && !w) L.wartet = false; document.documentElement.classList.toggle('gwwarten', w); if (!punkteArt()) { if (P.an) { P.an = false; if (!inLobby()) L.sperr = Date.now() + 1200; clearTimeout(P.uhr); e.hidden = true; e.querySelectorAll('.gw,.gp').forEach((x) => x.remove()); } return; }
  punkteMelden(); setz(e.querySelector('.ph'), w ? `<h1>Glühwürmchen</h1><span>Nur zum Zeitvertreib beim Warten. Die Punkte werden nicht gezählt.</span><b title="Gefangen">${ic('gw')}${P.zeit}</b>${knopf('gwwarten', 'zur', 'Zurück zur Lobby')}` : totNacht() ? `<h1>Du bist tot</h1><span>Fang Glühwürmchen, bis es wieder Tag wird.${mikaus() ? '' : ' Nur andere Tote hören dich.'}</span><b title="Deine Punkte">${ic('gw')}${P.n}</b>` : `<h1>Du schläfst</h1>${R.priv.love ? `<span class="lieb">${ic('liebe')}Du bist verliebt in ${esc(nam(R.priv.love))}.</span>` : ''}<span>Fang die Glühwürmchen. So merkt niemand, wer gerade wach ist.</span><b title="Deine Punkte">${ic('gw')}${P.n}</b>`);
  if (!P.an) { P.an = true; e.hidden = false; clearTimeout(P.uhr); P.uhr = setTimeout(neuerPunkt, 250); }
}
function neuerPunkt() {
  const e = $('#punkte'); if (!P.an) return; P.uhr = setTimeout(neuerPunkt, 550 + Math.random() * 650); const da = [...e.querySelectorAll('.gw:not(.weg)')]; if (da.length >= 3) return;
  const g = Math.max(62, Math.min(84, innerWidth * .17)), b = e.clientWidth - g - 20, o = e.querySelector('.ph').offsetHeight + 10, h = e.clientHeight - g - 14 - o; if (b < 20 || h < 10) return; const sp = $('#sprecher'), sb = sp.hidden ? null : sp.getBoundingClientRect(); let x, y, i = 0;
  do { x = 10 + Math.random() * b; y = o + Math.random() * h; } while (++i < 25 && (da.some((d) => Math.hypot(d.offsetLeft - x, d.offsetTop - y) < g * 1.4) || (sb && x + g > sb.left && y + e.offsetTop + g > sb.top))); if (sb && x + g > sb.left && y + e.offsetTop + g > sb.top) return;
  const gold = Math.random() < .12, k = document.createElement('i'), kl = gold ? 'gw gold' : 'gw'; k.className = kl; k.style.cssText = `left:${x}px;top:${y}px;width:${g}px;height:${g}px`; e.append(k);
  k.addEventListener('pointerdown', (v) => { v.preventDefault(); if (k.classList.contains('weg')) return; k.className = `${kl} weg`; const w = gold ? 5 : 1; if (wartet()) P.zeit += w; else { P.n += w; merkP(`${P.nr}/${P.n}`); } const z = document.createElement('em'); z.className = `gp ${gold ? 'gold' : ''}`; z.textContent = `+${w}`; z.style.cssText = `left:${x + g / 2}px;top:${y + g / 2}px`; e.append(z); setTimeout(() => z.remove(), 750); malen(); setTimeout(() => k.remove(), 420); }); setTimeout(() => { if (k.classList.contains('weg')) return; k.className = `${kl} weg aus`; setTimeout(() => k.remove(), 420); }, gold ? 1500 : 2300 + Math.random() * 900);
}
const kopf = (i, t) => `<div class="kopf">${ic(i)}<h1>${t}</h1></div>`;
// Hinweis, solange der Sprecher nur mit den Wachen spricht
const fluestert = () => (R.pub?.leise && pp() === 'nacht' && !bin() ? `<span class="leise">${ic('fluester')}${wach() ? 'Nur wer wach ist, hört den Sprecher' : 'Der Sprecher flüstert mit den Wachen'}</span>` : '');
const leiste = (h) => `<div class="pan">${h}${auto() && R.priv.task && R.pub.frist && !R.priv.data?.fertig ? '<div class="uhr frist" id="frist" title="So lange hast du noch Zeit"></div>' : ''}${fluestert()}</div>`;
// Ohne Zeitlimit (tAb) zählt die Uhr hoch, sonst herunter. tHalt = Uhr steht.
const rest = () => { const n = R.pub.tHalt || jetzt(), s = Math.max(0, Math.round((R.pub.tAb ? n - R.pub.tAb : (R.pub.tEnd || 0) - n) / 1000)); return `${R.pub.tAb ? '∞ ' : ''}${minuten(s)}`; };
const uhrKnoepfe = () => { const k = (a, v, t, n) => `<button type="button" class="g kl2" data-a="${a}"${v} title="${t}">${n}</button>`; return `<div class="kn">${R.pub.tHalt ? k('halt', '', 'Uhr läuft weiter', 'Weiter') : k('halt', '', 'Uhr anhalten', 'Anhalten')}${R.pub.tAb ? '' : k('zeit', ' data-v="1"', 'Eine Minute mehr', '+1 Min') + k('zeit', ' data-v="5"', 'Fünf Minuten mehr', '+5 Min')}</div>`; };
function leisteHtml() {
  if (!L.raum || !R.pub) return ''; const p = pp(), t = R.priv.task, d = R.priv.data || {}, s0 = L.sel[0], tt = tot()[ich];
  if (p === 'lobby' || (p === 'morgen' && !zielt())) return '';
  if (p === 'karte') { if (!bin()) return ''; const l = lebend(), f = l.filter((u) => !gesehen(u)); return leiste(`${kopf('cards', 'Karten ansehen')}<div class="uhr">${l.length - f.length}/${l.length}</div><p class="txt">${f.length ? `Es fehlen: ${f.map((u) => esc(nam(u))).join(', ')}` : 'Alle haben ihre Karte angesehen.'}</p>${gross('nacht', 'moon', 'Nacht beginnt', f.length ? 'leer' : '')}`); }
  if (p === 'ende') { const w = { dorf: ['Dorfbewohner', 'Das Dorf gewinnt'], wolf: ['Werwolf', 'Die Werwölfe gewinnen'], liebe: ['liebe', 'Das Liebespaar gewinnt'], jaeger: ['Jaeger', 'Das Dorf gewinnt<small>Gegen den Jäger hat der letzte Werwolf keine Chance.</small>'], niemand: ['skull', 'Niemand überlebt'] }[R.pub.win] || ['skull', 'Ende']; return leiste(`${kopf(w[0], 'Ende')}<div class="gg txt" style="font-size:3rem">${w[1]}</div>${leitet() ? gross('neu', 'go', 'Neue Runde') : ''}${rangHtml(true)}`); }
  if (t === 'jaeger') return leiste(`${kopf('Jaeger', 'Letzter Schuss')}<p class="txt">${s0 ? `Du zielst auf ${esc(nam(s0))}.` : 'Du bist tot. Wen nimmst du mit?'}</p>${gross('tu', 'Jaeger', 'Schießen', 'rot', s0 ? '' : 'disabled')}${gross('nix', 'x', 'Keinen', 'leer')}`);
  if (t === 'erbe') return leiste(`${kopf('Hauptmann', 'Nachfolger')}<p class="txt">${s0 ? `${esc(nam(s0))} wird Hauptmann.` : 'Wer wird der neue Hauptmann?'}</p>${gross('tu', 'Hauptmann', 'Ernennen', '', s0 ? '' : 'disabled')}`);
  if (t === 'stich') return leiste(`${kopf('Hauptmann', 'Hauptmann')}<p class="txt">${s0 ? `Du entscheidest gegen ${esc(nam(s0))}.` : 'Gleichstand! Deine Stimme entscheidet.'}</p>${gross('tu', 'hand', 'Entscheiden', '', s0 ? '' : 'disabled')}${gross('nix', 'x', 'Enthalten', 'leer')}`);
  if (p === 'nacht') {
    if (bin()) { const st = SCHRITTE.filter((s) => !s.nur1 || R.pub.round === 1).filter((s) => (R.cfg.rollen[s.r] || s.r === 'Werwolf')), X = R.sec || {}, st2 = [];
      if (X.love) st2.push(['#ff86bf', 'liebe', 'Verliebt', X.love.map(nam).join(' + ')]); if (X.seher) st2.push(['#b39bff', 'Seherin', 'Von der Seherin angesehen', `${nam(X.seher)}: ${ROLLEN[X.rollen[X.seher]]?.n || ''}`]); if (X.opfer) st2.push(['#ff6a5c', 'paw', 'Opfer', nam(X.opfer)]); if (X.gerettet) st2.push(['#46d18b', 'Hexe', 'Geheilt', nam(X.opfer)]); if (X.giftAn) st2.push(['#c56bf0', 'skull', 'Vergiftet', nam(X.giftAn)]); if (X.fertig?.hexe && !X.gerettet && !X.giftAn) st2.push(['#46d18b', 'Hexe', 'Hexe', 'nichts benutzt']);
      const fw = fertigWach(); return leiste(`${fw ? `<div class="kopf erl2" role="status">${ic('ok')}<h1>${FERTIG[fw]}</h1></div>` : kopf('moon', `Nacht ${R.pub.round}`)}<div class="schr">${st.map((s) => { const li = s.id === 'liebe', n = li ? 'Verliebte' : ROLLEN[s.r].n, da = R.sec && leuteFuer(s.id).length; return `<button type="button" data-a="schritt" data-v="${s.id}" style="--f:${li ? '#ff5d8f' : ROLLEN[s.r].f}" class="${R.sec?.step === s.id ? 'an' : ''} ${R.sec?.fertig?.[s.id] ? 'fertig' : ''} ${da ? '' : 'weg'}" title="${n}${da ? '' : li ? ' (Amor hat noch niemanden gewählt)' : ' (nicht mehr dabei)'}${R.sec?.fertig?.[s.id] ? ' (fertig)' : ''}" aria-label="${n} wecken${R.sec?.fertig?.[s.id] ? ', fertig' : ''}">${ic(li ? 'liebe' : s.r)}${R.sec?.fertig?.[s.id] ? `<i>${ic('ok')}</i>` : ''}</button>`; }).join('')}</div><div class="stand">${st2.map(([f, i, t2, n2]) => `<span style="--f:${f}" title="${t2}"${i === 'skull' ? ' class="gi"' : ''}>${ic(i)}${i === 'liebe' || i === 'paw' || i === 'Seherin' ? '' : `<b>${t2}:</b> `}${esc(n2)}</span>`).join('')}</div>${mikaus() ? '' : gross('leise', 'fluester', R.pub.leise ? 'Nur Wache hören dich' : 'Flüstern', R.pub.leise ? 'gruen' : 'leer', `aria-pressed="${!!R.pub.leise}" title="${R.pub.leise ? 'Wieder für alle sprechen' : 'Nur wer wach ist, hört dich'}"`)}${Object.keys(auf()).length ? gross('schlafen', 'eyex', 'Schlafen', fw ? 'jetzt' : '') + gross('morgen', 'sun', 'Morgen', 'leer') : gross('morgen', 'sun', 'Morgen')}`); }
    if (totNacht()) return ''; if (tt) return leiste(`${kopf('skull', 'Du bist tot')}<p class="txt">Nur andere Tote hören dich.</p>`);
    if (t === 'liebe') return leiste(`${kopf('liebe', 'Verliebt')}<p class="txt">Du bist verliebt in ${esc(nam(R.priv.love))}. Stirbt einer von euch, stirbt der andere auch.</p>${d.fertig ? `<div class="g beendet" role="status">${ic('ok')}<span>Gleich schlaft ihr wieder</span></div>` : gross('tu', 'ok', 'Verstanden')}`);
    if (d.fertig && t && t !== 'hexe') { const wer = { seherin: 'Seherin', amor: 'Amor', wolf: 'Werwolf', dieb: 'Dieb' }[t]; return leiste(`${kopf(wer, t === 'wolf' ? 'Werwölfe' : ROLLEN[wer].n)}<p class="txt">${d.seen ? `${esc(nam(d.seen.u))} ist ${{ Kein: 'kein Werwolf', Werwolf: 'ein Werwolf' }[d.seen.r] || ROLLEN[d.seen.r].n}.` : t === 'amor' && R.priv.paar ? `${esc(nam(R.priv.paar[0]))} und ${esc(nam(R.priv.paar[1]))} sind jetzt verliebt.` : t === 'wolf' && s0 ? `Opfer: ${esc(nam(s0))}.` : t === 'dieb' ? `Du bist jetzt ${ROLLEN[R.priv.role].n}.` : 'Fertig.'} Der Sprecher schickt dich gleich schlafen.</p>`); }
    if (t === 'seherin') return leiste(`${kopf('Seherin', 'Seherin')}<p class="txt">${R.cfg.nurwolf ? 'Tippe auf eine Karte. Du erfährst, ob es ein Werwolf ist.' : 'Tippe auf eine Karte.'}</p>`);
    if (t === 'amor') return leiste(`${kopf('Amor', 'Amor')}<p class="txt">${L.sel.length === 2 ? `${esc(nam(L.sel[0]))} und ${esc(nam(L.sel[1]))}` : 'Wähle zwei Verliebte.'}</p>${gross('tu', 'liebe', 'Verlieben', '', L.sel.length === 2 ? '' : 'disabled')}`);
    if (t === 'wolf') { return leiste(`${kopf('Werwolf', 'Werwölfe')}<p class="txt">${L.wnix ? 'Du enthältst dich. Tippe auf eine Karte, um doch zu wählen.' : L.wfest ? 'Warte auf die anderen Wölfe.' : s0 ? `Opfer: ${esc(nam(s0))}` : 'Wählt gemeinsam ein Opfer.'}</p><span class="kn" title="Ihr seht euch, hört euch aber nicht">${ic('cam')}${ic('micx')}</span>${gross('tu', 'paw', 'Fressen', 'rot', s0 ? '' : 'disabled')}${gross('wnix', L.wnix ? 'ok' : 'x', `Enthalten${enthAnz(Object.entries(d.st || {}).filter(([u, q]) => u !== ich && q === '-').length + (L.wnix ? 1 : 0))}`, L.wnix ? '' : 'leer')}`); }
    if (t === 'hexe') {
      const op = d.opfer, g = L.gift && s0; const fl = (a, an, ben, text, sperr) => `<button type="button" class="trank ${an ? 'an' : ''}" data-a="${a}" ${sperr ? 'disabled' : ''} aria-label="${ben ? `${text}: Trank zurückziehen` : text}">${flasche(a, 'fl')}<b class="anz">${+d[a] || 0}</b>${ben ? `<span class="zur">${ic('zur')}Zurückziehen</span>` : text}</button>`;
      const was = [L.heil && op ? `Du rettest ${esc(nam(op))}.` : '', g ? `${esc(nam(s0))} wird vergiftet.` : L.gift ? 'Wen vergiftest du? Tippe auf eine Karte.' : ''].filter(Boolean).join(' ');
      return leiste(`${kopf('Hexe', 'Hexe')}<div class="hexe"><div class="opf"><div class="karte ${op ? '' : 'aus'}">${op ? bild('back') + (L.heil ? '' : '<svg viewBox="0 0 200 290"><use href="#cut"/></svg>') : bild('back')}</div><span>${op ? esc(nam(op)) : 'Kein Opfer'}</span></div>${fl('heil', L.heil, L.heil, 'Heilen', !L.heil && !(d.heil && op))}${fl('gift', L.gift, g, 'Vergiften', !L.gift && !d.gift)}<p class="txt">${d.fertig ? `${was || 'Du benutzt keinen Trank.'} Bis du schläfst, kannst du es noch ändern.` : was || (op ? `Die Werwölfe wollen ${esc(nam(op))}.` : 'Heute Nacht gibt es kein Opfer.')}</p></div>${d.fertig ? `<div class="g beendet" role="status">${ic('ok')}<span>Aktion beendet</span></div>` : gross('tu', 'ok', 'Aktion beenden', '', L.gift && !s0 ? 'disabled' : '')}`);
    }
    if (t === 'dieb') { const zw = (d.mitte || []).every((x) => x === 'Werwolf'); return leiste(`${kopf('Dieb', 'Dieb')}<p class="txt">${L.pick >= 0 ? `Du wirst ${ROLLEN[d.mitte[L.pick]].n}.` : zw ? 'Zwei Werwölfe: Du musst eine Karte nehmen.' : 'Nimm eine Karte oder bleib Dieb.'}</p>${gross('tu', L.pick >= 0 ? 'cards' : 'ok', L.pick >= 0 ? 'Tauschen' : 'Behalten', '', zw && !(L.pick >= 0) ? 'disabled' : '')}`); }
    if (t === 'frei') return leiste(`${kopf('Seherin', 'Du bist wach')}<p class="txt">Der Sprecher hat dich geweckt.</p>`); return '';
  }
  // Tag
  const v = R.pub.vote, off = Object.entries(auf()).map(([u, x]) => `${esc(nam(u))}: ${{ jaeger: 'schießt', erbe: 'bestimmt Nachfolger', stich: 'entscheidet' }[x] || x}`).join(', '); const uhr = `<div class="uhr" id="uhr">${rest()}</div>`; const alleN = lebend().length, ab2 = Object.keys(R.votes).filter((u) => !tot()[u]).length;
  if (bin()) { const sg = stand();
    return leiste(`${kopf('sun', `Tag ${R.pub.round}`)}${uhr}${uhrKnoepfe()}<p class="txt">${off || (v?.open ? `${v.kind === 'cap' ? 'Hauptmann-Wahl' : 'Abstimmung'}: ${ab2} von ${alleN}, ${enthalten()} enthalten` : sg ? { dorf: 'Alle Werwölfe sind tot!', jaeger: 'Jäger, ein Dorfbewohner und der letzte Werwolf: Das Dorf gewinnt!', wolf: R.cfg.weiter ? 'Nur noch Werwölfe leben!' : 'Die Werwölfe haben die Mehrheit!', liebe: 'Nur das Liebespaar lebt noch!', niemand: 'Niemand lebt mehr.' }[sg] : '')}</p>${off ? '' : v?.open ? gross('zaehlen', 'ok', 'Auszählen') : sg ? gross('ende', 'Hauptmann', 'Spiel beenden', '', `data-v="${sg}"`) : `${R.cfg.rollen.Hauptmann && !R.pub.cap ? gross('wahlcap', 'Hauptmann', 'Hauptmann', 'leer') : ''}${gross('wahltag', 'hand', 'Abstimmen')}${gross('nacht', 'moon', 'Nacht', 'leer')}`}`); }
  const ohne = !!R.votes[ich] && istEnth(R.votes[ich]), meine = ohne ? null : R.votes[ich]; return leiste(`${kopf(tt ? 'skull' : 'sun', tt ? 'Du bist tot' : `Tag ${R.pub.round}`)}${uhr}<p class="txt">${tt ? `Nur andere Tote hören dich.${v?.open ? ` ${enthalten()} enthalten sich.`.replace(' 1 enthalten', ' 1 enthält') : ''}` : v?.open ? ohne ? 'Du enthältst dich. Tippe auf eine Karte, um doch zu wählen.' : (v.kind === 'cap' ? (meine ? `Deine Wahl: ${esc(nam(meine))}` : 'Wer soll Hauptmann werden?') : meine ? `Du verdächtigst ${esc(nam(meine))}.` : 'Wer ist ein Werwolf? Tippe auf eine Karte.') : R.pub.gewaehlt === R.pub.round + .5 ? 'Gleichstand. Der Hauptmann entscheidet.' : R.pub.gewaehlt === R.pub.round ? `Die Abstimmung ist vorbei.${auto() ? ' Gleich wird es Nacht.' : ''}` : 'Diskutiert, wer ein Werwolf ist.'}</p>${R.priv.love && !tt ? `<span class="lieb">${ic('liebe')}${esc(nam(R.priv.love))}</span>` : ''}${v?.open && !tt ? gross('enthalten', ohne ? 'ok' : 'x', `Enthalten${enthAnz(enthalten())}`, ohne ? '' : 'leer') : ''}${leitet() && auto() && !v?.open && !off && !R.sec?.regie?.tag && (!R.cfg.rollen.Hauptmann || R.pub.cap || R.sec?.regie?.cap) ? uhrKnoepfe() + gross('autowahl', 'hand', 'Jetzt abstimmen', 'leer') : ''}`);
}
// Kleines Mädchen: Von einem Wolf ohne Kamera leuchten zwei Buchstaben seines Namens, in der richtigen Reihenfolge. Erst sind sie nur unscharfe Flecken, damit man sieht, dass da etwas ist, dann werden sie langsam scharf. Es sind immer zwei und sie stehen an zufälligen Stellen,
// damit niemand sieht, wie lang der Name ist. Der erste Buchstabe des Namens ist nie dabei. Welche es sind, bleibt eine Nacht lang gleich, sonst hätte man den Namen durch mehrmaliges Blinzeln schnell zusammen.
const streu = (t) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ (h >>> 15)) >>> 0; };
function buchstaben(u) {
  const z = [...nam(u).toLowerCase()], w = (k, von, bis) => von + (streu(`${k}/${u}/${R.pub.round}/${R.pub.spiel}`) % 1000) / 1000 * (bis - von), frei = z.map((c, i) => i).filter((i) => /[\p{L}\p{N}]/u.test(z[i]) && (i || z.length < 3));
  const an = frei.sort((a, b) => w(a, 0, 1) - w(b, 0, 1)).slice(0, 2), spaet = w('zeit', 0, 1) < .5; // spaet: mal kommt der vordere zuerst, mal der hintere
  return `<div class="bs" aria-hidden="true">${an.sort((a, b) => a - b).map((i, n) => `<b style="left:${w(`x${n}`, n ? 60 : 16, n ? 80 : 38).toFixed(0)}%;top:${(w(`h${n}`, 0, 1) < .4 ? w(`y${n}`, 9, 20) : w(`y${n}`, 62, 78)).toFixed(0)}%;rotate:${w(`r${n}`, -16, 16).toFixed(0)}deg;--d:${(n === 1) === spaet ? 8 : 18}s">${esc(z[i])}</b>`).join('')}</div>`;
}
function mitteHtml() {
  if (!L.raum && L.oeffne) return `<div class="start auf"><h1>Werwölfe</h1><p class="oeffnet" role="status">Raum ${esc(L.code)} wird geöffnet …</p></div>`;
  if (!L.raum) return `<div class="start auf"><h1>Werwölfe</h1><div class="vor"><div class="qu">${bild('back')}<video id="vorschau" autoplay playsinline muted ${L.cam ? '' : 'hidden'}></video></div><div style="display:flex;flex-direction:column;gap:1rem">${schalter('mic', L.mic, 'Mikrofon')}${schalter('cam', L.cam, 'Kamera')}</div></div><button type="button" class="g kl2 mtest" data-a="mikro">${ic('pegel')}Mikrofon testen</button><label class="ein" title="Dein Name">${ic('user')}<span class="vs">Dein Name</span><input id="name" maxlength="14" placeholder="Dein Name" autocomplete="off"></label><label class="ein" title="Raum-Code">${ic('key')}<span class="vs">Raum-Code</span><input id="code" class="code" maxlength="5" placeholder="Code" autocomplete="off" spellcheck="false"></label><div class="start2">${gross('rein', 'go', L.laedt ? 'Moment …' : 'Beitreten', '', `style="flex:1" ${L.laedt ? 'disabled' : ''}`)}${gross('neuraum', konto.frei() ? 'plus' : 'schloss', 'Raum erstellen', 'leer', L.laedt ? 'disabled' : '')}</div></div><a class="ds" href="datenschutz.html" target="_blank" rel="noopener">Datenschutz</a>`;
  if (!R.pub || !R.cfg) return ''; const p = pp(), d = R.priv.data || {}, n = R.pub.news;
  if (p === 'lobby') return lobbyHtml();
  if (L.zeig && R.priv.role && !schlaeft()) return `<div class="news" data-a="zeig" style="cursor:pointer"><div class="nk farbe" style="--f:${ROLLEN[R.priv.role].f}"><div class="q"><div class="seite" style="border-color:var(--f)">${bild(R.priv.role)}</div></div><h2>${ROLLEN[R.priv.role].n}</h2></div></div>`;
  if (p === 'karte') { if (bin()) return ''; 
    const r = R.priv.role; if (!r) return ''; return `<svg class="strahl ${L.um ? 'an' : ''}" viewBox="-300 -300 600 600" aria-hidden="true"><g fill="${ROLLEN[r].f}" opacity=".3">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<path d="M0 0L-26 -300H26Z" transform="rotate(${a})"/>`).join('')}</g></svg><button type="button" class="gk auf ${L.um ? 'um' : ''}" data-a="um" aria-label="Karte umdrehen" style="--f:${ROLLEN[r].f}"><div class="dreh"><div class="seite">${bild('back')}</div><div class="seite hin">${bild(r)}</div></div></button><div class="unter">${L.um ? `<h1>${ROLLEN[r].n}</h1><p class="be">${erkl(r)}</p>` : `<div class="r" style="width:4.6rem;height:4.6rem">${ic('hand')}</div>`}</div>`; }
  if (p === 'morgen') return zielt() ? '' : morgenHtml(n);
  if (p === 'tag' && n && n.kind !== 'nacht' && Date.now() < L.newsBis) return newsHtml(n, '');
  if (schlaeft() && tisch()) return '';
  if (schlaeft()) return `<div class="schlaf auf">${ic('eyex').replace('"ic"', '"ic aug"')}<h1>Du schläfst</h1>${R.priv.love ? `<p class="lieb">${ic('liebe')}Du bist verliebt in ${esc(nam(R.priv.love))}.</p>` : ''}<div style="display:flex;gap:1.3rem">${ic('micx')}${ic('camx')}</div>${fluestert()}</div>`;
  if (wach() && R.priv.task === 'maedchen') return `${R.pub.leise ? `<div class="mleise">${fluestert()}</div>` : ''}<div class="packs" style="--gr:${Object.keys(d.pack || {}).length > 4 ? 9.4 : 13}rem">${Object.keys(d.pack || {}).map((u) => `<div class="sch" data-w="${u}"><svg class="au" viewBox="0 0 200 200"><path d="M62 88L94 100C86 112 66 108 62 88ZM138 88L106 100C114 112 134 108 138 88Z" fill="#ffdf4d"/></svg>${buchstaben(u)}</div>`).join('')}</div><div class="unter" style="z-index:9"><h1 style="font-size:2.8rem">Kleines Mädchen</h1><p style="font-size:1.3rem">${L.blinzel ? 'Schau genau hin, es wird langsam schärfer. Aber je länger du schaust, desto eher merken es die Wölfe.' : 'Blinzle vorsichtig, die Wölfe können es merken.'}</p>${gross('blinzel', L.blinzel ? 'eyex' : 'Seherin', L.blinzel ? 'Augen zu' : 'Blinzeln')}</div>`;
  if (wach() && R.priv.task === 'liebe') return `<div class="paar auf">${[ich, R.priv.love].map((u) => `<figure class="lp" data-w="${u}"><div class="lb">${bild('back')}</div><figcaption>${u === ich ? 'Du' : esc(nam(u))}</figcaption></figure>`).join(ic('liebe'))}</div>`;
  if (wach() && R.priv.task === 'dieb' && !d.fertig) return `<div class="zwei">${(d.mitte || []).map((r, i) => `<div class="${L.pick === i ? 'an' : ''}"><button type="button" class="karte" data-a="pick" data-v="${i}" style="--f:${ROLLEN[r].f}" aria-label="${ROLLEN[r].n} nehmen">${bild(r)}</button><h2>${ROLLEN[r].n}</h2></div>`).join('')}</div>`; return '';
}
const riesig = (n) => `<div style="color:var(--acc)">${ic(n).replace('"ic"', '"ic" style="width:9rem;height:9rem"')}</div>`;
// Morgen: Spieler warten, der Sprecher deckt die Toten in seiner Reihenfolge auf
function morgenHtml(n) {
  const t = Object.entries((bin() && R.sec?.tote) || {}); if (!bin()) return n?.offen ? `<div class="news">${riesig('sun')}<h1>Das Dorf erwacht</h1><p class="gr">Der Sprecher verkündet gleich, was passiert ist.</p></div>` : newsHtml(n, '');
  const j = H.jaegerZielt(); if (j) return `<div class="news">${riesig('Jaeger')}<h1>Der Jäger zielt</h1><p class="gr">${esc(nam(j))} ist gestorben und wählt, wen er mitnimmt. Das siehst nur du.</p>${gross('ohneschuss', 'x', 'Ohne Schuss weiter', 'leer')}</div>`;
  if (n?.schuss && L.schuss === n.id && t.length && Date.now() < L.newsBis) return newsHtml(n, '');
  if (n?.offen && !t.length) return `<div class="news"><h1>Niemand ist gestorben</h1><p class="gr">Das siehst bisher nur du.</p>${gross('zeigen', 'sun', 'Allen zeigen', '', 'data-u=""')}</div>`;
  if (!t.length) return newsHtml(n, gross('tag', 'sun', 'Tag beginnt', n?.schuss ? 'spaet' : ''));
  const warum = (x) => R.sec.giftAn === x ? ['skull', 'Vergiftet'] : R.sec.opfer === x && !R.sec.gerettet ? ['paw', 'Von Werwölfen getötet'] : ['liebe', 'Aus Liebe gestorben'], da = n?.liste || [];
  return `<div class="news"><h1>${da.length ? 'Wen zeigst du als Nächstes?' : t.length > 1 ? 'Wen zeigst du zuerst?' : 'Diesen Toten zeigen?'}</h1><div class="reihe">${t.map(([x, r]) => `<button type="button" class="nk farbe wahl" data-a="zeigen" data-u="${x}" title="${esc(nam(x))} allen zeigen"><div class="q"><div class="seite" style="border-color:${ROLLEN[r].f}">${bild(r)}</div></div><h2>${esc(nam(x))}</h2><p class="gr">${ic(warum(x)[0])}${warum(x)[1]}</p>${r === 'Jaeger' && R.sec.schuss ? `<p class="gr">${ic('Jaeger')}Schießt danach</p>` : ''}</button>`).join('')}</div><p class="gr">${da.length ? `Schon gezeigt: ${da.map((x) => esc(nam(x.u))).join(', ')}` : 'Karte antippen, dann sehen es alle.'}</p></div>`;
}
// Der Jäger zückt sein Gewehr und erschießt die gewählte Karte. Wer erst später dazukommt, sieht nur das Ergebnis.
const GEWEHR = '<svg class="flinte" viewBox="0 0 240 70" aria-hidden="true"><g stroke="#1b1036" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M6 40Q4 34 10 31L62 22L92 22L92 36L70 38Q60 40 54 46L22 62Q12 64 10 54Z" fill="#8a4a24"/><path d="M12 38L58 29" stroke="#c07a44" fill="none"/><path d="M88 20H232V28H88Z" fill="#aab4c8"/><path d="M96 28H176Q180 28 178 33L174 37H96Z" fill="#a45c2e"/><path d="M80 17H118V31H80Z" fill="#6d7894"/><path d="M84 17L78 7L88 8L93 17Z" fill="#aab4c8"/><path d="M84 36Q84 48 96 47Q104 46 102 36" fill="none"/><path d="M92 36L95 42" fill="none"/><path d="M222 20V14H228V20" fill="#6d7894"/></g></svg>';
const LOCH = '<svg class="loch" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 50L22 20L30 12M50 50L84 28M50 50L90 66L97 60M50 50L58 92M50 50L30 82L20 84M50 50L6 52M50 50L56 8" fill="none" stroke="#1b1036" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M50 36L55 42L63 40L61 48L67 54L59 57L57 65L50 60L42 64L42 56L34 52L41 47L39 39L46 42Z" fill="#fbf3d6" stroke="#1b1036" stroke-width="2"/><circle cx="50.5" cy="50" r="7" fill="#1b1036"/></svg>';
const nkarte = (u, r, kl, dazu = '') => `<div class="nk ${kl}"><div class="q"><div class="dreh"><div class="seite">${bild('back')}</div><div class="seite hin">${bild(r)}</div></div>${dazu}</div><h2>${esc(nam(u))}</h2><p class="rnam">${ROLLEN[r].n}</p></div>`;
function schussHtml(n, k) {
  const { von, u } = n.schuss, l = n.liste || [], nachts = n.kind === 'nacht', r = l.find((x) => x.u === u)?.r; if (!r) return ''; const rest = l.filter((x) => x.u !== u && x.u !== von);
  return `<div class="news knall ${L.schuss === n.id ? '' : 'steht2'}"><h1>${nachts ? 'In der Nacht gestorben' : 'Der Jäger schießt'}</h1><div class="reihe"><div class="duell">${nkarte(von, 'Jaeger', 'jag')}${nkarte(u, r, 'opf2', LOCH)}${GEWEHR}<i class="blitz"></i><i class="rauch"></i><i class="rauch r2"></i></div>${nachts ? '' : rest.map((x) => nkarte(x.u, x.r, 'nach')).join('')}</div>${nachts && rest.length ? `<p class="gr">Schon gezeigt: ${rest.map((x) => esc(nam(x.u))).join(', ')}</p>` : ''}${k}</div>`;
}
function newsHtml(n, k) { if (n?.schuss) return schussHtml(n, k); const l = n?.liste || []; const cap = n?.kind === 'cap'; return `<div class="news">${l.length ? `<h1>${cap ? 'Neuer Hauptmann' : n.kind === 'fort' ? 'Hat das Dorf verlassen' : n.kind === 'nacht' ? 'In der Nacht gestorben' : 'Das Dorf hat entschieden'}</h1><div class="reihe">${l.map((x, i) => `<div class="nk ${cap ? 'farbe' : ''} ${n.kind === 'nacht' && i < l.length - 1 ? 'alt' : ''}"><div class="q"><div class="dreh"><div class="seite">${bild('back')}</div><div class="seite hin">${bild(x.r)}</div></div></div><h2>${esc(nam(x.u))}</h2><p style="font-size:1.4rem;font-weight:700">${ROLLEN[x.r].n}</p></div>`).join('')}</div>` : `${riesig('sun')}<h1>Niemand ist gestorben</h1>`}${k}</div>`; }
function lobbyHtml() {
  const c = R.cfg, sp = spieler().filter(online).length, kl = kartenListe(c, sp), h = leitet(), dis = h ? '' : 'disabled';
  const rl = ['Seherin', 'Hexe', 'Jaeger', 'Amor', 'Maedchen', 'Dieb', 'Hauptmann'];
  if (L.einst) {
    // Einstellungen zum Aufklappen: Jede Zeile zeigt schon zugeklappt, was eingestellt ist
    const eins = (n, a, b) => `${n} ${n === 1 ? a : b}`, m = c.min ?? 5, heil = c.heil ?? 1, gift = c.gift ?? 1, son = rl.filter((r) => c.rollen[r]).length;
    const sw = (a, an, t, hint) => `<div class="ez"><div><b>${t}</b><span>${hint}</span></div><button type="button" class="sw ${an ? 'an' : ''}" data-a="${a}" ${dis} aria-pressed="${!!an}" aria-label="${t} ${an ? 'ausschalten' : 'einschalten'}"><i></i></button></div>`;
    const za = (a, w, t, hint) => `<div class="ez"><div><b>${t}</b><span>${hint}</span></div><span class="zahl">${h ? knopf(`${a}-`, 'minus', `Weniger: ${t}`) : ''}<b>${w}</b>${h ? knopf(`${a}+`, 'plus', `Mehr: ${t}`) : ''}</span></div>`;
    const karten = `<div class="ek">${rl.map((r) => `<button type="button" class="${c.rollen[r] ? 'an' : ''}" data-a="rolle" data-v="${r}" ${dis} aria-pressed="${!!c.rollen[r]}"><span class="karte ${c.rollen[r] ? '' : 'aus'}" style="--f:${ROLLEN[r].f}">${bild(r)}</span>${r === 'Maedchen' ? 'Mädchen' : ROLLEN[r].n}</button>`).join('')}</div>`;
    // Jede Kategorie hat ihr eigenes Symbol in eigener Farbe, ohne Kartenbild dahinter: [Name im System, Symbol, Farbe, Titel, Kurzfassung, Inhalt]
    const gr = [
      ['rollen', 'cards', '#fbf3d6', 'Rollen', `${eins(c.woelfe, 'Werwolf', 'Werwölfe')}, ${eins(son, 'Sonderrolle', 'Sonderrollen')}`, karten + za('w', c.woelfe, 'Werwölfe', kl.dorf < 0 ? 'Zu viele Rollen für so wenige Spieler' : `Dazu ${eins(kl.dorf, 'Dorfbewohner', 'Dorfbewohner')}`)],
      ['sprecher', 'set', '#ffb7a0', 'Allgemein', `${c.auto ? 'Automatischer Sprecher' : h ? 'Du bist der Sprecher' : esc(nam(R.host))}${c.tisch ? ', Glühwürmchen' : ''}${c.mikaus ? ', Mikrofone aus' : ''}${c.einton ? ', Ton aus einem Gerät' : ''}`, sw('autoum', c.auto, 'Automatischer Sprecher', 'Eine Stimme leitet, alle spielen mit') + sw('tischum', c.tisch, 'Glühwürmchen aktivieren', 'Minispiel, während man schläft') + sw('mikaus', c.mikaus, 'Mikrofone für alle aus', 'Niemand hört die anderen über das Spiel') + sw('einton', c.einton, 'Ton nur aus einem Gerät', 'Gut, wenn ihr zusammensitzt')],
      ...(c.rollen.Seherin ? [['seherin', 'Seherin', '#b39bff', 'Seherin', c.nurwolf ? 'Erfährt nur, ob Werwolf oder nicht' : 'Sieht die ganze Karte', sw('nurwolf', c.nurwolf, 'Nur Werwolf oder nicht', c.nurwolf ? 'Sie erfährt nicht, welche Rolle es ist' : 'Gerade sieht sie die ganze Karte')]] : []),
      ...(c.rollen.Hexe ? [['hexe', 'Hexe', '#46d18b', 'Hexe', `${eins(heil, 'Heiltrank', 'Heiltränke')}, ${eins(gift, 'Gifttrank', 'Gifttränke')}`, za('heil', heil, 'Heiltränke', 'So oft kann sie retten') + za('gift', gift, 'Gifttränke', 'So oft kann sie vergiften') + sw('hexlaut', c.hexlaut, 'Sound verrät Trank', 'Alle hören, welcher Trank es war')]] : []),
      ['woelfe', 'Werwolf', '#ff6a5c', 'Werwölfe', c.chat ? `Chat an, ${eins(c.mm, 'Nachricht', 'Nachrichten')} mit ${c.mc} Zeichen` : 'Chat aus', sw('chatum', c.chat, 'Wolf-Chat', 'Werwölfe schreiben sich nachts') + (c.chat ? za('mm', c.mm, 'Nachrichten', 'Pro Wolf und Nacht') + za('mc', c.mc, 'Zeichen', 'Pro Nachricht') : '')],
      ['tag', 'sun', '#ffd24a', 'Tag', `${m ? eins(m, 'Minute', 'Minuten') : 'Ohne Zeitlimit'}, Kamera ${c.tag ? 'erlaubt' : 'aus'}`, (m ? za('min', m, 'Besprechung', 'Minuten bis zur Nacht, am Ende wird abgestimmt') : '') + sw('unend', !m, 'Ohne Zeitlimit', 'Reden, so lange ihr wollt') + sw('tagum', c.tag, 'Kamera am Tag', 'Spieler dürfen sich zeigen')],
      ['ende', 'pokal', '#7cc4ff', 'Spielende', `${c.weiter ? 'Bei Überzahl geht es weiter' : 'Wölfe gewinnen bei Überzahl'}${c.jsieg ? ', Jäger rettet das Dorf' : ''}`, sw('weiter', c.weiter, 'Bei Überzahl weiterspielen', c.weiter ? 'Das Spiel läuft weiter' : 'Wölfe gewinnen sofort') + sw('jsieg', c.jsieg, 'Jäger rettet das Dorf', c.rollen.Jaeger ? 'Sind nur noch Jäger, ein Dorfbewohner und ein Werwolf übrig, gewinnt das Dorf' : 'Wirkt nur, wenn der Jäger dabei ist')],
    ];
    return `<div class="lob pan auf einst"><div class="lk"><h1>Einstellungen</h1></div>
${gr.map(([k, b, f, t, kurz, inhalt]) => { const auf = L.auf === k; return `<div class="eg ${auf ? 'offen' : ''}"><button type="button" class="eh" data-a="aufk" data-v="${k}" aria-expanded="${auf}"><span class="eb" style="color:${f}">${ic(b)}</span><span class="et"><b>${t}</b><span>${kurz}</span></span>${ic('ab')}</button>${auf ? `<div class="ei">${inhalt}</div>` : ''}</div>`; }).join('')}
<div class="fuss"><p style="flex:1;font-weight:700">${h ? '' : `Nur ${c.auto ? esc(nam(R.host)) : 'der Sprecher'} kann etwas ändern.`}</p>${gross('einst', 'ok', 'Fertig')}</div></div>`;
  }
  // Übersicht nach denselben Themen wie in den Einstellungen: [Symbol, Farbe, Titel, Zeilen aus Symbol, Text und Erklärung], zwei Spalten
  const an = [['Werwolf', c.woelfe], ['Dorfbewohner', Math.max(0, kl.dorf)], ...rl.filter((x) => c.rollen[x]).map((x) => [x, 0])], mz = (n, a, b) => `${n} ${n === 1 ? a : b}`, m = c.min ?? 5;
  const themen = [[
    ['set', '#ffb7a0', 'Allgemein', [[ic('horn'), c.auto ? 'Automatischer Sprecher' : `Sprecher: ${esc(nam(R.host))}`, c.auto ? 'Eine Stimme leitet das Spiel' : 'Leitet das Spiel'], c.mikaus ? [ic('micx'), 'Mikrofone aus', 'Mikrofone sind für alle aus'] : [ic('mic'), 'Mikrofone an', 'Ihr hört euch über das Spiel'], c.einton && [ic('snd'), 'Ton aus einem Gerät', 'Musik, Geräusche und Sprecher kommen nur aus dem Gerät des Raum-Erstellers']]],
    ['moon', '#b39bff', 'Nacht', [[ic('gw'), c.tisch ? 'Glühwürmchen an' : 'Glühwürmchen aus', 'Minispiel, während man schläft'], [ic(c.chat ? 'chat' : 'chatx'), c.chat ? `Wolf-Chat: ${mz(c.mm, 'Nachricht', 'Nachrichten')}` : 'Wolf-Chat aus', c.chat ? `Jeder Wolf darf pro Nacht ${mz(c.mm, 'Nachricht', 'Nachrichten')} mit ${c.mc} Zeichen schreiben` : 'Werwölfe können sich nicht schreiben']]],
  ], [
    ['sun', '#ffd24a', 'Tag', [[ic('time'), m ? mz(m, 'Minute', 'Minuten') : 'Ohne Zeitlimit', 'Besprechung'], [ic(c.tag ? 'cam' : 'camx'), c.tag ? 'Kamera erlaubt' : 'Kamera aus', 'Kamera am Tag']]],
    ['cards', '#7fe0ae', 'Regeln', [c.rollen.Hexe && [ic('Hexe'), `Hexe: ${c.heil ?? 1} Heil, ${c.gift ?? 1} Gift`, 'So oft kann die Hexe heilen und vergiften'], c.rollen.Seherin && [ic('Seherin'), c.nurwolf ? 'Seherin: Wolf oder nicht' : 'Seherin: ganze Karte', 'Was die Seherin erfährt'], c.jsieg && c.rollen.Jaeger && [ic('Jaeger'), 'Jäger rettet das Dorf', 'Sind nur noch Jäger, ein Dorfbewohner und ein Werwolf übrig, gewinnt das Dorf'], [ic('pokal'), c.weiter ? 'Überzahl: geht weiter' : 'Überzahl: Wölfe siegen', c.weiter ? 'Sind die Wölfe in der Überzahl, geht das Spiel weiter' : 'Sind die Wölfe in der Überzahl, gewinnen sie sofort']]],
  ]];
  return `<div class="lob pan auf"><div class="lk"><h1>Übersicht</h1>${knopf('einst', 'rad', 'Einstellungen für die Runde')}</div>
<div class="dabei ${an.length > 7 ? 'viel' : ''}">${an.map(([x, w]) => `<div><div class="karte" style="--f:${ROLLEN[x].f}">${bild(x)}${w || x === 'Dorfbewohner' ? `<b>${w}</b>` : ''}</div>${x === 'Maedchen' ? 'Mädchen' : ROLLEN[x].n}</div>`).join('')}</div>
<div class="themen">${themen.map((sp2) => `<div>${sp2.map(([i, f, t, z]) => `<section style="--f:${f}"><h2>${ic(i)}${t}</h2>${z.filter(Boolean).map(([b, x, info]) => `<p title="${info}">${b}<span>${x}</span></p>`).join('')}</section>`).join('')}</div>`).join('')}</div>
${rangHtml(false)}${c.tisch && !konto.profil() ? `<div class="ohnedc">${ic('gw')}<p>Dein Discord ist nicht verknüpft. Deine Glühwürmchen kommen nicht in die Bestenliste.</p></div>` : ''}
${h && (bots().length || sp < 5) ? `<div class="kas">${ic('dice')}<b>Testspieler</b><span class="zahl">${knopf('bot-', 'minus', 'Testspieler weniger', '', bots().length ? '' : 'disabled')}<b>${bots().length}</b>${knopf('bot+', 'plus', 'Testspieler mehr')}</span>${bots().length ? '<span>Spieler antippen = Rolle geben</span>' : gross('testrunde', 'dice', 'Testrunde', 'kl2')}</div>` : ''}
<div class="fuss">${h ? `<p style="flex:1;font-weight:700">${kl.ok ? (c.auto ? 'Du spielst mit. Der Sprecher läuft automatisch.' : 'Du bist der Sprecher.') : sp < 3 ? (c.auto ? 'Ihr braucht mindestens 3 Spieler.' : 'Mindestens 3 Spieler und du als Sprecher.') : kl.dorf < 0 ? 'Zu viele Rollen für so wenige Spieler.' : 'Zu viele Werwölfe.'}</p>${gross('start', 'cards', 'Start', kl.ok ? '' : 'leer')}` : `<p style="flex:1;font-weight:700">${c.auto ? 'Der Sprecher läuft automatisch.' : `Sprecher ist ${esc(nam(R.host))}.`} Gleich geht es los.</p>`}</div></div><button type="button" class="buckel" data-a="lobzu">${ic('ab')}</button>`;
}
let chatDa = false;
function chatMalen() {
  const el = $('#chat'), z = !!L.raum && R.cfg?.chat && pp() === 'nacht' && !tot()[ich] && ((R.priv.task === 'wolf') || (bin() && R.sec?.step === 'wolf')); el.hidden = !z; if (!z) { chatDa = false; el.innerHTML = ''; return; }
  if (!chatDa) { chatDa = true; el.className = `pan auf${bin() ? ' nur' : ''}`; el.innerHTML = `<div class="kf">${ic('chat')}<span>Wolf-Chat</span><span class="z"></span></div><div class="ms"></div>${bin() ? '' : `<form><label class="vs" for="wt">Nachricht</label><input id="wt" autocomplete="off" placeholder="Nachricht"><button class="r" title="Senden" aria-label="Senden">${ic('send')}</button></form><div class="fu"><span>${ic('chat')}<i class="rn" style="font-style:normal"></i></span><span>${ic('abc')}<i class="rz" style="font-style:normal"></i></span></div>`}`; el.querySelector('form')?.addEventListener('submit', (e) => { e.preventDefault(); chatSenden(); }); el.querySelector('input')?.addEventListener('input', chatMalen); }
  const r = R.wchat['r' + R.pub.round] || {}; const ms = Object.entries(r).flatMap(([u, m]) => Object.values(m).map((x) => ({ u, ...x }))).sort((a, b) => a.t - b.t); const box = el.querySelector('.ms'), h = ms.map((m) => `<div class="${m.u === ich ? 'i' : ''}"><b>${esc(nam(m.u))}</b>${esc(m.x)}</div>`).join(''); if (box._h !== h) { box._h = h; box.innerHTML = h; box.scrollTop = 1e6; }
  if (bin()) return; const n = Object.keys(r[ich] || {}).length, i = el.querySelector('input'), rest2 = Math.max(0, R.cfg.mm - n); i.maxLength = R.cfg.mc; i.disabled = !rest2; i.placeholder = rest2 ? 'Nachricht' : 'Limit erreicht'; el.querySelector('.rn').textContent = `noch ${rest2}`; el.querySelector('.rz').textContent = `${i.value.length} / ${R.cfg.mc}`;
}
function chatSenden() { const i = $('#wt'), t = i.value.trim().slice(0, R.cfg.mc); if (!t) return; const n = Object.keys(R.wchat['r' + R.pub.round]?.[ich] || {}).length; if (n >= R.cfg.mm) return; i.value = ''; fb.set(pfad(`wchat/r${R.pub.round}/${ich}/m${n}`), { i: n, x: t, t: fb.serverTimestamp() }).catch(() => melde('Nachricht wurde nicht gesendet.')); }
// Oben rechts in der Lobby: Raum-Code, Spielerzahl und QR-Code. Die Übersicht darunter lässt sich nach rechts aus dem Bild schieben.
function eckeMalen() {
  const da = !!L.raum && !!R.pub && !!R.cfg && phase() === 'lobby', zu = da && L.lobzu && !L.einst, b = $('.buckel'); document.documentElement.classList.toggle('lobzu', zu);
  setz($('#ecke'), da ? `<button type="button" class="sch2" data-a="codezu" aria-expanded="${!L.codezu}" title="${L.codezu ? 'Raum-Code zeigen' : 'Raum-Code verstecken'}" aria-label="${L.codezu ? 'Raum-Code zeigen' : 'Raum-Code verstecken'}">${ic('key')}</button>${L.codezu ? '' : `<b id="raumcode" title="Raum-Code">${L.raum}</b>`}<span class="lz" title="Spieler">${ic('users')}${spieler().length}/${MAX}</span>${knopf('qr', 'qr', 'QR-Code und Link zum Mitspielen')}` : '');
  if (da) document.documentElement.style.setProperty('--ecke', `${($('#ecke').offsetWidth / parseFloat(getComputedStyle(document.documentElement).fontSize)).toFixed(1)}rem`);
  if (b) { const t = zu ? 'Übersicht zeigen' : 'Übersicht wegschieben'; b.title = t; b.setAttribute('aria-label', t); b.setAttribute('aria-expanded', !zu); }
}
function malen() {
  konto.malen();
  document.documentElement.classList.toggle('lobby', !!L.raum && phase() === 'lobby'); const wh = wegHtml(); setz($('#weg'), wh); document.documentElement.classList.toggle('ut', !!wh || (!!L.raum && auto() && phase() !== 'lobby')); /* ut = Platz für Untertitel frei halten */ document.body.classList.toggle('tag', !!L.raum && ['morgen', 'tag', 'ende'].includes(pp()));
  const alt = { n: $('#name') === document.activeElement, c: $('#code') === document.activeElement }; const m = $('#mitte'), h = mitteHtml(); const gl = m._h === h; if (!gl) { const lo = m.querySelector('.lob'), ho = lo?.scrollTop, eo = lo?.classList.contains('einst'); queueMicrotask(() => { const l2 = m.querySelector('.lob'); if (ho && l2 && l2.classList.contains('einst') === eo) l2.scrollTop = ho; }); const klassen = m._art; m._art = (h.match(/class="([a-z]+)/) || [])[1]; setz(m, h); eckeMalen(); if (klassen === m._art) m.querySelectorAll('.auf').forEach((x) => x.classList.remove('auf')); }
  eckeMalen(); gastMalen(); if (!L.raum && !L.oeffne) { const n = $('#name'), c = $('#code'); if (n.value !== L.name) n.value = L.name; if (c.value !== L.code) c.value = L.code; if (!gl) { if (alt.n) n.focus(); if (alt.c) c.focus(); } const v = $('#vorschau'); if (v && v.srcObject !== medien.eigen) v.srcObject = medien.eigen || null; }
  const le = $('#leiste'), lh = L.ziel && L.phase ? le._h : leisteHtml().replace(/(id="uhr">)[^<]*/, '$1'); /* während des Kartenwechsels bleibt die alte Leiste stehen */ if (le._h !== lh) { const erst = !le._h; setz(le, lh); if (!erst) le.firstElementChild?.style.setProperty('animation', 'none'); } uhrMalen(); chatMalen(); kachelnMalen(); punkteMelden(); punkteMalen();
  const li = $('#lider'), g = wach() && R.priv.task === 'maedchen'; li.className = schlaeft() ? (tisch() ? '' : 'zu') : g ? (L.blinzel ? 'zu' : 'zu ganz') : '';
  { const pk = $('.packs'); if (pk && !pk._da) { pk._da = true; pk.style.setProperty('--seit', L.blinzel ? `${(Date.now() - L.blSeit) / 1000}s` : '0s'); } pk?.classList.toggle('auf2', !!L.blinzel); }
  // Kamerabilder außerhalb der Kacheln: Wölfe beim Blinzeln und das Liebespaar
  document.querySelectorAll('.sch,.lp').forEach((x) => { const u = x.dataset.w, s = u === ich ? medien.eigen : stroeme.get(u), an = !!s?.getVideoTracks().length && (u === ich ? L.cam : !!R.players[u]?.cam); let v = x.querySelector('video'); if (!an) { v?.remove(); x.classList.remove('mitbild'); return; } if (!v) { v = document.createElement('video'); v.autoplay = true; v.muted = true; v.playsInline = true; const da = () => x.classList.toggle('mitbild', v.isConnected && v.videoWidth > 0); v.addEventListener('playing', da); v.addEventListener('resize', da); (x.querySelector('.lb') || x).append(v); } if (v.srcObject !== s) { v.srcObject = s; v.play().catch(() => {}); } });
  { const o = [$('.kbox')?.scrollTop, $('.pins')?.scrollLeft]; setz($('#pult'), pultHtml()); if (o[0] && $('.kbox')) $('.kbox').scrollTop = o[0]; if (o[1] && $('.pins')) $('.pins').scrollLeft = o[1]; } setz($('#oben'), `${L.raum ? knopf('raus', 'leave', 'Raum verlassen') : ''}${ohneKarte() ? eigeneKn() : ''}${!L.gast && !L.oeffne ? `<button type="button" class="r" data-a="hilfe" title="Rollen erklärt" aria-label="Rollen erklärt"><b style="font-size:1.9rem;line-height:1">?</b></button>` : ''}${knopf('geraete', 'set', 'Mikrofon und Kamera auswählen')}${inLobby() ? `<button type="button" class="r ${wartet() ? 'an' : ''}" data-a="gwwarten" aria-pressed="${wartet()}" title="Glühwürmchen fangen, bis es losgeht" aria-label="Glühwürmchen fangen, bis es losgeht">${ic('gw')}</button>` : ''}`);
}
function uhrMalen() { if (L.ziel && L.phase) return; const f = $('#frist'); if (f && R.pub) { const s = Math.max(0, Math.ceil(((R.pub.frist || 0) - jetzt()) / 1000)), t = minuten(s); if (f.textContent !== t) f.textContent = t; f.classList.toggle('knapp', s < 15); } const u = $('#uhr'); if (!u || !R.pub) return; const t = rest(); if (u.textContent !== t) u.textContent = t; u.classList.toggle('knapp', !R.pub.tAb && (R.pub.tEnd || 0) - (R.pub.tHalt || jetzt()) < 30000); u.classList.toggle('steht', !!R.pub.tHalt); }
setInterval(uhrMalen, 500); // Wer redet gerade? Der Rand der Karte leuchtet, und unten links steht der Name. Gezeigt wird nur, wen man in diesem Moment auch hören darf, sonst würde es nachts verraten, wer wach ist.
const redeZeit = new Map();
function redenMalen() {
  if (netz && !mikaus()) netz.messen(); const box = $('#redet'), n = Date.now(), p = netz && R.pub ? lage() : null, da = (u) => !!p && !!R.players[u]?.mic && !mikaus() && darfEmpfangen(p, ich, u).ton;
  for (const [u, k] of kach) { const l = u !== ich && da(u) && netz.laut(u) > 0.015; k.el.classList.toggle('redet', l); if (l) redeZeit.set(u, n); }
  for (const [u, t] of redeZeit) if (n - t > 1100 || !da(u)) redeZeit.delete(u); // kurze Pausen beim Sprechen lassen den Namen stehen
  const dran = [...redeZeit.keys()].slice(0, 5); for (const e of [...box.children]) if (!dran.includes(e.dataset.u)) e.remove();
  for (const u of dran) { let e = [...box.children].find((x) => x.dataset.u === u); if (!e) { e = document.createElement('div'); e.dataset.u = u; e.innerHTML = `${ic('snd')}<span></span>`; box.append(e); } const s = e.querySelector('span'); if (s.textContent !== nam(u)) s.textContent = nam(u); }
}
setInterval(redenMalen, 300); setInterval(() => { if (R.priv.data?.blick || (R.pub && phase() === 'tag' && Object.values(R.players).some((q) => q.on === false))) malen(); }, 2000);

// Auswahl eines Geräts: [alle Geräte, Art, gewähltes, Wort für Geräte ohne Namen]
const geraete = async () => { try { return await navigator.mediaDevices.enumerateDevices(); } catch { return []; } }, wahlListe = (g, art, da, wort) => g.filter((x) => x.kind === art).map((x, i) => `<option value="${esc(x.deviceId)}" ${x.deviceId === da ? 'selected' : ''}>${esc(x.label || `${wort} ${i + 1}`)}</option>`).join('') || '<option value="">Keins gefunden</option>';
// ---------- Klicks
const hexe = (ok = false) => tue({ n: Date.now(), ok, heil: !!L.heil, gift: (L.gift && L.sel[0]) || null });
const tue = (x) => fb.set(pfad(`act/${ich}`), { task: R.priv.task, ...x }).catch(() => melde('Das hat nicht geklappt.'));
const einladung = () => `${location.origin.replace('//www.', '//')}${location.pathname}#${L.raum}`;
const K = {
  mic: micUm, cam: camUm, rein() { K.zu(); return rein(false); }, async neuraum() {
    if (L.laedt) return; K.zu(); L.laedt = true; malen(); let ok = null; try { ok = await konto.darf(); } catch (e) { console.warn(e.code || e.message); melde(meldung(e)); } L.laedt = false; malen(); if (ok) await rein(true); else if (ok === false) konto.freigabe();
  },
  raus() {
    const z = leitet() && nachfolger(), r = laeuft(); dialog(`<h1>Raum verlassen?</h1><p>${z ? `Die anderen können ohne dich weiterspielen. Dann leitet ${esc(nam(z))} den Raum${r && bin() ? ', und der automatische Sprecher macht weiter' : ''}.${r ? ` Mit dem Code kommst du zurück${auto() || bin() ? ', aber beeil dich: Nach 45 Sekunden scheidest du aus' : ''}.` : ''}` : leitet() ? 'Der Raum wird geschlossen.' : r ? `Mit dem Code kommst du zurück und spielst mit deiner Karte weiter.${auto() ? ' Aber beeil dich: Nach 45 Sekunden scheidest du aus.' : ''}` : 'Mit dem Code kannst du wieder beitreten.'}</p><div class="kn">${z ? gross('rausja', 'leave', 'Nur ich gehe', '', 'data-v="offen"') + gross('rausja', 'x', 'Raum schließen', 'rot') : gross('rausja', 'leave', leitet() ? 'Schließen' : 'Verlassen', 'rot')}${gross('zu', 'zur', 'Bleiben', 'leer')}</div>`);
  }, rausja(e) { K.zu(); verlassen(e.v === 'offen'); }, uebernehmen, async mikro() { dialog(`<h1>Mikrofon testen</h1><div id="mpegel" role="img" aria-label="Lautstärke deines Mikrofons">${ic('mic')}<span><i></i></span></div><p id="mtext" role="status">Mikrofon wird geöffnet …</p><label>Mikrofon<select id="dprobe"></select></label><div class="kn"><button type="button" class="g" id="maufn" data-a="mikaufn" disabled>${ic('mic')}Aufnehmen und anhören</button>${gross('zu', 'ok', 'Fertig', 'leer')}</div>`); await probeStart(); const g = await geraete(), s = $('#dprobe'); if (s) s.innerHTML = wahlListe(g, 'audioinput', probe?.spur?.getSettings().deviceId, 'Mikrofon'); },
  mikaufn: probeAufnahme, zu(e) { probeEnde(); konto.zugemacht(); beste.zugemacht(); warteAb?.(); warteAb = null; $('#dialog').hidden = true; if (L.gast && !L.laedt) raus(); /* Frage nach dem Namen abgebrochen: zurück zur Startseite */ if (e?.u === 'einst') L.einst = true; },
  async geraete() { const g = await geraete(); dialog(`<h1>Einstellungen</h1>${[['Gesamtlautstärke', 'vola', 100, klang.volA * 100], ['Musik', 'vol', 60, klang.vol * 100], ['Geräusche', 'volg', 150, klang.volG * 100], ['Sprecher-Stimme', 'vols', 150, klang.volS * 100]].map(([t, i, m, w]) => `<label class="reg">${stummKn(w > 0, t)}<span>${t}</span><input type="range" id="d${i}" data-m="${m}" min="0" max="${m}" value="${Math.round(w)}"><b>${Math.round(w / m * 100)}</b></label>`).join('')}<div class="stw" role="group" aria-label="Sprecher oder Sprecherin"><span>${sprecherKarte()}</span><div>${[['mann', 'Sprecher'], ['frau', 'Sprecherin']].map(([v, t]) => `<button type="button" data-a="stimmwahl" data-v="${v}" aria-pressed="${frau() === (v === 'frau')}" title="${t}" aria-label="${t}">${bild(t)}</button>`).join('')}</div></div><p class="matt" id="dfrau" ${!frau() || frauFertig() ? 'hidden' : ''}>${Object.keys(FRAU).length ? 'Die Sprecherin hat noch nicht alles aufgenommen. Den Rest spricht die männliche Stimme.' : 'Die Sprecherin ist noch nicht aufgenommen. Bis dahin hörst du die männliche Stimme.'}</p>${(() => { const l = L.raum ? Object.keys(R.players).filter((u) => kannVol(u) && online(u)) : []; return l.length ? `<details class="falt"><summary>${ic('users')}<span>Stimmen der Mitspieler</span>${ic('ab')}</summary><div>${l.map((u) => stimmRegler(u, esc(nam(u)))).join('')}</div></details>` : ''; })()}<label>Mikrofon<select id="dton">${wahlListe(g, 'audioinput', medien.ton?.getSettings().deviceId || medien.tonId, 'Mikrofon')}</select></label><button type="button" class="g kl2" data-a="mikro" style="align-self:flex-start">${ic('pegel')}Mikrofon testen</button><label>Kamera<select id="dbild">${wahlListe(g, 'videoinput', medien.bild?.getSettings().deviceId, 'Kamera')}</select></label><label class="hak"><input type="checkbox" id="dregen" ${regenAn() ? 'checked' : ''}> Karten-Animation beim Wechsel (aus, falls es bei dir ruckelt)</label><div class="kn">${gross('zu', 'ok', 'Fertig')}</div>`); },
  name() { if (!L.raum || phase() !== 'lobby') return; dialog(`<h1>Dein Name</h1><label class="ein">${ic('user')}<span class="vs">Dein Name</span><input id="neuname" maxlength="14" value="${esc(nam(ich))}" autocomplete="off"></label><p id="nfehler" role="alert"></p><div class="kn">${gross('nameja', 'ok', 'Speichern')}${gross('zu', 'x', 'Abbrechen', 'leer')}</div>`); $('#neuname').focus(); $('#neuname').select(); },
  nameja() {
    const i = $('#neuname'), n = sauber(i?.value), f = nameFehler(n); if (!L.raum || phase() !== 'lobby') { K.zu(); melde('Die Runde läuft schon.'); return; } if (f) { $('#nfehler').textContent = f; i.focus(); return; }
    L.name = n; lager.s('name', n); fb.update(pfad(`players/${ich}`), { name: n }).catch(() => melde('Dein Name wurde nicht gespeichert.')); K.zu();
  },
hilfe(e) {
    // In einer Runde zuerst die eigene Rolle und nur, was mitspielt. Auf der Startseite und in der Lobby alle Rollen.
    const runde = L.raum && R.cfg && phase() !== 'lobby', m = runde && !bin() ? R.priv.role : null, da = Object.keys(ROLLEN).filter((x) => x !== m && (!runde || x === 'Werwolf' || x === 'Dorfbewohner' || R.cfg.rollen[x]));
    const z = (x) => `<div class="hz"><div class="karte" style="--f:${ROLLEN[x].f}">${bild(x)}</div><div><p><b>${ROLLEN[x].n}</b><br>${erkl(x)}</p>${FILME[x] ? `<button type="button" class="g kl2 leer" data-a="film" data-v="${x}" aria-label="Video: ${ROLLEN[x].n}">${ic('play')}<span>Video ansehen</span></button>` : ''}</div></div>`;
    dialog(`${m ? `<h1>Deine Rolle</h1><div class="ich">${z(m)}</div>` : ''}<h1>${m ? 'Andere Rollen' : 'Alle Rollen'}</h1><div class="hl">${da.map(z).join('')}</div><div class="kn">${gross('zu', 'ok', 'Verstanden')}</div>`, 'breit');
    if (e?.v === 'zurueck') { const d = $('#dialog>div'); d.scrollTop = L.hilfeWo || 0; }
  },
  // Kurzes Video einer Rolle, im echten Spiel aufgenommen (werkzeug/rollenvideos.py). Die Sätze darunter laufen mit.
  film(e) {
    const x = e.v; if (!FILME[x]) return; L.hilfeWo = $('#dialog>div')?.scrollTop || 0;
    const T = FILME[x], zeit = (n) => minuten(Math.floor(n || 0));
    dialog(`<div class="rk"><div class="karte" style="--f:${ROLLEN[x].f}">${bild(x)}</div><h1>${ROLLEN[x].n}</h1>${knopf('filmgross', 'gross', 'Vollbild')}</div><div class="fbox"><div class="fv"><video src="filme/${x}.mp4?f=${FILM}" autoplay muted playsinline preload="auto" aria-label="So spielt man: ${ROLLEN[x].n}"></video><span class="fhalt" aria-hidden="true">${ic('pause')}</span></div><div class="fz">${knopf('filmhalt', 'pause', 'Anhalten')}<div class="fl"><input type="range" min="0" max="100" step="0.05" value="0" aria-label="Stelle im Video"></div><b></b></div><p class="ftext" role="status"></p></div><div class="kn">${gross('hilfe', 'zur', 'Alle Rollen', '', 'data-v="zurueck"')}${gross('zu', 'ok', 'Fertig', 'leer')}</div>`, 'breit film');
    const box = $('.fbox'), v = box.querySelector('video'), t = box.querySelector('.ftext'), r = box.querySelector('input'), uhr = box.querySelector('b'), kn = box.querySelector('[data-a=filmhalt]'); let zieht = false, lief = false, gestartet = false;
    // Auf der Leiste ist für jeden neuen Satz ein kleiner Strich
    v.addEventListener('loadedmetadata', () => { r.max = v.duration; box.querySelectorAll('.fl i').forEach((q) => q.remove()); T.slice(1).forEach(([ab]) => { const q = document.createElement('i'); q.style.left = `${ab / v.duration * 100}%`; r.after(q); }); });
    const lauf = () => { if (!v.isConnected) return; const jetztIn = zieht ? +r.value : v.currentTime, s = T.filter(([ab]) => ab <= jetztIn + .05).pop()?.[1] || T[0][1]; if (t.textContent !== s) t.textContent = s; if (!zieht) r.value = v.currentTime; r.style.setProperty('--p', `${v.duration ? jetztIn / v.duration * 100 : 0}%`); setz(uhr, `${zeit(jetztIn)} / ${zeit(v.duration)}`); requestAnimationFrame(lauf); };
    const stand = () => { const steht = v.paused && !zieht; gestartet ||= !v.paused; box.classList.toggle('steht', steht && !v.ended && gestartet); setz(kn, ic(v.ended ? 'neu' : steht ? 'play' : 'pause')); const n = v.ended ? 'Nochmal von vorn' : steht ? 'Weiter' : 'Anhalten'; kn.title = n; kn.setAttribute('aria-label', n); };
    ['play', 'pause', 'ended', 'seeked'].forEach((n) => v.addEventListener(n, stand)); v.addEventListener('click', () => K.filmhalt());
    // Beim Ziehen hält das Video an und zeigt sofort das Bild an dieser Stelle
    r.addEventListener('pointerdown', () => { lief = !v.paused || v.ended; zieht = true; v.pause(); }); r.addEventListener('input', () => { v.currentTime = +r.value; }); const los = () => { if (!zieht) return; zieht = false; v.currentTime = +r.value; if (lief) v.play().catch(() => {}); stand(); }; ['pointerup', 'pointercancel', 'change'].forEach((n) => r.addEventListener(n, los));
    v.addEventListener('error', () => { box.querySelector('.fv').remove(); box.querySelector('.fz').remove(); t.textContent = 'Das Video lädt gerade nicht. Versuch es gleich nochmal.'; }); v.play().catch(() => {}); lauf();
  },
  filmhalt() { const v = $('.fbox video'); if (!v) return; if (v.paused || v.ended) v.play().catch(() => {}); else v.pause(); },
  filmgross() { const f = $('.fbox'), v = $('.fbox video'); if (document.fullscreenElement) document.exitFullscreen(); else if (f?.requestFullscreen) f.requestFullscreen().then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {}); else v?.webkitEnterFullscreen?.(); },
  kopie() { const l = einladung().replace(/(www\.)?xn--werwlfe-d1a\.site/, 'werwölfe.site'); navigator.clipboard?.writeText(l).then(() => melde('Link kopiert. Schick ihn deinen Freunden.'), () => melde(`Code: ${L.raum}`)); },
  qr() { if (!L.raum) return; dialog(`<h1>Zum Mitspielen scannen</h1>${qrBild(einladung())}<p class="qrc">${L.raum}</p><p>Halte die Handy-Kamera drauf. Du kommst direkt in diesen Raum.</p><div class="kn">${gross('zu', 'ok', 'Fertig')}${gross('kopie', 'copy', 'Link kopieren', 'leer')}</div>`, 'qrf'); },
  gastja() {
    const i = $('#gname'), n = sauber(i?.value), f = nameFehler(n); if (!L.gast || L.laedt) return null;
    if (f) { $('#nfehler').textContent = f; i.focus(); return null; } $('#nfehler').textContent = ''; L.name = n; L.code = L.raum; return rein(false);
  },
  rolle: (e) => H.cfg(`rollen/${e.v}`, !R.cfg.rollen[e.v]), 'min-': () => H.cfg('min', R.cfg.min === 0 ? 30 : Math.max(1, (R.cfg.min ?? 5) - 1)), 'min+': () => { const m = R.cfg.min ?? 5; if (m) H.cfg('min', m >= 30 ? 0 : m + 1); }, kbox: () => { L.kbox = !L.kbox; }, pin: (e) => { L.pins = L.pins.includes(e.v) ? L.pins.filter((x) => x !== e.v) : [...L.pins, e.v]; lager.s('pins', L.pins.join(',')); },
  hoeralle: () => schreib({ 'pub/hoer': hoertWer() ? { aus: true } : null }), async hoer(e) { await schreib({ [`pub/hoer/x/${e.u}`]: R.pub.hoer?.x?.[e.u] ? null : true }); if (e.d) spielerDialog(e.u); }, klang: (e) => { const w = KLAENGE.find((x) => `k:${x[0]}` === e.v)?.[3]; schreib({ 'pub/ton': { id: Date.now(), n: w > 1 ? e.v + (1 + wuerfel(w)) : e.v } }); }, klangaus: () => schreib({ 'pub/ton': { id: Date.now() } }), unend: () => H.cfg('min', R.cfg.min === 0 ? 5 : 0),
  testrunde: () => K.zu() || botsDazu(Math.max(1, 7 - spieler().length)), 'bot+': () => botsDazu(1), 'bot-'() { const x = bots().pop(); if (x) schreib({ [`players/${x}`]: null }); }, fest(e) { if (e.v) { if (!['Werwolf', 'Dorfbewohner'].includes(e.v)) for (const q of Object.keys(L.fest)) if (L.fest[q] === e.v) delete L.fest[q]; L.fest[e.u] = e.v; } else delete L.fest[e.u]; K.zu(); },
  enthalten() { if (R.pub.vote?.open && !zuSpaet() && !tot()[ich] && !bin()) fb.set(pfad(`votes/${ich}`), sprecher()).catch(() => melde('Deine Enthaltung wurde nicht gespeichert.')); }, einst() { L.einst = !L.einst; if (L.einst) L.auf = 'rollen'; }, aufk(e) { L.auf = L.auf === e.v ? '' : e.v; setTimeout(() => $('.eg.offen')?.scrollIntoView({ block: 'start' }), 0); },
  passt() { K.zu(); schreib({ cfg: passend(R.cfg, spieler().filter(online).length) }); H.start(); },
  autoum: () => { const an = !auto(); schreib({ 'cfg/auto': an, 'pub/hoer': null, [`players/${ROBO}`]: an ? AUTO : null }); }, autowahl: () => { G.jetzt = true; },
  start: H.start, nacht: H.nacht, morgen: H.morgen, tag: H.tag, zeit: H.zeit, halt: H.halt, zeigen: (e) => H.zeigen(e.u), ohneschuss: H.ohneSchuss, schlafen: H.schlafen, leise: H.leise, wahlcap: () => H.wahl('cap'), wahltag: () => H.wahl('tag'), zaehlen: H.zaehlen, neu: H.neu, ende: (e) => H.ende(e.v), schritt: (e) => H.schritt(e.v),
  codezu() { L.codezu = !L.codezu; lager.s('codezu', L.codezu ? '1' : '0'); }, lobzu() { L.lobzu = !L.lobzu; lager.s('lobzu', L.lobzu ? '1' : '0'); }, gwwarten() { L.wartet = !L.wartet && inLobby(); if (L.wartet) P.zeit = 0; }, stumm(e, b) {
    const i = b?.closest('.reg')?.querySelector('input'); if (!i) return; const k = `alt-${i.id || i.dataset.stimme}`, w = +i.value; if (w) lager.s(k, w);
    i.value = w ? 0 : +lager.g(k) || (i.id === 'dvol' ? 25 : 100); i.dispatchEvent(new Event('input', { bubbles: true })); i.closest('.reg').querySelector('.stu')?.focus({ preventScroll: true });
  },
  hoerprobe, stimmwahl(e) { lager.s('stimme', e.v); document.querySelectorAll('.stw button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === e.v)); $('.stw>span').textContent = sprecherKarte(); $('#dfrau').hidden = !frau() || frauFertig(); hoerAus(); klang.schweig(); if (hoerDa()) hoerprobe(); vorladen(); },
  dcn(e) { if (!dcZu.delete(e.u)) dcZu.add(e.u); }, menu(e) { if (handy()) { spielerDialog(e.u); return; } L.menu = L.menu === e.u ? null : e.u; L.frage = null; }, async modc(e) { await H.mod(e.u, 'c'); if (e.d) spielerDialog(e.u); }, async modm(e) { await H.mod(e.u, 'm'); if (e.d) spielerDialog(e.u); }, kickja(e) { K.zu(); H.kick(e.u); }, kick(e) { if (e.d) { spielerDialog(e.u, true); return; } if (L.frage === e.u) { L.menu = L.frage = null; H.kick(e.u); } else L.frage = e.u; }, geben(e) { L.menu = null; K.zu(); schreib({ [`pub/mod/${e.u}`]: null }).then(() => fb.set(pfad('host'), e.u)); },
  um() { if (!L.um) { L.um = true; klang.sfx('flip'); if (R.players[ich]?.ges !== R.pub.spiel) fb.set(pfad(`players/${ich}/ges`), R.pub.spiel).catch(() => {}); } else L.um = false; }, zeig() { L.zeig = !L.zeig; clearTimeout(K.zt); if (L.zeig) K.zt = setTimeout(() => { L.zeig = false; malen(); }, 4000); },
  pick(e) { const i = +e.v; L.pick = L.pick === i ? -1 : i; }, heil() { L.heil = !L.heil; hexe(); }, gift() { L.gift = !L.gift; L.sel = []; hexe(); }, blinzel() { /* Je länger die Augen offen sind, desto mehr sieht man, und alle vier Sekunden können es die Wölfe wieder merken */ L.blinzel = !L.blinzel; clearInterval(L.blUhr); if (!L.blinzel) return; L.blSeit = Date.now(); tue({ peek: Date.now() }); L.blUhr = setInterval(() => { if (!L.blinzel || R.priv.task !== 'maedchen') { clearInterval(L.blUhr); return; } fb.set(pfad(`act/${ich}`), { task: 'maedchen', peek: Date.now(), weiter: true }).catch(() => {}); }, 4000); }, nix: () => tue({ u: null, k: true }), wnix() { L.sel = []; L.wfest = L.wnix = true; tue({ v: '-', ok: true }); },
  tu() { const t = R.priv.task, s = L.sel[0]; if (t === 'amor') tue({ love: L.sel }); else if (t === 'liebe') tue({ ok: true }); else if (t === 'wolf') { L.wfest = true; L.wnix = false; tue({ v: s, ok: true }); } else if (t === 'hexe') hexe(true); else if (t === 'dieb') { tue({ ok: true, pick: L.pick ?? -1 }); L.pick = -1; } else tue({ u: s }); },
  kachel(e) { const u = e.u; if (!waehlbar(u)) return; if (testet()) { rolleGeben(u); return; } const t = R.priv.task; if (bin()) { H.einzeln(u); return; } if (t === 'seherin') { L.klick = true; tue({ look: u }); return; } if (t === 'amor') { L.sel = L.sel.includes(u) ? L.sel.filter((x) => x !== u) : [...L.sel, u].slice(-2); return; } if (t === 'wolf') { L.sel = [u]; L.wfest = L.wnix = false; tue({ v: u }); return; } if (t) { L.sel = L.sel[0] === u ? [] : [u]; if (t === 'hexe') hexe(); return; } if (R.pub.vote?.open) fb.set(pfad(`votes/${ich}`), R.votes[ich] === u ? null : u).catch(() => melde('Deine Stimme wurde nicht gezählt.')); },
};
Object.assign(K, konto.K, beste.K);
// Einstellungen der Runde. Schalter: Knopf → Name in cfg. Zahlen: Knopf → Name, kleinster und größter Wert, Schritt
for (const [a, n] of Object.entries({ chatum: 'chat', tagum: 'tag', tischum: 'tisch', weiter: 'weiter', nurwolf: 'nurwolf', jsieg: 'jsieg', hexlaut: 'hexlaut', mikaus: 'mikaus', einton: 'einton' })) K[a] = () => H.cfg(n, !R.cfg[n]);
for (const [a, [n, von, bis, s]] of Object.entries({ w: ['woelfe', 1, 6, 1], mm: ['mm', 1, 20, 1], mc: ['mc', 5, 200, 5], heil: ['heil', 0, 9, 1], gift: ['gift', 0, 9, 1] })) for (const [z, d] of [['-', -s], ['+', s]]) K[a + z] = () => H.cfg(n, Math.min(bis, Math.max(von, (R.cfg[n] ?? STANDARD[n]) + d)));
// Mikrofon-Test: eigener Abgriff, damit niemand im Raum dadurch etwas hört. Aufnahmen bleiben im Browser und werden gleich verworfen.
let probe = null;
function probeEnde() { const p = probe; probe = null; if (!p) return; cancelAnimationFrame(p.raf); clearTimeout(p.uhr); try { p.rec?.state === 'recording' && p.rec.stop(); } catch { /* egal */ } p.spur?.stop(); p.src?.disconnect(); p.hoer?.pause(); if (p.url) URL.revokeObjectURL(p.url); klang.laut(klang.vol); }
async function probeStart() {
  probeEnde(); const p = probe = { laut: 0, seit: performance.now() }, sag = (t, k = '') => { const e = $('#mtext'); if (e && probe === p) { e.textContent = t; e.className = k; } }; p.sag = sag; const A = klang.ctx(); if (klang.out) klang.out.gain.value = 0;
  try { p.spur = medien.ton?.readyState === 'live' ? medien.ton.clone() : await mikro(); } catch { sag('Kein Zugriff auf das Mikrofon. Erlaube es im Browser neben der Adresse.', 'schlecht'); return; }
  if (probe !== p) { p.spur.stop(); return; } p.spur.enabled = true; p.st = new MediaStream([p.spur]); p.src = A.createMediaStreamSource(p.st); const an = A.createAnalyser(); an.fftSize = 1024; p.src.connect(an); const d = new Float32Array(1024); let zeigt = 0; const b = $('#maufn'); if (b) b.disabled = !window.MediaRecorder;
  const takt = () => { if (probe !== p) return; an.getFloatTimeDomainData(d); let q = 0; for (const x of d) q += x * x; const db = 10 * Math.log10(q / 1024 + 1e-9), w = Math.max(0, Math.min(1, (db + 62) / 47)); zeigt = w > zeigt ? w : zeigt * 0.92; const e = $('#mpegel i'); if (e) e.style.transform = `scaleX(${zeigt.toFixed(3)})`; if (db > -42) p.laut++; if (!p.belegt) { if (p.laut > 8) sag('Dein Mikrofon funktioniert.', 'gut'); else if (performance.now() - p.seit > 6000) sag('Es kommt nichts an. Ist das richtige Mikrofon gewählt und nicht stumm geschaltet?', 'schlecht'); else sag('Sprich etwas. Der Balken muss sich bewegen.'); } p.raf = requestAnimationFrame(takt); }; takt();
}
function probeAufnahme() {
  const p = probe; if (!p?.st || p.belegt) return; p.belegt = true; p.hoer?.pause(); if (p.url) URL.revokeObjectURL(p.url); const teile = [], b = $('#maufn'); b.disabled = true; let rest = 4; const fertig = (t, k) => { p.belegt = false; p.laut = 0; p.seit = performance.now(); if (probe === p && $('#maufn')) { $('#maufn').disabled = false; p.sag(t, k); } };
  try { p.rec = new MediaRecorder(p.st); } catch { fertig('Aufnehmen geht in diesem Browser nicht.', 'schlecht'); return; }
  p.rec.ondataavailable = (e) => { if (e.data.size) teile.push(e.data); };
  p.rec.onstop = () => { if (probe !== p) return; p.url = URL.createObjectURL(new Blob(teile, { type: p.rec.mimeType })); p.hoer = new Audio(p.url); p.sag('So hören dich die anderen.', 'gut'); p.hoer.onended = () => fertig('Alles gehört? Dann passt es.', 'gut'); p.hoer.onerror = () => fertig('Die Aufnahme ließ sich nicht abspielen.', 'schlecht'); p.hoer.play().catch(() => fertig('Die Aufnahme ließ sich nicht abspielen.', 'schlecht')); };
  p.rec.start(); const zaehl = () => { if (probe !== p) return; if (!rest) { p.rec.stop(); return; } p.sag(`Aufnahme läuft: noch ${rest--} Sekunden`, 'rot'); p.uhr = setTimeout(zaehl, 1000); }; zaehl();
}
function spielerDialog(u, weg = false) {
  const q = R.players[u], m = R.pub.mod?.[u] || {}; if (!q) return; const z = (a, i, t, k = '') => gross(a, i, t, k, `data-u="${u}" data-d="1"`);
  dialog(`<h1>${esc(q.name)}</h1>${dcName(u) ? `<p class="matt">Discord: <b>${esc(dcName(u))}</b></p>` : ''}${weg ? `<p>Wirklich aus dem Raum werfen? ${esc(q.name)} kann dann nicht mehr beitreten.</p><div class="kn">${z('kickja', 'kick', 'Rauswerfen', 'rot')}${gross('zu', 'x', 'Abbrechen', 'leer')}</div>` : `${kannVol(u) ? stimmRegler(u, 'Lautstärke') : ''}${leitet() ? `<div class="sp">${z('modc', m.c ? 'camx' : 'cam', m.c ? 'Kamera ist gesperrt' : 'Kamera ausschalten', m.c ? 'rot' : 'leer')}${mikaus() ? '' : z('modm', m.m ? 'micx' : 'mic', m.m ? 'Mikrofon ist gesperrt' : 'Mikrofon ausschalten', m.m ? 'rot' : 'leer')}${bin() && !einton() ? z('hoer', hoert(u) ? 'ohr' : 'ohrx', hoert(u) ? 'Hört die Geräusche' : 'Hört keine Geräusche', hoert(u) ? 'leer' : 'rot') : ''}${phase() === 'lobby' && !q.bot ? z('geben', 'horn', auto() ? 'Raum übergeben' : 'Zum Sprecher machen', 'leer') : ''}${z('kick', 'kick', 'Rauswerfen', 'leer')}</div>` : ''}<div class="kn">${gross('zu', 'ok', 'Fertig')}</div>`}`);
}
function dialog(h, k = '') { probeEnde(); konto.zugemacht(); beste.zugemacht(); const d = $('#dialog'); d.innerHTML = `<div class="pan ${k}" role="dialog" aria-modal="true">${h}</div>`; d.hidden = false; d.querySelector('button.g,select')?.focus({ preventScroll: true }); }
// Auf dem Lautsprecher steht nur ein Symbol: Am Handy zeigt langes Drücken, was er macht (am PC erscheint es beim Drüberfahren).
let langUhr, lang = false; document.addEventListener('pointerdown', (e) => { lang = false; clearTimeout(langUhr); const b = e.pointerType !== 'mouse' && e.target.closest('.hoerp'); if (b) langUhr = setTimeout(() => { lang = true; melde(b.title); }, 500); });
['pointerup', 'pointercancel'].forEach((x) => document.addEventListener(x, () => clearTimeout(langUhr))); document.addEventListener('contextmenu', (e) => { if (e.target.closest('.hoerp')) e.preventDefault(); });
document.addEventListener('click', (e) => { if (lang) { lang = false; if (e.target.closest('.hoerp')) return; } if (klang.an && !klang.A) { klang.ctx(); stimmung(); } for (const k of kach.values()) if (k.a.srcObject && k.a.paused) k.a.play().catch(() => {}); if (e.target.id === 'dialog') { if (!L.gast) K.zu(); return; } /* daneben getippt: Fenster zu, nur die Frage nach dem Namen bleibt */ if (L.menu && !e.target.closest('.men,[data-a="menu"]')) { L.menu = L.frage = null; malen(); } const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a; if (Date.now() < (L.sperr || 0) && b.closest('#spiel')) return; /* gerade noch Glühwürmchen gefangen: kein versehentlicher Zug */ if (a !== 'klang' && a !== 'kachel' && a !== 'um' && a !== 'kick') klang.sfx('tap'); if (a === 'stumm') e.preventDefault(); Promise.resolve(K[a]?.(b.dataset, b)).then(malen); malen(); });
document.addEventListener('input', (e) => { const b = e.target.closest('.reg')?.querySelector('.stu'), an = +e.target.value > 0; if (!b || b.classList.contains('zu') !== an) return; const t = document.createElement('template'); t.innerHTML = stummKn(an, e.target.closest('.reg').querySelector('span').textContent); b.replaceWith(t.content.firstChild); });
document.addEventListener('input', (e) => { const du = e.target.dataset.stimme; if (du) { const w = Math.abs(e.target.value - 100) < 6 ? 100 : +e.target.value; e.target.value = w; e.target.nextElementSibling.textContent = w; if (w === 100) delete stimmVol[volName(du)]; else stimmVol[volName(du)] = w; lager.s('stimmen', JSON.stringify(stimmVol)); const k = kach.get(du); if (k) stimmeStellen(k, du, darfEmpfangen(lage(), ich, du).ton); return; } if (e.target.id === 'name' || e.target.id === 'gname') L.name = e.target.value; if (e.target.id === 'code') { L.code = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (e.target.value !== L.code) e.target.value = L.code; } const i = e.target.id, w = +e.target.value; if (i === 'dvola') { klang.lautA(w / 100); lager.s('vola', w); for (const [u, k] of kach) if (u !== ich) stimmeStellen(k, u, darfEmpfangen(lage(), ich, u).ton); } if (i === 'dvol') { klang.laut(w / 100); stimmung(); /* auf 0 läuft keine Musik */ lager.s('vol', w); } if (i === 'dvolg') { klang.lautG(w / 100); lager.s('volg', w); } if (i === 'dvols') { klang.lautS(w / 100); lager.s('vols', w); } if (i.startsWith('dvol')) e.target.nextElementSibling.textContent = Math.round(w / e.target.dataset.m * 100); });
document.addEventListener('dragstart', (e) => { if (!e.target.closest?.('input')) e.preventDefault(); }); // Bilder nicht mit der Maus wegziehen
document.addEventListener('wheel', (e) => { const p = e.target.closest?.('.pins'); if (p) p.scrollLeft += e.deltaY || e.deltaX; }, { passive: true });
document.addEventListener('change', async (e) => { if (e.target.id === 'dvolg') { klang.ctx(); klang.geraeusch('k:eule', lautstark('k:eule')); } if (e.target.id === 'dvols') { klang.ctx(); klang.stimme(aufnahme(2, 1, frau())); } if (e.target.id === 'tonv') H.cfg('laut', +e.target.value); if (e.target.id === 'dregen') { lager.s('regen', e.target.checked ? '1' : '0'); lager.s('zaeh', '0'); } if (e.target.id === 'dprobe') { medien.tonId = e.target.value; lager.s('tonid', medien.tonId); if (medien.ton) { probeEnde(); await tonHolen(); sagen(); } await probeStart(); } if (e.target.id === 'dton') { medien.tonId = e.target.value; lager.s('tonid', medien.tonId); if (medien.ton) { await tonHolen(); sagen(); } } if (e.target.id === 'dbild') { medien.bildId = e.target.value; if (L.cam) { await bildHolen(); sagen(); } } });
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.a === 'dcn') { e.preventDefault(); e.target.click(); return; } if (e.key === 'Escape') { L.kbox = false; if ($('#dialog').hidden) L.wartet = false; if ($('#dialog').hidden) L.einst = false; K.zu(); L.menu = null; malen(); } if (e.key === 'Enter' && (e.target.id === 'name' || e.target.id === 'code')) rein(false); if (e.key === 'Enter' && e.target.id === 'neuname') K.nameja(); if (e.key === 'Enter' && e.target.id === 'gname') { K.gastja(); malen(); } });
addEventListener('resize', () => { format(); malen(); clearTimeout(bahnenBauen.t); bahnenBauen.t = setTimeout(bahnenBauen, 300); }); const FASSUNG = new URL(import.meta.url).searchParams.get('v');
async function neuesteFassung() { if (L.raum || L.laedt || document.hidden) return; try { const t = await (await fetch('index.html', { cache: 'no-store' })).text(), v = (t.match(/app\.js\?v=(\d+)/) || [])[1]; if (v && FASSUNG && +v > +FASSUNG && !L.raum && lager.g('geladen') !== v) { lager.s('geladen', v); location.replace(`${location.pathname}?n=${v}${location.hash}`); } } catch { /* egal */ } }
neuesteFassung(); document.addEventListener('visibilitychange', neuesteFassung);
let wachBild = null; async function wachBleiben() { if (!L.raum || document.hidden || !handy() || (wachBild && !wachBild.released)) return; try { wachBild = await navigator.wakeLock?.request('screen'); } catch { /* egal */ } }
document.addEventListener('visibilitychange', async () => { if (document.hidden) return; wachBleiben(); if (!L.raum) return; if (L.ohne) L.ohne = Date.now(); klang.A?.resume?.(); if (medien.ton?.readyState === 'ended' && L.mic) await tonHolen(); if (medien.bild?.readyState === 'ended' && L.cam) await bildHolen(); for (const k of kach.values()) { if (k.a.srcObject) k.a.play().catch(() => {}); if (k.v.srcObject) k.v.play().catch(() => {}); } sagen(); });
document.addEventListener('click', wachBleiben); ['playing', 'resize'].forEach((x) => $('#sprecher video').addEventListener(x, malen));
bilderLaden(); setTimeout(() => fbLaden().catch(() => {}), 500); L.code = (location.hash.slice(1) || letzterRaum()).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); const ausLink = () => /^#[A-Za-z0-9]{5}$/.test(location.hash); L.oeffne = ausLink(); malen(); konto.los(ausLink());
addEventListener('hashchange', () => { if (!L.raum && !L.laedt && ausLink()) { L.code = location.hash.slice(1).toUpperCase(); if (!$('#dialog').hidden) K.zu(); direkt(); } }); // Link in einem Tab geöffnet, in dem die Seite schon offen ist
if (location.hostname === 'localhost') { const g = klang.geraeusch.bind(klang); klang.log = []; klang.geraeusch = (n, v) => { klang.log.push(n); g(n, v); }; } if (location.hostname === 'localhost') window.__t = { P, konto, verbinden, get G() { return G; }, TEXTE, FRIST, L, get R() { return R; }, get netz() { return netz; }, get ich() { return ich; }, kach, klang };
