# Entwicklung und Veröffentlichung
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Neubau aus Quellcode

Das Repository verfolgt Quellcode, die integrierten Node- und Python-Laufzeiten und leere Datenstubs, jedoch nicht die Build-Artefakte unter `dist/web/assets/`, echte Momentaufnahmen in `app/data/` und lokale Laufzeitdateien.

```bash
npm install
npm run build
node bin/cli.mjs serve --port 4178
```

Nach Änderungen am Frontend-Quellcode muss neu gebaut werden, damit die Artefakte im Release-Paket wirksam werden. Der Build schreibt nur nach `dist/web/` und verändert `upstream/` nicht.

## Umformungen zur Build-Zeit

Der Vite-Transform zur Build-Zeit verbindet die Upstream-Oberfläche mit der lokalen Implementierung, einschließlich API-shim, Credit-Texten, Bezugsgröße der Token-Fußzeile, Update-Hinweisen und Versionsabzeichen. Der transform basiert auf Zeichenketten- oder Regex-Treffern im Upstream-Quellcode; nach einem Upstream-Upgrade muss jeder Treffer einzeln geprüft werden, ein pauschales Überschreiben ist nicht zulässig.

## Grenzen von upstream

`upstream/` ist ein Snapshot des dsh-context-Quellcodes, wird unverändert bewahrt und nicht direkt bearbeitet. Der maßgebliche Wert des Baum-Hash und der Prüfbefehl werden ausschließlich im Repository unter `docs/PUBLISHING.md` gepflegt. Portiert wird das Projekt selbst, nicht ein vollständiger Snapshot einer bestimmten Upstream-Version.

## Veröffentlichungsablauf

1. Sicherstellen, dass die Version mit dem Upstream synchron ist, derzeit 0.88.0.
2. Neu bauen und prüfen, dass das Haupt-bundle mit den drei Installationsverzeichnissen übereinstimmt.
3. Tragbares Paket ohne `.git`, `node_modules` und echte Sitzungsdaten erzeugen.
4. Anhang des gleichnamigen GitHub Release erstellen oder überschreiben und SHA256 aktualisieren.
5. Die offizielle Website wird aus dem Verzeichnis `/docs` des main-Branches gebaut; Änderungen an `docs/index.html` aktualisieren sie automatisch.

Veröffentlichungsgrenzen und Prüfliste finden sich im Repository unter `docs/PUBLISHING.md`.

Zurück zur [Wiki-Startseite](Home).
