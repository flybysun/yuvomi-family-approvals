# Yuvomi Family Tasks

[For English, scroll down](#english) ↓

## Deutsch

**Familienaufgaben mit Yuvomi**

**Wer deckt heute den Tisch?** Drei Kinder dürfen helfen, eines übernimmt. Nach dem Essen prüfen die Eltern die Aufgabe und das Kind sammelt zwei Punkte für die nächste Prämie. Morgen steht die Aufgabe wieder allen offen. Wenn heute niemand Zeit hat, gibt es morgen keinen Stapel überfälliger Aufgaben.

Für die erste Freigabe reicht ein Yuvomi-Modul. Die beiden anderen Bausteine ergänzen es unabhängig voneinander.

| Was möchtest du erreichen? | Was installierst du? | Wo läuft es? |
| --- | --- | --- |
| Aufgaben prüfen, zurückgeben und Punkte gezielt gutschreiben | [Familienfreigaben 2.3.0](README.md) | In Yuvomi |
| Freiwillige Tagesaufgaben erneuern und Eltern per Push informieren | [Tageswechsel 2.4.0 einrichten](TAGESWECHSEL.md) | In Home Assistant |
| Eine ältere Handyansicht aktualisieren | [Neu laden 1.1.0](https://github.com/flybysun/yuvomi-quick-reload) | Im Browser oder in der installierten Yuvomi-Web-App |

> **Alle drei Bausteine sind öffentlich verfügbar.** Für Freigaben und „Neu laden“ genügt Yuvomi. Für freiwillige Tagesaufgaben und Eltern-Push installiere zusätzlich die [Home-Assistant-Integration](https://github.com/flybysun/yuvomi-ha-daily-tasks-reload). Aktiviere freiwillige Tagesaufgaben erst nach der Einrichtung.

### Ein Abend mit allen drei Bausteinen

1. **Aufgabe anbieten.** Ein Elternteil öffnet **Freigaben → + Aufgabe**, wählt „Tisch decken“, mehrere Kinder und zwei Punkte. „Jeder muss die Aufgabe erledigen“ bleibt aus. Bei eingerichtetem Tageswechsel kann „Freiwillige Aufgabe“ dazu.
2. **Abhaken.** Ein Kind hakt den Eintrag in der normalen Yuvomi-Aufgabenliste ab. Bei einer gemeinsamen Aufgabe reicht ein Haken. Noch ist kein Punkt gebucht.
3. **Benachrichtigen.** Home Assistant liest neue Erledigungen aus Yuvomi. Wer Push eingeschaltet hat, erhält bei einer passenden Erledigung einen Hinweis auf dem Handy. Der Hinweis ist keine Zusage.
4. **Prüfen.** Unter **Freigaben → Zur Prüfung** können die Eltern die zwei Punkte als Bonus für das ausführende Kind buchen oder mit einem Kommentar um Nachbesserung bitten. Das Kind erhält über eine @Erwähnung in Yuvomi den Hinweis zur Nachbesserung oder die Bestätigung der gutgeschriebenen Punkte. Bei aktivierten Push-Mitteilungen kann es die Nachricht direkt auf dem Gerät sehen. Die Buchung erscheint in Yuvomi unter **Belohnungen → Punkte → Verlauf**.
5. **Ansicht auffrischen.** Zeigt das Handy noch einen alten Stand, ruft „Neu laden“ die Seite neu auf. Die optionale Kachel kann unterstützte Ansichten nach einer Pause aktualisieren. Sie löst weder Buchungen noch den Tageswechsel aus.
6. **Neuer Tag.** Ab 02:00 Uhr Berliner Zeit legt Home Assistant für die erledigte freiwillige Aufgabe eine neue an. Ist sie offen geblieben, rückt ihr Datum auf heute. Die Erledigung entscheidet über die Neuanlage, die Freigabe über die Punkte.

### Welche Einstellungen passen zu welcher Aufgabe?

| Beispiel | Auswahl in Freigaben | Ergebnis |
| --- | --- | --- |
| Tisch decken | Mehrere Kinder, 2 Punkte, „Jeder“ aus | Ein Kind genügt. Nur dieses Kind erhält nach Prüfung Punkte. |
| Zimmer aufräumen | Mehrere Kinder, „Jeder“ an, Freigabe an | Pro Kind entsteht eine eigene Aufgabe mit eigener Prüfung. |
| Schulranzen packen | 0 Punkte, Freigabe an | Rückmeldung ohne Buchung. |
| Blumen gießen | Ein Kind, 1 Punkt, Freigabe aus | Yuvomi vergibt den Punkt direkt. Es gibt keine Freigabeanfrage. |

[Push für Eltern und Kinder mit Beispielnachrichten](README.md#push-benachrichtigungen-für-eltern-und-kinder)

### Zusammenspiel und Updates

Yuvomi speichert Aufgaben, Kommentare und Punkte. Das Freigaben-Modul schreibt die Regeln in die Notiz und nutzt für die Prüfung das angemeldete Elternkonto. Home Assistant liest Aufgaben und Erledigungen über einen eigenen API-Token und ändert beim Tageswechsel Aufgaben. Die Kinder benötigen dafür kein HA-Konto. Die Eltern brauchen die Companion App nur für HA-Push.

Installiere jedes Yuvomi-Modul einzeln über die jeweilige Projektadresse. Damit bleiben Updates unabhängig. Für den ersten Versuch empfiehlt sich eine gemeinsame Testaufgabe mit einem Punkt ohne Tageswechsel. Kontrolliere den Punkteverlauf und aktiviere danach bei Bedarf die [HA-Erweiterung](TAGESWECHSEL.md).

---

## English

**Who’s setting the table tonight?** Three children can volunteer. One sets the table, a parent checks it and that child earns two points toward a reward. Tomorrow everyone gets another chance. If nobody has time today, overdue chores won’t pile up.

Start with Family Approvals. Add either of the other components when you need it.

| Goal | Component | Runs in |
| --- | --- | --- |
| Review chores, request changes and reward the child who did the work | [Family Approvals 2.3.0](https://github.com/flybysun/yuvomi-family-approvals/blob/main/README.md#english) | Yuvomi |
| Renew optional chores and notify parents | [Daily Tasks Reload 2.4.0](https://github.com/flybysun/yuvomi-ha-daily-tasks-reload/blob/main/README.md#english) | Home Assistant |
| Refresh an outdated view | [Quick Reload 1.1.0](https://github.com/flybysun/yuvomi-quick-reload/blob/main/README.md#english) | Browser or installed Yuvomi web app |

All three components are public. Complete the [Home Assistant setup](https://github.com/flybysun/yuvomi-family-approvals/blob/main/TAGESWECHSEL.md#english) before enabling optional daily chores. Family Approvals and Quick Reload each work with Yuvomi alone.

### One evening with all three components

1. **Offer a chore.** Under **Freigaben → + Aufgabe**, enter “Set the table”, select several children and assign two points. Leave **Jeder muss die Aufgabe erledigen** (Everyone) off. With Daily Tasks Reload configured, you can enable **Freiwillige Aufgabe** (optional task).
2. **Check it off.** One child marks the shared chore complete in the regular Yuvomi task list. The points are still pending.
3. **Notify parents.** Home Assistant checks new completions and sends a review request to each enabled phone. The request itself awards no points.
4. **Review the work.** In **Freigaben → Zur Prüfung**, a parent can award two bonus points to the child or ask for changes. A Yuvomi @mention tells the child what to fix or how many points they earned. With notifications enabled, it also appears on their device. Check the credit under **Belohnungen → Punkte → Verlauf**.
5. **Refresh the view.** If the phone still shows old data, tap **Neu laden**. The optional widget can refresh supported views after a break. Reloading has no effect on points or daily resets.
6. **Start a new day.** At or after 02:00 (Europe/Berlin), Home Assistant creates a fresh task for each completed optional daily chore and moves unfinished ones to today. Skipped days earn no points. Completion determines whether to create a new task. Approval determines whether to award points.

### Which settings should I use?

| Chore | Settings | Result |
| --- | --- | --- |
| Set the table | Several children, 2 points, Everyone off | One child completes it. Only that child earns the points after approval. |
| Tidy your room | Several children, 3 points, Everyone and approval on | Each child gets a separate task and review. |
| Pack your school bag | 0 points, approval on | Parents can confirm or request changes without changing the balance. |
| Water the plants | One child, 1 point, approval off | Yuvomi credits the point immediately. No approval request is sent. |

[See example notifications for parents and children](README.md#push-notifications-for-parents-and-children)

### How the components work together

Yuvomi stores tasks, comments and points. Family Approvals writes rules into the task note and uses the signed-in parent’s account for reviews. Home Assistant uses a dedicated API token to read tasks and completions and update chores during the daily reset. Children need no HA account. Parents only need the Companion app for HA notifications.

Install and update each Yuvomi module separately using its own repository URL. Start with a shared one-point test task without Daily Tasks Reload. Check the points history before adding [Home Assistant](https://github.com/flybysun/yuvomi-family-approvals/blob/main/TAGESWECHSEL.md#english).

[Zurück zum deutschen Text](#deutsch) ↑
