// Texte des automatischen Sprechers. da = Länge der vorhandenen Aufnahmen in Millisekunden: stimme/<Nummer>-<Fassung>.mp3
// t ist die erste Fassung, mehr sind weitere Texte für dieselbe Stelle: Fassung 2 ist mehr[0]. In jeder Runde ist eine andere dran.
// Fehlt bei allen Fassungen die Aufnahme, erscheint nur der Untertitel. Sind nur manche aufgenommen, kommen nur diese.
export const TEXTE = {
  1: { t: 'Willkommen im Dorf. Sieh dir deine Karte an. Erzähle niemandem, wer du bist.', mehr: ['Kommt näher, ihr Dorfbewohner. Seht euch eure Karte an und behaltet euer Geheimnis gut für euch.', 'Ein neuer Abend im Dorf beginnt. Schau auf deine Karte. Aber vertraue niemandem.'], da: [6139, 6531, 6034] },
  2: { t: 'Die Nacht bricht ein. Das ganze Dorf schläft ein.', mehr: ['Der Mond steht hoch am Himmel. Das Dorf schließt die Augen.', 'Die Lichter im Dorf gehen aus. Schlaft gut, wenn ihr könnt.'], da: [3918, 3918, 4441] },
  3: { t: 'Die Seherin erwacht. Wessen wahres Gesicht möchtest du heute Nacht sehen?', mehr: ['Die Seherin schlägt die Augen auf. Welches Geheimnis möchtest du heute Nacht lüften?', 'Im Haus der Seherin flackert eine Kerze. Wen möchtest du dir genauer ansehen?'], da: [5042, 5277, 5251] },
  4: { t: 'Du hast genug gesehen. Die Seherin schläft wieder ein.', mehr: ['Die Karten haben gesprochen. Die Seherin schließt wieder die Augen.', 'Bewahre dein Wissen gut. Die Seherin schläft wieder ein.'], da: [3944, 4206, 4127] },
  5: { t: 'Die Werwölfe erwachen. Und sie haben Hunger. Wen holt ihr euch heute Nacht?', mehr: ['Ein Heulen zieht durch den Wald. Die Werwölfe erwachen. Wer steht heute auf eurer Speisekarte?', 'Krallen kratzen an den Türen. Die Werwölfe sind wach. Wen wollt ihr fressen?'], da: [5773, 6766, 5799] },
  6: { t: 'Die Wahl ist getroffen. Die Werwölfe schleichen zurück und schlafen ein.', mehr: ['Im Wald wird es wieder still. Die Werwölfe legen sich schlafen.', 'Die Werwölfe verschwinden im Nebel und schließen die Augen.'], da: [4780, 4362, 3631] },
  7: { t: 'Die Hexe erwacht. Vor ihr stehen ihre Tränke. Möchtest du heilen, vergiften oder einfach zusehen?', mehr: ['Im Kessel brodelt es. Die Hexe erwacht. Rettest du ein Leben, oder nimmst du eines?', 'Die Hexe öffnet die Augen und greift nach ihren Fläschchen. Heiltrank, Gift oder gar nichts?'], da: [7628, 6374, 6191] },
  8: { t: 'Die Sonne geht auf. Doch nicht alle sind noch am Leben.', mehr: ['Der Hahn kräht. Doch nicht jeder im Dorf hört ihn noch.', 'Der Morgen graut. Das Dorf erwacht, und es fehlt jemand.'], da: [3448, 4023, 4467] },
  9: { t: 'Die Sonne geht auf. Und wie durch ein Wunder leben alle noch.', mehr: ['Der Hahn kräht, und alle sind noch da. Was für ein Glück!', 'Ein neuer Tag beginnt. Niemand fehlt. Das Dorf atmet auf.'], da: [3709, 4232, 5486] },
  10: { t: 'Der Tag gehört euch. Redet miteinander und stimmt ab, wann immer ihr wollt.', mehr: ['Wer von euch spielt falsch? Redet miteinander. Abstimmen könnt ihr ab sofort.', 'Wem traut ihr am wenigsten? Beratet euch und gebt eure Stimme ab. Bis zum Abend dürft ihr sie noch ändern.'], da: [5303, 6322, 7471] },
  11: { t: 'Die Hexe verkorkt ihre Tränke und schläft wieder ein.', mehr: ['Der Kessel kühlt ab. Die Hexe schließt wieder die Augen.', 'Die Hexe löscht das Feuer und schläft wieder ein.'], da: [3291, 3631, 2769] },
  12: { t: 'Der Dieb erwacht. Zwei Karten liegen vor dir. Möchtest du tauschen?', mehr: ['Eine Gestalt schleicht durch die Gassen. Der Dieb erwacht. Behältst du deine Karte, oder nimmst du eine andere?'], da: [5590, 7654] },
  13: { t: 'Der Dieb verschwindet in der Dunkelheit und schläft wieder ein.', mehr: ['Auf leisen Sohlen schleicht der Dieb nach Hause und schläft wieder ein.'], da: [3422, 4284] },
  14: { t: 'Amor erwacht. Wen treffen heute deine Pfeile?', mehr: ['Amor spannt seinen Bogen. Welche zwei Herzen sollen zueinander finden?'], da: [3840, 4911] },
  15: { t: 'Zwei Herzen schlagen nun im selben Takt. Amor schläft wieder ein.', mehr: ['Die Pfeile haben getroffen. Amor schließt zufrieden die Augen.'], da: [4859, 4075] },
  16: { t: 'Das Dorf braucht einen Anführer. Wer soll euer Hauptmann sein?', mehr: ['Jemand muss das Dorf führen. Wem vertraut ihr das Amt des Hauptmanns an?'], da: [4232, 4833] },
  17: { t: 'Der Jäger ist gefallen. Doch sein Gewehr ist noch geladen.', mehr: ['Der Jäger geht nicht allein. Eine Kugel hat er noch.'], da: [4023, 3553] },
  18: { t: 'Der Hauptmann ist tot. Wem gibt er sein Amt weiter?', mehr: ['Der Hauptmann ist gefallen. Wer soll an seine Stelle treten?'], da: [3892, 4075] },
  19: { t: 'Gleichstand. Der Hauptmann hat das letzte Wort.', mehr: ['Die Stimmen sind gleich verteilt. Jetzt entscheidet der Hauptmann.'], da: [3527, 4075] },
  20: { t: 'Das Dorf ist sich nicht einig. Heute stirbt niemand.', mehr: ['Das Dorf kann sich nicht entscheiden. Heute muss niemand gehen.', 'Keine Entscheidung. Für heute kommen alle mit dem Leben davon.'], da: [3918, 3944, 3971] },
  21: { t: 'Alle Werwölfe sind besiegt. Das Dorf ist gerettet!', mehr: ['Der letzte Werwolf ist gefallen. Endlich kann das Dorf wieder ruhig schlafen!'], da: [4049, 4676] },
  22: { t: 'Die Werwölfe haben gewonnen. Das Dorf gehört jetzt ihnen.', mehr: ['Das letzte Licht im Dorf erlischt. Die Werwölfe haben gewonnen.'], da: [3971, 4180] },
  23: { t: 'Nur die Liebenden sind noch am Leben. Die Liebe hat gewonnen.', mehr: ['Alle anderen sind fort. Zwei Herzen sind geblieben. Die Liebenden haben gewonnen.'], da: [3971, 5851] },
  24: { t: 'Niemand hat überlebt. Im Dorf ist es still geworden.', mehr: ['Kein Licht, keine Stimme, kein Leben. Niemand hat gewonnen.'], da: [4023, 5146] },
  // 25 bis 34 sind schon als Texte vergeben und kommen mit den Aufnahmen dazu
  35: { t: 'Die Verliebten erwachen. Schaut euch tief in die Augen.', mehr: ['Zwei Verliebte öffnen die Augen. Erkennt ihr einander?'], da: [3736, 3866] },
  36: { t: 'Die Verliebten träumen voneinander und schlafen wieder ein.', mehr: ['Die Verliebten schließen die Augen und träumen vom nächsten Tag.'], da: [3239, 3396] },
  37: { t: 'Nur noch ein Werwolf ist übrig. Doch der Jäger hat ihn schon im Visier. Das Dorf hat gewonnen!', mehr: ['Der letzte Werwolf steht dem Jäger gegenüber. Ein Schuss, und es ist vorbei. Das Dorf hat gewonnen!'], da: [6713, 7210] },
  // Das Dorf, zu Beginn jeder Runde. Im Spiel (Repo jojo-play) werden daraus auch kürzere Fassungen geschnitten
  41: { t: 'Jeder von euch hat ein eigenes Haus im Dorf. Deines erkennst du am goldenen Licht. Wem die anderen gehören, bleibt geheim. Stirbt jemand, gehen in seinem Haus die Lichter aus.', mehr: ['Hinter jedem Licht wohnt einer von euch. Dein eigenes Haus leuchtet golden. Doch wer in den anderen wohnt, weiß niemand. Stirbt jemand, bleibt sein Haus nachts dunkel.'], da: [] },
  42: { t: 'Achtet nachts auf das Dorf. Es zeigt euch, welche Rolle gerade wach ist.', mehr: ['Himmel und Dorf verraten, welche Rolle wach ist.'], da: [] },
  48: { t: 'Nachts sind manche von euch auf den Wegen im Dorf unterwegs. Führt ihr Weg an deinem Haus vorbei, siehst du eine Laterne und hörst Schritte. Wer es war, bleibt geheim.', mehr: ['Achte nachts auf die Wege. Kommt jemand an deinem Haus vorbei, leuchtet dort seine Laterne. Woher er kam und wohin er wollte, musst du selbst herausfinden.'], da: [] },
  // Vor der ersten stillen Zeit: 49 mit Laternen und Namensschildern, 50 nur mit Laternen, 51 nur mit Namensschildern
  49: { t: 'Alle schlafen wieder. Nun beginnt die stille Zeit. Denkt an die Wege und die Laternen. Wer wohnt wohl in welchem Haus? Tippt auf ein Haus und stellt ein Namensschild davor. Auch eine Rolle könnt ihr daran hängen. Eure Schilder seht nur ihr selbst.', da: [] },
  50: { t: 'Alle schlafen wieder. Nun beginnt die stille Zeit. Denkt an die Wege und die Laternen. Wer war heute Nacht wohl unterwegs?', da: [] },
  51: { t: 'Alle schlafen wieder. Nun beginnt die stille Zeit. Wer wohnt wohl in welchem Haus? Tippt auf ein Haus und stellt ein Namensschild davor. Auch eine Rolle könnt ihr daran hängen. Eure Schilder seht nur ihr selbst.', da: [] },
};
// Zwei Stimmen: männlich liegt in stimme/ (Längen in da), weiblich in stimme/frau/ unter denselben Namen (Längen hier, z. B. 1: [6100, 6500, 6000]).
// Was die Sprecherin noch nicht aufgenommen hat, spricht die männliche Stimme.
export const FRAU = {};
// Hörprobe für die Auswahl der Stimme, kommt im Spiel selbst nicht vor: stimme/40-1.mp3 und stimme/frau/40-1.mp3
export const PROBE = { n: 40, mann: 'So hört sich die Stimme des automatischen Sprechers an.', frau: 'So hört sich die Stimme der automatischen Sprecherin an.', da: [3056] };
export const aufnahme = (n, v, frau) => `${frau && FRAU[n]?.[v - 1] ? 'frau/' : ''}${n}-${v}`;
export const satz = (n, v) => TEXTE[n].mehr?.[v - 2] || TEXTE[n].t;
export const WACH = { dieb: 12, amor: 14, liebe: 35, seherin: 3, wolf: 5, hexe: 7 }, SCHLAF = { dieb: 13, amor: 15, liebe: 36, seherin: 4, wolf: 6, hexe: 11 };
export const SIEG = { dorf: 21, jaeger: 37, wolf: 22, liebe: 23, niemand: 24 };
// Welche Geräusche an welcher Stelle passen, und wie oft (0 bis 1). Nichts davon verrät, was jemand gerade tut.
export const ATMO = {
  nacht: [0.7, ['k:eule', 'k:wind', 'k:uhr', 'k:donner']], liebe: [0.5, ['amor1']], seherin: [0.35, ['seherin2']], wolf: [0.65, ['k:wolf', 'k:herz', 'k:fluester']], hexe: [0.5, ['k:blubb', 'k:lache']],
  tote: [0.6, ['k:kraehe', 'k:dun']], tag: [0.6, ['k:tuer', 'k:kraehe', 'k:wind', 'k:klopf']], wahl: [0.5, ['k:dun', 'k:herz']],
};
