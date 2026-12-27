// Bestenliste der Glühwürmchen auf der Startseite. Gezählt wird nur mit verknüpftem Discord und in Runden ohne Testspieler, das prüft auch die Datenbank.
// rang/<Nummer> = { name, bild, n: Punkte, s: letzte gezählte Runde } darf jeder lesen. Die Nummer ist zufällig, damit niemand die Discord-ID sieht. Welche Nummer wem gehört, steht in rangid/<Nutzer> und ist nur für ihn selbst lesbar.
import { fb, stelle, hole, aendern } from './daten.js?v=36';
const HOECHSTENS = 3000; // so viele Punkte nimmt die Datenbank für eine Runde an

// w = Werkzeuge aus app.js
export function Bestenliste(w) {
  const { ic, esc, setz, dialog, gross, knopf, lager, gutesBild, profil, ich } = w, $ = (s) => document.querySelector(s);
  let liste = null, geholt = 0, offen = false;
  const nr = () => (profil() ? lager.g('rangnr') : '') || '', meins = () => !!profil() && ich() === `dc${profil().id}`;
  const lies = async (p, q = '') => { const a = await fetch(`${w.db}/rang${p}.json?${q}${w.db.includes('127.0.0.1') ? '&ns=werwolf-blutmond-default-rtdb' : ''}`); if (!a.ok) throw new Error(a.status); return a.json(); };
  const gut = (x) => x && typeof x.name === 'string' && x.n > 0;
  async function laden(sofort) {
    if (!sofort && Date.now() - geholt < 30000) return; geholt = Date.now();
    try {
      const d = (await lies('', 'orderBy=%22n%22&limitToLast=20')) || {}, l = Object.entries(d).filter(([, x]) => gut(x)).map(([k, x]) => ({ k, ...x })).sort((a, b) => b.n - a.n || a.s - b.s); l.forEach((x) => { x.p = 1 + l.filter((y) => y.n > x.n).length; });
      const m = nr(); if (m && l.length >= 20 && !l.some((x) => x.k === m)) { const x = await lies(`/${m}`); if (gut(x)) l.push({ k: m, ...x, p: '–' }); }
      liste = l; malen();
    } catch (e) { console.warn('Bestenliste', e.message); }
  }
  const zeile = (x) => `<li class="${x.k === nr() ? 'du' : ''} p${x.p}"><b>${x.p}</b>${gutesBild(x.bild) ? `<img class="av" src="${x.bild}" alt="">` : `<span class="av">${ic('user')}</span>`}<span>${esc(x.name)}</span><em>${x.n.toLocaleString('de-DE')}</em></li>`;
  const REGEL = 'Zählt mit verknüpftem Discord in Runden ohne Testspieler.';
  function malen() {
    const da = w.zeigen(); if (da) laden();
    setz($('#best'), !da || !liste ? '' : `<button type="button" class="bkopf" data-a="best">${ic('gw')}<h2>Bestenliste</h2><span>Alle zeigen</span></button>${liste.length ? `<ol>${liste.slice(0, 8).map(zeile).join('')}</ol>` : '<p>Noch hat niemand Punkte.</p>'}<small>${REGEL}</small>`);
    if (offen) setz($('#dialog .bl'), inhalt());
  }
  const inhalt = () => (liste?.length ? `<ol>${liste.map(zeile).join('')}</ol>` : '<p>Noch hat niemand Punkte.</p>');
  function auf() { dialog(`<div class="rk">${ic('gw')}<h1>Bestenliste</h1>${knopf('zu', 'x', 'Schließen', 'kl')}</div><p class="matt">Alle gefangenen Glühwürmchen. ${REGEL}</p><div class="bl">${inhalt()}</div><div class="kn">${gross('zu', 'ok', 'Fertig')}</div>`, 'rechte'); offen = true; laden(); }
  // Nach einer Runde: Punkte dazuzählen. Dieselbe Runde zählt nur einmal.
  async function melden(spiel, n, raum) {
    if (!meins() || !(n > 0)) return; const u = ich();
    try {
      let k = (await hole(`rangid/${u}`))?.k; k ||= Array.from(crypto.getRandomValues(new Uint8Array(20)), (z) => 'abcdefghijklmnopqrstuvwxyz234567'[z % 32]).join('');
      await fb.set(stelle(`rangid/${u}`), { k, c: raum }); lager.s('rangnr', k); const alt = await hole(`rang/${k}`); if (alt?.s >= spiel) return;
      await fb.set(stelle(`rang/${k}`), { name: profil().name, bild: profil().bild || null, n: (alt?.n || 0) + Math.min(n, HOECHSTENS), s: spiel }); geholt = 0;
    } catch (e) { console.warn('Bestenliste', e.code || e.message); }
  }
  // Neuer Name oder neues Bild bei Discord
  async function auffrischen() { try { const k = (await hole(`rangid/${ich()}`))?.k; lager.s('rangnr', k || ''); if (k && await hole(`rang/${k}`)) { await aendern({ [`rang/${k}/name`]: profil().name, [`rang/${k}/bild`]: profil().bild || null }); laden(true); } } catch (e) { console.warn('Bestenliste', e.code || e.message); } }
  // Verknüpfung gelöst: Eintrag löschen
  async function weg() { const u = ich(), k = (await hole(`rangid/${u}`).catch(() => null))?.k; if (k) await aendern({ [`rang/${k}`]: null, [`rangid/${u}`]: null }); lager.s('rangnr', ''); if (k) geholt = 0; }
  return { malen, melden, auffrischen, weg, K: { best: auf }, zugemacht() { offen = false; } };
}
