# Schnellstart
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Download

Das tragbare Paket ist installationsfrei; auf dem Zielrechner müssen Node, Python, npm oder node_modules nicht separat installiert werden. Node 22 und ein verschlanktes Python 3.14 sind integriert; der System-PATH wird nicht gelesen, die Registry nicht beschrieben.

Laden Sie `bdy-context-v0.99.0.zip` von https://github.com/yushichadao/bdy-context/releases/latest herunter und entpacken Sie es in ein beliebiges Verzeichnis. `app/data/` im Paket enthält nur leere Stubs und keine Sitzungstexte irgendwelcher Personen.

## Dashboard öffnen

Zwei Möglichkeiten:

1. Das Verzeichnis in den skills-Ordner von WorkBuddy / WorkBuddy Code legen und sagen: „Kontext-Dashboard öffnen“. Die KI führt `SKILL.md` aus.
2. Unter Windows auf `打开看板.bat` doppelklicken.

Äquivalentbefehl, `SKILL_DIR` ist das Skill-Stammverzeichnis:

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
# 上下文看板已就绪：http://127.0.0.1:4178/
```

`open` erfasst zuerst, wenn keine lokale Momentaufnahme vorhanden ist, startet dann den Dienst im Hintergrund und öffnet den Browser; vorhandene Momentaufnahmen werden direkt wiederverwendet, während des Betriebs erfolgt eine inkrementelle Aktualisierung bei Änderungen am transcript. Ist der Port belegt, wird automatisch ein freier Port gewählt.

## Stoppen und Persistenz

- `stop`: Beendet nur den aktuellen Dienst, geplante Aufgaben bleiben erhalten.
- `keepalive off`: Löscht die Windows-geplante Aufgabe und beendet den Dienst.
- Die Persistenz hängt von den Berechtigungen des aktuellen Benutzers ab; sie funktioniert nicht, wenn Unternehmensrichtlinien `schtasks.exe` oder `wscript.exe` deaktivieren, der Taskplaner-Dienst abgeschaltet ist oder der Benutzer nicht angemeldet ist.

Vollständige Befehle und Fehlerbehebung finden sich im Repository unter `docs/OPERATIONS.md`.

Zurück zur [Wiki-Startseite](Home).
