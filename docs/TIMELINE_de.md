# Änderungsverlauf
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Nach Datum von neu nach alt geordnet. Zu jedem Datum eine Tabelle, die Typzellen sind zusammengeführt, danach die einzelnen Aktionen Zeile für Zeile. Die Typen sind in sechs Kategorien zusammengefasst: Neu (einschließlich neuer Funktionen und Ergebnisse), Entfernt, Optimiert (einschließlich Verbesserungen, Refactorings und Lokalisierung), Behoben, Sicherheit (einschließlich Compliance-Grenzen), Dokumentation. Repository-Umzüge, Umbenennungen, forks, Sicherungen und der Neuaufbau von Repository-Einstellungen sind nicht aufgeführt; ebensowenig wiederholte Paketierungen, kleine Oberflächenkorrekturen, Basteleien an der Umgebung und temporäre Skripte. Aktuelle Funktionen siehe [README](../README_de.md), die Design-Unterschiede zum Upstream [DIFFERENCES](./DIFFERENCES_de.md) und Grenzen sowie bekannte Einschränkungen [EDGE-CASES](./EDGE-CASES_de.md).


## 2026-12-23

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td rowspan="2">Optimiert</td><td>Projektversion mit Upstream v0.99.0 und Skill-Paket auf 0.99.0 synchronisieren; WorkBuddy Code als öffentlichen Namen verwenden und feste technische Schlüssel wie Verzeichnisse, Prozessnamen, Umgebungsvariablen und Logpfade kompatibel halten</td><td>Entspricht dem Branding des Upstream-Clients 5.1.0, ohne bestehende Sitzungen oder Sammelpfade zu beeinträchtigen</td></tr>
<tr><td>Achtsprachige Oberfläche, Dokumentation, Landingpages, Wiki und Release-Notizen auf den neuen Namen und die neue Version bringen und beide Paket-Hashes neu erzeugen</td><td>Beide Download-Einträge und Installer-Prüfsummen stimmen überein</td></tr>
<tr><td>Behoben</td><td>Temporären Dateinamen in writeAtomic eine laufende Nummer hinzufügen, damit parallele Detail-Schreibvorgänge keine gemeinsame Temp-Datei nutzen</td><td>Beseitigt den rename-ENOENT-Race bei doppelten Detail-Einträgen, sodass der Haupt-Snapshot nicht mehr abbricht</td></tr>
</table>

## 2026-12-05

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td rowspan="2">Optimiert</td><td>Das WorkBuddy Code-Kontextlimit an das tatsächliche Modell jeder Sitzung anpassen: Fenstergrößen aus IDE-Protokollen lesen und die neueste native Nutzung pro Sitzung zusammenführen</td><td>Funktionsgleichheit mit WorkBuddy; das Limit folgt dem Sitzungsmodell</td></tr>
<tr><td>Korrigierte 0.90.1-Pakete mit synchronisierten Hashes neu bauen und die Skill-Version auf 0.90.6 erhöhen</td><td>Die Projektversion bleibt wie im Upstream bei 0.90.1, während die interne Skill-Version zur Lieferung passt</td></tr>
<tr><td rowspan="14">Behoben</td><td>Die Initialisierung des Upstream-Settings-State wiederherstellen und den Fehler <code>state is not defined</code> beim ersten Start von 0.90.0/0.90.1 beheben</td><td>Einstellungsseite und Frontend funktionieren wieder</td></tr>
<tr><td>Das Fenster des Cookie-Entschlüsselungs-Unterprozesses ausblenden, sodass PowerShell nicht mehr wiederholt auftaucht</td><td>Hintergrundaktualisierungen und Guard-Neustarts stören den Desktop nicht mehr</td></tr>
<tr><td>Pro Sitzung nur den neuesten nativen Nutzungseintrag lesen, damit eingebetteter alter Usage-Text nicht als aktueller Wert gilt</td><td>Die angezeigte Kontextnutzung stimmt mit dem Originaltext von WorkBuddy Code überein</td></tr>
<tr><td>Den umbenannten WorkBuddy-Desktop-Prozess (<code>WorkBuddy-app.exe</code>) sowie alte WorkBuddy- und WorkBuddy Code-CN-Prozessnamen in die Credential-Scan-Liste aufnehmen</td><td>Die Punkte kommen wieder aus der echten API statt nur aus der lokalen Verbrauchssumme</td></tr>
<tr><td>Die GitHub-API einmal erneut versuchen und auf die releases/latest-Seite zurückfallen, statt bei einem kurzen Timeout sofort offline zu melden</td><td>Kurze Netzwerkstörungen erzeugen keinen falschen Verbindungsfehler mehr; echte Offline- und Nicht-veröffentlicht-Zustände bleiben korrekt</td></tr>
<tr><td>Eigene Server-Updatequelle hinzufügen: Version zuerst von der offiziellen Download-Seite lesen und bei Erreichbarkeitsfehlern auf GitHub zurückfallen</td><td>Eine der beiden Quellen genügt zur Erkennung neuer Versionen, Inlandszugriffe hängen nicht mehr an GitHub</td></tr>
<tr><td>UTF-8-Konsole und CRLF-Zeilenenden für alle fünf .bat-Dateien vereinheitlichen, damit chinesische Ausgabe lesbar ist; Administratorrechte beim Start prüfen, Erhöhung anfordern und die Anforderung dokumentieren</td><td>Fehler bei der geplanten Aufgabe sind lesbar und fehlende Rechte werden klar erklärt</td></tr>
<tr><td>Den Persistenz-Launcher als UTF-16LE mit BOM schreiben, damit WSH chinesische Pfade nicht als ANSI liest und Fehler 80070002 (node.exe nicht gefunden) vermeidet</td><td>Die geplante Aufgabe startet den Wachdienst auch unter chinesischen Verzeichnisnamen korrekt</td></tr>
<tr><td>Alle Modellaufrufe pro Runde aus WorkBuddy Code rawUsage.credit zählen statt nur des größten Aufrufs pro Schritt; original_credit aus Freikontingent gilt wie im offiziellen Detail als 0</td><td>Eine Sitzung mit 21,9 M Token wird von 36,20 auf 578,15 Punkte korrigiert und entspricht dem offiziellen WorkBuddy Code-Detail</td></tr>
<tr><td>WorkBuddy Code-Benutzernachrichten auch nach dem schließenden system-reminder-Tag erkennen statt nur user_query-Tags, um die Vorschau der letzten Nachricht und die Zuordnung von Benutzernachrichten wiederherzustellen</td><td>WorkBuddy Code-Sitzungskarten zeigen wieder die letzte echte Frage</td></tr>
<tr><td>Jeden Spawn anhand der Zeit der ersten Child-Anfrage eindeutig einer Kind-Sitzung zuordnen und diese Zuordnung für Verantwortliche, Eltern-Kind-Linien und Status nutzen</td><td>Keine „Nicht zugewiesen“-Anzeige, keine Scheinverbindungen und nicht mehr 11/11 durchgehend „in Bearbeitung“</td></tr>
<tr><td>Leere gefilterte Panels nur anhand sichtbarer Einträge zählen und rendern, mit 8-Sekunden-Fallback für ausstehende Daten</td><td>Kein „Flotten-Details werden geladen...“ bei leerem Panel und keine widersprüchlichen 0/11-Zähler</td></tr>
<tr><td>Die obere Sitzungsschaltfläche bei Kind-Sitzungen mit Eltern- und Kindtitel versehen und „Zur Elternsitzung zurück...“ im Menü ergänzen</td><td>Aktuelle Sitzung ist erkennbar und mit einem Klick erreichbar</td></tr>
<tr><td>Verbleibende Upstream-Markenstrings in acht Sprachen entfernen, die doppelte Aktion „Im System öffnen“ auf „Sitzung öffnen“ reduzieren und Fleet-Karten an den Inhalt anpassen</td><td>bdy-Begriffe sind konsistent, leerer Platz entfällt</td></tr>
<tr><td>Dokumentation</td><td>Korrekturen und Release-Informationen vom 2026-12-05 ergänzen sowie Release-Text und beide Landingpages synchronisieren</td><td>Der Änderungsverlauf entspricht dem tatsächlich Veröffentlichten</td></tr>
</table>

