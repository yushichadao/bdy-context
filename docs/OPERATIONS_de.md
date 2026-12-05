# Betriebshandbuch

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Dieser Text beschreibt anhand des tatsächlichen Codes Start, Persistenz, Stopp, Fehlerbehebung, Erfassung, Credit-Zugangsdaten und den System-Öffnen-Mechanismus; er ist die alleinige autoritative Quelle dafür. Produktfunktionen siehe [README_de.md](../README_de.md), die Unterschiede zum Original [DIFFERENCES_de.md](./DIFFERENCES_de.md) und die Ursachen von Grenzfällen [EDGE-CASES_de.md](./EDGE-CASES_de.md).


## 2026-12-05 Änderungen

- Update-Prüfung: `bin/lib/update-check.mjs` liest zuerst die Version von der eigenen Download-Seite `cub3d-editor.cn/bdy-context/` und fällt bei Nichtverfügbarkeit auf GitHub releases/latest zurück; API-Timeouts werden wiederholt, bevor auf die Releases-Seite ausgewichen wird. Bei Fehlern bleibt ein manueller Update-Hinweis.
- Keepalive und Berechtigungen: alle fünf `.bat` nutzen CRLF und `chcp 65001`, prüfen beim Start Administratorrechte und fordern Erhöhung an, melden verweigerten Zugriff klar; `bin/lib/autostart.mjs` schreibt `keepalive.vbs` als UTF-16LE mit BOM und dekodiert `schtasks` als GBK, sodass chinesische Pfade kein 80070002 mehr auslösen; der Cookie-Entschlüsselungsprozess nutzt `windowsHide` und öffnet kein PowerShell mehr.
- Credits und Sitzungen: CodeBuddy-Sitzungen summieren die tatsächlichen Kosten aus `rawUsage.credit`, `original_credit` des Free-Kontingents wird mit 0 erfasst; Benutzernachrichten erkennen Text nach dem schließenden `system-reminder`-Tag und stellen die Vorschau der letzten Nachricht wieder her; `bin/lib/live-credits.py` durchsucht `WorkBuddy-app.exe`, `WorkBuddy.exe` und `CodeBuddy CN`. Behobene Daten lassen sich mit `collect --full` sofort reproduzieren.

## Berechtigungen

Unter Windows erfordern alle fünf `.bat`-Skripte Administratorrechte, da die Persistenz eine geplante Aufgabe registriert. Ein Doppelklick prüft die Rechte und fordert die Erhöhung an; bitte die UAC-Abfrage bestätigen. Bei Ablehnung melden `install` und `keepalive on` Zugriff verweigert, das Dashboard lässt sich aber weiterhin mit `open` manuell starten. Die GBK-Ausgabe von `schtasks.exe` unter chinesischem Windows wird dekodiert und normalisiert statt als Zeichenmüll angezeigt.

## Start

