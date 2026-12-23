# Sicherheit und Datenschutz
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Leseumfang

Das Kontext-Dashboard ist ein lokales Dashboard; Parsing und Darstellung erfolgen vollständig auf dem lokalen Rechner. Es liest nur drei Arten von Daten:

1. Von WorkBuddy / WorkBuddy Code lokal erzeugte JSONL-Sitzungsdateien – schreibgeschützt, Originalinhalte werden nicht verändert.
2. Den Credit-Verbrauch aus der Tabelle `session_usage` in `~/.workbuddy/workbuddy.db` – schreibgeschützt geöffnet.
3. Das Guthaben des aktuell angemeldeten eigenen Kontos über den offiziellen Credit-Endpunkt von workbuddy.cn – schreibgeschützte Abfrage.

Sitzungstexte, Dateipfade, Befehlsaufzeichnungen, Cookies und Token werden nicht auf externe Server hochgeladen und nicht außerhalb des Projekts gespeichert. Die einzige ausgehende Anfrage ist Punkt 3.

## Umgang mit sensiblen Daten

Der automatische Pfad der Guthabenabfrage liest den token des lokal angemeldeten Kontos oder den Cookie der Domain workbuddy.cn, ausschließlich für diese Abfrage; nichts wird gespeichert, protokolliert oder nach außen übermittelt. Mit `WORKBUDDY_NO_AUTO_CREDENTIALS=1` lässt sich der automatische Pfad abschalten.

Der lokale Dienst lauscht nur auf Loopback-Adressen und ist nicht aus dem externen Netz erreichbar. Die Schnittstelle zum Öffnen von Systemdateien verarbeitet ausschließlich vom Nutzer angeklickte lokale Pfade und sendet deren Inhalte an keinen Server.

## Härtungsmaßnahmen

- Wenn das Dashboard nicht läuft: `node bin/cli.mjs stop` ausführen.
- Um den Dauerwächter vollständig abzuschalten: `node bin/cli.mjs keepalive off` ausführen.
- Vor dem Teilen des Verzeichnisses prüfen, dass `app/data/` keine echten Sitzungsdaten enthält.
- Beim Bauen aus Quellcode prüfen, dass der Baum-Hash von `upstream/` nicht verändert wurde; der maßgebliche Wert steht im Repository unter `docs/PUBLISHING.md`.

## Sicherheitsprobleme melden

Bevorzugt privat melden über https://github.com/yushichadao/bdy-context/security/advisories/new — öffentliche Issues sind nur für unkritische Angelegenheiten; bitte keine echten Token, Cookies, Sitzungstexte oder lokalen Pfade einfügen.

Zurück zur [Wiki-Startseite](Home).