## 2026-12-04

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td>Neu</td><td>Kontrollierte Synchronisierung mit Upstream 0.90.1: Die Context-Karte im Session-Panel kann ein- oder ausgeblendet werden, das Einklappen ist animiert und eingeklappte Befehlszeilen zeigen ihre Beschreibung</td><td>Das Session-Panel entspricht Upstream 0.90.1 und die neue Originaleinstellung bleibt erhalten</td></tr>
<tr><td>Optimiert</td><td>Version 0.90.1 in Build-Makros, Dokumentation in acht Sprachen und Verteilungspaketen vereinheitlichen</td><td>Die lokale Version bleibt mit dem Upstream synchron</td></tr>
<tr><td rowspan="2">Behoben</td><td>Das Diagramm der letzten 7 Tage an den Host-Tag binden, damit bei abweichender Browserzeit kein Tag fehlt</td><td>Datumsachse und Zahlen stimmen auf Remote- und Container-Hosts überein</td></tr>
<tr><td>Die Listen für Dateiaktivität und Kontextereignisse in der Seitenleiste springen beim Hochscrollen nicht mehr zurück</td><td>Die Scrollposition bleibt in schmalen Bereichen stabil</td></tr>
<tr><td>Dokumentation</td><td>README, Wiki, Änderungsprotokoll und beide Landingpages in acht Sprachen auf 0.90.1 synchronisieren</td><td>Alle Einstiegspunkte zeigen dieselbe Version und dieselben Download-Links</td></tr>
</table>

## 2026-12-01

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td rowspan="2">Neu</td><td>Gesteuerte Synchronisierung mit Upstream 0.90.0: einklappbarer Kontextbereich, Anzahl der Subagenten, Meilenstein-Markierungen pro Schritt und Delta-Schaltfläche über die ganze Zeile</td><td>Das Sitzungspanel entspricht Upstream 0.90.0, die Host-Anpassung bleibt minimal</td></tr>
<tr><td>Native context-usage-Einträge von WorkBuddy Code lesen, einschließlich des skills-Tokenanteils, für echte Belegung und Fünf-Kategorien-Aufteilung</td><td>WorkBuddy Code-Sitzungen zeigen ihren aufgezeichneten Verbrauch und Skills-Anteil statt einer Schätzung über Textlänge</td></tr>
<tr><td>Optimiert</td><td>Version 0.90.0 in Build-Transformationen, Dokumentation und Release-Paketen vereinheitlicht</td><td>Die lokale Version bleibt mit Upstream synchron</td></tr>
<tr><td>Behoben</td><td>Veraltete Formulierungen zur WorkBuddy Code-Skill-Unterstützung in Update-Hinweisen und Grenzdokumenten durch die aktuelle Aussage ersetzt, dass beide Produkte den Skill aktualisieren können</td><td>Die öffentliche Beschreibung entspricht der tatsächlichen Unterstützung</td></tr>
</table>

