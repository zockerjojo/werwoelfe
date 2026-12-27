// Discord verknüpfen (freiwillig), Rechte verteilen und Freigaben anfragen.
// Wer was darf, prüft allein die Datenbank (database.rules.json). Hier geht es nur um die Anzeige und die Knöpfe.
// Rechte: 0 = nur spielen, 1 = darf Räume erstellen, 2 = Admin, darf Rechte verteilen
import { fb, stelle, hole, aendern } from './daten.js?v=51';

const HELFER = 'https://anmeldung.werwoelfe-spiel.workers.dev/', DISCORD = '1586545812488327208'; // Adresse des Helfers bei Cloudflare (werkzeug/anmeldung.js) und Client-ID der Discord-App
const SEITE = 'https://xn--werwlfe-d1a.site/', STUFEN = [['auge', 'Nur spielen', 'Nur spielen'], ['horn', 'Räume erstellen', 'Räume erstellen'], ['schild', 'Rechte verteilen', 'Admin']];
const url64 = (d) => btoa(String.fromCharCode(...new Uint8Array(d))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const BILDER = /^data:image\/(webp|png|jpeg|gif);base64,[A-Za-z0-9+/=]+$/;
export const gutesBild = (b) => typeof b === 'string' && b.length <= 20000 && BILDER.test(b);
// Kürzen, ohne ein Emoji in der Mitte durchzuschneiden
const kurz = (t, n) => { let s = ''; for (const c of String(t || '').trim()) { if ((s + c).length > n) break; s += c; } return s.trim(); };

// w = Werkzeuge aus app.js
export function Konto(w) {
  const { ic, esc, gross, knopf, setz, melde, dialog, lager, L } = w, $ = (s) => document.querySelector(s), ich = () => w.ich(), jetzt = () => fb.serverTimestamp();
  let profil = null; try { profil = JSON.parse(lager.g('dc')) || null; } catch { /* leer */ }
  let recht = 0, bekannt = false, gefragt = null, offen = {}, laeuft = false, menue = false, ab = [], fenster = '', abF = [], leute = {}, rechte = {}, besitzer = null, suche = '';
  const da = () => !!profil && (!ich() || ich() === `dc${profil.id}`); // in einem zweiten Tab kann man ohne Discord dabei sein
  const avatar = (b) => (gutesBild(b) ? `<img class="av" src="${b}" alt="">` : `<span class="av">${ic('user')}</span>`);
  const sicher = (p) => p.catch((e) => { console.warn(e.code || e.message); melde('Das hat nicht geklappt. Prüfe deine Verbindung.'); return 'fehler'; });

  const zurueckKn = gross('zu', 'zur', 'Zurück', 'leer'), dcKn = `<button type="button" class="dck" data-a="dc">${ic('user')}<span>Discord verknüpfen</span></button>`, wozu = 'Freiwillig. Zeigt Bild und Namen, auch in der Bestenliste.';

  // ---------- Was darf ich? Läuft mit, sobald man angemeldet ist
  function hoeren() {
    ab.forEach((f) => f()); ab = []; recht = 0; bekannt = false; gefragt = null; offen = {}; const u = ich(); if (!u) return; let alle = null, sauber = false;
    const h = (p, f) => fb.onValue(stelle(p), (x) => { f(x.val()); zeichnen(); }, (e) => console.warn(p, e.code));
    ab.push(h(`rechte/${u}`, (v) => {
      const war = recht; recht = +v || 0; if (bekannt && !war && recht && fenster !== 'freigabe') melde('Du darfst jetzt Räume erstellen.'); bekannt = true; lager.s('recht', recht ? '1' : ''); if (recht) lager.s('anfrage', '');
      if (recht === 2 && !alle) { alle = h('anfragen', (a) => { offen = a || {}; }); if (!sauber) { sauber = true; aufraeumen(); } } else if (recht !== 2 && alle) { alle(); alle = null; offen = {}; if (fenster === 'rechte') w.zu(); }
    }), h(`anfragen/${u}`, (v) => { gefragt = v; lager.s('anfrage', v ? '1' : ''); }), () => alle?.());
  }
  // Räume, die seit über einem Tag niemand mehr gestartet hat, löscht der Browser eines Admins nebenbei
  async function aufraeumen() { try { const r = (await hole('raeume')) || {}, grenze = Date.now() - 25 * 3600000; for (const c of Object.keys(r).filter((x) => r[x] < grenze)) await aendern({ [`rooms/${c}`]: null, [`raeume/${c}`]: null });
    const f = (await hole('aktiv')) || {}; for (const i of Object.keys(f).filter((x) => f[x].t < grenze)) await aendern({ [`aktiv/${i}`]: null }); } catch (e) { console.warn('aufräumen', e.code || e.message); } }
  async function darf() { await w.verbinden(); recht = +(await hole(`rechte/${ich()}`)) || 0; return recht > 0; }

  // ---------- Mit Discord verknüpfen: Discord schickt die Leute mit einem Code zurück, der Helfer prüft ihn und stellt eine Karte für Firebase aus
  const spaeter = async () => { if (!(await w.mittendrin())) return false; laeuft = false; melde('Deine Runde läuft noch. Mach das danach, sonst verlierst du deine Karte.'); w.malen(); return true; };
  const helfer = async (o) => { const r = await fetch(w.helfer || HELFER, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o), signal: AbortSignal.timeout?.(20000) }), d = await r.json(); if (!r.ok || !d.token) throw new Error(d.fehler || r.status); return d; };
  async function starten() {
    if (laeuft) return; laeuft = true; w.malen(); if (await spaeter()) return;
    const z = (n) => url64(crypto.getRandomValues(new Uint8Array(n))), pruef = z(48), stand = z(18), h = url64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pruef)));
    lager.s('dcweg', JSON.stringify({ stand, pruef, code: L.raum || L.code, direkt: !!L.gast })); if (!(lager.g('dcweg')?.length > 20)) { laeuft = false; melde('Dein Browser speichert nichts. So klappt das Verknüpfen nicht.'); return; }
    setTimeout(() => { if (laeuft && !L.laedt) { laeuft = false; w.malen(); } }, 8000); /* falls die Seite nicht aufgeht */ w.gehe(`https://discord.com/oauth2/authorize?${new URLSearchParams({ client_id: DISCORD, response_type: 'code', redirect_uri: SEITE, scope: 'identify', state: stand, code_challenge: h, code_challenge_method: 'S256', prompt: 'none' })}`);
  }
  async function zurueck() {
    const q = new URLSearchParams(location.search), code = q.get('code'), stand = q.get('state'); if (!stand || !(code || q.get('error'))) return '';
    let m = null; try { m = JSON.parse(lager.g('dcweg')); } catch { /* leer */ } lager.s('dcweg', ''); ['code', 'state', 'error', 'error_description', 'iss'].forEach((k) => q.delete(k)); if (m?.code) L.code = m.code; const fertig = m?.direkt ? 'direkt' : 'ja'; L.oeffne = !!m?.direkt; // von der Namensfrage in der Lobby gekommen: dahin zurück
    history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}${m?.direkt && L.code ? `#${L.code}` : ''}`); if (!code) { melde('Discord wurde nicht verknüpft.'); return fertig; }
    if (!m || m.stand !== stand) { melde('Das hat nicht geklappt. Öffne die Seite direkt in deinem Browser und versuch es nochmal.'); return fertig; }
    laeuft = L.laedt = true; w.malen();
    try {
      const d = await helfer({ code, pruef: m.pruef }), offenWar = await w.anmelden(d.token), neu = profil?.id !== d.id; profil = { id: d.id, name: d.name, bild: gutesBild(d.bild) ? d.bild : null }; lager.s('dc', JSON.stringify(profil)); L.name = kurz(d.name, 14); lager.s('name', L.name);
      hoeren(); melde(neu ? 'Dein Discord ist verknüpft.' : 'Bild und Name sind jetzt aktuell.');
      // Eintrag für die Admins. Wer vorher ohne Discord gefragt hat oder freigegeben war, dessen Anfrage zieht um und wird neu bestätigt
      await fb.set(stelle(`leute/${ich()}`), { name: d.name, bild: profil.bild, t: jetzt() }).then(async () => { if (offenWar && (await hole(`rechte/${ich()}`)) === null) await fb.set(stelle(`anfragen/${ich()}`), jetzt()); }).catch((f) => console.warn('Eintrag', f.code || f.message)); w.rangNeu();
    } catch (e) { console.error('Discord', e.message); melde(e.message === 'code' ? 'Die Anmeldung ist abgelaufen. Versuch es nochmal.' : 'Discord antwortet gerade nicht. Versuch es gleich nochmal.'); }
    laeuft = L.laedt = false; w.malen(); return fertig;
  }
  async function loesen() {
    w.zu(); const u = ich(); laeuft = true; w.malen(); if (await spaeter()) return;
    try {
      await w.verbinden(); if (ich() === `dc${profil?.id}`) { await w.rangWeg(); const x = { [`leute/${ich()}`]: null, [`anfragen/${ich()}`]: null }; await aendern({ ...x, [`rechte/${ich()}`]: null }).catch(() => aendern(x)); /* beim Besitzer der Seite bleibt das Recht stehen */ }
      ab.forEach((f) => f()); ab = []; await w.abmelden();
    } catch (e) { console.warn(e.code || e.message); if (u) hoeren(); laeuft = false; melde('Das hat nicht geklappt. Prüfe deine Verbindung.'); w.malen(); return; }
    profil = null; recht = 0; gefragt = null; offen = {}; ['dc', 'recht'].forEach((k) => lager.s(k, '')); laeuft = false; melde('Die Verknüpfung ist gelöst.'); w.malen();
  }

  // ---------- Oben rechts auf der Startseite
  function malen() {
    const n = Object.values(offen).filter(Boolean).length, schild = recht === 2 ? `<button type="button" class="r schild" data-a="rechte" title="Rechte verteilen" aria-label="Rechte verteilen${n ? `, ${n} ${n === 1 ? 'neue Anfrage' : 'neue Anfragen'}` : ''}">${ic('schild')}${n ? `<b>${n}</b>` : ''}</button>` : '', medal = `<button type="button" class="r medal" data-a="best" title="Bestenliste" aria-label="Bestenliste der Glühwürmchen">${ic('medaille')}</button>`;
    setz($('#konto'), L.raum || L.oeffne ? '' : da() ? `${schild}${medal}<button type="button" class="chip" data-a="dcm" aria-expanded="${menue}" title="Dein Discord">${avatar(profil.bild)}<span>${esc(profil.name)}</span>${ic('ab')}</button>${menue ? `<div class="dcm pan"><button type="button" data-a="dcneu">${ic('neu')}Bild und Namen neu laden</button><button type="button" data-a="dcweg">${ic('x')}Verknüpfung lösen</button><button type="button" data-a="daten">${ic('user')}Was wird gespeichert?</button></div>` : ''}`
      : `${schild}${medal}<div class="dcn"><button type="button" class="dck" data-a="dc" ${laeuft ? 'disabled' : ''}>${ic('user')}<span>${laeuft ? 'Moment …' : 'Discord verknüpfen'}</span></button><small>${wozu}</small></div>`);
  }
  function zeichnen() { w.malen(); if (fenster === 'rechte') liste(); if (fenster === 'freigabe') freigabeMalen(); }

  // ---------- Fenster: Raum erstellen ohne Freigabe
  function freigabe() { dialog('<div id="fr"></div>'); fenster = 'freigabe'; freigabeMalen(); $('#fr .g')?.focus({ preventScroll: true }); }
  function freigabeMalen() {
    const z = (i, f, t) => `<div class="hinw" style="--f:${f}">${ic(i)}<p>${t}</p></div>`, n = L.name.trim();
    const h = recht ? `${z('ok', '#8df0b0', 'Du hast die Freigabe und kannst jetzt Räume erstellen.')}${gross('neuraum', 'plus', 'Raum erstellen')}${zurueckKn}`
      : gefragt === false ? `${z('x', '#ff8f84', 'Deine Anfrage wurde abgelehnt. Mitspielen kannst du trotzdem.')}${zurueckKn}`
        : gefragt ? `${z('ok', '#8df0b0', 'Deine Anfrage ist raus. Sobald ein Admin zustimmt, kannst du Räume erstellen.')}${zurueckKn}`
          : `<p>Das geht nur mit einer Freigabe. Mitspielen kannst du immer, dafür reicht der Raum-Code.</p><div class="wer" style="--f:#c3b0ff">${da() ? avatar(profil.bild) : ic('auge')}<div><b>${esc(n || 'Du')}</b><span>Darf nur spielen</span></div></div>${gross('fragen', 'horn', 'Freigabe anfragen')}${da() ? '' : `<p class="matt">Mit verknüpftem Discord sieht der Admin sicher, wer fragt.</p>${dcKn}`}${gross('zu', 'x', 'Abbrechen', 'leer')}`;
    setz($('#fr'), `<h1>Raum erstellen</h1>${h}`);
  }
  async function fragen() {
    const n = L.name.trim(); if (!n) { w.zu(); melde('Gib zuerst deinen Namen ein.'); $('#name')?.focus(); return; }
    await w.verbinden(); await sicher(aendern({ ...(da() ? {} : { [`leute/${ich()}`]: { name: kurz(n, 14), t: jetzt() } }), [`anfragen/${ich()}`]: jetzt() }));
  }

  // ---------- Fenster: Rechte verteilen (nur für Admins)
  function rechteAuf() {
    menue = false; suche = ''; dialog(`<div class="rk">${ic('schild')}<h1>Rechte verteilen</h1>${knopf('zu', 'x', 'Schließen', 'kl')}</div><label class="ein">${ic('lupe')}<span class="vs">Name oder ID suchen</span><input id="rsuche" placeholder="Name oder ID suchen" autocomplete="off" spellcheck="false"></label><div class="rl"></div><div class="rv"><b>Jemanden vorab eintragen</b><div><label class="ein">${ic('user')}<span class="vs">Discord-ID</span><input id="rneu" inputmode="numeric" maxlength="24" placeholder="Discord-ID" autocomplete="off"></label>${knopf('rdazu', 'plus', 'Eintragen')}</div></div><div class="kn">${gross('zu', 'ok', 'Fertig')}</div>`, 'rechte');
    fenster = 'rechte'; document.activeElement?.blur(); const h = (p, f) => abF.push(fb.onValue(stelle(p), (x) => { f(x.val() || {}); liste(); }, (e) => console.warn(p, e.code))); h('rechte', (v) => { rechte = v; }); h('leute', (v) => { leute = v; if (Object.keys(rechte).length) veraltet(); }); h('besitzer', (v) => { besitzer = v; }); liste();
  }
  // Wer ohne Discord gefragt hat und keine Rechte bekam, fällt nach 60 Tagen aus der Liste
  function veraltet() { const x = {}, g = Date.now() - 60 * 86400000; for (const [u, p] of Object.entries(leute)) if (!u.startsWith('dc') && !rechte[u] && !offen[u] && p.t < g) { x[`leute/${u}`] = null; x[`anfragen/${u}`] = null; } if (Object.keys(x).length) aendern(x).catch((e) => console.warn('veraltet', e.code || e.message)); }
  function liste() {
    const e = $('#dialog .rl'); if (!e) return; const q = suche.trim().toLowerCase(), zahl = /^\d+$/.test(q);
    // Der Besitzer der Seite und man selbst stehen nicht in der Liste
    const alle = [...new Set([...Object.keys(leute), ...Object.keys(rechte)])].filter((u) => u !== besitzer && u !== ich()).map((u) => ({ u, id: u.startsWith('dc') ? u.slice(2) : '', name: leute[u]?.name || 'Ohne Namen', bild: leute[u]?.bild, vorab: !!leute[u]?.vorab, n: rechte[u] || 0, fragt: offen[u] || 0 })).filter((p) => !q || (!zahl && p.name.toLowerCase().includes(q)) || (zahl && (p.id.includes(q) || p.name.includes(q))));
    alle.sort((a, b) => a.fragt - b.fragt || a.name.localeCompare(b.name, 'de')); const fr = alle.filter((p) => p.fragt), li = alle.filter((p) => !p.fragt), nr = (p) => (p.id ? `ID ${p.id}` : 'Ohne Discord');
    setz(e, `${fr.map((p) => `<div class="rzeile fragt">${avatar(p.bild)}<div class="rname"><b>${esc(p.name)} fragt an</b><span>Möchte Räume erstellen</span><span class="nr">${nr(p)}</span></div><div class="ra">${gross('rja', 'ok', 'Erlauben', 'gruen', `data-u="${esc(p.u)}"`)}${gross('rnein', 'x', 'Ablehnen', 'leer', `data-u="${esc(p.u)}"`)}</div></div>`).join('')}${li.map((p) => `<div class="rzeile">${avatar(p.bild)}<div class="rname ${zahl ? 'idsuche' : ''}"><b>${esc(p.vorab ? 'Noch nie hier' : p.name)}</b><span class="rst">${STUFEN[p.n][1]}</span><span class="nr">${nr(p)}</span></div><div class="stufen" role="group" aria-label="Rechte von ${esc(p.name)}">${STUFEN.map(([i, t, k], n) => `<button type="button" class="s${n} ${p.n === n ? 'an' : ''}" data-a="rstufe" data-u="${esc(p.u)}" data-v="${n}" aria-pressed="${p.n === n}" title="${t}" aria-label="${t}">${ic(i)}<span>${k}</span></button>`).join('')}</div></div>`).join('')}${alle.length ? '' : `<p class="matt">${q ? 'Niemand gefunden.' : 'Noch niemand da.'} Hier steht, wer sein Discord verknüpft oder eine Freigabe angefragt hat.</p>`}`);
  }
  const stufe = (u, n) => sicher(aendern({ [`rechte/${u}`]: n || null, ...(offen[u] !== undefined ? { [`anfragen/${u}`]: null } : {}) }));
  async function dazu() {
    const e = $('#rneu'), id = e.value.replace(/\D/g, ''), u = `dc${id}`; if (id.length < 17 || id.length > 20) { melde('Eine Discord-ID hat 17 bis 20 Ziffern.'); e.focus(); return; } if (u === besitzer || u === ich()) { melde('Das bist du selbst oder der Besitzer der Seite.'); return; }
    if (leute[u] || rechte[u]) { e.value = ''; suche = $('#rsuche').value = id; liste(); melde('Diese ID steht schon in der Liste.'); return; } if (await sicher(aendern({ [`leute/${u}`]: { name: 'Noch nie hier', vorab: true, t: jetzt() }, [`rechte/${u}`]: 1 })) !== 'fehler') { e.value = ''; melde('Eingetragen. Nach dem Verknüpfen darf die Person Räume erstellen.'); }
  }

  // ---------- Fenster: Was wird gespeichert?
  function daten() {
    menue = false; const z = (t, x) => `<div><b>${t}</b><p>${x}</p></div>`;
    dialog(`<h1>Was wird gespeichert?</h1><div class="dat">${z('Ohne Discord', 'Der Name, den du eintippst, und dein Spielstand.')}${z('Mit Discord', 'Dazu dein Discord-Name, dein Bild und deine Discord-ID.')}${z('Bestenliste', 'Mit Discord stehen dein Name, dein Bild und deine Glühwürmchen in der Bestenliste. Die kann auf der Startseite jeder öffnen.')}${z('Nicht gespeichert', 'Deine E-Mail-Adresse, deine Nachrichten, deine Server und deine Freunde.')}${z('Kamera und Mikrofon', 'Laufen direkt zwischen euch und werden nicht gespeichert.')}${z('Löschen', 'Die Verknüpfung löst du jederzeit selbst, oben rechts über deinen Namen.')}</div><a class="dlink" href="datenschutz.html" target="_blank" rel="noopener">Ganze Datenschutz-Seite</a><div class="kn">${gross('zu', 'ok', 'Verstanden')}</div>`);
  }
  const K = {
    dc: starten, dcneu() { menue = false; return starten(); }, dcm() { menue = !menue; }, dcweg() { menue = false; dialog(`<h1>Verknüpfung lösen?</h1><p>Dein Name, dein Bild und deine Discord-ID werden hier gelöscht, auch deine Freigabe und deine Punkte in der Bestenliste. Du kannst danach ohne Discord weiterspielen.</p><div class="kn">${gross('dcwegja', 'x', 'Lösen', 'rot')}${gross('zu', 'zur', 'Abbrechen', 'leer')}</div>`); }, dcwegja: loesen,
    daten, fragen, rechte: rechteAuf, rja: (e) => stufe(e.u, 1), rnein: (e) => sicher(aendern({ [`anfragen/${e.u}`]: false })), rstufe: (e) => stufe(e.u, +e.v), rdazu: dazu,
  };
  document.addEventListener('input', (e) => { if (e.target.id === 'rsuche') { suche = e.target.value; liste(); } if (e.target.id === 'rneu') { const s = e.target.value.replace(/\D/g, ''); if (s !== e.target.value) e.target.value = s; } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'rneu') dazu(); if (e.key === 'Escape' && menue) { menue = false; w.malen(); } });
  document.addEventListener('click', (e) => { if (menue && !e.target.closest('#konto')) { menue = false; w.malen(); } });
  addEventListener('pageshow', (e) => { if (e.persisted && laeuft) { laeuft = false; w.malen(); } }); // mit der Zurück-Taste von Discord wiedergekommen
  // Wer schon mal hier war, wird gleich verbunden, damit Schild und Freigabe stimmen
  async function los(link) { const z = await zurueck(); if (z === 'direkt' || (!z && link)) { await w.direkt(); return; } if (z) return; if (profil || lager.g('recht') || lager.g('anfrage')) try { await w.verbinden(); w.malen(); } catch (e) { console.warn('verbinden', e.code || e.message); } }
  const verknuepfen = () => (da() ? '' : `${dcKn}<p class="matt frei">${wozu} <a href="datenschutz.html" target="_blank" rel="noopener">Datenschutz</a></p>`);
  return { K, malen, hoeren, verknuepfen, frisch: async (ausweis) => (await helfer({ ausweis })).token, darf, freigabe, los, zugemacht() { fenster = ''; abF.forEach((f) => f()); abF = []; }, frei: () => recht > 0 || (!bekannt && !!lager.g('recht')), bild: () => (da() && ich() ? profil.bild : null), profil: () => (da() ? profil : null) };
}
