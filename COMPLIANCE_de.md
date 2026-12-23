# Compliance-Grenzen und Umbau-Richtlinien

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Dieses Dokument enthält die höchstpriorisierten Beschränkungen dieses Projekts. Keine Funktionsentwicklung, kein Datenzugriff und keine Portierung von Drittanbieter-Plugins darf diese Richtlinien überschreiten. Gesetzeskonformität ist sowohl Ergebnis- als auch Prozessanforderung. Die anwenderbezogenen Hinweise zu Sicherheit und Datenschutz finden sich in [SECURITY_de.md](./SECURITY_de.md), die Mitwirkungsregeln in [CONTRIBUTING_de.md](./CONTRIBUTING_de.md).

## Funktionsrichtlinien

Ein Plugin darf niemals:

- Konten, Passwörter, Cookies, Tokens oder Zugangsdaten anderer Personen zugreifen, stehlen oder speichern.
- Lizenzierung, Bezahlung, Verschlüsselung oder Risikokontrollen beliebiger Software oder Plattformen knacken, aktivieren oder umgehen.
- Geräte, Systeme, Netzwerke oder Daten anderer ohne Berechtigung zugreifen.
- Private Daten anderer crawlen oder massenhaft abschöpfen, um in großem Stil Aufrufe zu erzeugen, Vorteile abzuschöpfen oder Massenregistrierungen durchzuführen.
- Lokale Sitzungen, Dateien, Zugangsdaten oder private Daten auf externe Server hochladen.
- Hintertüren, Trojaner, Mining, Telemetrie oder verdeckte Residenz einbauen, sich als Systemkomponente tarnen oder zu irrelevanten Berechtigungen verleiten.
- Systemdateien des Benutzers oder Daten anderer Software verändern, beschädigen oder löschen.
- Ohne Information des Benutzers Browser-Seitendaten lesen, die nichts mit diesem Projekt zu tun haben.

## Aktuelle Datengrenzen

bdy-context liest nur drei Arten von Daten, alle schreibgeschützt und alle bleiben auf dem lokalen Rechner:

1. Lokale Sitzungsprotokolle: von WorkBuddy / WorkBuddy Code erzeugte JSONL-Dateien. Die Stammverzeichnisse werden aus Produktkonfiguration, Sitzungsdatenbank und lokalen Verlaufsaufzeichnungen ermittelt; es findet keine Suche auf der gesamten Festplatte statt.
2. Lokale Verbrauchsdatenbank: die Tabelle `session_usage` von `~/.workbuddy/workbuddy.db`, aus der nur der Credit-Verbrauch entnommen wird.
3. Credit-Guthaben: die offizielle API von workbuddy.cn, die nur das Guthaben des aktuell angemeldeten Kontos abfragt, ohne Schreiboperationen.

Für Credit-Zugangsdaten gibt es zwei automatische Wege, die als sensible Implementierungen gelten, über die der Benutzer informiert sein muss:

- Desktop-App-Pfad: Das mitgelieferte `bin/runtime/python/python.exe` führt `bin/lib/live-credits.py` aus und liest den access token des aktuellen Kontos aus dem Speicher des lokal laufenden WorkBuddy-Prozesses, nur für diese eine Abfrage. Der Token wird nicht auf der Festplatte gespeichert, nicht protokolliert, nicht weitergegeben und nicht anderweitig verwendet. Nur wenn die mitgelieferte Laufzeitumgebung fehlt, wird auf `bin/lib/live-credits.exe` zurückgegriffen; dieser Ersatzpfad liefert keine Kontokennung.
- Pfad über den Browser-Anmeldestatus: `bin/lib/browser-cookie.mjs` liest ausschließlich die Anmelde-Cookies der Domain workbuddy.cn im lokalen Browser, schreibgeschützt, ohne Zurückschreiben und ohne Abgleich mit anderen Websites.

Diese beiden Wege lesen die eigenen Daten des Benutzers aus dessen lokalem, angemeldetem Konto. Sie umgehen die übliche Zugangsdaten-Oberfläche und gelten daher als sensible Implementierungen; deshalb werden konservative Schalter angeboten:

- `WORKBUDDY_NO_AUTO_CREDENTIALS=1` schaltet die Speicherabtastung und das Auslesen von Browser-Cookies vollständig ab.
- `WORKBUDDY_ACCESS_TOKEN` oder `WORKBUDDY_COOKIE` liefern Zugangsdaten manuell.
- `WORKBUDDY_CREDITS_JSON` liefert Credit-Details direkt und überspringt die API vollständig.
- Wenn keine Daten abgerufen werden können, wird „Guthaben nicht verfügbar“ angezeigt; es werden niemals Zahlen erfunden.

Priorität der Zugangsdaten, Prüfung der Kontenidentität und Regeln zur Wiederverwendung von Momentaufnahmen finden sich in [OPERATIONS_de.md](./docs/OPERATIONS_de.md).