## 2026-11-30

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td rowspan="2">Neu</td><td>Upstream 0.89.0 kontrolliert synchronisieren: Sitzungskontext-Komponente, Schrittserien sowie Durchsatz- und Cache-Treffer-Metriken der Zeitleiste übernehmen</td><td>Funktionsumfang entspricht dem Upstream, lokale Guthaben- und Textanpassungen bleiben erhalten</td></tr>
<tr><td>Version auf 0.89.0 vereinheitlichen – in Build-Makros, Dokumentation und Release-Paket</td><td>Keine Abweichung zwischen lokaler und Upstream-Version mehr</td></tr>
<tr><td rowspan="2">Optimiert</td><td>Oberfläche auf das Original zurückführen: die nur in diesem Fork vorhandene Kontext-Zusammenfassungskarte entfernen und nur notwendige Host-Anpassungen behalten</td><td>Oberfläche entspricht Upstream 0.89.0 ohne zusätzliche Umgestaltung</td></tr>
<tr><td>Die alte GitHub-Pages-Startseite durch die neue Download-Site ersetzen und das Website-Feld des Repositories, die READMEs, das Wiki, die Issue-Vorlage und die Release-Notizen auf cub3d-editor.cn/bdy-context/ umstellen</td><td>GitHub und offizielle Website sehen jetzt gleich aus, und alle Einstiegspunkte führen zur gleichen neuen Site</td></tr>
</table>

## 2026-11-29

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td rowspan="4">Neu</td><td>Wiki-Startseite erstellt und <code>.wiki.git</code> initialisiert, 8 Seiten gepusht</td><td>Home, Quick Start, Features, Credits and Tokens, FAQ, Security and Privacy, Development und Links alle vollständig</td></tr>
<tr><td>CodeQL-Workflow und Analysekonfiguration hinzugefügt</td><td>Code scanning von Needs setup auf konfiguriert umgestellt, läuft bei push, PR und jeden Montag</td></tr>
<tr><td>Demovideo neu erstellt: 1920×1080, 11 Kapitel automatische Führung, chinesische Untertitel, VP9-Codierung</td><td>552 Frames, 46 Sekunden, vollständige Abdeckung von Übersicht, Token, aktuellem Kontext, Zeitachse, Browser, Ereignissen, Dateien und Befehlen, Flotte, Erkenntnissen, Einstellungen und Rückkehr zur Übersicht</td></tr>
<tr><td><code>LICENSE_zh.md</code> hinzufügen: vollständige vereinfacht-chinesische Übersetzung von Apache 2.0 mit dem Hinweis, dass die englische Fassung maßgeblich ist</td><td>Chinesische Leser können die Lizenz lesen; rechtlich verbindlich bleibt der englische Text</td></tr>
<tr><td rowspan="3">Optimiert</td><td>Demolinks einheitlich auf die offizielle Website <code>#demo</code> umgestellt, Versionsnummern nicht mehr im Text festgeschrieben</td><td>Einheitlicher Einstieg, Version wird mit dem Release aktualisiert</td></tr>
<tr><td>11 Dokumente × 8 Sprachen = 88 Dateien fertiggestellt, chinesische Hauptdateien ohne Suffix, Fremdsprachen mit Sprach-Suffix</td><td>Alle Dokumente sind sprachwechselbar, Code, Pfade, Befehle und Codenamen werden nicht übersetzt</td></tr>
<tr><td>Entwicklungsnotizen, Änderungsprotokoll und 8 Wiki-Seiten in sieben Sprachen übersetzen (70 Dateien)</td><td>Alle Dokumentationen im Repository unterstützen jetzt acht Sprachen</td></tr>
<tr><td>Behoben</td><td>12 CodeQL-Warnungen kontextbezogen archiviert: 10 aus der integrierten Standardbibliothek, 2 im Projektcode – SHA-1-Cache-Prüfung und <code>JSON.parse</code>-Dekodierung lokaler Medienpfade</td><td>Offene Warnungen auf null, Begründung in SECURITY.md festgehalten, Quellcode unverändert zur Wahrung der Quellengleichheit</td></tr>
<tr><td rowspan="2">Sicherheit</td><td><code>bin/runtime/python/</code>, <code>upstream/</code>, <code>dist/</code> und <code>node_modules/</code> aus dem Analysebereich ausgeschlossen</td><td>Integriertes CPython und Upstream-Snapshot erzeugen keine Fehlmeldungen mehr</td></tr>
<tr><td>Die Urheberrechtszeile des ursprünglichen Autors im Anhang der Wurzel-<code>LICENSE</code> und in <code>LICENSE_zh.md</code> ergänzen und die Veröffentlichungsprüfliste in allen acht Sprachen aktualisieren</td><td>Die Zuschreibung ist vollständig, und die Lizenzdateien stimmen mit den Prüfungen überein</td></tr>
<tr><td rowspan="2">Dokumentation</td><td>Diesen Änderungsverlauf hinzugefügt und in die README-Navigation aufgenommen</td><td>GitHub-Besucher können von der Startseite dorthin gelangen</td></tr>
<tr><td>In allen README-Übersetzungen Navigation zu den neuen Dokumenten und den Hinweis auf die maßgebliche englische Lizenz ergänzen</td><td>Die Startseite jeder Sprache verweist auf die neuen Dokumente und die Lizenzübersetzung</td></tr>
</table>

