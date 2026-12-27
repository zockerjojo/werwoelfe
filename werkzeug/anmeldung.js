// Kleiner Helfer bei Cloudflare Workers (kostenlos): Er prüft eine Anmeldung mit Discord und stellt dafür eine Eintrittskarte für Firebase aus.
// Die Website allein kann das nicht sicher, denn im Browser lässt sich alles fälschen. Der Helfer speichert nichts.
// Einstellungen im Worker (Settings > Variables and Secrets): FIREBASE = Schlüsseldatei des Dienstkontos als ganzer Text (Typ „Secret“), DISCORD = Client-ID der Discord-App.
const SEITE = 'https://xn--werwlfe-d1a.site', ART = 'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit', WER = 'DiscordBot (https://xn--werwlfe-d1a.site, 1)', WEB = 'AIzaSyD_Xwd_Qm47Pz9jD7-8jOCx1FB_Sj9o-fI'; // WEB = öffentliche Kennung der Website bei Firebase, kein Geheimnis
const b64 = (d) => { let s = ''; for (const x of d) s += String.fromCharCode(x); return btoa(s); };
const url64 = (d) => b64(typeof d === 'string' ? new TextEncoder().encode(d) : new Uint8Array(d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
let merk = null; // der eingelesene Schlüssel, damit das nicht bei jedem Aufruf neu passiert
async function schluessel(text) {
  if (merk?.text === text) return merk; const k = JSON.parse(text), roh = Uint8Array.from(atob(k.private_key.replace(/-----[^-]+-----|\s/g, '')), (c) => c.charCodeAt(0));
  merk = { text, konto: k.client_email, key: await crypto.subtle.importKey('pkcs8', roh, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']) }; return merk;
}
// Eintrittskarte: fünf Minuten gültig, der Name steht mit drin, damit ihn die Datenbank prüfen kann
async function karte(text, uid, dn) {
  const s = await schluessel(text), jetzt = Math.floor(Date.now() / 1000), t = `${url64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${url64(JSON.stringify({ iss: s.konto, sub: s.konto, aud: ART, iat: jetzt, exp: jetzt + 300, uid, claims: { dn } }))}`;
  return `${t}.${url64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', s.key, new TextEncoder().encode(t)))}`;
}
// Das Profilbild kommt als kleiner Text zurück. So müssen die Mitspieler es nicht selbst bei Discord laden.
async function profilbild(u) {
  const a = u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.webp?size=128` : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(u.id) >> 22n) % 6n)}.png`;
  try { const r = await fetch(a), art = (r.headers.get('content-type') || '').split(';')[0], d = new Uint8Array(await r.arrayBuffer()); return r.ok && /^image\/(webp|png|jpeg|gif)$/.test(art) && d.length <= 14000 ? `data:${art};base64,${b64(d)}` : null; } catch { return null; }
}
export default {
  async fetch(anfrage, env) {
    const von = anfrage.headers.get('Origin'), kopf = { 'Access-Control-Allow-Origin': SEITE, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Max-Age': '86400', 'Cache-Control': 'no-store', Vary: 'Origin' };
    const gib = (o, status = 200) => Response.json(o, { status, headers: kopf });
    if (anfrage.method === 'OPTIONS') return new Response(null, { status: 204, headers: kopf });
    if (anfrage.method === 'GET') return gib({ bereit: !!env.DISCORD && !!env.FIREBASE && await schluessel(env.FIREBASE).then((s) => s.konto.endsWith('@werwolf-blutmond.iam.gserviceaccount.com'), () => false) }); // Selbsttest: Ist alles eingerichtet und passt der Schlüssel? Verrät nur ja oder nein
    if (von !== SEITE || anfrage.method !== 'POST') return gib({ fehler: 'falsch' }, 403);
    if (!env.FIREBASE || !env.DISCORD) return gib({ fehler: 'einrichtung' }, 500);
    let e; try { e = await anfrage.json(); } catch { e = {}; }
    // Verknüpfung lösen: Firebase löscht ein Konto nur kurz nach einer Anmeldung. Wer sich mit seiner gültigen Anmeldung ausweist, bekommt dafür eine frische Karte für sich selbst.
    if (e.ausweis) try {
      const n = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${WEB}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: String(e.ausweis).slice(0, 5000) }) }), uid = n.ok ? (await n.json()).users?.[0]?.localId : '';
      return /^dc\d{15,21}$/.test(uid || '') ? gib({ token: await karte(env.FIREBASE, uid, '') }) : gib({ fehler: 'code' }, 403);
    } catch (f) { console.log('Ausweis', f.message); return gib({ fehler: 'voll' }, 502); }
    if (!/^[\w-]{10,200}$/.test(e.code || '') || !/^[\w.~-]{43,128}$/.test(e.pruef || '')) return gib({ fehler: 'falsch' }, 400);
    try {
      const t = await fetch('https://discord.com/api/v10/oauth2/token', { method: 'POST', headers: { 'User-Agent': WER }, body: new URLSearchParams({ client_id: env.DISCORD, grant_type: 'authorization_code', code: e.code, redirect_uri: `${SEITE}/`, code_verifier: e.pruef, ...(env.GEHEIM ? { client_secret: env.GEHEIM } : {}) }) });
      if (!t.ok) { console.log('Token', t.status, (await t.text()).slice(0, 300)); return gib({ fehler: t.status === 429 || t.status >= 500 ? 'voll' : 'code' }, 502); }
      const z = await t.json(), a = await fetch('https://discord.com/api/v10/users/@me', { headers: { Authorization: `Bearer ${z.access_token}`, 'User-Agent': WER } });
      if (!a.ok) { console.log('Nutzer', a.status); return gib({ fehler: 'voll' }, 502); }
      const u = await a.json(); if (!/^\d{15,21}$/.test(u.id || '')) return gib({ fehler: 'code' }, 502);
      const name = [...String(u.global_name || u.username || 'Discord').trim()].slice(0, 32).join(''), [token, bild] = await Promise.all([karte(env.FIREBASE, `dc${u.id}`, name), profilbild(u)]); return gib({ token, id: u.id, name, bild });
    } catch (f) { console.log('Fehler', f.message); return gib({ fehler: 'voll' }, 502); }
  },
};
