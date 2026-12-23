# Familienaufgaben mit Yuvomi

**Wer deckt heute den Tisch?** Drei Kinder dürfen helfen, eines übernimmt. Nach dem Essen prüfen die Eltern die Aufgabe und das Kind sammelt zwei Punkte für die nächste Prämie. Morgen steht die Aufgabe wieder allen offen. Wenn heute niemand Zeit hat, gibt es morgen keinen Stapel überfälliger Aufgaben.

Für die erste Freigabe reicht ein Yuvomi-Modul. Die beiden anderen Bausteine ergänzen es unabhängig voneinander.

| Was möchtest du erreichen? | Was installierst du? | Wo läuft es? |
| --- | --- | --- |
| Aufgaben prüfen, zurückgeben und Punkte gezielt gutschreiben | [Familienfreigaben 2.3.0](README.md) | In Yuvomi |
| Freiwillige Tagesaufgaben erneuern und Eltern per Push informieren | [Tageswechsel 2.4.0 einrichten](TAGESWECHSEL.md) | In Home Assistant |
| Eine ältere Handyansicht aktualisieren | [Neu laden 1.1.0](https://github.com/flybysun/yuvomi-neu-laden) | Im Browser oder in der installierten Yuvomi-Web-App |

> **Alle drei Bausteine sind öffentlich verfügbar.** Für Freigaben und „Neu laden“ genügt Yuvomi. Für freiwillige Tagesaufgaben und Eltern-Push installiere zusätzlich die [Home-Assistant-Integration](https://github.com/flybysun/yuvomi-ha-tageswechsel). Aktiviere freiwillige Tagesaufgaben erst nach der Einrichtung.

## Ein Abend mit allen drei Bausteinen

1. **Aufgabe anbieten.** Ein Elternteil öffnet **Freigaben → + Aufgabe**, wählt „Tisch decken“, mehrere Kinder und zwei Punkte. „Jeder muss die Aufgabe erledigen“ bleibt aus. Bei eingerichtetem Tageswechsel kann „Freiwillige Aufgabe“ dazu.
2. **Abhaken.** Ein Kind hakt den Eintrag in der normalen Yuvomi-Aufgabenliste ab. Bei einer gemeinsamen Aufgabe reicht ein Haken. Noch ist kein Punkt gebucht.
3. **Benachrichtigen.** Home Assistant liest neue Erledigungen aus Yuvomi. Wer Push eingeschaltet hat, erhält bei einer passenden Erledigung einen Hinweis auf dem Handy. Der Hinweis ist keine Zusage.
4. **Prüfen.** Unter **Freigaben → Zur Prüfung** können die Eltern die zwei Punkte als Bonus für das ausführende Kind buchen oder mit einem Kommentar um Nachbesserung bitten. Das Kind erhält über eine @Erwähnung in Yuvomi den Hinweis zur Nachbesserung oder die Bestätigung der gutgeschriebenen Punkte. Bei aktivierten Push-Mitteilungen kann es die Nachricht direkt auf dem Gerät sehen. Die Buchung erscheint in Yuvomi unter **Belohnungen → Punkte → Verlauf**.
5. **Ansicht auffrischen.** Zeigt das Handy noch einen alten Stand, ruft „Neu laden“ die Seite neu auf. Die optionale Kachel kann unterstützte Ansichten nach einer Pause aktualisieren. Sie löst weder Buchungen noch den Tageswechsel aus.
6. **Neuer Tag.** Ab 02:00 Uhr Berliner Zeit legt Home Assistant für die erledigte freiwillige Aufgabe eine neue an. Ist sie offen geblieben, rückt ihr Datum auf heute. Die Erledigung entscheidet über die Neuanlage, die Freigabe über die Punkte.

## Welche Einstellungen passen zu welcher Aufgabe?

| Beispiel | Auswahl in Freigaben | Ergebnis |
| --- | --- | --- |
| Tisch decken | Mehrere Kinder, 2 Punkte, „Jeder“ aus | Ein Kind genügt. Nur dieses Kind erhält nach Prüfung Punkte. |
| Zimmer aufräumen | Mehrere Kinder, „Jeder“ an, Freigabe an | Pro Kind entsteht eine eigene Aufgabe mit eigener Prüfung. |
| Schulranzen packen | 0 Punkte, Freigabe an | Rückmeldung ohne Buchung. |
| Blumen gießen | Ein Kind, 1 Punkt, Freigabe aus | Yuvomi vergibt den Punkt direkt. Es gibt keine Freigabeanfrage. |

[Push für Eltern und Kinder mit Beispielnachrichten](README.md#push-benachrichtigungen-für-eltern-und-kinder)

## Zusammenspiel und Updates

Yuvomi speichert Aufgaben, Kommentare und Punkte. Das Freigaben-Modul schreibt die Regeln in die Notiz und nutzt für die Prüfung das angemeldete Elternkonto. Home Assistant liest Aufgaben und Erledigungen über einen eigenen API-Token und ändert beim Tageswechsel Aufgaben. Die Kinder benötigen dafür kein HA-Konto. Die Eltern brauchen die Companion App nur für HA-Push.

Installiere jedes Yuvomi-Modul einzeln über die jeweilige Projektadresse. Damit bleiben Updates unabhängig. Für den ersten Versuch empfiehlt sich eine gemeinsame Testaufgabe mit einem Punkt ohne Tageswechsel. Kontrolliere den Punkteverlauf und aktiviere danach bei Bedarf die [HA-Erweiterung](TAGESWECHSEL.md).
