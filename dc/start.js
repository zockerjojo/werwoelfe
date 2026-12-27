// Kleines Startfenster für Discord („Aktivität“). Das Spiel selbst läuft im Browser, weil Discord hier weder Mikrofon noch Kamera zwischen den Spielern erlaubt.
// Solange das Fenster offen ist, zeigt Discord im Profil „Werwölfe“ an. Alle im selben Fenster sehen denselben Raum.
import { DiscordSDK } from './discord-sdk.js?v=1';

const APP = '1586545812488327208', SEITE = 'https://xn--werwlfe-d1a.site/';
const DATEN = new URLSearchParams(location.search).has('emu') ? 'http://127.0.0.1:9000/aktiv/' : '/fb/aktiv/', ENDE = DATEN.startsWith('http') ? '.json?ns=werwolf-blutmond-default-rtdb' : '.json'; // /fb zeigt bei Discord auf die Datenbank (URL-Zuordnung)
const mitte = document.getElementById('mitte');
let sdk = null, fenster = '', code = null, zahl = 0, geklickt = false, alt = '';

const lade = (h) => { if (h !== alt) { alt = h; mitte.innerHTML = h; } };
function malen() {
  const offen = geklickt ? '<p>Das Spiel öffnet sich im Browser. Lass dieses Fenster offen, dann sehen deine Freunde, dass du spielst.</p>' : '', leute = zahl > 1 ? `<p class="klein">${zahl} Leute sind in diesem Fenster.</p>` : '', dazu = '<button type="button" class="leer" data-a="einladen">Freunde einladen</button>';
  lade(code ? `<p>Der Raum ist offen</p><p class="code">${code}</p><button type="button" data-a="spielen">Im Browser mitspielen</button>${dazu}${offen}${leute}`
    : `<p>Noch ist kein Raum offen.</p><p class="klein">Der Spielleiter erstellt den Raum. Bei allen anderen erscheint hier dann der Knopf zum Mitspielen.</p><button type="button" data-a="oeffnen">Raum erstellen</button>${dazu}${offen}${leute}`);
}
async function auf(adresse) {
  geklickt = true; malen();
  try { await sdk.commands.openExternalLink({ url: adresse }); } catch (e) { console.warn('Link', e); window.open(adresse, '_blank', 'noopener'); }
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-a]')?.dataset.a;
  if (a === 'spielen' && code) auf(`${SEITE}#${code}`); if (a === 'oeffnen') auf(`${SEITE}#dc=${fenster}`);
  if (a === 'einladen') sdk.commands.openInviteDialog().catch((f) => { console.warn('Einladen', f); });
});
// Alle paar Sekunden nachsehen, ob der Raum offen ist. Gibt es keinen, lehnt die Datenbank die Anfrage ab.
async function nachsehen() {
  if (!document.hidden) try {
    const a = await fetch(`${DATEN}${fenster}${ENDE}`, { cache: 'no-store' }), d = a.ok ? await a.json() : null, c = /^[A-Z0-9]{5}$/.test(d?.c) ? d.c : null;
    if (a.ok || a.status === 401 || a.status === 403) { if (c !== code) { code = c; geklickt = false; } malen(); }
  } catch (e) { console.warn('Raum', e); }
  setTimeout(nachsehen, 4000);
}
async function los() {
  if (!new URLSearchParams(location.search).has('frame_id')) { lade(`<p>Dieses Fenster gehört zu Discord.</p><a class="g" href="${SEITE}">Zum Spiel</a>`); return; }
  sdk = new DiscordSDK(APP);
  // Aus der Nummer, die Discord diesem Fenster gibt, wird ein Fingerabdruck. So landet nichts über Server oder Kanal in der Datenbank.
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sdk.instanceId)); fenster = Array.from(new Uint8Array(h), (z) => z.toString(16).padStart(2, '0')).join('').slice(0, 24);
  malen(); nachsehen(); await sdk.ready();
  const zaehlen = (d) => { zahl = d?.participants?.length || 0; malen(); };
  sdk.subscribe('ACTIVITY_INSTANCE_PARTICIPANTS_UPDATE', zaehlen).catch(() => {}); sdk.commands.getInstanceConnectedParticipants().then(zaehlen).catch(() => {});
}
los().catch((e) => { console.warn(e); if (!alt) lade(`<p>Das hat nicht geklappt. Schließ das Fenster und starte es neu.</p>`); });
