# Vorbereitung der GitHub-Veröffentlichung

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Dieser Text ist die einzige Prüfliste vor der Veröffentlichung und die maßgebliche Quelle für den `upstream/`-Baum-Hash — andere Dokumente verweisen bei diesem Wert hierher, um abweichende Zahlen an mehreren Stellen zu vermeiden. Repository-Adresse https://github.com/yushichadao/bdy-context , Lizenz Apache-2.0. Upstream-Identität und Nennungspflichten siehe [UPSTREAM_de.md](./UPSTREAM_de.md), Compliance-Richtlinien [COMPLIANCE_de.md](../COMPLIANCE_de.md).


## Aktueller Status

| Aspekt | Status |
| --- | --- |
| Git | Lokales Repository initialisiert, mit fortlaufender Commit-Historie; Remote ist origin / https://github.com/yushichadao/bdy-context.git |
| Branch | Lokal main, bei der Veröffentlichung `git push -u origin main` |
| Version | Einzige Quelle ist `version` in `package.json`; Abzeichen in der Oberfläche und Dokumentation leiten sich daraus ab, im Fließtext wird nichts festgeschrieben |
| Unterstützte Versionen | Windows + WorkBuddy / WorkBuddy Code, keine Plattformunabhängigkeit behauptet |
| Sitzungsdaten | `app/data/` verfolgt nur die leere Laufzeit-Hülle `sessions.js`, kein live-index, credits, details |
| Build-Artefakte | `dist/web/assets/` nicht im Repository, erzeugt durch `npm run build`; das grüne Release muss das aktuelle Bundle enthalten |
| Eingebaute Laufzeitumgebungen | `bin/runtime/node.exe` mit `NODE-LICENSE` sowie die verschlankte Python-Laufzeitumgebung unter `bin/runtime/python/` sind im Repository versioniert und werden auch mit dem Release geliefert |
| Upstream-Snapshot | 217 Quelldateien (einschließlich der geregelt aktualisierten Interaktionsdateien der Zeitleiste), dazu `LICENSE`; Baum-Hash siehe unten |
| Persistenz | Über Windows-Aufgaben implementiert, Code fertig; die tatsächliche Registrierung hängt von Benutzerberechtigungen ab, keine absolute Dauerresidenz auf beliebigen Rechnern zugesagt |

Der `upstream/`-Baum-Hash dieses Repositories wird als „relativer Pfad + Dateiinhalt“ berechnet: `b4c651d49ba4843256549ebb8faba615c19c9eba5c8c44f5e04dee850643b1e2`. Dieser Snapshot besteht aus dem Quellcode des dsh-context-Projekts, wobei die Interaktionsdateien der Zeitleiste aus späteren geregelten Updates stammen (siehe EDGE-CASES.md); er stimmt daher nicht bytegenau mit einem einzigen Upstream-Tag überein. Die drei Installationsverzeichnisse und das Paket sollten untereinander übereinstimmen. Prüfbefehl:

```bash
python - <<'PY'
from pathlib import Path
import hashlib
root = Path('upstream')
files = sorted(
    [p for p in root.rglob('*') if p.is_file() and p.name != 'LICENSE'],
    key=lambda p: p.relative_to(root).as_posix(),
)
h = hashlib.sha256()
for p in files:
    h.update(p.relative_to(root).as_posix().encode('utf-8'))
    h.update(p.read_bytes())
print(len(files), h.hexdigest())
PY
```

Erwartete Ausgabe: `217 b4c651d49ba4843256549ebb8faba615c19c9eba5c8c44f5e04dee850643b1e2`.

Die Projektversion bleibt bei 0.99.0, das Skill-Paket trägt 0.99.0. Release v0.99.0 enthält jetzt zwei Anhänge: das tragbare Paket `bdy-context-v0.99.0.zip` (SHA-256 `0bb68d74635df3ca1182f640711b74fa2539f3e1c2ec5aeba931b745630292f4`) und das Skill-Paket `bdy-context-skill-bootstrap-v0.99.0.zip` (SHA-256 `8bc74fe389de09bdd03df76af38a71999c188b2c3bc35c07ffcda925984abce2`). Beide Downloads stehen auf den beiden Landingpages, in allen acht READMEs und im Release-Text; der erwartete Hash im Installer ist auf das neue tragbare Paket aktualisiert. Die wesentlichen 12.5-Änderungen im Paket liegen in `bin/lib/transcript.mjs` (Credit-Basis, letzte Nachricht), `bin/lib/update-check.mjs` (zwei Quellen), `bin/lib/autostart.mjs` (VBS-Kodierung), `bin/lib/browser-cookie.mjs` (verstecktes Fenster), `bin/lib/live-credits.py` (Prozessnamen), `upstream/client/styles/stats.css` (Fragezeichen 1px) und `bin/cli.mjs` (`--full` Neuaufbau). Am selben Tag wurden außerdem Eltern-Kind-Zuordnung, Verantwortliche und Status der Fleet-Aufgaben, falsches Laden bei leeren Filtern, Kind-Sitzungstitel, verbleibende Upstream-Marke und doppelte Schaltflächen korrigiert und Karten an den Inhalt angepasst. Am 23.12. wurde die Version mit Upstream v0.99.0 synchronisiert, WorkBuddy Code als öffentlicher Name übernommen und writeAtomic eine laufende Nummer für temporäre Dateinamen gegeben, um den rename-Race zu beseitigen; tragbares Paket und Skill-Paket sind beide 0.99.0, Landingpages und Installer-Hashes sind synchron.


