# Vergleich: dsh-context Original und bdy-context Anpassung

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Dieser Text beantwortet nur eine Frage: Was wurde an dieser Portierung gegenüber dem dsh-context-Original konkret geändert, warum und wo ist es danach zu überprüfen. Zur Projektpositionierung siehe [PROJECT_de.md](./PROJECT_de.md), zur Funktionsweise [OPERATIONS_de.md](./OPERATIONS_de.md), zu Upstream-Identität und Lizenz [UPSTREAM_de.md](./UPSTREAM_de.md), zu Ursachen von Grenzfällen [EDGE-CASES_de.md](./EDGE-CASES_de.md) und zu Repository- und Paketgrenzen [PUBLISHING_de.md](./PUBLISHING_de.md).

Prüfdatum: 2026-12-05. Vergleichsobjekte sind der Quellcode-Snapshot des dsh-context-Projekts unter `upstream/` (einschließlich der geregelt aktualisierten Interaktionsdateien der Zeitleiste) sowie der aktuelle bdy-context-Quellcode und die Artefakte unter `dist/web`.

## 2026-12-05 Wesentliche Änderungen

Dieser Abschnitt dokumentiert die 12.5-Änderungen so, wie sie im aktuellen tragbaren Paket `bdy-context-v0.90.1.zip` tatsächlich umgesetzt sind, damit beim Vergleich mit dem Upstream alles anhand des Codes nachgeprüft werden kann. Die Projektversion bleibt 0.90.1, das Skill-Paket trägt die Nummer 0.90.5.

| Änderung | Umsetzung im Paket | Wirkung für den Nutzer |
| --- | --- | --- |
| CodeBuddy-Credit-Basis | `bin/lib/transcript.mjs` summiert `providerData.rawUsage.credit` über alle Modellaufrufe einer Runde; `original_credit` des Free-Kontingents wird laut offizieller Verbrauchsübersicht mit 0 erfasst | Eine Sitzung mit 21,9 Mio. Tokens wird von 36,20 auf 578,15 Credits korrigiert und entspricht damit plans-usage; WorkBuddy liest weiterhin direkt `session_usage.credit_json`, beide Seiten nutzen also dieselbe Basis |
| Letzte CodeBuddy-Nachricht | Dieselbe Datei erkennt den Benutzertext nach dem schließenden `system-reminder`-Tag und gibt `lastUser` aus | Sitzungskarten zeigen wieder die letzte echte Frage |
| Update-Prüfung | `bin/lib/update-check.mjs` liest zuerst die eigene Quelle `cub3d-editor.cn/bdy-context/`, fällt auf GitHub releases/latest zurück, wiederholt API-Timeouts und weicht auf die Releases-Seite aus | Eine der beiden Quellen genügt, um neue Versionen zu finden; der Zugriff im Inland hängt nicht mehr an GitHub |
| Kodierung des Keepalive-Skripts | `bin/lib/autostart.mjs` schreibt `keepalive.vbs` als UTF-16LE mit BOM und dekodiert `schtasks`-Ausgaben als GBK, um Zugriff verweigert zu erkennen | Chinesische Pfade führen nicht mehr zu 80070002 durch WSH-ANSI-Dekodierung; Berechtigungsfehler sind lesbar |
| Konsole und Berechtigungen | Alle fünf `.bat`-Dateien nutzen CRLF und `chcp 65001`, prüfen beim Start Administratorrechte und fordern die Erhöhung an; `bin/lib/browser-cookie.mjs` setzt `windowsHide` für Kindprozesse | Kein verstümmeltes Chinesisch mehr, klare Gründe bei fehlgeschlagener Task-Registrierung und keine wiederholten PowerShell-Fenster |
| Prozessnamen-Anpassung | `bin/lib/live-credits.py` durchsucht `WorkBuddy-app.exe`, `WorkBuddy.exe` und `CodeBuddy CN` | Nach der Umbenennung des Desktop-Prozesses stammen die Credits weiterhin aus der echten API |
| Ausrichtung des Fragezeichens | `.lc-stat-q` in `upstream/client/styles/stats.css` wird um 1px nach unten verschoben | Der Fragezeichen-Kreis ist senkrecht zum Text zentriert (UI-Feinjustierung, nicht in TIMELINE geführt) |
| Detail-Cache | `collect --full` in `bin/cli.mjs` baut den Detail-Cache zwangsweise neu | Behobene Daten sind sofort sichtbar statt von einem alten Cache verdeckt zu werden |
| Download-Einträge | Tragbares Paket und Skill-Paket `bdy-context-skill-bootstrap-v0.90.5.zip` als zwei Anhänge mit zwei Download-Einträgen | Beide Pakete sind im Repository, auf GitHub Pages und auf der offiziellen Seite herunterladbar |

