# Werwölfe

> **Umgezogen:** Gespielt wird auf https://jojo-gg.pages.dev/werwoelfe/, der Code dafür liegt im Repo `jojo-play` unter `public/werwoelfe/`. `index.html` hier leitet dorthin weiter, mit Raum-Code. Wer noch in einem laufenden Raum ist, spielt hier zu Ende. Änderungen am Spiel nur noch dort machen. Weiter gebraucht werden hier: die Aufnahme-Seiten, `saetze.json`, `stimme/` und `dc/` (Startfenster für Discord), dazu `werkzeug/`.

Browser-Spiel für bis zu 20 Freunde und einen Sprecher, für PC und Handy.

- `index.html`, `stil.css`, `js/`: die Website (GitHub Pages)
- `js/app.js`: Oberfläche und Sprecher-Logik, `js/spiel.js`: Spielregeln, `js/rtc.js`: Bild und Ton zwischen den Browsern, `js/symbole.js`: alle Symbole
- `js/klang.js`: Musik und Geräusche abspielen, `js/effekte.js`: im Browser erzeugte Geräusche, `js/klaenge.js`: Liste der Geräusche für den Sprecher
- `js/stimme.js` und `stimme/`: Texte und Aufnahmen des automatischen Sprechers (`stimme/<Nummer>-<Fassung>.mp3`, Längen in `js/stimme.js`; je Satz mehrere Fassungen, jede Runde ist eine andere dran), `werkzeug/stimme.py` säubert neue Aufnahmen
- Zwei Stimmen: männlich in `stimme/`, weiblich in `stimme/frau/` (Längen in `FRAU` in `js/stimme.js`). Jeder wählt sie in den Einstellungen für sein Gerät, fehlende weibliche Aufnahmen ersetzt die männliche Stimme. `40-1.mp3` ist die Hörprobe dazu (`PROBE`)
- Die Stimme des automatischen Sprechers ist eine KI-Stimme, erzeugt mit Phonon 40m Deutsch von Gradium ([CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), nur nicht kommerziell)
- `aufnahme.html` (Maike), `aufnahme.html?anna` (Anna) und `aufnahme.html?mann` (Dustin, auch über `aufnahme-mann.html`): Seite, auf der echte Stimmen die Sätze per Link einsprechen. Name, Bild und Farben stehen in `LEUTE`, die Aufnahmen sind getrennt. Texte ändern und hinzufügen kann nur der Besitzer. Speichert nur im Browser, am Ende entsteht eine Zip-Datei mit Namen wie in `stimme/`. Erst ein Satz je Kategorie, dann gehen die weiteren auf. Was gesprochen wurde, steht in `texte.json` in der Zip (`<Nummer>-eigen<Nr>` = eigene Texte von früher). Mit persönlichem Link (`#k=…`) und nach Zustimmung speichert die Seite alles auch online, im Repo `jojo-play` (`src/stimmen.js`). Anhören kann es dort nur der Besitzer. Er kann dort auch Aufnahmen zum Wiederholen markieren und Texte für alle ändern oder hinzufügen (`<Nummer>-extra<Nr>`). Dafür liest `jojo-play` die Datei `saetze.json`: Nach Änderungen an `js/stimme.js` oder `js/stellen.js` mit `node werkzeug/saetze.mjs` neu schreiben
- `js/daten.js`: Zugang zu Firebase, `js/firebase.js`: Firebase-SDK 12, fertig gebündelt aus `werkzeug/firebase.js` (dort steht der Befehl)
- `bilder/`: fertige Karten- und Hintergrundbilder. Gezeichnet sind sie in `werkzeug/zeichnungen.js`; nach Änderungen dort `python3 werkzeug/bilder.py` starten und `BILD` in `js/app.js` sowie `?b=` in `index.html` hochzählen
- `js/konto.js`: Anmelden mit dem Konto von Jojo GG
- `dc/`: kleines Startfenster für Discord (Aktivität), `dc/discord-sdk.js` ist das Discord-SDK, gebündelt mit esbuild. URL-Zuordnungen in der Discord-App: `/fb` auf die Datenbank, `/` auf `dc`
- `js/bestenliste.js`: Bestenliste der Glühwürmchen
- `js/qr.js`: QR-Code für die Einladung, wird im Browser gezeichnet
- `datenschutz.html`: Datenschutz-Seite, auch in der Discord-App als Link eingetragen
- `werkzeug/anmeldung.js`: früherer Helfer für die Anmeldung direkt mit Discord. Das Spiel benutzt ihn seit v62 nicht mehr
- `database.rules.json`: Regeln der Realtime Database (in der Firebase-Konsole unter Realtime Database > Regeln)

