# Projektbeschreibung

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Dieser Text beschreibt Positionierung, Identität, Kernfunktionen, Grenzen und Lizenzüberblick von bdy-context. Die Funktionsweise siehe [OPERATIONS_de.md](./OPERATIONS_de.md), die Unterschiede zum Original [DIFFERENCES_de.md](./DIFFERENCES_de.md), Informationen zum Upstream [UPSTREAM_de.md](./UPSTREAM_de.md) und die Compliance-Grenzen [COMPLIANCE_de.md](../COMPLIANCE_de.md).


## 2026-12-05 Statusaktualisierung

Positionierung, Fähigkeitsgrenzen und Lizenzvermerk bleiben unverändert. Die 12.5-Änderungen korrigieren nur Implementierungen innerhalb bestehender Fähigkeiten: CodeBuddy-Credits summieren alle `rawUsage.credit`, `original_credit` des Free-Kontingents wird mit 0 erfasst, symmetrisch zu WorkBuddy direkter `session_usage.credit_json`-Lese; die Update-Prüfung erhält eine eigene Quelle; alle fünf `.bat` benötigen Administratorrechte und das Keepalive-Skript nutzt UTF-16LE. Projektversion bleibt 0.90.1, Skill-Paket 0.90.5. Siehe [DIFFERENCES.md](./DIFFERENCES_de.md) und [EDGE-CASES.md](./EDGE-CASES_de.md).

## Identität

| Aspekt | Inhalt |
| --- | --- |
| Außenname des Produkts | Kontext-Dashboard, die Oberfläche zeigt die entsprechende Übersetzung in acht Sprachen |
| Codename | bdy-context, bleibt in allen Sprachen auf Englisch und dient als Skill-Name, Verzeichnisname und Befehlsname |
| Version | Maßgeblich ist `package.json`, synchronisiert mit den Veröffentlichungen des Upstream-Projekts dsh-context |
| Wartung | yushichadao |
| Repository | https://github.com/yushichadao/bdy-context |
| Lizenz | Apache License 2.0, Copyright 2026 yushichadao |
| Upstream | Das dsh-context-Projekt von bowenliang123, Apache-2.0 |
| Unterstützte Versionen | WorkBuddy / CodeBuddy auf Windows-Desktops |

Dieses Projekt ist ein eigenständig laufendes, lokales Kontext-Dashboard, das direkt die von WorkBuddy / CodeBuddy lokal erzeugten Sitzungsdateien liest. Das tragbare Paket enthält alle benötigten Laufzeitkomponenten und kann nach dem Entpacken geöffnet werden, ohne dass eine Entwicklungsumgebung separat installiert werden muss.

Die Oberfläche stammt aus dem Open-Source-Projekt dsh-context; Herkunft und Nennung finden sich in [UPSTREAM_de.md](./UPSTREAM_de.md).

## Kernfunktionen

Kontext-Erkenntnisse: Statistik, Token-Ringdiagramm, gestapelter Balken für den aktuellen Kontext, Trends, Browser, Ereignisse, Dateiaktivität, Befehlsausführung, Flotte und Erkenntnisse.

Datenanpassung: Standardmäßig werden die letzten 365 Tage und höchstens 600 Sitzungen erfasst. Anfragen untergeordneter Agenten werden in die übergeordnete Sitzung einbezogen, und die Flottenansicht bewahrt die vollständigen Nachrichten. Die Stammverzeichnisse für den Scan folgen der Produktkonfiguration und der Sitzungsdatenbank; es wird nicht auf die KI-Rate zum Erraten von Verzeichnissen gesetzt und nicht die gesamte Festplatte durchsucht.

Credit-Bezugsgröße: Der historische Verbrauch wird pro Anfrage den Einträgen in der lokalen Datenbank zugeordnet; das Guthaben wird über den offiziellen schreibgeschützten API-Endpunkt abgefragt und mit dem lokalen Verbrauch auf Kontenidentität geprüft, wobei die Bindung an das Konto und nicht an die Maschinen-ID erfolgt. Wenn es nicht abgerufen werden kann, wird es als nicht verfügbar angezeigt; es werden keine Zahlen erfunden.

Lokalität: Sitzungen, Dateien, Befehle und Zugangsdaten werden ausschließlich lokal verarbeitet und nicht weitergegeben. Die einzige ausgehende Anfrage ist die Guthabenabfrage.

Tragbar und installationsfrei: Das Release-Paket enthält Node 22, eine verschlankte Python-3.14-Laufzeitumgebung, den Collector, den Credit-Assistenten und ein vorgebautes Dashboard; das Quellcode-Repository kann das Frontend mit npm neu bauen.