## 2026-11-28

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td rowspan="2">Neu</td><td>Kette für Update-Hinweise ergänzt: Server prüft releases/latest, 1 Stunde Cache, bei Fehlschlag manueller Update-Pfad</td><td>Plugin-Infokarte zeigt den Update-Status, Abzeichen und Link stimmen überein, keine falschen Versionsnummern mehr</td></tr>
<tr><td>Erkennung archivierter Sitzungen ergänzt: schreibgeschütztes Lesen archivierter Sitzungen, Zählung über alle Archive</td><td>6 archivierte Sitzungen unter „Nur archivierte anzeigen“ vollständig aufgeführt, im Standardzeitfenster nichts mehr übersehen</td></tr>
<tr><td>Entfernt</td><td>Doppelte Abschnitte in zehn Dokumenten entfernt, doppelter Inhalt auf die einzige Quelle zurückgeführt</td><td>Gesamtzahl der Zeilen gesunken, alle Links auflösbar</td></tr>
<tr><td rowspan="5">Optimiert</td><td>Aus Upstream 0.88.0 nur 7 Dateien für Zeitachsen-Zoom portiert, nur zwei Textzeilen übernommen</td><td>Zoom-Funktion gewonnen, ohne lokale Credit- und Textanpassungen zu beschädigen</td></tr>
<tr><td>Einheitliche Versionsbezugsgröße: <code>package.json</code> als einzige Quelle, Build-Makros und Server-Fallback leiten sich daraus ab</td><td>Dokumentation auf dynamische Badges umgestellt, Versionsnummern nicht mehr von Hand abgeschrieben</td></tr>
<tr><td>Budget für Guthaben-Scan erweitert, damit der Timeout-Parameter wirklich greift, tokens nach Konto priorisiert</td><td>Fehlerpfad über mehrere Rechner ist nicht mehr nur ein pauschaler Timeout</td></tr>
<tr><td>Identität der Momentaufnahme von Maschinen-id auf Konto-key umgestellt, Wiederverwendung nur bei gleichem Konto</td><td>Gleiches Konto auf verschiedenen Rechnern nutzbar, unterschiedliche Konten auf demselben Rechner nicht vermischt</td></tr>
<tr><td>Produktname auf „Kontext-Dashboard“ festgelegt, Codename <code>bdy-context</code> wird in acht Sprachen nicht übersetzt</td><td>Oberfläche zeigt je Sprache die passende Übersetzung, die Plugin-Infokarte zeigt „Kontext-Dashboard (bdy-context v…) “</td></tr>
<tr><td rowspan="4">Behoben</td><td>Korrektur: Guthabenabruf über mehrere Rechner lieferte durchgehend 401 – der <code>X-User-Id</code> des echten Clients stammt aus <code>/console/accounts</code>, genauer aus <code>account.uid</code>, nicht aus dem <code>sub</code> des JWT</td><td>Zuerst Konto-uid auflösen, dann anfragen, erst bei Fehlschlag auf JWT zurückfallen; gleiches Konto über Rechner hinweg nutzbar</td></tr>
<tr><td>Korrektur: Fehlgeschlagene Aktualisierung setzte das Guthaben auf null – ungültige Momentaufnahmen überschreiben keine gültigen Daten mehr, <code>failureReason</code> bleibt erhalten</td><td>Bei fehlgeschlagenem Abruf wird weiterhin die letzte erfolgreiche lokale Momentaufnahme angezeigt und als nicht aktuell gekennzeichnet</td></tr>
<tr><td>Text korrigiert, der jeden Abruffehler als „nicht angemeldet“ ausgab</td><td>Umgestellt auf „Kontoguthaben vorübergehend nicht verfügbar“, der Grund stammt wahrheitsgemäß aus <code>failureReason</code></td></tr>
<tr><td>Bezugsgröße der Token-Fußzeile korrigiert: „Schätzung“ ist eine lokale Heuristik, „tatsächlich“ ist der in der lokalen Sitzung gespeicherte Verbrauch</td><td>In acht Sprachen einheitlich umformuliert, mit Assertions zur Build-Zeit ergänzt</td></tr>
<tr><td>Sicherheit</td><td>Vite und esbuild aktualisiert, 11 Abhängigkeitswarnungen behoben, tragbares Paket neu erstellt</td><td>Offene Abhängigkeitswarnungen auf null</td></tr>
<tr><td>Dokumentation</td><td>Zehn Dokumente vollständig neu geschrieben und bereinigt, Struktur vereinheitlicht</td><td>Alle Links auflösbar</td></tr>
</table>