## Umbau-Richtlinien

- Die Apache-2.0-Lizenz des Upstream-Projekts dsh-context achten, die Nennung von bowenliang123 und den Lizenztext unverändert bewahren und `upstream/` nicht verändern, um Urheberrechte zu umgehen oder Nennungen zu entfernen.
- Keine Reverse-Engineering-, Knack- oder Dekompilierungsversuche an kommerzieller Software und keine Umgehung von Lizenzprüfungen.
- Keinen fremden Code stehlen. Bei der Portierung von Drittanbieter-Plugins muss die Lizenz geprüft werden; stark infektiöse Lizenzen sind einzeln zu bewerten und zu isolieren.
- Keine großflächige Nutzung unter Verstoß gegen die Nutzungsbedingungen von Plattformen, keine Ausnutzung von Schwachstellen und keine Umgehung von Risikokontrollen.
- Keine Netzwerk-, Upload-, Residenz- oder Berechtigungsausweitungsfunktionen ohne Wissen des Benutzers hinzufügen. Neuer Datenzugriff muss zuerst die Funktionsrichtlinien passieren. Die Persistenz über geplante Aufgaben wird bei `install` und `keepalive on` explizit registriert; bei Fehlschlagen ist der Grund auszugeben.
- Texte entsprechend der tatsächlichen Identität von WorkBuddy / WorkBuddy Code formulieren, ohne Superlative wie „best“, „stärkste“, „erste“ oder „top“.

## Veto bei der Portierung von Drittanbieter-Plugins

Bevor künftig Plugins aus dem DeepSeek-Harness-Ökosystem portiert werden, ist eine Prüfung erforderlich. Bei Zutreffen auch nur eines Punkts wird nicht portiert:

- Knacken, Aktivieren oder Umgehen von Bezahlung oder Lizenzierung.
- Diebstahl von Konten, Extraktion von Zugangsdaten, Ernten und Weitergeben von Cookies.
- Unbefugtes Crawlen oder massenhaftes Abschöpfen fremder Daten.
- Mining, Hintertüren, Fernsteuerung, verdeckte Residenz.
- Umgehung von Plattform-Risikokontrollen, Erzeugung von Aufrufen, Abschöpfung von Vorteilen.
- Unklare Lizenz oder stark infektiöse Lizenz ohne Isolierbarkeit.
- Erfordert die Deaktivierung von Sicherheitssoftware durch den Benutzer, um zu laufen.

Bestandene Plugins müssen zusätzlich erfüllen: Daten bleiben auf dem lokalen Rechner, Zugangsdaten nur schreibgeschützt vom eigenen Konto, sofort einsatzbereit ohne zusätzlichen Aufwand, und die Nennung sowie Lizenz des ursprünglichen Autors bleiben erhalten.

## Image und Texte

- Das Upstream-Wal-Bild wird beibehalten und nicht ersetzt. Es stammt aus dem Apache-2.0-Upstream-Projekt und wird zusammen mit der Nennung des ursprünglichen Autors und dem Lizenztext bewahrt; es wird nicht als eigene Marke oder eigene Schöpfung dieses Projekts ausgegeben. Dies ist eine ausdrückliche Entscheidung des Benutzers, um sinnlose Umbauten zu vermeiden.
- Urheber- und Markenrechte am Tencent-buddy-Bild liegen bei Tencent. Ohne schriftliche Genehmigung dürfen dessen Grafikmaterialien nicht kopiert, nachgezeichnet oder verteilt werden. Dieses Projekt verwendet kein buddy-Bild, sondern nur das originale Wal-Bild und Textkennzeichen.
- Plugin-Infokarten, Einstellungsseite, README und Dashboard-Texte entsprechen durchgehend der tatsächlichen Identität von WorkBuddy / WorkBuddy Code, übernehmen keine verzerrte Upstream-Werbung und verwenden keine Superlative nach Werberecht. Die Felder `name`, `display_name`, `description`, `description_zh` und `description_en` im Plugin-Frontmatter werden bei gewöhnlichen Änderungen nicht angepasst.

## Aktuelle Schlussfolgerung

bdy-context selbst verstößt nicht gegen die Funktionsrichtlinien: kein Zugriff auf fremde Daten, kein Knacken, keine Umgehung von Bezahlung, keine Weitergabe privater Daten, keine Hintertüren oder Telemetrie. Die sensitiven Punkte liegen in den beiden Pfaden zum Auslesen von Zugangsdaten, deren Grenzen oben beschrieben sind und die über konservative Schalter mit einem Klick deaktiviert werden können. Der Umbau erfolgt unter Einhaltung der oben genannten Richtlinien und bewahrt die Upstream-Nennung sowie Apache-2.0.
