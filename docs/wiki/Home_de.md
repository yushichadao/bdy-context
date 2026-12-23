# Kontext-Dashboard Wiki
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Das Kontext-Dashboard ist ein lokales Kontext-Dashboard für WorkBuddy / WorkBuddy Code auf Windows-Desktops, portiert aus dem dsh-context-Projekt von bowenliang123. Der Produktname lautet „Kontext-Dashboard“; die Oberfläche zeigt in acht Sprachen – 简体中文, English, 日本語, Español, Français, Deutsch, Русский, Português – die jeweilige Übersetzung. Der Codename bdy-context ist eine technische Kennung, bleibt in jeder Sprache auf Englisch und dient als Skill-Name, Verzeichnisname und Befehlsname. Aktuelle Version v0.99.0; die Versionsnummer wird mit den Veröffentlichungen des Upstream dsh-context synchronisiert. Dieses Projekt ist keine offizielle Version von dsh-context und bedeutet auch keine Unterstützung durch den Upstream.

## Schnellzugriff

| Einstieg | Adresse |
| --- | --- |
| Offizielle Website | https://cub3d-editor.cn/bdy-context/ |
| Repository | https://github.com/yushichadao/bdy-context |
| Download des tragbaren Pakets | https://github.com/yushichadao/bdy-context/releases/latest |
| Sicherheit und Datenschutz | https://github.com/yushichadao/bdy-context/security |

## Wiki-Navigation

- [Schnellstart](https://github.com/yushichadao/bdy-context/wiki/Quick-Start): Download, Installation, Dashboard öffnen, Stoppen und Persistenz.
- [Dashboard-Funktionen](https://github.com/yushichadao/bdy-context/wiki/Features): Sechs Kartenarten, Host-Wechsel sowie Umgang mit Sitzungen und untergeordneten Agenten.
- [Credits und Token](https://github.com/yushichadao/bdy-context/wiki/Credits-and-Tokens): Zwei Bezugsgrößen für lokale Schätzung und tatsächlichen Verbrauch, Quelle des Guthabens und Abschaltmöglichkeit.
- [Häufige Fragen](https://github.com/yushichadao/bdy-context/wiki/FAQ): Unterstützte Umgebungen, Datengrenzen, Versionsnummern, Updates und Fehlerbehebung.
- [Sicherheit und Datenschutz](https://github.com/yushichadao/bdy-context/wiki/Security-and-Privacy): Leseumfang, sensible Implementierungen, Stelle für Schwachstellenmeldungen.
- [Entwicklung und Veröffentlichung](https://github.com/yushichadao/bdy-context/wiki/Development): Bauen aus Quellcode, Transform-Vorgaben, Release und Upstream-Grenzen.
- [Verwandte Links](https://github.com/yushichadao/bdy-context/wiki/Links): Offizielle Website, Repository, Releases, Upstream-Projekt und Lizenzen.

## Was es tut

Es wandelt die von beiden Seiten lokal erzeugten JSONL-Sitzungen in ein lesbares Panel um und beantwortet drei Fragen: Was trägt der Agent gerade mit sich, woher stammen diese Inhalte und wie werden sie verwendet. Parsing, Statistik und Darstellung erfolgen vollständig lokal; die einzige ausgehende Anfrage liest das Guthaben des aktuellen eigenen Kontos.
- Am 23.12 wurde die Version mit Upstream v0.99.0 synchronisiert und WorkBuddy Code als öffentlicher Name übernommen; `writeAtomic` erhielt eine laufende Nummer für temporäre Dateinamen, wodurch der rename-ENOENT-Race bei parallelen Detail-Schreibvorgängen entfällt. Feste technische Schlüssel wie Verzeichnisse, Prozessnamen, Umgebungsvariablen und Logpfade bleiben kompatibel.

## Unterstützte Umgebungen

Nur WorkBuddy / WorkBuddy Code auf Windows-Desktops werden unterstützt. macOS, Linux und reine Browser-Deployments werden nicht unterstützt; bei einer Web-Bereitstellung fehlt zudem die Möglichkeit, Dateien mit lokalen Systemprogrammen zu öffnen.
