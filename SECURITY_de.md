# Sicherheit und Datenschutz

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Dieser Text richtet sich an Anwender und erklärt den Lesebereich, sensible Implementierungen, über die man informiert sein sollte, die Grenzen des lokalen Dienstes und Maßnahmen zur Sicherheitshärtung. Compliance-Richtlinien und Umbau-Beschränkungen finden sich in [COMPLIANCE_de.md](./COMPLIANCE_de.md), die Priorität der Zugangsdaten und die Funktionsweise in [OPERATIONS_de.md](./docs/OPERATIONS_de.md).

## Unterstützte Versionen

Als unterstützt gilt die auf GitHub Releases als neueste markierte Version; die genaue Versionsnummer steht in `package.json` oder auf der Releases-Seite. Ältere angepasste Versionen erhalten keine Sicherheitskorrekturen mehr. Dieses Projekt ist ausschließlich für WorkBuddy / WorkBuddy Code auf Windows-Desktops angepasst.

## Lesebereich

bdy-context ist ein lokales Dashboard; Analyse und Darstellung erfolgen vollständig auf dem lokalen Rechner. Es liest nur drei Arten von Daten:

1. Die von WorkBuddy / WorkBuddy Code lokal erzeugten JSONL-Sitzungsdateien, schreibgeschützt, ohne Änderung des Originals. Die Stammverzeichnisse für den Scan werden vom Programm aus der Produktkonfiguration und der Sitzungsdatenbank ermittelt; es wird nicht geraten und nicht die gesamte Festplatte durchsucht. Die lokalen historischen Stammverzeichnisse sind in `.bdy-roots.json` gespeichert, die explizite lokale Konfiguration in `session-roots.txt`; beide können private Pfade enthalten und sind über `.gitignore` ausgeschlossen.
2. Den Credit-Verbrauch der Tabelle `session_usage` in `~/.workbuddy/workbuddy.db`, schreibgeschützt geöffnet.
3. Das Guthaben des aktuell angemeldeten Kontos selbst aus der offiziellen Credit-API von workbuddy.cn, schreibgeschützt abgefragt.

Sitzungsinhalte, Dateipfade, Befehlsaufzeichnungen, Cookies und Tokens werden nicht auf externe Server hochgeladen und auch nicht außerhalb des Projekts gespeichert. Die einzige ausgehende Anfrage ist Punkt 3. Die API-Adresse kann über `WORKBUDDY_ENDPOINT` überschrieben werden.

## Sensible Implementierungen, über die man informiert sein sollte

Die Guthabenabfrage erfordert einen Anmeldestatus. Dieses Projekt bietet zwei automatische Wege; sie lesen die Daten des eigenen, lokalen, angemeldeten Kontos des Benutzers, umgehen aber die übliche Oberfläche zur Eingabe von Zugangsdaten:

- Desktop-App-Pfad: Unter Windows führt das mitgelieferte `bin/runtime/python/python.exe` das Skript `bin/lib/live-credits.py` aus, das den access token des aktuellen Kontos aus dem Speicher des laufenden WorkBuddy-Prozesses liest. Er wird nur für diese Abfrage verwendet, nicht auf der Festplatte gespeichert, nicht protokolliert, nicht weitergegeben und wird mit der Desktop-App aktualisiert. Nur wenn die mitgelieferte Laufzeitumgebung fehlt, wird auf `bin/lib/live-credits.exe` zurückgegriffen; dieser Ersatzpfad liefert keine Kontokennung.
- Pfad über den Browser-Anmeldestatus: `bin/lib/browser-cookie.mjs` liest ausschließlich die Anmelde-Cookies der Domain workbuddy.cn im lokalen Browser, schreibgeschützt, ohne Zurückschreiben und ohne Abgleich mit anderen Websites.

Wenn automatische Wege nicht aktiviert werden sollen, setzen Sie `WORKBUDDY_NO_AUTO_CREDENTIALS=1` und verwenden Sie stattdessen manuell angegebene `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE`, oder geben Sie direkt `WORKBUDDY_CREDITS_JSON` an, um die API zu überspringen. Wenn auf einem Weg keine Daten abgerufen werden können, wird „Guthaben nicht verfügbar“ angezeigt; es werden keine Zahlen erfunden.

## Lokaler Dienst und Persistenz

Der lokale Dienst lauscht nur auf Loopback-Adressen und ist nicht aus dem externen Netz erreichbar. Die Systemfunktion zum Öffnen von Dateien verarbeitet ausschließlich vom Benutzer angeklickte lokale Pfade, sendet deren Inhalt an keinen Server und bricht bei nicht vorhandenem Pfad deutlich ab.

Die Persistenz nutzt die Windows-Aufgabe `bdy-context-keepalive`, die vom Task-Scheduler-Dienst gehalten wird, bei der Anmeldung ausgelöst wird und den Wächterprozess über `wscript` versteckt startet. Sie startet nur den Wächter und den Dienst dieses Skills, installiert keine Systemdienste, tarnt sich nicht als Systemkomponente und nimmt keine verdeckte Dauerresidenz vor. `keepalive off` entfernt die Aufgabe und stoppt den Dienst. Die Registrierung der geplanten Aufgabe hängt von den Berechtigungen des aktuellen Benutzers ab; bei Fehlschlagen gibt die CLI den Grund aus. Unternehmensrichtlinien, die `schtasks.exe` oder `wscript.exe` sperren, ein deaktivierter Task-Scheduler-Dienst, ein nicht angemeldeter Benutzer und ähnliche Fälle lassen die Persistenz wirkungslos werden; dieses Projekt verspricht keine absolute Dauerresidenz auf beliebigen Rechnern.