Kurz gesagt: bdy-context behält das Oberflächengerüst und die Klassennamen von dsh-context, ersetzt aber Host, Datenquelle, Kosten-Semantik, Systeminteraktion und Persistenzkette vollständig durch lokale Implementierungen für Windows + WorkBuddy / CodeBuddy. Die Upstream-Quelldateien bleiben auf der Festplatte unverändert; die zur Laufzeit wirksamen Änderungen stammen aus `app/`, `bin/`, `shims/` und den Build-Zeit-Transforms.

## Vergleichsübersicht

| Modul | dsh-context Original | bdy-context Anpassung | Auswirkung für Anwender |
| --- | --- | --- | --- |
| Betriebsform | Plugin im DSH-Client, mit dem Host geladen | Lokaler Node-Dienst plus eigenständige Web-Hülle | `open` oder `serve` muss zuerst gestartet werden; ein statischer Server zeigt nur eine leere Hülle |
| Zielumgebung | DeepSeek-Harness-Client | WorkBuddy / CodeBuddy auf Windows-Desktops | Kein macOS, Linux oder reiner Browser-Betrieb unterstützt |
| Datenquelle | Vom DSH-Host bereitgestellte Sitzungsprojektion, Ereignisse, usage und Anhänge | Lokale WorkBuddy / CodeBuddy-JSONL plus lokale WorkBuddy-Datenbank | Beim ersten Lauf müssen lokale Daten erfasst werden, danach inkrementelle Aktualisierung während des Dienstbetriebs |
| Sitzungs-Stammverzeichnisse | Host stellt Sitzungslokalisierung bereit | Das Programm folgt Produktkonfigurationsverzeichnis, konfiguriertem Arbeitsbereich, cwd der Sitzungsdatenbank, lokalem Verlauf und expliziter Konfiguration | Kein Erraten von Verzeichnissen, keine Suche auf der gesamten Festplatte; alte Positionen können nach Konfigurationsänderungen weiterhin gescannt werden |
| Sitzungszuordnung | Host liefert Sitzungsliste und Titel | Echte Titel und echtes cwd aus dem transcript; untergeordnete Agenten werden in die übergeordnete Sitzung einbezogen | Untergeordnete Agenten erscheinen nicht separat, bleiben aber in Zeitachse, Statistik und Flottenansicht vollständig erhalten |
| Seitenhülle | Host stellt Sitzungsauswahl, Theme, Sprache und Einstellungsdialog bereit | Eigene `native-shell`, SessionMenu, Vor/Zurück und ganzseitige Einstellungen | Die Oberfläche sieht dem Original ähnlich, aber die Bedienelemente stammen aus der Hülle dieses Projekts |
| Seiteneinstieg | Einstiege für Kontext, Flotte, Trajectory usw. vom Host bereitgestellt | Kontext, Flotte, Erkenntnisse; Trajectory-Seite entfernt | Der ungültig gewordene Trajectory-Einstieg wird nicht mehr gepflegt |
| Datenaktualisierung | Host-Ereignis-getrieben | `/api/dsh-context/live` liefert zuerst einen leichten Index mit `tier=base`, ergänzt Details im Hintergrund, die Seite fragt alle 10 Sekunden ab | Schnellere erste Bildschirmseite, Details werden schrittweise ergänzt |
| Kosten-Semantik | DeepSeek-Guthaben, Modellpreis-Schätzung, Währungssymbole | WorkBuddy-Credits; Guthaben über schreibgeschützten API-Endpunkt, historischer Verbrauch aus lokaler Datenbank | Ausgabe sind Credits, keine Währung; nicht abrufbares Guthaben wird als nicht verfügbar angezeigt |
| Ressourcen öffnen | Abhängig von Host-Vorschau oder Link-Verhalten | Verzeichnisse an den Datei-Explorer, Text und Code an Notepad, Binärdaten an das Systemstandardprogramm | Beliebige Dateiendungen können geöffnet werden, ohne dass ein «Programm auswählen»-Dialog hängen bleibt |
| Paginierung | Upstream-natives virtuelles Fenster und Host-Scrolling, ohne den Zahlen-Paginator dieses Projekts | Ereignisse, Dateiaktivität, Browser-Kategorien und Befehlsausführung haben auf beiden Seiten einen Zahlen-Paginator, 50 Einträge pro Seite | Lange Listen können seitenweise angesehen werden, die Scrollfensterhöhe ist fest |
| Karten-Geometrie | Eigene Höhe und Scroll-Strategie der Upstream-Komponenten | `vh`-fester Viewport, internes Scrollen, gleiche Höhe in einer Zeile via stretch, Paginator am unteren Kartenrand, 6px Abstand zwischen Liste und Paginator | Es entstehen keine großen Leerräume wegen des Paginators und die Liste wird nicht auf wenige Zeilen zusammengedrückt |
| Zeitanzeige | Upstream-Standardformat und -Texte | Zeitstempel nach Browser-Sprache lokalisiert; aktive Dauer mit unbegrenztem `H:MM:SS`, Leerlauf über 30 Minuten wird nicht gezählt | Bei mehrtägigen und sehr langen Sitzungen erscheinen keine schwer lesbaren `94d` oder `2271:29:15` mehr |
| Token-Bezugsgröße | Upstream-Slice toolCalls | Aufgeteilt in zwei Zeilen: toolResults und toolCalls | Bei agentenschweren Sitzungen ist besser erkennbar, wie viel Ergebnis und Aufruf jeweils belegen |
| Kontext-Stapel | Upstream-Kategorisierung | Fünf Kategorien: System-Prompt, Tools und untergeordnete Agenten, Konversationsnachrichten, Connectors und MCP, Skills; Skalierung nach der größten-Rest-Methode | Gesamtsumme des gestapelten Balkens entspricht der Fenstersumme, die Kategorien passen besser zum aktuellen Host |
| Prompt-Injektion | `promptPrefix` / `promptSuffix` injizieren in das DSH-Harness | WorkBuddy / CodeBuddy haben keine entsprechende Host-Schnittstelle; Einstellung entfernt | Die entsprechenden Konfigurationen erscheinen nicht und werden nicht vorgetäuscht |
| Persistenz | Besteht mit dem DSH-Host-Prozess | Windows-Aufgabe `bdy-context-keepalive` plus versteckter Wächterprozess | Der Dienst hängt nicht im Prozessbaum eines Terminals oder einer KI-Sitzung; bei Fehlschlagen der Registrierung wird nur der Grund ausgegeben |
| Build-Verfahren | Plugin-Quellcode ist im Wesentlichen Laufzeit-Code | Umschreiben durch Vite-Aliase und Transforms, Ausgabe nach `dist/web` | Änderungen am Upstream-Quellcode wirken nicht direkt auf die Seite; es muss neu gebaut und das Artefakt synchronisiert werden |
| Verteilungsform | Upstream-Plugin-Paket | Öffentliches Repository plus Release-Paket; das Repository enthält Node 22 und eine verschlankte Python-3.14-Laufzeitumgebung, das Paket zusätzlich ein vorgebautes Bundle | Im Alltag müssen Node, npm, Python oder `node_modules` nicht separat installiert werden |
| Lizenz-Nennung | Apache-2.0, Copyright 2025 bowenliang123 | Apache-2.0, Copyright 2026 yushichadao, Upstream-Nennung und Lizenz unverändert bewahrt | Es handelt sich um eine abgeleitete Portierung, nicht um eine Bestätigung durch den Upstream |