## 2026-11-27

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td rowspan="3">Neu</td><td>Schreibgeschützter Befehl <code>status</code> ergänzt, unbekannte Parameter führen zu Fehlermeldung und Exit</td><td>Anzeige von Dienst, Port, pid, Persistenz und Momentaufnahme ohne Erfassung</td></tr>
<tr><td>Statistik zu Treffern des Build-Zeit-Transforms und Pflichtliste ergänzt</td><td>Jede nicht getroffene Umformung bricht den Build ab</td></tr>
<tr><td>Selbstheilung des Wächters per Versions-Fingerprint ergänzt</td><td>Nach Code-Änderungen baut der Wächter den Dienst selbst neu, kein manueller Neustart im Gespräch nötig</td></tr>
<tr><td>Entfernt</td><td>Abhängigkeit von der rechten Seitenleiste des ursprünglichen Hosts entfernt</td><td>Dateien und Verzeichnisse werden von Systemprogrammen geöffnet, Text auf „Im System öffnen“ umgestellt, keine ungültigen Knöpfe mehr</td></tr>
<tr><td rowspan="5">Optimiert</td><td>Sitzungsverzeichnisse folgen der produkteinigen Konfiguration und den Einträgen der Sitzungsdatenbank, frühere Pfade vor Konfigurationsänderungen bleiben gemerkt</td><td>Kein Raten von Scan-Verzeichnissen mehr</td></tr>
<tr><td>Persistenz auf einen projekteigenen Dauerwächter und einen Start-Eintrag umgestellt</td><td>Nach Löschen des Skills entfernt sich der Starter selbstständig</td></tr>
<tr><td>Geometrie von Listenansicht und Paginator vereinheitlicht</td><td>50 Einträge pro Seite, Paginator unten an der Karte fixiert, Liste rollt innerhalb eines großen Viewports</td></tr>
<tr><td>Liste zeitlich absteigend sortiert, echte Zeit beim Hover, relative Zeit auf aktive Dauer umgestellt</td><td>Lange Pausen werden nicht mehr als Laufzeit gezählt</td></tr>
<tr><td>Zeitstempel folgen dem BCP47-Regionalformat der Oberflächensprache</td><td>Chinesisch, Englisch, Japanisch, Deutsch und andere folgen ihren lokalen Gepflogenheiten, die relative Stoppuhr bleibt unberührt</td></tr>
<tr><td rowspan="6">Behoben</td><td>Behoben: Dropdown-Ebene auf der Einstellungsseite wurde von Knöpfen der nächsten Zeile verdeckt</td><td>Stapelkontext des Vorfahren angehoben, statt nur die Dropdown-Ebene</td></tr>
<tr><td>Behoben: Hintergrundbefehle waren immer 0</td><td><code>run_in_background</code> wird ausgewertet und durch Erfassungs- und Projektionsebenen durchgereicht, echte 283 Hintergrundbefehle sind sichtbar</td></tr>
<tr><td>Behoben: Klick auf Datei ohne Reaktion</td><td>Nicht-JSON-Antworten werden nicht mehr still verschluckt, sondern mit klarer Meldung versehen</td></tr>
<tr><td>Behoben: Ordnerfenster ließ sich nicht öffnen</td><td><code>windowsHide</code> bei explorer entfernt, Ordner werden vom Datei-Explorer normal angezeigt</td></tr>
<tr><td>Behoben: Pfade mit <code>&amp;</code>, <code>%</code> und <code>+</code> ließen sich nicht öffnen</td><td>Abfrageparameter werden nur einmal dekodiert, Dateinamen nicht mehr abgeschnitten</td></tr>
<tr><td>Behoben: <code>.md</code> und andere Dateien ohne zugeordnete Endung ließen sich nicht öffnen</td><td>Inhaltserkennung: Klartext an Notepad, Verzeichnisse und Binärdateien an Systemprogramme</td></tr>
<tr><td>Dokumentation</td><td>Zehn Veröffentlichungsdokumente entsprechend dem aktuellen Code neu geschrieben, AI-Einstieg auf einen festen Befehl vereinheitlicht</td><td>Verhindert, dass die KI Befehle falsch schreibt oder den Persistenzmechanismus missversteht</td></tr>
</table>