## Härtungsmaßnahmen

- Setzen Sie `WORKBUDDY_NO_AUTO_CREDENTIALS=1`, um das automatische Auslesen von Zugangsdaten abzuschalten.
- Führen Sie `node bin/cli.mjs stop` aus, wenn das Dashboard nicht läuft, und `node bin/cli.mjs keepalive off`, um den dauerhaften Wächter vollständig zu beenden.
- Prüfen Sie vor dem Teilen des Verzeichnisses, dass unter `app/data/` keine echten Sitzungsdaten liegen; das Repository schließt diese Daten über `.gitignore` aus.
- Prüfen Sie beim Bauen aus dem Quellcode, dass der Baum-Hash von `upstream/` nicht verändert wurde, um unerwünschten Code zu vermeiden; maßgeblicher Wert und Prüfbefehl finden sich in [PUBLISHING_de.md](./docs/PUBLISHING_de.md).

## Umgang mit CodeQL-Warnungen

Der Standard-Scanumfang von CodeQL schließt das mitgelieferte `bin/runtime/python/` ein. Dabei handelt es sich um die mit dem Paket verteilte CPython-Laufzeit und -Standardbibliothek; sie ist weder Adapter-Code dieses Projekts noch Teil des `upstream/`-Snapshots. Für diese Warnungen wird die mitgelieferte Standardbibliothek grundsätzlich nicht verändert: Ein lokaler Patch würde zu einem CPython-Fork führen und beim nächsten Laufzeit-Upgrade überschrieben werden. Upgrades richten sich nach den offiziellen CPython-Veröffentlichungen.

Warnungen der mitgelieferten Laufzeit, die als kontextbezogene Fehlalarme archiviert wurden, sind in der Schließbegründung der jeweiligen Warnung einzeln begründet und hier zusammengefasst:

- TLS-Warnung in `http/server.py`: `ssl.create_default_context()` ist bereits ein sicherer Standardwert; die Regel erkennt den über `wrap_socket()` übergebenen Kontext nicht.
- MD5-/SHA-1-/SHA-256-Warnungen in `urllib/request.py`: Es werden `algorithm`-Werte von RFC 7616 HTTP Digest implementiert, was der Protokollspezifikation entspricht und keine Passwort-Hash-Speicherung ist; auch der SHA-256-Zweig wird von der Regel getroffen.
- MD5-Warnung in `poplib.py`: APOP (RFC 1939) schreibt MD5 vor.
- Warnung zur Klartext-Protokollierung in `imaplib.py`: Protokoll-Trace unter `__debug__`, in diesem Projekt nicht aktiviert und ohne Zugriff auf Konto-Zugangsdaten.
- Warnung zur Klartext-Ausgabe in `antigravity.py`: CPython-Osterei-Modul, das xkcd-Geohash-Koordinaten ausgibt.
- Warnungen zu temporären Dateien in `asyncio/windows_utils.py` und `multiprocessing/connection.py`: `tempfile.mktemp()` dient nur zur Erzeugung von Adressen für Named Pipes und lokale Sockets, erstellt keine temporären Dateien und stammt aus unverändertem CPython-Code.

Zwei Warnungen im eigenen Projektcode wurden ebenfalls als kontextbezogene Fehlalarme archiviert:

- `bin/collect.mjs` verwendet SHA-1 zur Berechnung des Cache-Prüfwertes lokaler Detaildateien, nur um zu entscheiden, ob neu geschrieben werden muss; es sind keine sensiblen Daten betroffen und keine Kollisionsresistenz erforderlich.
- `bin/lib/transcript.mjs` verwendet `JSON.parse` zum Dekodieren escapter lokaler Medienpfade in Sitzungen, mit try/catch außen, auf absolute Pfade und bekannte Mediendateiendungen beschränkt und über `fs.statSync` geprüft; es gibt kein Injektionsziel.

Für künftige Warnungen gilt dasselbe Vorgehen: Zuerst prüfen, ob die Datei zur mitgelieferten Laufzeitumgebung oder zum `upstream/`-Snapshot gehört; nur echte Risiken im Adapter-Code dieses Projekts werden im Code behoben, und die Änderung wird in die Anpassungsliste in [NOTICE_de.md](./NOTICE_de.md) aufgenommen, nicht in den Upstream-Quellcode zurückgeschrieben.

## Sicherheitsprobleme melden

Bevorzugt über die privaten Schwachstellenmeldungen auf GitHub einreichen: https://github.com/yushichadao/bdy-context/security/advisories/new . Meldungen sind standardmäßig nur für die Wartenden sichtbar und eignen sich daher für noch nicht veröffentlichte Details; öffentliche Issues sind nur für nicht sensible Probleme gedacht. Bitte möglichst Reproduktionsschritte, betroffene Dateien, Auswirkungsbereich und empfohlene Behebungen angeben und keine echten Tokens, Cookies, Sitzungsinhalte oder lokalen Pfade in öffentliche Issues einfügen.

Wartende behandeln Meldungen über unbefugten Zugriff auf fremde Daten, Datenabfluss, Speicherung oder Offenlegung von Zugangsdaten, verdeckte Residenz und Umgehung von Plattformberechtigungen vorrangig.
