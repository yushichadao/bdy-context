# Kontext-Dashboard (bdy-context)

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Copyright 2026 yushichadao

Diese Datei ist die von Apache-2.0 geforderte Nennungs- und Änderungsmitteilung: Herkunft des Upstream-Codes, welche Änderungen diese angepasste Version vorgenommen hat, die mit dem Paket verteilten Drittanbieter-Laufzeitumgebungen und deren Lizenzen. Zur Projektpositionierung siehe README_de.md, zu den vollständigen Grenzen COMPLIANCE_de.md und zur Veröffentlichungsprüfung docs/PUBLISHING_de.md.

Dieses Produkt enthält den Quellcode des von bowenliang123 entwickelten dsh-context-Projekts und dessen abgeleitete Implementierung
(https://github.com/bowenliang123/dsh-context), lizenziert unter der Apache License 2.0.
Der vollständige Upstream-Lizenztext ist unverändert in upstream/LICENSE erhalten.

Der Upstream-Client-Quellcode, die gemeinsamen Typen, die Sprachwörterbücher und das CSS werden unter `upstream/` exakt wie auf der Festplatte bewahrt; die Unterschiede in der Oberfläche stammen aus Build-Zeit-Transforms, der Host-Hülle und der Datenquellen-Anpassungsschicht, nicht aus direkten Bearbeitungen von Upstream-Dateien. `upstream/` enthält derzeit 217 Quelldateien (einschließlich der geregelt aktualisierten Interaktionsdateien der Zeitleiste); Baum-Hash und Prüfmethode finden sich in docs/PUBLISHING_de.md.

Das Kontext-Dashboard ist eine Portierung des dsh-context-Projekts, gepflegt von yushichadao, für die lokale Kontextvisualisierung von WorkBuddy / WorkBuddy Code unter Windows. Portiert wird das dsh-context-Projekt selbst, nicht ein vollständiger Snapshot einer bestimmten Upstream-Version; der Außenname lautet „Kontext-Dashboard“, die Oberfläche zeigt die entsprechende Übersetzung in acht Sprachen, und die Versionsnummer wird mit den Upstream-Veröffentlichungen von dsh-context synchronisiert, wobei der aktuelle Wert in `package.json` maßgeblich ist. „bdy-context“ ist der Codename und bleibt in allen Sprachen auf Englisch; er wird als interner Skill-Name, Verzeichnisname und Befehlsname verwendet.

Änderungen dieser angepassten Version:

- Private UI- und Arbeitsbereichspfade werden zur Build-Zeit durch minimale Ersatzmodule unter `shims/` ersetzt; die import-Anweisungen und Quelldateien in `upstream/` bleiben unverändert.
- `bin/collect.mjs` bildet die JSONL-Sitzungen von WorkBuddy / WorkBuddy Code auf das upstream-Timeline-Datenformat ab; Sitzungsnamen, Zuordnung untergeordneter Agenten, tatsächliches cwd, Befehls- und Dateinummerierungen sowie der Credit-Verbrauch werden auf dieser Ebene angepasst. Die Sitzungs-Stammverzeichnisse werden einheitlich von `bin/lib/transcript.mjs` ermittelt, folgen den vom Produkt gespeicherten Verzeichnissen und merken sich frühere Positionen in der lokalen Datei `.bdy-roots.json`.
- `app/main.jsx` und `app/shell.css` stellen eine eigenständige Host-Hülle bereit, die die Upstream-Ansichten ContextView, FleetView und OverviewPanel einbindet; die Trajectory-Seite wurde entfernt. Unterschiede bei Paginierung, festem Viewport, Kartenausrichtung, System-Datei-Öffnen und Layout der Einstellungsseite werden von der Host-Ebene ergänzt.
- `app/api-shim.js` beantwortet die upstream-HTTP-Routen innerhalb der Seite; `bin/cli.mjs` stellt zusätzlich lokale Routen wie live, collect, ping, media, detail und open bereit; leere Ergebnisse behalten ihren echten Status, es werden keine Daten vorgetäuscht.
- `app/host-vars.css` enthält eingebaute Design-Variablen, damit der eigenständige Betrieb kein DeepSeek Harness benötigt.
- `adapters/` stellt die nativen Skills und Befehle für WorkBuddy / WorkBuddy Code bereit.
- `bin/` stellt Collector, CLI, Wächter und die Persistenz über Windows-Aufgaben bereit; die geplante Aufgabe wird von `bin/lib/autostart.mjs` registriert, wobei ein Fehlschlagen den Grund ausgibt und das manuelle Öffnen nicht beeinträchtigt.
- `vite.config.mjs` liest die Versionsnummer zur Build-Zeit aus `package.json`, gleicht den chinesischen Produktnamen an „Kontext-Dashboard + aktuelle Version“ an, verwendet in anderen Oberflächensprachen die entsprechende Übersetzung und behält den Codename bdy-context in allen Sprachen auf Englisch. Außerdem werden Zeitanzeige, Zeitzone, Texte, Paginator und die Projektlinks in den Plugin-Infokarten auf yushichadao/bdy-context umgestellt und die Token-Fußzeilen-Formulierungen in acht Sprachen an lokale Bedeutungen angepasst. Die Nennung des ursprünglichen Autors und der Upstream-Projektlink bleiben in den Plugin-Einstellungen, in dieser Datei und in upstream/LICENSE erhalten und erfüllen damit die Nennungspflichten von Apache-2.0.

Das Upstream-Wal-Bild wird zusammen mit dem Apache-2.0-Upstream-Werk bewahrt und nicht als eigene Marke oder eigene Schöpfung dieses Projekts ausgegeben. Dieses Projekt verwendet kein Tencent-buddy-Bild.

Das tragbare Paket enthält die folgenden Drittanbieter-Laufzeitumgebungen, die ausschließlich für den lokalen Betrieb dieses Dashboards dienen:

- Node.js-22-Laufzeitumgebung: `bin/runtime/node.exe`, Lizenz siehe `bin/runtime/NODE-LICENSE` (MIT und verschiedene Drittanbieter-Lizenzen).
- Verschlankte Python-3.14-Laufzeitumgebung: `bin/runtime/python/`, enthält nur die von `live-credits.py` benötigten Standardbibliotheks- und Erweiterungsmodule, Lizenz siehe `bin/runtime/python/LICENSE.txt` (Python Software Foundation License).
- pywin32: `bin/runtime/python/site-packages/win32/`, zum Auslesen des Anmeldestatus aus Desktop-App-Prozessen; Lizenz siehe `bin/runtime/python/site-packages/win32/License.txt`.

Diese Laufzeitumgebungen verändern keine Benutzerdaten, betten keine Benutzerdaten ein und enthalten keine Sitzungen, Credit-Momentaufnahmen oder Zugangsdaten irgendeiner Person.

Diese angepasste Version wird ebenfalls unter der Apache License 2.0 veröffentlicht; der vollständige Text findet sich unter:
http://www.apache.org/licenses/LICENSE-2.0