## Unterschiede in der Host-Ebene

dsh-context ist auf den DSH-Host angewiesen, der Sitzungsauswahl, Theme, Sprache, Einstellungsdialog und Navigation bereitstellt. bdy-context verfügt über keine dieser Host-Fähigkeiten und implementiert sie daher in der Hüllenebene selbst:

| Fähigkeit | Implementationsort in bdy | Erläuterung |
| --- | --- | --- |
| Obere Markenleiste | `app/main.jsx` und `app/shell.css` | WorkBuddy-Icon, Produktname, Untertitel WorkBuddy / CodeBuddy |
| Drei Haupteinstiege | `app/main.jsx` | Wechsel zwischen Kontext, Flotte und Erkenntnissen |
| Sitzungsmenü | `app/main.jsx` | Zeilenhöhe und Positionierung selbst verwaltet |
| Vor und zurück | `app/main.jsx` | Stellt die vom Host ursprünglich bereitgestellte Navigationshistorie wieder her |
| Einstellungsseite | `app/main.jsx` | Eigenständige ganzseitige Einstellungen, nicht der dsh-Einstellungsdialog |
| Laden der ersten Bildschirmseite | `app/main.jsx` | Zuerst leichten Index anfordern, dann Details ergänzen, um nicht auf die vollständige Momentaufnahme zu warten |