### Öffnen mit einem Klick

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
```

Unter Windows kann direkt auf `打开看板.bat` doppelgeklickt werden. `open` führt der Reihe nach folgende Schritte aus:

1. `.bdy-stopped` löschen, um die vom vorherigen `stop` hinterlassene Stopp-Absicht zu beseitigen.
2. Nur wenn `app/data/live-index.json` oder `dist/web/index.html` fehlt, einmalig synchron Erfassung und Build ausführen; sind bereits vorgebaute Artefakte vorhanden, wird nicht neu gebaut.
3. Wiederverwendungsprüfung: Der Port in der Statusdatei stimmt überein, die aufgezeichnete pid lebt noch und `/ping` an diesem Port liefert `service==='bdy-context'`. Sind alle drei Bedingungen erfüllt, wird der Browser geöffnet und zurückgekehrt.
4. Andernfalls weist das System einen freien Port zu und startet `_serve-daemon` im detached-Modus mit `stdio:'ignore'` plus `unref()`.
5. Innerhalb von 8 Sekunden alle 200 ms auf Erreichbarkeit prüfen; bei Zeitüberschreitung wird empfohlen, `serve --port` zur Fehlersuche zu verwenden.
6. `.bdy-server.json` schreiben, den Systemstandardbrowser öffnen und sicherstellen, dass der Wächter existiert.

Das Release-Paket enthält nur Platzhalterdaten. Beim ersten Öffnen werden lokale Sitzungen und Credits erfasst; vorhandene lokale Momentaufnahmen werden direkt wiederverwendet, und während des Dienstbetriebs erfolgt eine inkrementelle Aktualisierung bei Änderungen am transcript.

### Befehlsliste

| Befehl | Verhalten |
| --- | --- |
| `open` | Erfassung mit einem Klick, Dienst im Hintergrund starten, Browser öffnen; Standardbefehl. |
| `serve --port 4178` | Vordergrunddienst, blockierend; geeignet für IDE-Vorschau und Fehlerbehebung. |
| `status` | Schreibgeschützte Prüfung von Dienst, Port, Persistenz, Zeitpunkt der Momentaufnahme und Credit-Abgleich; keine Erfassung, kein Build, kein Start, keine Dateischreibvorgänge. |
| `collect` | Nur Daten erfassen, Dienst nicht starten, nicht bauen. |
| `build` | Nur das Frontend neu nach `dist/web` bauen. |
| `all` | Erfassung plus Build, Ausgabe des Pfads zum statischen Einstieg. |
| `stop` | Hintergrunddienst beenden, geplante Aufgabe behalten. |
| `install --target both\|workbuddy\|codebuddy\|project` | Als nativen Skill installieren. |
| `uninstall --target both` | Installierte Kopien, Befehle, geplante Aufgabe und Laufzeitdateien entfernen. |
| `keepalive on\|off\|status` | Persistenz über Windows-Aufgaben verwalten. |

Gemeinsame Parameter: `--days 365`, `--limit 600`, `--max-steps 400`, `--session ID`, `--project PATH`, `--port 4178`. Die Befehle im tragbaren Paket laufen alle über `bin/runtime/node.exe` und hängen nicht von der System-PATH-Variable ab; der Credit-Assistent wird von `bin/runtime/python/python.exe` ausgeführt.

Unbekannte Befehle fallen nicht mehr in den `all`-Zweig, sondern geben die Liste gültiger Befehle aus und enden mit Exit-Code 2. Erfassung findet nur bei explizitem `all` oder `collect` statt; bei der Fehlerbehebung ist `status` zu bevorzugen.

## Persistenz

Die Windows-Persistenz nutzt die geplante Aufgabe `bdy-context-keepalive`. Die Aufgabe wird vom Task-Scheduler-Dienst gehalten, bei der Anmeldung ausgelöst und startet den Wächterprozess über `wscript` versteckt, ohne an den Prozessbaum eines Terminals oder einer KI-Sitzung zu hängen. `install` registriert die Aufgabe, `keepalive on` registriert sie neu, führt sie einmal sofort aus und entfernt den alten Startordner-Eintrag; `keepalive off` entfernt die Aufgabe und stoppt den Dienst.

Der Wächter führt alle 60 Sekunden eine Prüfung durch: Erkennung verwaister Prozesse, Stopp-Absicht, Ping-Gesundheitsprüfung, Feststellung einer fremden Portbelegung, gegebenenfalls Neuaufbau des Dienstes und 8 Sekunden Wartezeit zur Bestätigung. Er besitzt eine Single-Instance-Sperre und erkennt über den `codeVersion`-Fingerabdruck Änderungen am Code auf der Festplatte; alte Dienste werden in der nächsten Runde automatisch neu aufgebaut, ein manueller Neustart ist nicht nötig.

Wenn die Registrierung der geplanten Aufgabe fehlschlägt, gibt die CLI den Grund aus. Häufige Ursachen sind unzureichende Berechtigungen des aktuellen Benutzers oder organisatorische Richtlinien, die `schtasks.exe` / `wscript.exe` sperren. In diesem Fall kann das Dashboard weiterhin manuell über `open` geöffnet werden, nur gibt es keinen Auto-Start bei der Anmeldung. Ein deaktivierter Task-Scheduler-Dienst, ein nicht angemeldeter Benutzer und blockierende Sicherheitssoftware lassen die Persistenz ebenfalls wirkungslos werden; dieses Projekt verspricht keine absolute Dauerresidenz auf beliebigen Rechnern.

`keepalive status` gibt JSON aus, dessen Felder `scheduledTask`, `scheduledTaskName`, `autostart`, `autostartPath`, `guard`, `guardPid`, `service` und `port` umfassen. `bin/keepalive.vbs` ist ein bei der Installation erzeugter Start-Wrapper und gehört nicht zum Quellcode. `stop` stoppt nur den Dienst und behält die Aufgabe; erst `keepalive off` beendet den dauerhaften Wächter vollständig.

## Laufzeitdateien

| Datei | Bedeutung und Zeitpunkt des Schreibens |
| --- | --- |
| `.bdy-server.json` | `{pid, port, lastOpen}`; wird nach `open` oder einem Neustart durch den Dämon geschrieben und von `stop` gelöscht. |
| `.bdy-stopped` | `stop` schreibt einen Zeitstempel, `open` löscht ihn; liest der Dämon ihn, bleibt er in dieser Runde still. |
| `.bdy-guard.pid` | Der Wächter schreibt seine eigene pid und räumt sie beim Beenden auf. |
| `.bdy-guard.log` | Hängt erfolgreiche und fehlgeschlagene Neustarts sowie Portbelegungen an. |
| `.bdy-roots.json` | Bei der Erfassung geschriebene historische Stammverzeichnisse, Höchstgrenze 400 Einträge; einmaliges `--roots` wird nicht gespeichert. |
| `session-roots.txt` | Vom Benutzer explizit ergänzte zusätzliche Sitzungsverzeichnisse, eines pro Zeile, `#` beginnt einen Kommentar; Format siehe `session-roots.example.txt`. |