## 2026-11-26

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td rowspan="5">Neu</td><td>Node 22 und verschlanktes Python 3.14 im tragbaren Paket integriert, inklusive Standardbibliothek, abhängiger DLLs und Lizenzdateien</td><td>Zielrechner benötigen keine zusätzliche Laufzeitumgebung</td></tr>
<tr><td>Aktualisierung in Echtzeit-Autoritätsschicht, historische Analyseschicht und Guthaben-Basisschicht aufgeteilt</td><td>Automatische Aktualisierung schnell und genau, manuelle Aktualisierung kalibriert</td></tr>
<tr><td>Inkrementelles Parsing auf Byte-Ebene ergänzt: Cache nach Datei-Fingerprint und Byte-Offset, nur neue vollständige Zeilen werden verarbeitet</td><td>Unveränderte Sitzungen verursachen keine Lese-/Schreibzugriffe, die Aktualisierungszeit wächst nicht mehr linear mit der Sitzung</td></tr>
<tr><td>Prüfung der Kontenidentität bei Credits ergänzt: Konto-key und letzte Ziffern, Zusammenführung nur bei identischem Konto</td><td>Mehrere Konten auf einem Rechner und ein Konto auf mehreren Rechnern führen nicht zu vermischten Guthaben</td></tr>
<tr><td><code>docs/EDGE-CASES.md</code> ergänzt, das sieben Kategorien von Grenzfällen und zehn bekannte Nicht-Äquivalenzen zusammenfasst</td><td>Einzelnes autoritatives Dokument für Grenzfälle</td></tr>
<tr><td>Entfernt</td><td>Echte lokale Daten, Entwicklungsreste und Metadaten mit absoluten Pfaden aus dem öffentlichen Paket entfernt</td><td>Öffentliche Kopie enthält keine persönlichen Sitzungen und lokalen Pfade</td></tr>
<tr><td rowspan="3">Optimiert</td><td>Alte Build-Artefakte bereinigt, nur die vom Einstieg erreichbare Closure behalten</td><td>Ressourcenverzeichnis von 275 auf 31 Dateien reduziert</td></tr>
<tr><td>Gesamtbudget für langsame Rechner in getrennte Budgets für Scan und Anfragen aufgeteilt</td><td>Kein stilles Beenden mehr, weil der Scan das Anfragebudget aufbraucht</td></tr>
<tr><td>Persistenz auf einen permanenten Node-Wächter plus Anmelde-Eintrag umgestellt</td><td>Dienst wird nach Fehlern automatisch gestartet, Skill wird bei Löschen automatisch entfernt</td></tr>
<tr><td rowspan="4">Behoben</td><td>Behoben: Beim Hochscrollen wurde immer wieder ans Ende gezogen</td><td>Browser-Scroll-Anker deaktiviert, Listenkorrektur nur bei Datenaktualisierung</td></tr>
<tr><td>Behoben: 401 wurde fälschlich als „Schnittstelle hat das Zeitlimit überschritten“ gemeldet</td><td>Fehlergrund wird prozessübergreifend strukturiert mit Statuscode und unkritischen Angaben zurückgegeben</td></tr>
<tr><td>Eigentliche Ursache für 401 korrigiert: Das Gateway erkennt den Desktop-Client am User-Agent</td><td>Zugangsdaten werden nicht mehr nach aud/app_type vorausgewählt, mit korrektem Header wird das echte Guthaben erhalten</td></tr>
<tr><td>Behoben: Nach Cache-Treffer verschwanden die letzten Ziffern des Kontos, Status wurde fälschlich als abweichend gemeldet</td><td>Momentaufnahme-Zweig übermittelt die letzten Ziffern mit</td></tr>
<tr><td rowspan="2">Sicherheit</td><td>Schalter für automatisches Auslesen von Zugangsdaten ergänzt, Datengrenzen in COMPLIANCE.md festgehalten</td><td>Automatisches Auslesen aus Prozessspeicher und Browser-Cookies lässt sich mit einem Klick abschalten</td></tr>
<tr><td>Lokale Pfade, persönliche Sitzungen und Metadaten absoluter Positionen aus der öffentlichen Kopie entfernt</td><td>Das Ergebnis enthält keine Informationen über den Entwicklungsrechner</td></tr>
</table>

## 2026-11-25

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td rowspan="6">Neu</td><td>Einheitlicher Paginator für Befehle, Ereignisse und Dateien, 50 Einträge pro Seite</td><td>Lange Listen sind blätterbar, kurze Seiten erzeugen keine Leerräume</td></tr>
<tr><td>Inkrementelle Erfassung im Hintergrund und Fortsetzung nach Abbruch ergänzt</td><td>Das Dashboard lauscht zuerst auf den Port und erfasst dann im Hintergrund, die Seite wartet nicht mehr lange</td></tr>
<tr><td>Auslesen von Profilbildern und Medienanhängen ergänzt: Bildvorschaubilder, Video-Anhangskarten, lokale Medien-Route</td><td>Ausgaben in Sitzungen sind direkt in der Vorschau sichtbar</td></tr>
<tr><td>Produktfilter ergänzt: beide, nur WorkBuddy, nur WorkBuddy Code</td><td>Das Produkt wird anhand des tatsächlichen Sitzungsspeicherorts bestimmt, nicht aus dem Arbeitsverzeichnis geraten</td></tr>
<tr><td>Erfassungsfortschritt oben ergänzt, Aktualisierungsknopf im Leerlauf wiederhergestellt</td><td>Nutzer sehen, ob gerade aktualisiert wird oder alles synchron ist</td></tr>
<tr><td>Syntax-Hervorhebung für Befehle ergänzt, Rückgabewerte und Modellnamen korrigiert</td><td>Aufgeklappte Befehle zeigen echte Ausgabe, Exit-Code und Dauer, kein unknown mehr</td></tr>
<tr><td rowspan="2">Optimiert</td><td>Lokale Ladeseite erzeugt, weißes Flackern beim ersten Bildschirm beseitigt</td><td>Während des Ladens wird Fortschritt angezeigt, nach dem Einhängen automatisch entfernt</td></tr>
<tr><td>Sitzungsdaten geschichtet: Details bei Bedarf, leichter Index für die Abfrage des ersten Bildschirms</td><td>Erster Bildschirm deutlich schlanker, fehlende Details werden erneut angefordert oder aus der truth source ergänzt</td></tr>
<tr><td rowspan="4">Behoben</td><td>Behoben: Der erste Frame löste wegen fehlender Felder in der Projektion die globale Fehlergrenze aus, die ganze Seite wurde zur „Erneut versuchen“-Karte</td><td>Vor der Injektion sichere Leerwerte ergänzt, Upstream und Indexstruktur unverändert</td></tr>
<tr><td>Behoben: Aufklappen einer Tool-Definition meldete „Vollständiger Inhalt nicht in den Logs gefunden“</td><td>Tool-Kopf und Systemtext verwenden unterschiedliche seq und überschreiben sich nicht mehr</td></tr>
<tr><td>Behoben: Sitzungs-Dropdown zeigte „Keine Zeit“</td><td>Wächterwert für ungültige Zeitstempel entfernt, Frontend lehnt ungültige Date ab</td></tr>
<tr><td>Behoben: Erfassung blieb hängen und das Dashboard stellte dauerhaft das Aktualisieren ein</td><td>Zeitlimit für Netzwerkanfragen, Phasenfortschritt und Watchdog für die Erfassung ergänzt</td></tr>
</table>

