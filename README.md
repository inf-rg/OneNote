# OneNote-Lehrgänge – Rhein-Gymnasium Köln

Zwei vollständig getrennte, interaktive Lehrgänge zum OneNote-Kursnotizbuch. Sie laufen im Browser, sind für das iPad gebaut und brauchen keine Installation. Aufbau und Gestaltung folgen dem [Excel-Lehrgang](https://github.com/inf-rg/excel).

| Lehrgang | Ordner | Umfang |
|---|---|---|
| Mein Heft in OneNote (Schüler:innen, Klasse 5 bis Q2) | `schueler/index.html` | 10 Module, 30 Erklärkarten, 40 Aufgaben, 50 Testfragen |
| Unterrichten mit dem Kursnotizbuch (Lehrer:innen) | `lehrer/index.html` | 11 Module, 37 Erklärkarten, 50 Aufgaben, 55 Testfragen |

Zwischen den Lehrgängen gibt es keine Verweise. Jeder Ordner ist für sich lauffähig und hat einen eigenen Lernstand. Die Startadresse des Repositorys führt zum Schülerlehrgang; die Adresse des Lehrerlehrgangs gibst du gezielt weiter.

## Aufbau eines Moduls

Start · Erklärkarten (umschaltbar zwischen **iPad, Online und Windows**) · Didaktik (nur Lehrer:innen) · drei Aufgaben (leicht, mittel, knifflig) · Auftrag im echten Kursnotizbuch · Selbsttest mit fünf Fragen · Abschluss

Adressen wie `#m3-1` führen direkt zu Modul 3, Schritt 1.

| Stufe | Schüler:innen | Lehrer:innen |
|---|---|---|
| 1 | 1 Ankommen · 2 Material finden · 3 Arbeitsblatt bearbeiten | 1 Notizbuch anlegen (mit Umbenennen und Sortieren) · 2 Material vorbereiten · 3 An alle verteilen |
| 2 | 4 Mitschreiben · 5 Tafelbild übernehmen · 6 Fotos und Links · 7 Abgeben und verbessern | 4 Differenziert verteilen · 5 Nachreichen und Pannen lösen (neu im Kurs) · 6 OneNote als Tafel · 7 Tafelbilder entwickeln |
| 3 | 8 Zusammenarbeiten · 9 Wiederfinden · 10 Lernen mit dem Heft | 8 Heftführung anleiten · 9 Einsehen und rückmelden · 10 Zusammenarbeit, Medien, Copilot · 11 Schuljahr abschließen |

## Dateien

| Pfad | Aufgabe |
|---|---|
| `quelle/` | gemeinsames Grundgerüst: Ablauf, Aufgabentypen, nachgebautes Notizbuch, Gestaltung |
| `schueler/`, `lehrer/` | fertige Lehrgänge, **automatisch erzeugt**, nicht von Hand ändern |
| `lokal/` | Inhalte mit Lösungen; liegt nur bei der Lehrkraft und wird nicht veröffentlicht |
| `tools/bauen.js` | baut beide Lehrgänge; Lösungen stehen danach nur als Hash in den Dateien |
| `tools/sprechtexte.js` | leitet aus jedem Kartenschritt den Sprechsatz ab (iPad-Ansicht) |
| `tools/ton_einbauen.py` | übernimmt die auf dem PC erzeugten Sätze (Stimme Katja) nach `<kurs>/assets/ton` |
| `tools/einzeldatei.py` | packt jeden Lehrgang samt Ton in eine HTML-Datei |
| `tools/pruefen.py` | prüft Pfade und Verweise |
| `tools/testen.py` | öffnet jede Karte in allen drei Ansichten und löst jede Aufgabe (braucht `lokal/` und Playwright) |

```
node tools/bauen.js
python3 tools/pruefen.py
python3 tools/testen.py
```

Nach Änderungen die Zahl in `VERSION` erhöhen, damit Browser die neuen Dateien laden.

## Ton

Jeder Schritt der Erklärkarten ist vertont (iPad-Ansicht, 244 Sätze, Stimme de-DE-KatjaNeural). In den Ansichten Online und Windows bleiben Schritte mit abweichendem Text stumm.

## Noch offen

- Klickwege für **Online** und **Windows** am Gerät prüfen. Die iPad-Bezeichnungen stammen überwiegend aus Bildschirmfotos vom 24.11.2026.
- Kontextmenüs (Umbenennen, Verschieben/Kopieren) auf allen drei Geräten prüfen.
- Lehrer Modul 5, Weg 2 (viele Seiten auf einmal kopieren) im Testteam ausprobieren.
- Stelle der Copilot-Lehrwerkzeuge im Menü prüfen.
- Aufbewahrung der Notizbücher und Regeln zu Schulbuchkopien für NRW klären.

## Datenschutz

Eingaben werden nur im Browser des Geräts gespeichert und auf Wunsch als Datei gesichert. Es werden keine Inhalte von fremden Servern geladen.

## Lizenz

[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.de) – Carsten Reinhardt, Rhein-Gymnasium Köln. Mit KI-Unterstützung erstellt. Schrift Nunito: SIL Open Font License 1.1. Alle Namen und Kurse sind erfunden. Das Gedicht »Mondnacht« von Joseph von Eichendorff (1837) ist gemeinfrei.

Microsoft OneNote und Microsoft Teams sind Marken von Microsoft. Die Oberflächen sind vereinfacht nachgezeichnet. Die Lehrgänge stehen in keiner Verbindung zu Microsoft.
