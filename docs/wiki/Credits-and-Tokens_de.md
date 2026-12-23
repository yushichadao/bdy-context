# Credits und Token
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Zwei Bezugsgrößen für Token

- Schätzung: Lokal wird mit etwa 4 Zeichen ≈ 1 token plus festem Overhead für Nachrichten und Textblöcke die Zusammensetzung des Kontexts aus dem transcript rekonstruiert.
- Tatsächlich: Der in WorkBuddy-/WorkBuddy Code-Sitzungen bereits gespeicherte Modellverbrauch, den das Dashboard direkt liest, ohne den Anbieter anzufragen.

Beide werden getrennt angezeigt und nicht vermischt. Die Fußzeile enthält keine vom Anbieter gemeldeten Bezugsgrößen.

## Zwei Teile der Credits

- Historischer Verbrauch: Stammt aus der Tabelle `session_usage` der lokalen `workbuddy.db`, wird pro Anfrage zugeordnet und hängt nicht von der Anmeldung ab.
- Kontoguthaben: Wird über den schreibgeschützten Endpunkt von workbuddy.cn abgefragt und mit dem lokalen Verbrauch auf Kontenidentität geprüft. Die Bindung erfolgt an das Konto, nicht an die Maschinen-ID; dasselbe Konto liefert auch auf einem anderen Rechner Echtzeitwerte.

Wenn das Guthaben nicht abgerufen werden kann, wird „Guthaben nicht verfügbar“ angezeigt; es werden keine Zahlen erfunden. Credits sind keine Währung, und die Zahlen werden nicht mit Modellpreisen anderer Anbieter erklärt.

## Zugangsdaten und Schalter

Die Guthabenabfrage setzt einen Anmeldestatus voraus. Der automatische Pfad liest Daten des eigenen, lokal angemeldeten Kontos: Unter Windows wird der access token vom integrierten Python aus dem Speicher des laufenden WorkBuddy-Prozesses gelesen; der Browserpfad liest ausschließlich den Anmelde-Cookie für die Domain workbuddy.cn. Beide werden nicht auf Plattform gespeichert, nicht protokolliert und nicht nach außen übermittelt.

Wer den automatischen Pfad nicht aktivieren möchte, setzt `WORKBUDDY_NO_AUTO_CREDENTIALS=1` und nutzt stattdessen manuell bereitgestelltes `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE` oder gibt direkt `WORKBUDDY_CREDITS_JSON` an, um die Schnittstelle zu überspringen.

Rangfolge der Zugangsdaten, Prüfung der Kontenidentität und Fehlerbehebung finden sich im Repository unter `docs/OPERATIONS.md`.

Zurück zur [Wiki-Startseite](Home).