## 2026-11-24

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td rowspan="3">Neu</td><td>Zweistufiger Index <code>base-index.json</code> und leichte <code>/live</code>-Schicht ergänzt</td><td>Erster Bildschirm liest Basisdaten, tiefere Ebenen folgen, das Quell-Repository enthält keine lokalen Daten</td></tr>
<tr><td>Metadaten von Cloud-Sitzungen aufgenommen (in späteren Versionen nicht mehr standardmäßig geschrieben)</td><td>Bei vorhandenen Cloud-Einträgen ist die Anzeige nicht mehr leer</td></tr>
<tr><td>Echte Segmente und Bezugsgröße des Zeitbalkens korrigiert</td><td>Horizontalachse und Hinweise nutzen dieselbe kumulierte Zeitachse</td></tr>
<tr><td>Entfernt</td><td>Lokale inkrementelle Änderung des Kontoguthabens abgeschafft</td><td>Das Guthaben stammt nur aus der Schnittstellen-Momentaufnahme, keine verfälschten Schätzwerte</td></tr>
<tr><td rowspan="4">Optimiert</td><td>Upstream bis zum aktuellen Hauptzweig verfolgt, Build-Zeit-Anker einzeln geprüft</td><td>Alle 42 Anker sind erhalten, die Produktanpassung wurde nicht unterbrochen</td></tr>
<tr><td>Layout für schmale und breite Bildschirme vereinheitlicht: horizontale Anordnung auf schmalen Bildschirmen, festes Scrollfenster, einheitliche Kartenabstände</td><td>Kein horizontaler Überlauf und keine großen Leerräume in Karten mehr</td></tr>
<tr><td>Rein visuelle Korrekturen des Upstream einzeln übernommen, Logik-Refactorings unangetastet</td><td>Visuell nah am Upstream, ohne bestehende Anpassungen zu beschädigen</td></tr>
<tr><td>Eine Aktualisierung in drei Datenklassen mit unterschiedlichen Kosten aufgeteilt, historisches Parsing auf Byte-Ebene inkrementell</td><td>Automatische und manuelle Aktualisierung haben keine doppelten Aufgaben mehr</td></tr>
<tr><td rowspan="2">Behoben</td><td>Behoben: Der Baum zählte kumulierten Kontext mehrfach als einzelnen Knoten</td><td>Ein Knoten pro Anfrage, Statistik und Oberfläche stimmen überein</td></tr>
<tr><td>Behoben: Die Karte „Sonstiger Aufwand“ hatte einen zu hohen Anteil</td><td>Zeitmessung anhand echter Tool-Paare, Anteil gesunken</td></tr>
</table>

## 2026-11-23

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td rowspan="2">Neu</td><td>Form des tragbaren Pakets festgelegt: integriertes Node, leere Datenstubs, drei Batch-Einstiege</td><td>Nach dem Entpacken sofort nutzbar, der Nutzer muss keine Umgebung installieren</td></tr>
<tr><td>Metadaten, Icon und Versionsbeschreibung für die Skill-Veröffentlichung ergänzt</td><td>Installierbar als Skill für WorkBuddy / WorkBuddy Code</td></tr>
<tr><td rowspan="2">Entfernt</td><td>Zeitzoneneinstellung der Anpassungsschicht entfernt</td><td>Vorlage hatte diese Funktion nicht; jetzt wird immer die lokale Zeitzone verwendet</td></tr>
<tr><td>Plugin-Recherche eingestellt, zugehörige Verzeichnisse und Kandidatenlisten gelöscht</td><td>Künftig wird nur noch dieses Dashboard weiterentwickelt</td></tr>
<tr><td rowspan="2">Optimiert</td><td>Theme-Scrollbalken überschrieben</td><td>Im dunklen Design erscheint kein breiter heller System-Scrollbalken mehr</td></tr>
<tr><td>Wörterbücher der Anpassungsschicht für acht Sprachen vervollständigt</td><td>Einstellungen, Beschriftungen, Erfassungsphasen und Nennungen folgen dem Sprachwechsel</td></tr>
<tr><td rowspan="3">Behoben</td><td>Behoben: Ungültige Zeitzonenwerte ließen die ganze Seite abstürzen, Zeitzonenwechsel wirkten nicht, leere Sitzungen wurden falsch gezählt</td><td>Positivliste, Broadcast-Aktualisierung, Überspringen von Dateien ohne Ereignisse</td></tr>
<tr><td>Behoben: Nachrichten untergeordneter Agenten zeigten nur einen fest codierten Text</td><td>Echte Nachrichten nach der Semantik der Vorlage ausgewertet, 42 von 64 Unter-Sitzungen zeigen den vollständigen Text</td></tr>
<tr><td>Behoben: Drei Einstiegsschalter ließen sich speichern, wirkten aber nicht</td><td>Sichtbarkeit in der Host-Schicht synchronisiert, nach dem Ausblenden automatisch zur sichtbaren Seite zurückgekehrt</td></tr>
<tr><td rowspan="3">Sicherheit</td><td>Schalter für automatisches Auslesen von Zugangsdaten ergänzt</td><td>Nach dem Abschalten kein automatischer Zugriff auf Zugangsdaten</td></tr>
<tr><td>COMPLIANCE.md ergänzt: Funktionsgrenzen, Datengrenzen, Wege der Zugangsdaten und Vetoliste</td><td>Jede spätere Änderung durchläuft zuerst die Compliance-Prüfung</td></tr>
<tr><td>Superlative wie „Beste“ und „⭐“ aus der Plugin-Infokarte entfernt, Upstream-Nennung und Original-Icon erhalten</td><td>Als Skill für WorkBuddy / WorkBuddy Code ohne DSH-Werbesprüche</td></tr>
</table>

