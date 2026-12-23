# Upstream-Projekt: dsh-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Dieser Text behandelt ausschließlich den Upstream: wer er ist, in welcher Form er in diesem Repository vorliegt, welche Nennungspflichten wir bei der Verteilung tragen und was beim Upgrade zu prüfen ist. Die Unterschiede zur aktuellen Implementierung siehe [DIFFERENCES_de.md](./DIFFERENCES_de.md), Veröffentlichungsprüfung und maßgeblicher Baum-Hash [PUBLISHING_de.md](./PUBLISHING_de.md), Nennung und Änderungsliste [NOTICE_de.md](../NOTICE_de.md).


## Identität

| Aspekt | Inhalt |
| --- | --- |
| Name | dsh-context, Kontext-Erkenntnis-Plugin für DeepSeek Harness |
| Versionsbezugsgröße | Dieses Projekt portiert das dsh-context-Projekt; die Versionsnummer wird mit den Upstream-Veröffentlichungen synchronisiert, der aktuelle Wert richtet sich nach `package.json` |
| Autor | bowenliang123 |
| Upstream-Repository | https://github.com/bowenliang123/dsh-context |
| Lizenz | Apache License 2.0 |
| Urheberrechtshinweis | Copyright 2025 bowenliang123 |
| Lizenztext | `upstream/LICENSE`, unverändert bewahrt |

## Was das Ursprungsprojekt macht

dsh-context läuft innerhalb des DeepSeek-Harness-Clients als Plugin, das auf den vom Host bereitgestellten Sitzungen, Themes, Sprachen und Einstellungsdialogen aufbaut. Die Oberfläche umfasst Kontext-Statistik, Token-Ringdiagramm, gestapelten Balken für den aktuellen Kontext, Kontext-Trends, Kontext-Browser, Ereignisse, Dateiaktivität, Befehlsausführung, Flotte und Erkenntnisse; die Daten stammen aus der vom DSH-Host bereitgestellten Sitzungsprojektion und können über `promptPrefix` / `promptSuffix` in den host systemPrompt injiziert werden.

Genau diese Oberflächenebene nutzt bdy-context wieder: Die Upstream-Karten, Klassennamen und der Großteil der chinesischen Texte wurden bewahrt; ausgetauscht wurden Host, Datenquelle und Kosten-Semantik.

Die Werbeweise der Upstream-README folgt drei Leitfragen, erklärt anhand einer Kartentabelle, welche Frage jeder Einstieg beantwortet, und schließt mit einem Aufruf zum Sterne-Geben. Dieses Projekt leiht sich nur diese Struktur und die fragende Ausdrucksweise, übernimmt aber keine offiziellen Empfehlungen, Rankings, Downloadzahlen oder Drittanbieter-Bestätigungen.

## Form in diesem Repository

- `upstream/` besteht aus dem Quellcode-Snapshot des dsh-context-Projekts, wobei die Interaktionsdateien der Zeitleiste aus späteren geregelten Updates stammen; abgesehen von diesen geregelten Dateien wird alles exakt wie auf der Festplatte bewahrt und nicht direkt bearbeitet. Enthalten sind `client/`, `locale/`, `shared/`, `icon.svg` und `LICENSE`.
- Der Umfang beträgt 217 Quelldateien und stimmt nicht bytegenau mit einem einzigen Upstream-Tag überein. Maßgeblicher Baum-Hash und Prüfbefehl siehe [PUBLISHING_de.md](./PUBLISHING_de.md).
- Die Grenze der privaten Upstream-Pakete wird über Aliase in `vite.config.mjs` auf minimale Ersatzmodule unter `shims/` umgeleitet; alle übrigen Unterschiede in Oberfläche und Texten werden per Build-Zeit-Transform in `dist/web` injiziert und nicht nach `upstream/` zurückgeschrieben.
- Plugin-Infokarte, Hero der Einstellungsseite und [NOTICE_de.md](../NOTICE_de.md) bewahren die Nennung des ursprünglichen Autors, den Upstream-Repository-Link und die Lizenzangaben; die Anzeigefelder im frontmatter werden bei gewöhnlichen Änderungen nicht angepasst.

