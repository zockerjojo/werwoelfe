# Werwölfe

Browser-Spiel für bis zu 20 Freunde und einen Sprecher, für PC und Handy.

- `index.html`, `stil.css`, `js/`: die Website (GitHub Pages)
- `js/spiel.js`: Spielregeln, `js/app.js`: Oberfläche und Sprecher-Logik, `js/rtc.js`: Bild und Ton, `js/klang.js`: Musik
- `js/firebase.js`: Firebase-SDK 12, fertig gebündelt aus `werkzeug/firebase.js` (dort steht der Befehl)
- `bilder/`: fertige Karten- und Hintergrundbilder. Gezeichnet sind sie in `js/bilder.js`; nach Änderungen dort `python3 werkzeug/bilder.py` starten und `BILD` in `js/app.js` hochzählen
- `database.rules.json`: Regeln der Realtime Database (in der Firebase-Konsole unter Realtime Database > Regeln)

Bild und Ton laufen direkt zwischen den Browsern. Firebase speichert nur Räume, Rollen und Stimmen.

Der Browser des Raum-Erstellers leitet das Spiel (`host`). Ist er länger als 20 Sekunden weg, übernimmt ein anderer Spieler; `pub/vertritt` merkt sich, wer den Raum zurückbekommt. Dafür müssen die Regeln aus `database.rules.json` in Firebase eingetragen sein.

`musik/` und `klang/` enthalten eigene Musikstücke und Geräusche, erzeugt mit den Skripten in `werkzeug/`.

`klang/glas1.mp3` bis `glas3.mp3` sind echte Aufnahmen (CC0) von freesound.org: 173607 und 173559 von gevaroy, 112213 von m1a2t3z4, bezogen über den Datensatz ESC-50.

`klang/wolf.mp3`, `schuss.mp3`, `fluester.mp3`, `lache.mp3` und `uebergang.mp3` hat der Betreiber beigesteuert.
- `js/stimme.js` und `stimme/`: Texte und Aufnahmen des automatischen Sprechers (`stimme/<Nummer>-<Fassung>.mp3`, Längen in `js/stimme.js`), `werkzeug/stimme.py` säubert neue Aufnahmen