## 2026-11-22

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td rowspan="5">Neu</td><td>Echte Credit-Schnittstelle angebunden, Guthaben des aktuellen Kontos aus der lokalen Desktop-Anmeldung</td><td>Guthaben stammt aus dem offiziellen schreibgeschützten Endpunkt, keiner fest codierten Momentaufnahme mehr</td></tr>
<tr><td>Kontext-Browser gemäß dem Upstream-Vertrag neu aufgebaut</td><td>System-Prompt und Tool-Definitionen zeigen den echten Text, aufklappbar zur Prüfung</td></tr>
<tr><td>Einstellungsseite nach dem Aufbau der Vorlage neu erstellt</td><td>Upstream-Plugin-Infokarte verwendet, Debug-Inhalte vom ersten Bildschirm entfernt</td></tr>
<tr><td>Kette der Zugangsdaten vereinheitlicht und ehrliche Degradierung eingeführt</td><td>Ohne brauchbare Zugangsdaten werden nicht verfügbares Guthaben und kumulierter lokaler Verbrauch angezeigt</td></tr>
<tr><td>Einheitliche Paginierung und Sitzungsmenü für Befehle, Ereignisse und Dateien ergänzt</td><td>Lange Listen haben Blättersteuerungen</td></tr>
<tr><td>Entfernt</td><td>Fest codierte Guthaben-Momentaufnahme und Debug-Einstellungen entfernt</td><td>Bei Abruffehlern ehrliche Degradierung, keine erfundenen Guthaben</td></tr>
<tr><td>Optimiert</td><td>Kosten-Semantik vollständig auf Credit-Semantik umgestellt</td><td>Oberfläche, Statistik und Ereignisse werden in Credits ausgedrückt, keine Fiat-Währungspreise mehr</td></tr>
<tr><td rowspan="3">Behoben</td><td>Behoben: Baum zeigte „über tausend weitere Einträge“, Zeitkarte hatte zu hohen sonstigen Aufwand, Cache-Treffer ergaben doppelte Prozentzeichen</td><td>Statistik entspricht der Bezugsgröße des Upstream</td></tr>
<tr><td>Behoben: Wechsel des Datumsbereichs ohne Reaktion</td><td>Voreingestellte Zeichenketten und eigene Daten folgen der Fenster-Semantik des Upstream</td></tr>
<tr><td>Behoben: Sitzungs-Dropdown verschob sich automatisch</td><td>Auswahlzustand von Array-Index auf Sitzungs-id umgestellt</td></tr>
</table>

## 2026-11-21

<table>
<tr><th>Typ</th><th>Aktion</th><th>Ergebnis</th></tr>
<tr><td rowspan="3">Neu</td><td>Abhängigkeitsfreier Node-Befehl und Skill-Einstieg ergänzt</td><td>Sitzungsaufzeichnungen beider Hosts können lokal gelesen werden</td></tr>
<tr><td>Ursprüngliche Upstream-Lizenz bewahrt und Hinweise zur Nennung ergänzt</td><td>Apache-2.0-Pflichten und Änderungserklärung vollständig</td></tr>
<tr><td>Öffnen, Stoppen und Gesundheitsprüfung per Knopfdruck ergänzt</td><td>Das Dashboard kann direkt im lokalen Browser geöffnet werden</td></tr>
<tr><td>Entfernt</td><td>Ansatz eines selbst gezeichneten Single-File-Dashboards verworfen</td><td>Upstream-Oberflächendateien bleiben unverändert, Daten werden über die Host-Schicht angepasst</td></tr>
<tr><td rowspan="2">Optimiert</td><td>Animationen und Scrollbalken auf Upstream-Standard zurückgesetzt</td><td>Interaktionsverhalten entspricht der Vorlage</td></tr>
<tr><td>Vom dsh-context-Plugin zum lokalen Kontext-Dashboard für WorkBuddy / WorkBuddy Code umgebaut</td><td>Upstream-Gerüst erhalten, Host, Datenquellen, Kosten-Semantik und Systeminteraktionen ersetzt</td></tr>
<tr><td rowspan="3">Behoben</td><td>Behoben: Fehlerhafte Sitzungstitel, alle untergeordneten Agenten zusammengeführt, Backslash-Pfade verloren, Anfragenzahl abgeschnitten</td><td>Standardbereich auf 365 Tage und 600 Sitzungen erweitert, Titel und Pfade korrekt</td></tr>
<tr><td>Behoben: Modellwechsel zeigten nur Fragezeichen, Ereignisbereich leer, Statistikkarten alle null</td><td>Injektionen, Wechsel, Laufzeiten und Tool-Statistik aus den Rohaufzeichnungen wiederhergestellt</td></tr>
<tr><td>Behoben: Schrittdetails leer, Trenddiagramm-Modus nicht zurückschaltbar</td><td>seq-Vereinbarung und Standard-Übersichtsschalter korrigiert</td></tr>
</table>