Bild und Ton laufen direkt zwischen den Browsern. Firebase speichert Räume, Rollen und Stimmen, dazu Konten und Rechte.

## Neue Fassung

Bei jeder Änderung an `js/` oder `stil.css` die Zahl hinter `?v=` überall gleich hochzählen (`index.html` und alle Dateien in `js/`), sonst zeigen Browser noch die alte. Eigene Zahlen haben nur Firebase (`js/daten.js` und `index.html`), die Bilder (`BILD`) die Töne (`TON` in `js/klang.js`) und die Rollen-Videos (`FILM`).

Die Videos in `filme/` und ihre Texte in `js/filme.js` macht `werkzeug/rollenvideos.py`. Es spielt jede Rolle im echten Spiel durch und nimmt das auf. Nach größeren Änderungen am Aussehen neu laufen lassen.

## Rechte

Mitspielen kann jeder mit dem Raum-Code. Räume erstellen darf nur, wer eine Freigabe hat. In der Datenbank steht das unter `rechte/<Nutzer>`: `1` = darf Räume erstellen, `2` = Admin. Nutzer mit Discord heißen `dc<Discord-ID>`.

Verteilt werden die Rechte im Admin-Bereich der Jojo-Seite (Repo `jojo-play`, `src/werwoelfe.js`). Sie greift mit einem Dienstkonto auf die Datenbank zu. Im Browser eines Admins läuft hier nur noch das Aufräumen alter Räume.

`besitzer` ist der Nutzer, dem niemand die Rechte nehmen kann. Er wird nur von Hand in der Firebase-Konsole eingetragen, zusammen mit `rechte/<Besitzer>` = `2`.

So läuft das Anmelden: Die Seite schickt zu `jojo-gg.pages.dev/#werwoelfe=<Stand>.<Prüfsumme>`, dort meldet man sich mit Passkey an, und es geht mit einem Einmal-Code zurück (PKCE). Den tauscht die Seite bei `/api/werwoelfe/karte` gegen eine Karte für Firebase. Die Kennung ist `dc<Discord-ID>`, wenn auf Jojo GG Discord verknüpft ist, sonst `dcj<Zufall>`. „dc“ am Anfang verlangen die Regeln der Datenbank für Bild und Bestenliste. Ändert sich die Verknüpfung, zieht Jojo GG die Punkte um.

## Spielleitung

Der Browser des Raum-Erstellers leitet das Spiel (`host`). Ist er länger als 20 Sekunden weg, übernimmt ein anderer Spieler; `pub/vertritt` merkt sich, wer den Raum zurückbekommt. Dafür müssen die Regeln aus `database.rules.json` in Firebase eingetragen sein.

`musik/` und `klang/` enthalten eigene Musikstücke und Geräusche, erzeugt mit den Skripten in `werkzeug/`.

`klang/glas1.mp3` bis `glas3.mp3` sind echte Aufnahmen (CC0) von freesound.org: 173607 und 173559 von gevaroy, 112213 von m1a2t3z4, bezogen über den Datensatz ESC-50.

`klang/wolf.mp3`, `schuss.mp3`, `fluester.mp3`, `lache.mp3` und `uebergang.mp3` hat der Betreiber beigesteuert.
