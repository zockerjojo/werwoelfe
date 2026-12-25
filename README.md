# Werwölfe

Browser-Spiel für bis zu 20 Freunde und einen Sprecher, für PC und Handy.

- `index.html`, `stil.css`, `js/`: die Website (GitHub Pages)
- `js/spiel.js`: Spielregeln, `js/app.js`: Oberfläche und Sprecher-Logik, `js/rtc.js`: Bild und Ton, `js/klang.js`: Musik
- `js/firebase.js`: Firebase-SDK 12, fertig gebündelt
- `database.rules.json`: Regeln der Realtime Database (in der Firebase-Konsole unter Realtime Database > Regeln)

Bild und Ton laufen direkt zwischen den Browsern. Firebase speichert nur Räume, Rollen und Stimmen.

`musik/` und `klang/` enthalten eigene Musikstücke und Geräusche, erzeugt mit den Skripten in `werkzeug/`.

`klang/glas.mp3` ist eine echte Aufnahme von gevaroy (freesound.org/s/173607, CC0), bezogen über den Datensatz ESC-50.
