# Kontext-Dashboard · bdy-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

[![Neueste Version](https://img.shields.io/github/v/release/yushichadao/bdy-context?label=version)](https://github.com/yushichadao/bdy-context/releases/latest)
[![GitHub stars](https://img.shields.io/github/stars/yushichadao/bdy-context?style=social)](https://github.com/yushichadao/bdy-context)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

[Echte Bedienungsdemonstration ansehen](https://cub3d-editor.cn/bdy-context/#demo)

Ein lokales Kontext-Dashboard für WorkBuddy / CodeBuddy auf Windows-Desktops. Es wandelt die von beiden Tools lokal erzeugten JSONL-Sitzungen in ein lesbares Panel um und beantwortet drei Fragen: Was trägt der Agent gerade mit sich, woher stammen diese Inhalte und wie werden sie verwendet.

Die Oberfläche ist in acht Sprachen verfügbar: Vereinfachtes Chinesisch, Englisch, Japanisch, Spanisch, Französisch, Deutsch, Russisch und Portugiesisch. Die Sitzungsanalyse erfolgt vollständig auf dem lokalen Rechner, es ist kein Konto erforderlich und Sitzungsinhalte werden nie auf externe Server hochgeladen.


## 2026-12-05 Aktualisierung

- Zwei Downloads: tragbares Paket `bdy-context-v0.90.1.zip` und Skill-Paket `bdy-context-skill-bootstrap-v0.90.5.zip`, beide im Repository, auf GitHub Pages und auf der offiziellen Seite. Die Projektversion bleibt 0.90.1, das Skill-Paket ist 0.90.5.
- Credit-Basis: CodeBuddy summiert nun `rawUsage.credit` über alle Modellaufrufe einer Runde und erfasst `original_credit` des Free-Kontingents laut offizieller Übersicht mit 0; eine Sitzung mit 21,9 Mio. Tokens wird von 36,20 auf 578,15 korrigiert, symmetrisch zu WorkBuddy, das direkt `session_usage.credit_json` liest.
- Die Update-Prüfung hat eine eigene Quelle und fällt bei Nichtverfügbarkeit auf GitHub zurück; alle fünf `.bat` müssen als Administrator laufen; das Keepalive-Skript nutzt jetzt UTF-16LE, sodass chinesische Pfade keine Fehler mehr verursachen. Siehe [TIMELINE](./docs/TIMELINE_de.md).

## Dashboard-Inhalte

| Karte | Frage, die sie beantwortet |
| --- | --- |
| Kontext-Statistik / Token-Statistik | Wie viel Kontext eine Sitzung verbraucht hat und wie viel davon auf System-Prompt, Tool-Definitionen, Benutzernachrichten, injizierte Inhalte, Assistenten-Antworten und Tool-Ergebnisse entfallen. |
| Aktueller Kontext | Was sich gerade im Modellfenster befindet; der gestapelte Balken zeigt jeden Posten im Verhältnis zum vollständigen Fenster. |
| Kontext-Zeitachse | Wie stark jede Anfrage das Fenster wachsen ließ und in welchem Schritt Komprimierung, Bereinigung, Skill-Injektion und Modellwechsel stattfanden. |
| Kontext-Browser | Der Originaltext jedes Schritts, mit Tool-Parametern, Tool-Ergebnissen und Assistenten-Antworten, die aufgeklappt und geprüft werden können. |
| Ereignisse / Dateiaktivität / Befehlsausführung | Welche Dateien der Agent gelesen oder geschrieben hat, welche Befehle er ausgeführt hat und was die Ergebnisse waren. |
| Flotte und Erkenntnisse | Das Verhältnis zwischen dem aktuellen Agenten, seinem übergeordneten und den untergeordneten Agenten; wie sich der Kontext bei gemeinsamer Betrachtung mehrerer Sitzungen verändert. |

Im Dashboard kann man zwischen WorkBuddy, CodeBuddy oder der gemeinsamen Ansicht wechseln. Sitzungstitel und Pfade stammen aus lokalen Aufzeichnungen, und untergeordnete Agenten werden in Zeitachse, Statistik und Flottenansicht vollständig erhalten.

Der aktuelle Kontext bevorzugt den von WorkBuddy / CodeBuddy selbst aufgezeichneten echten Verbrauch; in neueren CodeBuddy-Sitzungen werden skills-Token als eigene Kategorie gezählt.

## Schnellstart

Das tragbare Paket funktioniert direkt nach dem Entpacken; Node, Python oder npm müssen nicht separat installiert werden. Das Release-Paket enthält nur Platzhalterdaten und keine Sitzungsinhalte irgendeiner Person.

[Neuestes tragbares Paket herunterladen](https://github.com/yushichadao/bdy-context/releases/latest) (verweist immer auf die neueste Version), oder historische Versionen auf der [Releases-Seite](https://github.com/yushichadao/bdy-context/releases) ansehen.

[Skill-Paket herunterladen (v0.90.5)](https://github.com/yushichadao/bdy-context/releases/download/v0.90.1/bdy-context-skill-bootstrap-v0.90.5.zip) (für den Skill-Marktplatz oder ein lokales Skills-Verzeichnis; das tragbare Paket wird beim ersten Lauf heruntergeladen und geprüft).

1. Von der KI öffnen lassen: Das Verzeichnis in den Skills-Ordner von WorkBuddy / CodeBuddy legen und sagen: „Kontext-Dashboard öffnen“.
2. Manuell öffnen: Unter Windows auf `打开看板.bat` doppelklicken.
   > Berechtigungen: Alle fünf `.bat`-Dateien müssen als Administrator ausgeführt werden. Die Skripte erkennen die Rechte und fordern die Erhöhung an; bitte die UAC-Abfrage bestätigen. Ohne Erhöhung schlagen Installation und Persistenz fehl, das Dashboard lässt sich aber weiterhin per CLI manuell öffnen.

Nach dem Start des Dienstes öffnet der Browser die lokale Seite automatisch. Beim ersten Lauf wird lokal eine Sitzungsmomentaufnahme erstellt; spätere Aufrufe nutzen sie direkt wieder. Wenn der Port belegt ist, wird automatisch ein freier Port gewählt.

## Sitzungen und Credits

Standardmäßig werden die letzten 365 Tage und höchstens 600 Sitzungen gelesen; der Zeitraum kann beim Start angepasst werden. Das Dashboard liest nur lokale Transkripte und verändert die ursprünglichen Sitzungsdateien nicht.

Die in einer Sitzung aufgezeichneten prompt-/output-Werte werden als tatsächliche Werte angezeigt; die Bestandteile werden durch lokale Schätzung rekonstruiert. Beide Bezugsgrößen sind getrennt gekennzeichnet und werden nie vermischt.

Credits bestehen aus zwei Teilen: Der historische Verbrauch stammt aus der lokalen Datenbank und wird pro Anfrage zugeordnet; das Kontoguthaben stammt aus dem offiziellen schreibgeschützten API-Endpunkt. Wenn das Guthaben nicht abgerufen werden kann, zeigt die Oberfläche es als nicht verfügbar an. Wie man das automatische Auslesen von Zugangsdaten deaktiviert, siehe [SECURITY_de.md](./SECURITY_de.md).

Dateien und Verzeichnisse in einer Sitzung können mit lokalen Programmen geöffnet werden: Verzeichnisse im Datei-Explorer, Text und Code im Notepad, andere Dateien mit dem Systemstandardprogramm.

## Dokumentation

| Dokument | Inhalt |
| --- | --- |
| [PROJECT_de.md](./docs/PROJECT_de.md) | Projektpositionierung, Funktionen, Grenzen und Lizenzüberblick |
| [OPERATIONS_de.md](./docs/OPERATIONS_de.md) | Start, Persistenz, Stopp und Fehlerbehebung |
| [DIFFERENCES_de.md](./docs/DIFFERENCES_de.md) | Herkunft der Oberfläche und Designhinweise |
| [EDGE-CASES_de.md](./docs/EDGE-CASES_de.md) | Grenzfälle |
| [UPSTREAM_de.md](./docs/UPSTREAM_de.md) | Upstream-Projekt und Lizenz-Nennung |
| [PUBLISHING_de.md](./docs/PUBLISHING_de.md) | Veröffentlichungsprüfung und Versionsinformationen |
| [SECURITY_de.md](./SECURITY_de.md) / [COMPLIANCE_de.md](./COMPLIANCE_de.md) / [CONTRIBUTING_de.md](./CONTRIBUTING_de.md) | Sicherheit und Datenschutz, Compliance-Hinweise und Mitwirkungsanleitung |
| [NOTICE_de.md](./NOTICE_de.md) | Upstream-Nennung, Anpassungshinweise und Lizenzen von Drittkomponenten |
| [TIMELINE_de.md](./docs/TIMELINE_de.md) | Änderungsverlauf: Wichtige Meilensteine von neu nach alt |
| [DEVELOPMENT_de.md](./docs/DEVELOPMENT_de.md) | Entwicklungsnotizen: Gründe für die Portierung, technischer Ansatz und aufgetretene Schwierigkeiten |

Der Projektcodename ist bdy-context, der Außenname lautet „Kontext-Dashboard“. Die Oberfläche stammt aus dem Open-Source-Projekt dsh-context, Copyright bowenliang123; diese angepasste Version wird von yushichadao gepflegt und steht ebenfalls unter der Apache-2.0-Lizenz. Maßgeblich ist der englische Originaltext der Lizenz [LICENSE](./LICENSE); die chinesische Übersetzung findet sich in [LICENSE_zh.md](./LICENSE_zh.md). Bei Abweichungen gilt die englische Fassung. Nennungen und Drittkomponenten finden sich in [NOTICE_de.md](./NOTICE_de.md).

Issues und Pull Requests sind willkommen: https://github.com/yushichadao/bdy-context