## Grenze zwischen Repository und Release

Das öffentliche Repository soll klein, sauber und rebuildbar sein, aber die für den installationsfreien Betrieb nötigen Laufzeitumgebungen enthalten:

- Versioniert werden Quellcode, `upstream/`-Snapshot, `shims/`, `app/`, `bin/`, `adapters/`, `docs/`, `dist/web/index.html` und das statische Logo.
- Versioniert werden `bin/runtime/node.exe` und `bin/runtime/NODE-LICENSE` sowie die verschlankte Python-Laufzeitumgebung unter `bin/runtime/python/` (`python.exe`, Kern-DLLs, Standardbibliotheks-Abschluss, pywin32-Erweiterung, `python314._pth`, Lizenzen); nach dem Herunterladen des Quellcodes läuft alles direkt, ohne dass Node oder Python separat installiert werden müssen.
- Versioniert werden fünf Windows-Batchskripte: `打开看板.bat`, `停止看板.bat`, `开启保活.bat`, `关闭保活.bat`, `安装技能.bat`.
- Nicht versioniert wird `node_modules/`.
- Nicht versioniert werden `app/data/live-index.json`, `base-index.json`, `sessions.json`, `credits.json`, `details/` oder `*.tmp-*`.
- Nicht versioniert werden `.bdy-server.json`, `.bdy-guard.pid`, `.bdy-guard.log`, `.bdy-stopped`, `.bdy-roots.json`, `session-roots.txt`, `bin/keepalive.vbs`.
- Nicht versioniert wird `dist/web/assets/`, aber `dist/web/index.html` und das statische Logo bleiben erhalten.

Das grüne Release-Paket enthält zusätzlich zum Repository-Inhalt:

- Ein vorgebautes `dist/web/assets/`, das nur die von `index.html` aktuell referenzierte JS-/CSS-Hauptdatei und Shiki-Sprachpakete enthält, ohne alte Bundles früherer Builds.
- Ein Platzhalter-`app/data/`, das keine echten Sitzungen oder Credit-Momentaufnahmen irgendeiner Person enthalten darf.

Frontend aus dem Quellcode neu bauen:

```bash
npm install
npm run build
```

Der Build schreibt nur nach `dist/web/` und verändert `upstream/` nicht. Änderungen am Frontend-Quellcode erfordern einen erneuten Build, damit sie im Paket wirksam werden.

## Prüfung vor der Veröffentlichung

### Lizenz und Nennung

- [ ] Wurzel-`LICENSE` ist der vollständige Apache-2.0-Text, die Urheberrechtszeilen lauten `Copyright 2025 bowenliang123 (dsh-context)` und `Copyright 2026 yushichadao (bdy-context)`.
- [ ] `upstream/LICENSE` bleibt unverändert und enthält `Copyright 2025 bowenliang123`.
- [ ] [NOTICE_de.md](../NOTICE_de.md) führt Upstream-Herkunft und Änderungen der Anpassungsebene auf.
- [ ] Plugin-Infokarte und Einstellungsseite zeigen weiterhin die Nennung des ursprünglichen Autors und den Upstream-Repository-Link; die Anzeigefelder im frontmatter sind unverändert.
- [ ] Texte bezeichnen das Projekt durchgehend als „Portierung des dsh-context-Projekts“ und behaupten keine offizielle Genehmigung oder Bestätigung.
- [ ] Keine Superlative nach Werberecht und keine nicht autorisierten Tencent-buddy-Grafikmaterialien verwendet.

### Version und Artefakte

