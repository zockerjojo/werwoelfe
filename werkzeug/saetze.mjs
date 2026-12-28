// Schreibt saetze.json: alle Texte des Sprechers für die Übersicht des Besitzers (Repo jojo-play). Nach jeder Änderung an js/stimme.js oder js/stellen.js: node werkzeug/saetze.mjs
import { writeFileSync } from 'node:fs';
import { TEXTE, PROBE, satz } from '../js/stimme.js';
import { STELLEN } from '../js/stellen.js';
const l = STELLEN.flatMap(([nr, kategorie]) => (nr === PROBE.n ? [{ datei: `${nr}-1`, nr, kategorie, text: PROBE.mann, frau: PROBE.frau }] : [TEXTE[nr].t, ...(TEXTE[nr].mehr || [])].map((_, x) => ({ datei: `${nr}-${x + 1}`, nr, kategorie, text: satz(nr, x + 1) }))));
writeFileSync(new URL('../saetze.json', import.meta.url), `${JSON.stringify(l, null, 1)}\n`);