Diese Ebene ist der Schlüssel zur „eigenständigen Laufbarkeit“. Ohne lokalen Dienst kann die Seite nur eine leere Hülle anzeigen; alle Datenanfragen hängen von `/api/dsh-context/*` ab.

## Unterschiede in der Datenebene

Der Collector liest die lokalen JSONL-Dateien beider Tools, analysiert Ereignisse, Anfragen, Tool-Aufrufe, Dateioperationen und Zeitintervalle und bildet sie auf das Upstream-Timeline-Datenformat ab. Übergeordnete Sitzungen und untergeordnete Agenten verwenden zusammenhängende, sich nicht überschneidende seq-Räume, um doppelte Zeitachsen-Anker zu vermeiden.

Details werden pro Session verzögert geladen. `shims/contentFace.js` bildet lokale Knoten auf die vom Upstream erwartete Form historischer Ereignisse ab, damit der Kontext-Browser Volltext, Tool-Parameter, Tool-Ergebnisse und Anfrage-Header aufklappen kann.

Der Analyse-Cache liegt unter `~/.workbuddy/cache/bdy-context-analysis-v2` und hängt anhand des Byte-Offsets weitere Daten an. Unveränderte Sitzungen treffen den Cache direkt; nur manuelles Erzwingen einer Aktualisierung führt zu einem vollständigen Rescan, der automatische Pfad ist inkrementell.

| Datenelement | dsh Original | bdy Anpassung |
| --- | --- | --- |
| Sitzungsinhalt | DSH-Host-Projektion | WorkBuddy / CodeBuddy-transcript |
| Sitzungslokalisierung | Vom Host angegeben | Einheitliche Ermittlung aus fünf lokalen Quellen, historische Stammverzeichnisse in `.bdy-roots.json` |
| Anfragewerte | Host-usage | Rekonstruierte Werte aus dem transcript und vom Anbieter gemeldete Werte getrennt angezeigt |
| Zeitachse | Host-Ereignisse | Nach Analyse der lokalen JSONL abgebildet |
| Inkrementelle Aktualisierung | Host-Ereignisstrom | transcript-Änderungen lösen inkrementelle Aktualisierung aus |
| Detail-Laden | Vom Host direkt geliefert | Pro Session verzögert geladen |
| delta | Inkrementelle Quelle des Hosts | Gibt fest null zurück, damit der Upstream auf die lokale Momentaufnahmen-Differenz zurückfällt |

