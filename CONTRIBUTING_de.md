# Mitwirkungsanleitung

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Issues, Dokumentkorrekturen und Code-Verbesserungen sind willkommen. Durch die Mitwirkung an diesem Projekt stimmen Sie zu, dass Ihre Beiträge unter der Apache License 2.0 bereitgestellt werden. Bitte lesen Sie vor dem Einreichen die Compliance-Grenzen in [COMPLIANCE_de.md](./COMPLIANCE_de.md) und die Veröffentlichungsprüfung in [PUBLISHING_de.md](./docs/PUBLISHING_de.md).

## Rote Linien der Entwicklung

- Keine Dateien unter `upstream/` direkt bearbeiten. Der Upstream-Snapshot wird gemäß Apache-2.0 unverändert aufbewahrt und ist Teil der Nennungs- und Lizenzpflichten. Um Verhalten oder Texte der Oberfläche zu ändern, verwenden Sie den Build-Zeit-Transform von `vite.config.mjs`, die Ersatzmodule in `shims/` oder die Host-Anpassungsschicht in `app/` und aktualisieren Sie [DIFFERENCES_de.md](./docs/DIFFERENCES_de.md) entsprechend.
- Die Upstream-Lizenz oder die Nennungen in [NOTICE_de.md](./NOTICE_de.md) nicht umschreiben und das Upstream-Werk von bowenliang123 nicht als eigenständige Schöpfung dieses Projekts ausgeben.
- Vor dem Hinzufügen von Datenzugriff zuerst die Ausschluss-Regeln in [COMPLIANCE_de.md](./COMPLIANCE_de.md) prüfen: keine Zugriffe auf Daten anderer, kein Umgehen von Lizenzen, keine Weitergabe privater Daten, keine Hintertür-Telemetrie.
- Vor der Portierung von Drittanbieter-Plugins zuerst die Veto-Liste im Compliance-Dokument durchgehen, deren Lizenz und Nennung bewahren. Stark infektiöse Lizenzen müssen einzeln bewertet und isoliert werden.
- Texte entsprechend der tatsächlichen Identität von WorkBuddy / WorkBuddy Code formulieren, keine Superlative nach Werberecht verwenden und keine verzerrte Upstream-Werbung übernehmen.
- Die Erfassung nicht innerhalb einer KI-Sitzung ausführen. Die Erfassung ist Aufgabe der CLI und des Wächters; vermeiden Sie es, die lokale Sitzungsverarbeitung an den Prozessbaum der Sitzung zu hängen.

## Lokale Entwicklung

```bash
npm install                # 仅在需要重新构建前端时
npm run build              # Vite 构建，产物写入 dist/web/
node bin/cli.mjs collect --days 365 --limit 600
node bin/cli.mjs serve --port 4178
```

`bin/runtime/node.exe` ist die mitgelieferte Node-22-Laufzeitumgebung; für die Entwicklung kann auch ein System-Node 22 oder höher verwendet werden. Für den normalen Betrieb des tragbaren Pakets wird `node_modules` nicht benötigt; die Build-Artefakte unter `dist/web/assets/` werden nicht versioniert und bei der Release-Erstellung vom Build erzeugt und mitgeliefert.

Änderungen an den Sitzungs-Stammverzeichnissen sind in `bin/lib/transcript.mjs` konzentriert: Produktkonfigurationsverzeichnis, konfigurierter Arbeitsbereich, cwd der Sitzungsdatenbank, lokaler Verlauf und explizite Benutzerkonfiguration teilen sich eine Normierung und Deduplizierung. Der synchrone Ausgang geht an den Watcher, der asynchrone an die Erfassung. Die Stammverzeichnis-Logik nicht auf mehrere Dateien verteilen und dort jeweils neu schreiben.

## Prüfung vor dem Einreichen

- [ ] Abgesehen von den geregelten Ausnahmedateien der Portierung wurde `upstream/` nicht verändert; der Baum-Hash in [PUBLISHING_de.md](./docs/PUBLISHING_de.md) stimmt weiterhin überein (derzeit 217 Dateien).
- [ ] Neue oder geänderte Build-Zeit-Transforms haben klare Kommentare zu ihrem Zweck und werden bei Änderungen der Upstream-Struktur sichtbar statt still zu versagen.
- [ ] Die Versionsnummer wird nur im `version`-Feld von `package.json` geändert; das Abzeichen in der Oberfläche, die Dokumentation und das Release leiten sich daraus ab, konkrete Versionen werden nicht im Fließtext handschriftlich eingetragen.
- [ ] Keine echten Sitzungen, Credit-Details, Cookies, Tokens, tmp-Dateien oder `node_modules` unter Versionskontrolle gestellt.
- [ ] Änderungen mit Auswirkung auf das für Benutzer sichtbare Verhalten wurden synchron in README, den Texten der drei SKILL-Einstiegspunkte und docs aktualisiert; die Plugin-Darstellungsinformationen im Frontmatter bleiben unverändert.
- [ ] Änderungen an Sicherheit oder Datengrenzen wurden synchron in [SECURITY_de.md](./SECURITY_de.md) und [COMPLIANCE_de.md](./COMPLIANCE_de.md) aktualisiert.
- [ ] Frontend-Änderungen wurden neu gebaut, und das von `dist/web/index.html` referenzierte Bundle ist im tragbaren Paket vorhanden.
- [ ] Alle relativen Dokumentlinks sind auflösbar, und Aussagen zu alten Einstiegspunkten, alten Listengrößen und alten Veröffentlichungsgrenzen wurden vollständig entfernt.

## Aufgabenteilung der Dokumentation

| Dokument | Was beschrieben wird |
| --- | --- |
| [README_de.md](./README_de.md) | Einstieg und Navigation, ohne Wiederholung von Betriebsdetails |
| [PROJECT_de.md](./docs/PROJECT_de.md) | Positionierung, Identität, Funktionen, Grenzen und Lizenzüberblick |
| [OPERATIONS_de.md](./docs/OPERATIONS_de.md) | Alleinige Autorität für Start, Persistenz, Stopp, Fehlerbehebung, Erfassung, Zugangsdaten und System-Öffnen |
| [DIFFERENCES_de.md](./docs/DIFFERENCES_de.md) | Einzelne Unterschiede zur Originalversion |
| [EDGE-CASES_de.md](./docs/EDGE-CASES_de.md) | Gesamttabelle der Grenzfälle und nicht zugesagten Punkte |
| [UPSTREAM_de.md](./docs/UPSTREAM_de.md) | Upstream-Identität, Lizenzpflichten und Upgrade-Ablauf |
| [PUBLISHING_de.md](./docs/PUBLISHING_de.md) | Alleinige Autorität für Veröffentlichungscheckliste, Baum-Hash und Repository-Grenzen |
| [SECURITY_de.md](./SECURITY_de.md) / [COMPLIANCE_de.md](./COMPLIANCE_de.md) | Sicherheit, Datenschutz und Compliance-Richtlinien |
