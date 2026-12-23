# Dashboard-Funktionen
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

| Karte | Frage, die sie beantwortet |
| --- | --- |
| Kontext-Statistik / Token-Statistik | Wie viel Kontext eine Sitzung verbraucht hat und wie viel davon auf System-Prompt, Tool-Definitionen, Benutzernachrichten, injizierte Inhalte, Assistenten-Antworten und Tool-Ergebnisse entfallen. |
| Aktueller Kontext | Was sich gerade im Modellfenster befindet; der gestapelte Balken zeigt jeden Posten im Verhältnis zum vollständigen Fenster. |
| Kontext-Zeitachse | Wie stark jede Anfrage das Fenster wachsen ließ und in welchem Schritt Komprimierung, Bereinigung, Skill-Injektion und Modellwechsel stattfanden. |
| Kontext-Browser | Der Originaltext jedes Schritts, mit Tool-Parametern, Tool-Ergebnissen und Assistenten-Antworten, die aufgeklappt und geprüft werden können. |
| Ereignisse / Dateiaktivität / Befehlsausführung | Welche Dateien der Agent gelesen oder geschrieben hat, welche Befehle er ausgeführt hat und was die Ergebnisse waren. |
| Flotte und Erkenntnisse | Das Verhältnis zwischen dem aktuellen Agenten, seinem übergeordneten und den untergeordneten Agenten; wie sich der Kontext bei gemeinsamer Betrachtung mehrerer Sitzungen verändert. |

## Details beim Lesen

- Im Dashboard kann man zwischen WorkBuddy, WorkBuddy Code oder der gemeinsamen Ansicht wechseln.
- Sitzungstitel und Pfade stammen aus den echten Werten des transcript, Windows-Backslashes bleiben vollständig erhalten.
- Untergeordnete Agenten werden nicht als eigene Sitzungen geführt, bleiben aber in Zeitachse, Statistik und Flottenansicht vollständig erhalten.
- Lange Listen haben 50 Einträge pro Seite; das Listenfenster ist an der Viewporthöhe fest und rollt intern, der Paginator liegt unten an der Karte.
- Zeitstempel werden anhand der Browsersprache lokalisiert, die aktive Dauer verwendet ein unbegrenztes `H:MM:SS`; Leerzeiten über 30 Minuten werden nicht gezählt.
- Die Zeitachse unterstützt Zoom per Mausrad und Anpassung an die Breite.

Die Herkunft der Oberflächendetails findet sich im Repository unter `docs/DIFFERENCES.md`.

Zurück zur [Wiki-Startseite](Home).