Der synchrone Ausgang der Stammverzeichnis-Ermittlung dient dem Watcher, der asynchrone der Erfassung; beide teilen sich die Normierung und Deduplizierung in `bin/lib/transcript.mjs`. Die Stammverzeichnis-Logik nicht an zwei Orten jeweils neu schreiben. Im normalen Betrieb muss `collect` nicht manuell in einer KI-Sitzung aufgerufen werden: Die erste Erfassung wird von `open` ausgelöst, danach wird sie vom Dienst und der Persistenzkette unterhalten.

## Unterschiede in der Oberfläche

Das Upstream-Oberflächengerüst bleibt erhalten: Statistik-Kopfzeile, Token- und Zeitstatistik in einer Zeile, `lc-cols-main` mit Zeitachse links und Browser rechts, Ereignisse und Dateiaktivität unterhalb des Umbruchs, Befehlsausführung in einer eigenen Zeile. Die Änderungen konzentrieren sich auf folgende Stellen:

| Position | Unterschied |
| --- | --- |
| Trajectory-Seite | Vollständig entfernt, keine Einstiegsreste im Bundle |
| Einstellungsseite | Zu einer eigenständigen ganzseitigen Ansicht geändert, mit WorkBuddy-Logo, upstream-PluginConfigCard und eigenen Einstellungsgruppen |
| Dateiaktivität | Zurück in dieselbe Zeile wie der Upstream-Bereich unterhalb des Umbruchs, nicht mehr in die Browser-Spalte verschoben |
| Kalender-Popover | Statt Portal am body nun ein inline-Panel neben dem Auslöser, um Scroll-Drift zu vermeiden |
| Detail-Zwischenzustand | Build-Zeit-Transform zu einem eindeutigen Ladehinweis geändert |
| Texte und Tooltips | Zeit-Tooltip, Zeitzone, Texte der Seitenleisten-Vorschau und Erläuterung sonstiger Kosten an lokale Bedeutungen angepasst |

Die Karten-Geometrie ist eine eigene Ebene. Ereignisse, Dateien, Befehle, Programme und Browser haben jeweils eine feste Viewport-Höhe, und die Liste scrollt intern; Karten in derselben Zeile werden per flex stretch auf gleiche Höhe gebracht, und die zusätzliche Höhe wird vom Listen-Viewport aufgenommen. Der Paginator ist am unteren Kartenrand fixiert, mit nur 6px Abstand zwischen Listenende und Paginator. Die Ausrichtung der Browser-Spalte am unteren Ende der Zeitachse beruht weiterhin darauf, dass das Frontend die Differenz der bottom-Werte beider Spalten liest und in eine CSS-Variable schreibt; bei größeren Änderungen der Kartenstruktur ist dies erneut zu prüfen.

## Unterschiede in der Systeminteraktion

bdy-context behandelt das „Öffnen einer Datei oder eines Verzeichnisses“ als lokale Fähigkeit und nicht als Frontend-Vorschau:

| Ziel | Behandlungsart |
| --- | --- |
| Verzeichnisse | `explorer.exe` öffnet ein Explorer-Fenster, ohne Parameter für ein verstecktes Fenster |
| Text- und Codedateien | `notepad.exe` öffnet sie, einschließlich `.md` und anderer Endungen ohne zugeordnetes Programm |
| Endungen ohne Zuordnung | Die ersten 8 KB werden auf Inhalt geprüft; reiner Text geht an Notepad, Binärdaten an das Systemstandardprogramm |
| Bilder, Audio und andere Medien | Gehen an das Systemstandardprogramm |
| Nicht vorhandener Pfad | Gibt eindeutig einen Fehler zurück, keine stille Weiterleitung |
| Attachment-Adresse | Einmalige `searchParams`-Dekodierung, damit Pfade mit `&`, `%` und `+` nicht abgeschnitten werden |