Alle diese Dateien sind über `.gitignore` ausgeschlossen und gelangen nicht in das öffentliche Repository. `uninstall` räumt die Laufzeitdateien des Dienstes auf, behält aber den Analyse-Cache außerhalb des Skills `~/.workbuddy/cache/bdy-context-analysis-v2`, um nach einer Neuinstallation die vollständige Neuanalyse zu vermeiden.

## Datenerfassung

Der Collector führt WorkBuddy-JSONL und CodeBuddy-Sitzungen sequenziell im selben Prozess aus; das Ergebnis wird atomar in eine temporäre Datei geschrieben und dann per rename übernommen. Scheitert die Analyse eines einzelnen transcripts, wird nur dieses übersprungen, ohne die gesamte Erfassung zu unterbrechen.

Die Ermittlung der Stammverzeichnisse ist in `bin/lib/transcript.mjs` zusammengefasst; fünf Quellenarten teilen sich eine Normierung und Deduplizierung: Produktkonfigurationsverzeichnis, in der Konfiguration festgelegter Arbeitsbereich, cwd der Sitzungsdatenbank, lokaler Verlauf und explizite Benutzerkonfiguration. Umgebungsvariablen haben Vorrang vor Standardverzeichnissen; die Sitzungsdatenbank wird schreibgeschützt geöffnet und die Anzahl der cwd begrenzt, wobei nur `.workbuddy/sessions`, `.codebuddy/sessions` und `.codebuddy/logs` ergänzt werden, ohne Suche auf der gesamten Festplatte. Bei jeder Erfassung werden die automatisch ermittelten Stammverzeichnisse in `.bdy-roots.json` geschrieben, sodass alte Positionen nach einer Konfigurationsänderung weiterhin gescannt werden. Das Produkt speichert keine alten Cache-Verzeichnisse; hat der Benutzer die Konfiguration vor der Installation des Skills geändert und hinterlässt das Produkt keine Spur, kann das alte Verzeichnis nicht automatisch wiederhergestellt werden. Die explizite Konfiguration steht in `session-roots.txt`, ein Verzeichnis pro Zeile, mit Unterstützung für `~`; `BDY_CONTEXT_ROOTS` und `--roots` werden nach `path.delimiter` getrennt. `open`, `serve`, `collect` und der Hintergrundwächter lesen dieselbe Stammverzeichnis-Menge. Ausgabedateien werden über den absoluten Pfad aus dem transcript lokalisiert; es gibt keine Konfiguration für ein Ausgabeverzeichnis.