Betrieb: `open` erfasst mit einem Klick, startet den Dienst und öffnet den Browser; `stop` beendet den Dienst; `keepalive` verwaltet die Persistenz über Windows-Aufgaben. Befehle und Fehlerbehebung siehe [OPERATIONS_de.md](./OPERATIONS_de.md).

## Nutzungsgrenzen

Das Dashboard ist für WorkBuddy / CodeBuddy auf Windows-Desktops gedacht. Beim ersten Öffnen müssen lokale Sitzungen gelesen werden; die Guthabenabfrage ist standardmäßig deaktiviert und greift erst nach Aktivierung auf den offiziellen schreibgeschützten API-Endpunkt zu. Die Persistenz über geplante Aufgaben hängt von den Berechtigungen des aktuellen Benutzers ab; bei Fehlschlagen der Registrierung gibt die Oberfläche einen Hinweis.

Weitere Grenzfälle und ihre Ursachen finden sich in [EDGE-CASES_de.md](./EDGE-CASES_de.md).

## Verzeichnisstruktur

| Pfad | Funktion |
| --- | --- |
| `upstream/` | Snapshot des dsh-context-Quellcodes, unverändert bewahrt, nicht direkt bearbeiten; Baum-Hash siehe [PUBLISHING_de.md](./PUBLISHING_de.md) |
| `shims/` | Minimale Ersatzmodule für private Upstream-Abhängigkeiten und Abbildung von Datenstrukturen |
| `app/` | Host-Hülle, Dateninjektion, API-Antworten innerhalb der Seite und Design-Variablen |
| `adapters/` | Jeweils native Skills und Befehle für WorkBuddy / CodeBuddy; `install` kopiert von hier SKILL.md und Befehlsdateien |
| `commands/` | Quellen der Befehlsvorlagen, unterschiedlich zu `adapters/codebuddy/commands/`; maßgeblich ist die Installation aus adapters |
| `bin/` | Collector, CLI, Wächter, System-Öffnen; `bin/runtime/` enthält die eingebauten Node- und Python-Laufzeitumgebungen |
| `dist/web/` | Statischer Einstieg; das Bundle wird vom Build erzeugt und mit dem Release geliefert |
| `public/` | Statische Logo-Materialien |
| `docs/` | Dokumente zu Projekt, Unterschieden, Grenzen, Betrieb, Upstream und Veröffentlichung |
| `landing.html` | Eigenständige Informationsseite, eine einzelne in sich geschlossene Datei |
| `*.bat` | Windows-Skripte für Öffnen, Stopp, Persistenz und Installation mit einem Klick |
| `session-roots.example.txt` | Beispiel für die explizite Konfiguration von Sitzungsverzeichnissen |
| `LICENSE` / `NOTICE.md` | Lizenz dieses Projekts, Upstream-Herkunft und Änderungsmitteilung |

## Lizenz und Drittkomponenten

- Dieses Projekt: Apache License 2.0, vollständiger Text in der Wurzeldatei `LICENSE`.
- Upstream dsh-context: Apache License 2.0, Copyright 2025 bowenliang123, vollständiger Text in `upstream/LICENSE`. Nennung und Änderungsmitteilung siehe [NOTICE_de.md](../NOTICE_de.md).
- Node.js-22-Laufzeitumgebung: `bin/runtime/node.exe` wird mit Repository und Release geliefert, Lizenz siehe `bin/runtime/NODE-LICENSE`.
- Verschlankte Python-3.14-Laufzeitumgebung: `bin/runtime/python/` wird mit Repository und Release geliefert und enthält nur die vom Credit-Assistenten benötigten Standardbibliotheks- und pywin32-Erweiterungsmodule; Lizenzen siehe `LICENSE.txt` und `site-packages/win32/License.txt` in jenem Verzeichnis.
- Build-Zeit-Abhängigkeiten: React, Vite, Tailwind CSS, Shiki und andere werden nur bei Änderungen am Frontend und erneutem Build benötigt; `node_modules` wird nicht mit dem tragbaren Paket verteilt.
- Icon-Materialien: Die Kennzeichen von WorkBuddy / CodeBuddy / Tencent Cloud sind Materialien zur lokalen Darstellung; das Upstream-Wal-Bild wird mit dem Upstream-Werk bewahrt und nicht als eigene Marke dieses Projekts ausgegeben. Beschränkungen zu Image und Texten siehe [COMPLIANCE_de.md](../COMPLIANCE_de.md).