Diese Ebene ist eine lokale Host-Fähigkeit, die dsh-context nicht besitzt. Die Implementierung liegt in `/api/dsh-context/open` in `bin/cli.mjs` und in `hostBridge.openResource` in `app/main.jsx`.

## Unterschiede bei Persistenz und Prozessen

dsh-context folgt dem Host-Prozess. bdy-context nutzt die Windows-Aufgabe `bdy-context-keepalive` für die Persistenz: Sie wird bei der Anmeldung ausgelöst, startet den Wächterprozess über `wscript` versteckt, prüft den Dienst einmal pro Minute, startet ihn nach hartem Abbruch oder Absturz automatisch neu und verfügt über Code-Version-Selbstheilung und eine Single-Instance-Sperre. Alte Startordner-Einträge werden automatisch außer Betrieb gesetzt, um doppelte Wächter zu vermeiden.

`stop` stoppt nur den aktuellen Dienst und behält die geplante Aufgabe; erst `keepalive off` beendet sie vollständig. Die Registrierung der geplanten Aufgabe hängt von den Berechtigungen des aktuellen Benutzers ab; bei Fehlschlagen gibt die CLI den Grund aus und das Dashboard kann weiterhin manuell geöffnet werden. Unternehmensrichtlinien, die `schtasks.exe` oder `wscript.exe` sperren, ein deaktivierter Task-Scheduler-Dienst, ein nicht angemeldeter Benutzer und blockierende Sicherheitssoftware lassen die Persistenz wirkungslos werden; dieses Projekt verspricht keine absolute Dauerresidenz auf beliebigen Rechnern.

## Unterschiede bei Build und Veröffentlichung

Der Upstream-Quellcode-Snapshot liegt unter `upstream/` und wird nicht direkt bearbeitet. Anpassungen liegen in der Host-Ebene, in shims, in der CLI und in Build-Zeit-Transforms:

| Pfad | Direkt bearbeitet? | Funktion |
| --- | --- | --- |
| `upstream/` | Nur geregelte Ausnahmen | Besteht aus dem Quellcode-Snapshot des dsh-context-Projekts; 7 Dateien der Zeitleisten-Interaktion sind für spätere geregelte Updates vorgesehen, der Rest bleibt exakt wie auf der Festplatte für Prüfsumme und Upgrade-Vergleich |
| `app/` | Ja | Hülle, Dateninjektion, API-Antworten innerhalb der Seite, Theme-Variablen |
| `shims/` | Ja | Minimale Ersatzmodule für private Pakete und Abbildung von Datenstrukturen |
| `bin/` | Ja | Collector, CLI, Wächter, System-Öffnen, geplante Aufgaben |
| `vite.config.mjs` | Ja | Aliase und Build-Zeit-Transforms |
| `dist/web/` | Vom Build erzeugt | Tatsächlich geladenes Artefakt der Seite; `index.html` ist im Repository, assets werden mit dem Paket geliefert |
| `adapters/` und `SKILL.md` | Vorsichtig | Plugin-Informationen und Skill-Beschreibung werden bei gewöhnlichen UI-Änderungen nicht angepasst |
| `app/data/` | Nicht im Repository | Enthält nur lokale Momentaufnahmen; Repository und Release-Paket dürfen keine echten Sitzungen enthalten |

Der aktuelle Snapshot umfasst 217 Upstream-Quelldateien (einschließlich der geregelt aktualisierten Interaktionsdateien der Zeitleiste). Vor dem Upgrade des Upstreams zuerst den Baum-Hash gemäß [PUBLISHING_de.md](./PUBLISHING_de.md) aufzeichnen und nach dem Upgrade neu berechnen und den dortigen maßgeblichen Wert aktualisieren.

## Bekannte Nicht-Äquivalenzen