Der Analyse-Cache hängt anhand des Byte-Offsets der Sitzungsdatei weitere Daten an; unveränderte Sitzungen treffen den Cache direkt. Der Dienst erfasst inkrementell nach dirty-Markierung mit 15 Sekunden Drosselung, die Dateiüberwachung hat 1,5 Sekunden Entprellung. Der Erfassungs-Unterprozess hat ein 180-Sekunden-Timeout und eine Erkennung von Stage-Stillstand. Die Schaltfläche für manuelles Aktualisieren führt einen vollständigen Rescan mit `--full` aus und eignet sich nicht als regelmäßiges Aktualisierungsmittel.

Die erste Bildschirmseite lädt zunächst den leichten Index mit `tier=base` von `/live` zum Einhängen und ergänzt Details im Hintergrund. Die reguläre Abfrage erfolgt alle 10 Sekunden. Ohne lokalen Dienst bleibt die Oberfläche eine leere Hülle und zeigt keine falschen Daten. Details werden pro Session aus `app/data/details/` verzögert geladen; wechselt man zu einer Sitzung mit vielen untergeordneten Agenten, erscheint vor Eintreffen der Details ein deutlicher Ladehinweis.

## Stopp

`stop` führt der Reihe nach folgende Schritte aus:

1. Anhand von `.bdy-guard.pid` ein SIGTERM an den Wächter senden, danach die pid-Datei löschen.
2. Anhand der pid in `.bdy-server.json` ein SIGTERM an den Dienst senden, danach die Statusdatei löschen.
3. `.bdy-stopped` schreiben, damit ein verbleibender Wächter still bleibt, bis das nächste `open` die Markierung entfernt.
4. Den gestoppten Port ausgeben.

`stop` löscht weder geplante Aufgaben, Protokolle, Caches noch statische Dateien. Um den dauerhaften Wächter vollständig zu beenden, `keepalive off` verwenden; um installierte Kopien zu entfernen, `uninstall`. `stop` beendet Prozesse ausschließlich anhand der pid und durchläuft keinen Prozessbaum.

## Im System öffnen

Ein Klick auf eine Datei oder ein Verzeichnis im Dashboard fordert den lokalen Endpunkt `/api/dsh-context/open` an:

- Verzeichnisse gehen an `explorer.exe`, ohne Parameter für ein verstecktes Fenster, da sonst das Explorer-Fenster unsichtbar bleibt.
- Dateien, deren erste 8 KB als Text erkannt werden, gehen an `notepad.exe`; dies umfasst `.md`, `.ts`, `.jsx`, `.json`, `.css` und weitere Endungen, für die möglicherweise kein Programm zugeordnet ist.
- Binäre oder Mediendateien gehen an das Systemstandardprogramm.
- Nicht vorhandene Pfade liefern einen deutlichen Fehler; die Oberfläche informiert den Benutzer, ohne still weiterzuleiten.

Attachment-Adressen werden genau einmal über `searchParams` dekodiert, sodass Pfade mit `&`, `%` und `+` korrekt wiederhergestellt werden. Diese Funktion ist nur lokal wirksam und steht bei einer Web-Bereitstellung nicht zur Verfügung.

## Credit-Zugangsdaten

Credits sind keine Währung. Der historische Verbrauch stammt stets aus `session_usage.credit_json` der lokalen `workbuddy.db` und wird über `conversationRequestId` jeder Anfrage zugeordnet, ohne von einer Anmeldung abzuhängen. Das Guthaben stammt von `POST /billing/meter/get-user-resource-summary`, und die tatsächliche Priorität in `loadCredits()` ist:

1. `WORKBUDDY_CREDITS_JSON`: Credit-Details direkt angegeben, höchste Priorität.
2. Echtzeit-Token der Desktop-App: Unter Windows führt die eingebaute Python-Laufzeitumgebung `bin/runtime/python/python.exe` das Skript `bin/lib/live-credits.py` aus, das den Token des aktuellen Kontos aus dem Speicher des laufenden WorkBuddy-Prozesses liest, nur für diese eine Abfrage und ohne Speicherung auf der Festplatte. Das Skript ermittelt die echte uid aus `/console/accounts` für die Prüfung der Kontenidentität, wählt Token bevorzugt nach `/realms/copilot` plus `aud=account` aus und teilt Scan und Anfrage in zwei Budgets auf. Nur wenn die eingebaute Laufzeitumgebung fehlt, wird auf die alte `live-credits.exe` zurückgegriffen; dieser Pfad liefert keine Kontokennung und wird in der Oberfläche als „nicht geprüft“ behandelt.
3. Explizite Zugangsdaten: `WORKBUDDY_ACCESS_TOKEN` / `CODEBUDDY_ACCESS_TOKEN` oder `WORKBUDDY_COOKIE` / `WORKBUDDY_COOKIE_FILE`; für Unternehmenskonten kann `WORKBUDDY_ENTERPRISE_ID` ergänzt werden.
4. Gespeicherte echte API-Momentaufnahme, nur bei Quelle `api:` und `balanceKnown:true` übernommen und als nicht aktuell gekennzeichnet.
5. Echter lokaler Verbrauch aus der Datenbank, Guthaben als nicht verfügbar markiert.
6. Bei vollständig fehlenden Daten wird Nichtverfügbarkeit angezeigt.

Die Prüfung der Kontenidentität erfolgt nach Konto, nicht nach Maschine: Beide Kontoseiten werden in einen SHA-256-Key umgewandelt, von dem nur die letzten vier Stellen behalten werden; weichen die Keys ab, werden Guthaben und lokaler Verbrauch nicht nebeneinander gestellt. Dasselbe Konto auf anderer Maschine kann eine echte Momentaufnahme wiederverwenden, ein anderes Konto auf derselben Maschine wird abgelehnt, und alte Momentaufnahmen ohne Key werden grundsätzlich abgelehnt. Ein fehlgeschlagener Aktualisierungsversuch überschreibt keine vorhandene echte Momentaufnahme; nur echte API-Antworten werden als Echtzeit-Quelle gespeichert.

`WORKBUDDY_NO_AUTO_CREDENTIALS=1` schaltet sowohl das automatische Auslesen des Tokens aus dem Prozessspeicher als auch der Browser-Cookies ab. Die API-Adresse kann über `WORKBUDDY_ENDPOINT` überschrieben werden. Diese beiden automatischen Pfade sind sensible Implementierungen, über die der Benutzer informiert sein muss; Beschränkungen und Deaktivierung siehe [SECURITY_de.md](../SECURITY_de.md) und [COMPLIANCE_de.md](../COMPLIANCE_de.md).

## Fehlerbehebung

| Symptom | Behandlung |
| --- | --- |
| Port belegt | `open` wechselt automatisch den Port; mit `status` den tatsächlichen Port prüfen und in `.bdy-guard.log` nach fremden Belegungen sehen. |
| Dienst startet nicht | Im Terminal `serve --port 4178` ausführen, um den Fehler direkt zu sehen. |
| Leere Seite oder keine Sitzungen | Sicherstellen, dass über `open` oder `serve` geöffnet wurde und nicht über einen statischen Dateiserver; beim ersten Mal die Erfassung abwarten. |
| Altes Verzeichnis fehlt in Sitzungen | Prüfen, ob `.bdy-roots.json` das Verzeichnis enthält; vor der Skill-Installation geänderte Produktkonfigurationen werden nicht aufgezeichnet und erfordern `session-roots.txt` oder `--roots`. |
| Guthaben nicht verfügbar | Erwartete Herabstufung bei fehlender Anmeldung oder deaktivierten automatischen Zugangsdaten; Zugangsdaten können über Umgebungsvariablen manuell angegeben werden, der historische Verbrauch bleibt unberührt. |
| Geplante Aufgabe nicht registriert | Die von der CLI ausgegebene Ursache prüfen; bei unzureichenden Berechtigungen oder Richtlinien nur manuelles Öffnen möglich. |
| Klick auf Datei ohne Wirkung | Existenz des Pfads prüfen; reiner Text sollte über Notepad, Binärdaten über das Systemstandardprogramm laufen. |
| Keine Dauerresidenz gewünscht | `stop` stoppt den Dienst, `keepalive off` entfernt die geplante Aufgabe. |

Weitere historische Grenzfälle, Ursachen und Betroffenheiten siehe [EDGE-CASES_de.md](./EDGE-CASES_de.md).
