// Anmelden mit dem Konto von Jojo GG (freiwillig). Konten, Freigaben und Discord verwaltet allein die Jojo-Seite (Repo jojo-play).
// Wer was darf, prüft allein die Datenbank (database.rules.json). Hier geht es nur um die Anzeige und die Knöpfe.
// Rechte: 0 = nur spielen, 1 = darf Räume erstellen, 2 = Admin
import { fb, stelle, hole, aendern } from './daten.js?v=62';

const JOJO = 'https://jojo-gg.pages.dev/';
const url64 = (d) => btoa(String.fromCharCode(...new Uint8Array(d))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const BILDER = /^data:image\/(webp|png|jpeg|gif);base64,[A-Za-z0-9+/=]+$/;
export const gutesBild = (b) => typeof b === 'string' && b.length <= 20000 && BILDER.test(b);
// Kürzen, ohne ein Emoji in der Mitte durchzuschneiden
const kurz = (t, n) => { let s = ''; for (const c of String(t || '').trim()) { if ((s + c).length > n) break; s += c; } return s.trim(); };

// w = Werkzeuge aus app.js
export function Konto(w) {
  const { ic, esc, gross, setz, melde, dialog, lager, L } = w, $ = (s) => document.querySelector(s), ich = () => w.ich();
  // profil = { id: Kennung bei Firebase, name, bild }. alt = noch von früher mit Discord verknüpft, das endet beim nächsten Besuch außerhalb einer Runde
  const lies = (k) => { try { return JSON.parse(lager.g(k)) || null; } catch { return null; } };
  let profil = lies('jojo'), alt = null; if (!profil && (alt = lies('dc'))) profil = { ...alt, id: `dc${alt.id}` };
  let recht = 0, bekannt = false, laeuft = false, menue = false, ab = [], fenster = '';
  const da = () => !!profil && (!ich() || ich() === profil.id); // in einem zweiten Tab kann man ohne Konto dabei sein
  const avatar = (b) => (gutesBild(b) ? `<img class="av" src="${b}" alt="">` : `<span class="av">${ic('user')}</span>`);

  const zurueckKn = gross('zu', 'zur', 'Zurück', 'leer'), dcKn = `<button type="button" class="dck" data-a="dc">${ic('user')}<span>Mit Jojo GG anmelden</span></button>`, wozu = 'Freiwillig. Zeigt Bild und Namen, auch in der Bestenliste.';

  // ---------- Was darf ich? Läuft mit, sobald man angemeldet ist
  function hoeren() {
    ab.forEach((f) => f()); ab = []; recht = 0; bekannt = false; const u = ich(); if (!u) return; let sauber = false;
    const h = (p, f) => fb.onValue(stelle(p), (x) => { f(x.val()); zeichnen(); }, (e) => console.warn(p, e.code));
    ab.push(h(`rechte/${u}`, (v) => {
      const war = recht; recht = +v || 0; if (bekannt && !war && recht && fenster !== 'freigabe') melde('Du darfst jetzt Räume erstellen.'); bekannt = true; lager.s('recht', recht ? '1' : '');
      if (recht === 2 && !sauber) { sauber = true; aufraeumen(); }
    }));
  }
  // Räume, die seit über einem Tag niemand mehr gestartet hat, löscht der Browser eines Admins nebenbei
  async function aufraeumen() { try { const r = (await hole('raeume')) || {}, grenze = Date.now() - 25 * 3600000; for (const c of Object.keys(r).filter((x) => r[x] < grenze)) await aendern({ [`rooms/${c}`]: null, [`raeume/${c}`]: null });
    const f = (await hole('aktiv')) || {}; for (const i of Object.keys(f).filter((x) => f[x].t < grenze)) await aendern({ [`aktiv/${i}`]: null }); } catch (e) { console.warn('aufräumen', e.code || e.message); } }
  async function darf() { await w.verbinden(); recht = +(await hole(`rechte/${ich()}`)) || 0; return recht > 0; }

  // ---------- Anmelden: Jojo GG schickt die Leute mit einem Einmal-Code zurück. Dafür gibt es dort eine Eintrittskarte für Firebase
  const spaeter = async () => { if (!(await w.mittendrin())) return false; laeuft = false; melde('Deine Runde läuft noch. Mach das danach, sonst verlierst du deine Karte.'); w.malen(); return true; };
  const karte = async (o) => { const r = await fetch(`${w.jojo || JOJO}api/werwoelfe/karte`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o), signal: AbortSignal.timeout?.(20000) }), d = await r.json(); if (!r.ok || !d.token) throw new Error(d.fehler || r.status); return d; };
  async function starten() {
    if (laeuft) return; laeuft = true; w.malen(); if (await spaeter()) return;
    const z = (n) => url64(crypto.getRandomValues(new Uint8Array(n))), pruef = z(48), stand = z(18), h = url64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pruef)));
    lager.s('jojoweg', JSON.stringify({ stand, pruef, code: L.raum || L.code, direkt: !!L.gast })); if (!(lager.g('jojoweg')?.length > 20)) { laeuft = false; melde('Dein Browser speichert nichts. So klappt das Anmelden nicht.'); return; }
    setTimeout(() => { if (laeuft && !L.laedt) { laeuft = false; w.malen(); } }, 8000); /* falls die Seite nicht aufgeht */ w.gehe(`${w.jojo || JOJO}#werwoelfe=${stand}.${h}${alt || lager.g('dcalt') ? '.d' : ''}`); // d = hatte hier Discord verknüpft, dann fragt Jojo GG danach
  }
  async function zurueck() {
    const q = new URLSearchParams(location.search), code = q.get('code'), stand = q.get('state'); if (!stand || !(code || q.get('error'))) return '';
    let m = null; try { m = JSON.parse(lager.g('jojoweg')); } catch { /* leer */ } lager.s('jojoweg', ''); ['code', 'state', 'error'].forEach((k) => q.delete(k)); if (m?.code) L.code = m.code; const fertig = m?.direkt ? 'direkt' : 'ja'; L.oeffne = !!m?.direkt; // von der Namensfrage in der Lobby gekommen: dahin zurück
    history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}${m?.direkt && L.code ? `#${L.code}` : ''}`); if (!code) { melde('Du bist nicht angemeldet.'); return fertig; }
    if (!m || m.stand !== stand) { melde('Das hat nicht geklappt. Öffne die Seite direkt in deinem Browser und versuch es nochmal.'); return fertig; }
    laeuft = L.laedt = true; w.malen();
    try {
      const d = await karte({ code, pruef: m.pruef }), neu = profil?.id !== d.id; await w.anmelden(d.token); profil = { id: d.id, name: d.name, bild: await kleinesBild(d.bild) }; alt = null; lager.s('jojo', JSON.stringify(profil)); ['dc', 'dcalt', 'anfrage'].forEach((k) => lager.s(k, '')); L.name = kurz(d.name, 14); lager.s('name', L.name);
      hoeren(); melde(neu ? 'Du bist angemeldet.' : 'Bild und Name sind jetzt aktuell.'); w.rangNeu();
    } catch (e) { console.error('Jojo GG', e.message); melde(e.message === 'abgelaufen' ? 'Die Anmeldung ist abgelaufen. Versuch es nochmal.' : e.message === 'gesperrt' ? 'Dieses Konto ist gebannt.' : 'Jojo GG antwortet gerade nicht. Versuch es gleich nochmal.'); }
    laeuft = L.laedt = false; w.malen(); return fertig;
  }
  // Die Datenbank nimmt Bilder bis 20000 Zeichen. Eigene Fotos von Jojo GG sind oft größer und werden hier verkleinert
  async function kleinesBild(b) {
    if (gutesBild(b)) return b; if (typeof b !== 'string' || !BILDER.test(b)) return null;
    try { const i = new Image(); i.src = b; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: 160, height: 160 }); c.getContext('2d').drawImage(i, 0, 0, 160, 160); for (const g of [.85, .7, .5, .3]) { const k = c.toDataURL('image/jpeg', g); if (gutesBild(k)) return k; } } catch (e) { console.warn('Bild', e.message); } return null;
  }
  // Abmelden gilt nur für diesen Browser. Punkte und Freigabe bleiben beim Konto
  async function raus(text) {
    w.zu(); const u = ich(); laeuft = true; w.malen(); if (await spaeter()) return;
    ab.forEach((f) => f()); ab = []; try { await w.abmelden(); } catch (e) { console.warn(e.code || e.message); if (u) hoeren(); laeuft = false; melde('Das hat nicht geklappt. Prüfe deine Verbindung.'); w.malen(); return; }
    profil = null; alt = null; recht = 0; ['jojo', 'dc', 'recht', 'rangnr'].forEach((k) => lager.s(k, '')); laeuft = false; melde(text); w.malen();
  }
  // Früher ging das Anmelden direkt mit Discord. Diese Anmeldung endet jetzt, die Punkte warten auf das Konto von Jojo GG
  async function altWeg() { if (!alt || await w.mittendrin()) return; lager.s('dcalt', '1'); await raus('Anmelden geht jetzt mit deinem Konto von Jojo GG.'); }

  // ---------- Oben rechts auf der Startseite
  function malen() {
    const medal = `<button type="button" class="r medal" data-a="best" title="Bestenliste" aria-label="Bestenliste der Glühwürmchen">${ic('medaille')}</button>`;
    setz($('#konto'), L.raum || L.oeffne ? '' : da() ? `${medal}<button type="button" class="chip" data-a="dcm" aria-expanded="${menue}" title="Dein Konto">${avatar(profil.bild)}<span>${esc(profil.name)}</span>${ic('ab')}</button>${menue ? `<div class="dcm pan"><button type="button" data-a="dcneu">${ic('neu')}Bild und Namen neu laden</button><button type="button" data-a="jojokonto">${ic('user')}Dein Konto auf Jojo GG</button><button type="button" data-a="dcweg">${ic('x')}Abmelden</button><button type="button" data-a="daten">${ic('schloss')}Was wird gespeichert?</button></div>` : ''}`
      : `${medal}<div class="dcn"><button type="button" class="dck" data-a="dc" title="Mit Jojo GG anmelden" aria-label="Mit Jojo GG anmelden" ${laeuft ? 'disabled' : ''}>${ic('user')}<span>${laeuft ? 'Moment …' : 'Anmelden'}</span></button><small>Mit Jojo GG. ${wozu}</small></div>`);
  }
  function zeichnen() { w.malen(); if (fenster === 'freigabe') freigabeMalen(); }

  // ---------- Fenster: Raum erstellen ohne Freigabe
  function freigabe() { dialog('<div id="fr"></div>'); fenster = 'freigabe'; freigabeMalen(); $('#fr .g')?.focus({ preventScroll: true }); }
  function freigabeMalen() {
    const h = recht ? `<div class="hinw" style="--f:#8df0b0">${ic('ok')}<p>Du hast die Freigabe und kannst jetzt Räume erstellen.</p></div>${gross('neuraum', 'plus', 'Raum erstellen')}${zurueckKn}`
      : `<p>Das geht nur mit einem Konto von Jojo GG und einer Freigabe. Mitspielen kannst du immer, dafür reicht der Raum-Code.</p>${da() ? `${gross('jojokonto', 'horn', 'Freigabe anfragen')}<p class="matt">Das geht auf Jojo GG in „Dein Konto“. Sobald ein Admin zustimmt, kannst du hier Räume erstellen.</p>` : dcKn}${gross('zu', 'x', 'Abbrechen', 'leer')}`;
    setz($('#fr'), `<h1>Raum erstellen</h1>${h}`);
  }

  // ---------- Fenster: Was wird gespeichert?
  function daten() {
    menue = false; const z = (t, x) => `<div><b>${t}</b><p>${x}</p></div>`;
    dialog(`<h1>Was wird gespeichert?</h1><div class="dat">${z('Ohne Konto', 'Der Name, den du eintippst, und dein Spielstand.')}${z('Mit Konto von Jojo GG', 'Dazu dein Name und dein Bild von dort. Ist dort dein Discord verknüpft, auch deine Discord-ID.')}${z('Bestenliste', 'Mit Konto stehen dein Name, dein Bild und deine Glühwürmchen in der Bestenliste. Die kann auf der Startseite jeder öffnen.')}${z('Nicht gespeichert', 'Deine E-Mail-Adresse, deine Nachrichten, deine Server und deine Freunde.')}${z('Kamera und Mikrofon', 'Laufen direkt zwischen euch und werden nicht gespeichert.')}${z('Löschen', 'Dein Konto löschst du auf Jojo GG unter „Dein Konto“. Dann sind auch deine Punkte hier weg.')}</div><a class="dlink" href="datenschutz.html" target="_blank" rel="noopener">Ganze Datenschutz-Seite</a><div class="kn">${gross('zu', 'ok', 'Verstanden')}</div>`);
  }
  const K = {
    dc: starten, dcneu() { menue = false; return starten(); }, dcm() { menue = !menue; }, dcweg() { menue = false; return raus('Du bist abgemeldet.'); }, jojokonto() { menue = false; window.open(`${w.jojo || JOJO}#konto`, '_blank', 'noopener'); }, daten,
  };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menue) { menue = false; w.malen(); } });
  document.addEventListener('click', (e) => { if (menue && !e.target.closest('#konto')) { menue = false; w.malen(); } });
  addEventListener('pageshow', (e) => { if (e.persisted && laeuft) { laeuft = false; w.malen(); } }); // mit der Zurück-Taste von Jojo GG wiedergekommen
  // Wer schon mal hier war, wird gleich verbunden, damit die Freigabe stimmt
  async function los(link) { const z = await zurueck(); if (!z) await altWeg().catch((e) => { console.warn('Umstellung', e.code || e.message); }); if (z === 'direkt' || (!z && link)) { await w.direkt(); return; } if (z) return; if (profil || lager.g('recht')) try { await w.verbinden(); w.malen(); } catch (e) { console.warn('verbinden', e.code || e.message); } }
  const verknuepfen = () => (da() ? '' : `${dcKn}<p class="matt frei">${wozu} <a href="datenschutz.html" target="_blank" rel="noopener">Datenschutz</a></p>`);
  return { K, malen, hoeren, verknuepfen, darf, freigabe, los, zugemacht() { fenster = ''; }, frei: () => recht > 0 || (!bekannt && !!lager.g('recht')), bild: () => (da() && ich() ? profil.bild : null), profil: () => (da() ? profil : null) };
}