1. System-Prompt-Präfix und -Suffix wirken nicht. Die Einstellungen wurden aus allen 8 Sprachen entfernt, und der Build-Zeit-Transform bereinigt die entsprechenden Keys; die Upstream-Quelldateien bleiben unverändert.
2. `delta` ist fest null, damit auf die lokale Momentaufnahmen-Differenz zurückgefallen wird; es handelt sich nicht um ein serverseitiges Inkrement.
3. Manuelles Erzwingen einer Aktualisierung führt einen vollständigen Scan durch und eignet sich nicht für häufiges Klicken; der automatische Pfad ist inkrementell.
4. Build-Zeit-Transforms beruhen auf String- oder Regex-Treffern; beim Upstream-Upgrade die Trefferstatistik im Build-Output prüfen, ein fehlgeschlagener Pflicht-Treffer führt zu einem Abbruch mit Fehler.
5. Die Ausrichtung der Browser-Spalte am unteren Ende der Zeitachse hängt davon ab, dass JavaScript eine CSS-Variable schreibt; nach Änderungen der Kartenstruktur ist dies zu prüfen.
6. Das verzögerte Laden von Details hat einen Zwischenzustand, den die Seite jetzt über einen Build-Zeit-Transform in einen eindeutigen Hinweis umwandelt.
7. Die Registrierung der geplanten Aufgabe hängt von Windows-Berechtigungen ab; bei Fehlschlagen bleibt das manuelle Öffnen möglich, Dauerresidenz wird aber nicht garantiert.
8. Das Repository enthält eingebaute Node- und verschlankte Python-Laufzeitumgebungen, jedoch nicht `dist/web/assets/` und `app/data/`-Momentaufnahmen; nur das Paket enthält ein vorgebautes Bundle.
9. Sitzungsverzeichnisse, die bereits vor der Installation des Skills umgeleitet wurden und von denen das Produkt keine Spur hinterlässt, können nicht automatisch wiederhergestellt werden und erfordern eine explizite Konfiguration durch den Benutzer.
10. Credits sind keine Währung; die DeepSeek-Modellpreise dürfen nicht zur Erklärung der bdy-Kostenwerte herangezogen werden.
11. Das Öffnen im System ist nur lokal wirksam; es wird nicht behauptet, dass eine Web-Bereitstellung lokale Pfade öffnen kann.

## Prüfliste beim Upstream-Upgrade

1. `upstream/`-Baum-Hash sichern und aufzeichnen.
2. Nach dem Build prüfen, dass die drei Haupteinstiege, die Einstellungsseite und die Trajectory-Seite entfernt wurden.
3. Prüfen, dass die fünf Paginatoren für Ereignisse, Dateien, Befehle, Programme und Browser vorhanden sind, 50 Einträge pro Seite haben, am unteren Rand kleben und die Liste intern scrollt.
4. Prüfen, dass Zeitstempel-Lokalisierung, Format der aktiven Dauer, Tooltips und Texte der Seitenleisten-Vorschau nicht vom Upstream überschrieben wurden.
5. Prüfen, dass das Öffnen von Verzeichnissen, Markdown-Dateien, Endungen ohne Zuordnung, Mediendateien und nicht vorhandenen Pfaden funktioniert.
6. Prüfen, dass die fünf Quellenarten für Sitzungs-Stammverzeichnisse weiterhin wirksam sind und historische Stammverzeichnisse weiterhin in den Scan einbezogen werden.
7. Prüfen, dass Status der geplanten Aufgabe und Code-Version-Selbstheilung weiterhin funktionieren.
8. [NOTICE_de.md](../NOTICE_de.md), [UPSTREAM_de.md](./UPSTREAM_de.md), diesen Text und die Hash-Aufzeichnung aktualisieren und dann das Paket veröffentlichen.

Fazit: Dieser Branch ist kein „dsh-context mit ausgetauschter Datenquelle“, sondern ein „Windows-lokales Dashboard, das die Oberflächen-Assets des Upstreams nutzt“. Um zu beurteilen, ob eine Änderung an der falschen Stelle liegt, genügen drei Fragen: Wurde etwas nach `upstream/` zurückgeschrieben, wurde die Plugin-Beschreibung angefasst und wurden lokale Daten in das Repository eingebracht? Nur wenn alle drei mit Nein beantwortet werden, liegt die Änderung auf der richtigen Ebene.
