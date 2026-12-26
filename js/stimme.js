// Texte des automatischen Sprechers. da = Länge der vorhandenen Aufnahmen in Millisekunden: stimme/<Nummer>-<Fassung>.mp3
// Ohne Aufnahme (da leer) erscheint nur der Untertitel. Gibt es mehrere Fassungen, wechseln sie sich zufällig ab.
export const TEXTE = {
  1: { t: 'Willkommen im Dorf. Sieh dir deine Karte an. Erzähle niemanden, wer du bist.', da: [6870] },
  2: { t: 'Die Nacht bricht ein. Das ganze Dorf schläft ein.', da: [3997] },
  3: { t: 'Die Seherin erwacht. Wessen wahres Gesicht möchtest du heute Nacht sehen?', da: [4990] },
  4: { t: 'Du hast genug gesehen. Die Seherin schläft wieder ein.', da: [3422] },
  5: { t: 'Die Werwölfe erwachen. Und sie haben Hunger. Wen holt ihr euch heute Nacht?', da: [5538] },
  6: { t: 'Die Wahl ist getroffen. Die Werwölfe schleichen zurück und schlafen ein.', da: [4702] },
  7: { t: 'Die Hexe erwacht. Vor ihr stehen ihre Tränke. Möchtest du heilen, vergiften oder einfach zusehen?', da: [8412] },
  8: { t: 'Die Sonne geht auf. Doch nicht alle sind noch am Leben.', da: [3318] },
  9: { t: 'Die Sonne geht auf. Und wie durch ein Wunder leben alle noch.', da: [4755] },
  10: { t: 'Genug geredet. Das Dorf muss sich entscheiden. Wen klagt ihr an?', da: [4441] },
  11: { t: 'Die Hexe verkorkt ihre Tränke und schläft wieder ein.', da: [] },
  12: { t: 'Der Dieb erwacht. Zwei Karten liegen vor dir. Möchtest du tauschen?', da: [] },
  13: { t: 'Der Dieb verschwindet in der Dunkelheit und schläft wieder ein.', da: [] },
  14: { t: 'Amor erwacht. Wen treffen heute deine Pfeile?', da: [] },
  15: { t: 'Zwei Herzen schlagen nun im selben Takt. Amor schläft wieder ein.', da: [] },
  16: { t: 'Das Dorf braucht einen Anführer. Wer soll euer Hauptmann sein?', da: [] },
  17: { t: 'Der Jäger ist gefallen. Doch sein Gewehr ist noch geladen.', da: [] },
  18: { t: 'Der Hauptmann ist tot. Wem gibt er sein Amt weiter?', da: [] },
  19: { t: 'Gleichstand. Der Hauptmann hat das letzte Wort.', da: [] },
  20: { t: 'Das Dorf ist sich nicht einig. Heute stirbt niemand.', da: [] },
  21: { t: 'Alle Werwölfe sind besiegt. Das Dorf ist gerettet!', da: [] },
  22: { t: 'Die Werwölfe haben gewonnen. Das Dorf gehört jetzt ihnen.', da: [] },
  23: { t: 'Nur die Liebenden sind noch am Leben. Die Liebe hat gewonnen.', da: [] },
  24: { t: 'Niemand hat überlebt. Im Dorf ist es still geworden.', da: [] },
  // 25 bis 34 sind schon als Texte vergeben und kommen mit den Aufnahmen dazu
  35: { t: 'Die Verliebten erwachen. Schaut euch tief in die Augen.', da: [] },
  36: { t: 'Die Verliebten träumen voneinander und schlafen wieder ein.', da: [] },
  37: { t: 'Nur noch ein Werwolf ist übrig. Doch der Jäger hat ihn schon im Visier. Das Dorf hat gewonnen!', da: [] },
};
export const WACH = { dieb: 12, amor: 14, liebe: 35, seherin: 3, wolf: 5, hexe: 7 }, SCHLAF = { dieb: 13, amor: 15, liebe: 36, seherin: 4, wolf: 6, hexe: 11 };
export const SIEG = { dorf: 21, jaeger: 37, wolf: 22, liebe: 23, niemand: 24 };
// Welche Geräusche an welcher Stelle passen, und wie oft (0 bis 1). Nichts davon verrät, was jemand gerade tut.
export const ATMO = {
  nacht: [0.7, ['k:eule', 'k:wind', 'k:uhr', 'k:donner']], liebe: [0.5, ['amor1']], seherin: [0.35, ['seherin2']], wolf: [0.65, ['k:wolf', 'k:herz', 'k:fluester']], hexe: [0.5, ['k:blubb', 'k:lache']],
  tote: [0.6, ['k:kraehe', 'k:dun']], tag: [0.6, ['k:tuer', 'k:kraehe', 'k:wind', 'k:klopf']], wahl: [0.5, ['k:dun', 'k:herz']],
};