Upstream-Identität, Apache-2.0-Vermerk und das Prinzip, `upstream/` byteweise unverändert zu halten, bleiben bestehen. In 12.5 wurde keine neue Upstream-Datei kontrolliert synchronisiert; alle Änderungen liegen in lokalen Schichten: `bin/lib/transcript.mjs` Credits und letzte Nachricht, `bin/lib/update-check.mjs` zwei Quellen, `bin/lib/autostart.mjs` VBS-Kodierung, `bin/lib/browser-cookie.mjs` Fenster verbergen, `bin/lib/live-credits.py` Prozessnamen, `upstream/client/styles/stats.css` Fragezeichen 1px und `bin/cli.mjs` Neuaufbau. Nur `stats.css` in `upstream/` erhielt eine UI-Feinjustierung; keine neue Upstream-Version wurde eingeführt. Baum-Hash und Upgrade-Prüfung siehe [PUBLISHING.md](./PUBLISHING_de.md). Am 23.12. wurde die Versionsnummer mit Upstream v0.99.0 synchronisiert, aber keine neuen Upstream-Dateien kontrolliert nach `upstream/` übernommen; alle Änderungen liegen in lokalen Schichten: WorkBuddy Code wird zum öffentlichen Namen (feste technische Schlüssel wie Verzeichnisse, Prozessnamen, Umgebungsvariablen und Logpfade bleiben kompatibel), und `bin/collect.mjs` ergänzt eine laufende Nummer in `writeAtomic`-Tempnamen und dedupliziert Detailziele, sodass der parallele Snapshot-Abbruch entfällt.


## Lizenz- und Nennungspflichten

Die Apache License 2.0 erlaubt Änderungen und Weiterverteilung, stellt aber an abgeleitete Werke mehrere zwingende Anforderungen:

| Klausel | Anforderung | Umsetzung in diesem Repository |
| --- | --- | --- |
| 4(a) | Eine Lizenzkopie mit dem Werk verteilen | Wurzeldatei `LICENSE` und `upstream/LICENSE` |
| 4(b) | Geänderte Dateien müssen einen deutlichen Änderungshinweis tragen | [NOTICE_de.md](../NOTICE_de.md) listet die Änderungen der Anpassungsebene einzeln auf |
| 4(c) | Urheberrechts-, Patent-, Marken- und Zuschreibungsangaben im Quellcode bewahren | `upstream/` unverändert bewahrt |
| 4(d) | Enthält der Upstream eine NOTICE, muss das abgeleitete Werk den Hinweis bewahren | [NOTICE_de.md](../NOTICE_de.md) gibt ihn wieder und bewahrt Upstream-Nennung und Projektadresse |
| 6 | Darf nicht implizieren, dass der Upstream das Werk empfiehlt | Einheitliche Formulierung als „Portierung des dsh-context-Projekts“ |
| 7 / 8 | Bereitstellung „as is“, ohne Gewährleistung, begrenzte Haftung | Beide Lizenztexte sind vollständig enthalten |

Zusätzlich bewahrt: Das Upstream-Wal-Bild wird zusammen mit dem Apache-2.0-Upstream-Werk bewahrt und nicht als eigene Marke oder eigene Schöpfung dieses Projekts ausgegeben. Die entsprechende Entscheidung ist in [COMPLIANCE_de.md](../COMPLIANCE_de.md) festgehalten.

## Upstream aktualisieren

Build-Zeit-Transforms hängen von String- oder Regex-Treffern im Upstream-Quellcode ab. Strukturelle Änderungen nach einem Upstream-Upgrade können dazu führen, dass eine Umschreibung nicht mehr trifft, etwa Texte unverändert bleiben, die Bezugsgröße zurückfällt oder der Paginator verschwindet. `vite.config.mjs` zählt inzwischen die Treffer jedes Transforms und gleicht sie nach Buildende mit der Pflichtliste ab; bei 0 Treffern folgt ein sofortiger Fehler. Am Ende der Build-Ausgabe wird die vollständige Statistik gedruckt; beim Upgrade ist zuerst diese Tabelle zu prüfen.

Vor dem Upgrade empfohlen:

1. Zuerst den aktuellen `upstream/`-Baum-Hash sichern.
2. Einmal `npm run build` ausführen und prüfen, dass in der Trefferstatistik kein 0-Wert vorkommt und kein `[transform-audit]`-Fehler gemeldet wird; neue Umschreibungen müssen synchron in die Pflichtliste aufgenommen werden.
3. Nach dem Build Context, Fleet, Erkenntnisse, Einstellungsseite und die fünf Paginatoren Seite für Seite vergleichen und prüfen, dass der Paginator am unteren Rand klebt und die Liste intern scrollt.
4. Prüfen, dass die fünf Quellenarten der Sitzungs-Stammverzeichnisse und die Merkfunktion für historische Stammverzeichnisse nicht durch das Upgrade zurückgesetzt wurden.
5. [NOTICE_de.md](../NOTICE_de.md), [DIFFERENCES_de.md](./DIFFERENCES_de.md) und die Hash-Aufzeichnung aktualisieren und dann das Paket veröffentlichen.

Den Upstream-Quellcode nicht direkt bearbeiten, um ihn an den Host anzupassen; alle Änderungen gehören in die Host-Ebene, in shims oder in Build-Zeit-Transforms.
