# Häufige Fragen
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Ist dies eine offizielle Version von dsh-context?

Nein. Es ist eine Portierung des dsh-context-Projekts, gepflegt von yushichadao. Die Versionsnummer wird mit den Upstream-Veröffentlichungen synchronisiert, bedeutet aber keine Unterstützung durch den Upstream. Das Urheberrecht des Upstream liegt bei bowenliang123, lizenziert unter Apache-2.0.

## Welche Systeme werden unterstützt?

Nur WorkBuddy / WorkBuddy Code auf Windows-Desktops werden unterstützt. macOS, Linux und reine Browser-Deployments werden nicht unterstützt.

## Werden Daten hochgeladen?

Nein. Sitzungen, Dateien, Befehle und Zugangsdaten werden ausschließlich lokal verarbeitet. Die einzige ausgehende Anfrage ist die Guthabenabfrage; Sitzungstexte, Token, Cookies und lokale Pfade werden nicht auf externe Server hochgeladen.

## Warum werden manche Sitzungsverzeichnisse nicht gefunden?

Die Scan-Verzeichnisse werden vom Programm aus der Produktkonfiguration und der Sitzungsdatenbank ermittelt; es wird nicht geraten und die ganze Festplatte durchsucht. Alte Verzeichnisse, die bereits vor der Skill-Installation verlegt wurden und von denen das Produkt keine Spur hinterlässt, lassen sich nicht automatisch wiederherstellen und müssen in `session-roots.txt` explizit ergänzt werden. Diese Datei enthält lokale Pfade und ist über .gitignore ausgeschlossen.

## Warum werden Credits als nicht verfügbar angezeigt?

Mögliche Gründe: Zugangsdaten nicht lesbar, Schnittstelle abgelehnt, Momentaufnahme eines anderen Kontos zurückgewiesen oder Netzwerk nicht erreichbar. Das Dashboard erfindet keine Zahlen. Der eigentliche Grund steht im Fehlergrund und wird nicht pauschal als „nicht angemeldet“ ausgegeben.

## Wie aktualisiere ich?

Laden Sie ein neues tragbares Paket von https://github.com/yushichadao/bdy-context/releases/latest herunter, entpacken Sie es und ersetzen Sie damit die alte Installation. Im Repository prüft `bin/lib/update-check.mjs` releases/latest dieses Repositories; die Plugin-Infokarte zeigt einen Update-Hinweis.

## Warum fehlt eine bestimmte Upstream-Funktion?

Funktionen, die von DeepSeek Harness abhängen – wie Präfix/Suffix des System-Prompts, serverseitige inkrementelle Aktualisierung und das Context-Panel in der rechten Seitenleiste – wurden nicht portiert. Die vollständigen Grenzen finden sich im Repository unter `docs/EDGE-CASES.md`.

Zurück zur [Wiki-Startseite](Home).