- [ ] Die Versionsnummer wird nur im `version`-Feld von `package.json` aktualisiert, der frontmatter von `SKILL.md` und das Abzeichen in der Oberfläche stimmen damit überein; im Dokumenttext steht keine konkrete Version, und die Synchronisierung erfolgt mit der Upstream-Veröffentlichung.
- [ ] Die von `dist/web/index.html` referenzierten JS-/CSS-Dateien sind im Paket vorhanden, einschließlich der vom Haupt-Bundle dynamisch importierten Shiki-Sprachpakete.
- [ ] `dist/web/assets/` im Paket enthält nur die aktuellen Artefakte: alte `index-*.js` / `index-*.css` außerhalb der Liste wurden entfernt.
- [ ] Alle Trefferstatistiken der Transforms in `npm run build` sind ungleich null, die Pflichtliste ist vollständig und der Build meldet keine Fehler.
- [ ] `bin/cli.mjs status` liefert nur schreibgeschützte Ergebnisse, die mtime der Indexdatei bleibt unverändert; unbekannte Befehle enden mit Fehler und lösen keine Erfassung aus.
- [ ] `bin/runtime/node.exe` und `bin/runtime/python/python.exe` sind beide im Paket, und Letzteres kann in einer Umgebung ohne PATH, PYTHONHOME und PYTHONPATH `win32api` und `ssl` importieren und `live-credits.py` mit UTF-8-Ausgabe ausführen.
- [ ] Der Upstream-Baum-Hash stimmt mit diesem Text überein.
- [ ] `git status --short` zeigt keine Sitzungsdaten, Tokens, Cookies, tmp-Dateien, `node_modules` oder lokale Verzeichniskonfiguration.

### Datenschutz und Grenzen

- [ ] Keine echten Sitzungsinhalte, Credit-Details, Cookies, Tokens oder Browser-Datenbanken enthalten.
- [ ] [SECURITY_de.md](../SECURITY_de.md) und [COMPLIANCE_de.md](../COMPLIANCE_de.md) beschreiben wahrheitsgemäß die beiden automatischen Zugangsdatenpfade und den Abschalter.
- [ ] README stellt klar, dass Daten nur lokal verarbeitet werden und die einzige ausgehende Anfrage die schreibgeschützte Guthabenabfrage ist.
- [ ] Bei Fehlschlagen der Registrierung der geplanten Aufgabe wird der Grund ausgegeben; Dauerresidenz auf beliebigen Rechnern wird nicht vorgetäuscht oder zugesagt.

### Dokumentkonsistenz

- [ ] Aussagen zu alten Einstiegspunkten, alten Listengrößen, alten Veröffentlichungsgrenzen und „Upstream-UI völlig unverändert“ wurden vollständig entfernt.
- [ ] Die Dokumente stellen klar, dass nur Windows + WorkBuddy / WorkBuddy Code angepasst werden.
- [ ] Die Dokumente stellen klar, dass beim ersten Lauf lokale Daten erfasst werden müssen.
- [ ] Alle relativen Links in den zehn Dokumenten sind auflösbar.

## Schritte zum Push

```bash
git status --short
git add -A
git commit -m "docs: prepare repository for GitHub release"
git remote -v                 # 应看到 origin / yushichadao/bdy-context.git
git push -u origin main
```

Beim Erstellen des Releases das grüne Verzeichnis als zip komprimieren und hochladen; die Veröffentlichungsnotes klar enthalten:

- Dieses Projekt Apache-2.0, das Upstream-Projekt dsh-context Apache-2.0, Autor bowenliang123.
- Daten werden nur lokal verarbeitet, die einzige ausgehende Anfrage ist die Credit-Guthabenabfrage.
- Das automatische Auslesen von Zugangsdaten kann mit `WORKBUDDY_NO_AUTO_CREDENTIALS=1` abgeschaltet werden.
- Beim ersten Öffnen werden lokale Sitzungen erfasst; das Release-Paket enthält keine Momentaufnahmen irgendeiner Person.
- Die Persistenz hängt von der Registrierungsberechtigung für Windows-Aufgaben ab; bei Fehlschlagen kann das Dashboard weiterhin manuell geöffnet werden.

## Weitergehende Wartung

Bei einem Upstream-Upgrade zuerst gemäß [UPSTREAM_de.md](./UPSTREAM_de.md) die Treffer der Build-Zeit-Transforms prüfen und dann die Artefakte Seite für Seite vergleichen. Bei Sicherheits- oder Datenschutzmeldungen nach dem Ablauf in [SECURITY_de.md](../SECURITY_de.md) verfahren und zuerst die Funktionsrichtlinien in [COMPLIANCE_de.md](../COMPLIANCE_de.md) prüfen.
