# Family Approvals for Yuvomi

[For English, scroll down](#english) ↓

## Deutsch

**Familienfreigaben für Yuvomi**

**Familienaufgaben mit Yuvomi** · [Projektübersicht](https://github.com/flybysun/yuvomi-family-approvals/blob/main/PROJEKT.md) · [Tageswechsel und Eltern-Push einrichten](https://github.com/flybysun/yuvomi-family-approvals/blob/main/TAGESWECHSEL.md)

**Drei Kinder sehen „Tisch decken“. Eines übernimmt die Aufgabe. Wer bekommt die Punkte?**

Mit Familienfreigaben erhält genau das Kind die Punkte, das den Tisch gedeckt hat. Es hakt die Aufgabe in Yuvomi ab, du prüfst das Ergebnis und gibst die Punkte frei. Fehlen noch die Gläser, schickst du die Aufgabe mit einem kurzen Hinweis zurück. Die gesammelten Punkte können die Kinder für eure Prämien in Yuvomi einlösen.

### Welche Aufgabe passt zu euch?

| Beispiel | So richtest du es ein | Was passiert? |
| --- | --- | --- |
| Tisch decken | Mehrere Kinder auswählen, 2 Punkte, „Jeder muss die Aufgabe erledigen“ aus | Ein Kind übernimmt. Nur dieses Kind erhält nach der Freigabe 2 Punkte. |
| Zimmer aufräumen | 3 Punkte, „Jeder muss die Aufgabe erledigen“ an | Jedes Kind erhält eine eigene Aufgabe und kann unabhängig von den anderen fertig werden. |
| Schulranzen packen | 0 Punkte, „Freigabe erforderlich“ an | Du kannst die Erledigung bestätigen oder um Nachbesserung bitten. Das Punktekonto bleibt unverändert. |
| Blumen gießen | Ein Kind, 1 Punkt, Freigabe aus | Yuvomi vergibt den Punkt direkt beim Abhaken. |
| Freiwillig die Küche fegen | „Freiwillige Aufgabe“ an, 2 Punkte | Wer möchte, hilft heute mit. Morgen gibt es eine neue Gelegenheit. Dafür ist der separate HA-Tageswechsel erforderlich. |

### In fünf Minuten ausprobieren

1. Öffne als Admin **Freigaben → + Aufgabe**. Wähle zwei Familienmitglieder mit der Rolle **Kind** aus.
2. Gib „Tisch decken“ und **2 Punkte** ein. Lass „Jeder muss die Aufgabe erledigen“ und „Freiwillige Aufgabe“ ausgeschaltet. Bei gemeinsamen Punkteaufgaben ist die Freigabe automatisch aktiv.
3. Ein Kind hakt die Aufgabe im normalen Aufgabenbereich ab. Bis zur Freigabe bleiben die Punkte offen.
4. Öffne **Freigaben → Zur Prüfung**. Gib die Punkte frei oder sende die Aufgabe mit einem Kommentar zurück. Kinder finden Rückmeldungen auch in der Kachel **Rückmeldungen**.
5. Prüfe unter **Belohnungen → Punkte → Verlauf**, ob die Gutschrift beim richtigen Kind angekommen ist.

**Tipp:** Unter **Hinweise** findest du Erledigungen, die das Modul nicht eindeutig zuordnen kann. Prüfe vor einer manuellen Gutschrift immer den Punkteverlauf.

### Push-Benachrichtigungen für Eltern und Kinder

| Wann? | Wer bekommt die Nachricht? | Beispiel |
| --- | --- | --- |
| Ein Kind hakt eine Punkteaufgabe mit Freigabe ab | Eltern über die Home Assistant Companion App | „Alex hat ‚Tisch decken‘ erledigt. Bitte 2 Punkte prüfen.“ |
| Ein Elternteil gibt die Aufgabe zur Nachbesserung zurück | Das Kind über eine Erwähnung in Yuvomi | „@Alex, bitte nachbessern. Die Gläser fehlen noch.“ |
| Ein Elternteil gibt die Punkte frei | Das Kind über eine Erwähnung in Yuvomi | „@Alex, du hast für ‚Tisch decken‘ 2 Punkte verdient! ⭐“ |

**Für Eltern** prüft die HA-Integration neue Erledigungen der ausgewählten Kinder. Öffne die Anfrage, um die Aufgabe in Yuvomi zu prüfen. Jedes der beiden Handys hat einen eigenen Push-Schalter. Bei einer Prüfung ohne Punkte versendet die Integration keine Anfrage.

**Für Kinder** schreibt das Modul Familienfreigaben einen Aufgabenkommentar mit persönlicher @Erwähnung. Damit daraus eine Push-Nachricht wird, müssen Yuvomi-Benachrichtigungen für Erwähnungen und die Mitteilungen auf dem Gerät erlaubt sein. Die Kinder brauchen dafür keine HA-App. Hinweise zur Nachbesserung finden sie auch unter **Rückmeldungen**.

**Keine Nachricht trotz Gutschrift?** Prüfe zuerst den Punkteverlauf. Die Buchung bleibt gültig, auch wenn der Kommentar oder die Push-Zustellung fehlschlägt. Bei mehrdeutigem Anzeigenamen kann der Punktekommentar ausbleiben. Bitte keine zweite Gutschrift auslösen.

### Bestehende Aufgaben verwenden

Am einfachsten legst du neue Aufgaben direkt in **Freigaben** an. Das Modul schreibt die passende Notiz für dich. Für eine vorhandene Aufgabe sperrst du die Bearbeitung, setzt das normale Yuvomi-Punktefeld auf **0** und ergänzt genau eine eigene Zeile in der Notiz.

| Gewünschte Prüfung | Zeile zum Kopieren |
| --- | --- |
| Mit einem Punkt | `⭐ **1 Punkt**` |
| Mit 2 bis 99 Punkten | `⭐ **2 Punkte**` |
| Ohne Punkte | `🔍 **Freigabe**` |

Das Punktefeld bleibt bei diesen Prüfaufgaben auf 0, damit Yuvomi beim Abhaken keine Punkte vorab vergibt. Erst die Freigabe bucht die Punkte als Bonus. Eine Notiz allein erzeugt keine separaten Aufgaben pro Kind.

### Was funktioniert ohne Home Assistant?

**Im Yuvomi-Modul 2.3.0 enthalten** sind Aufgabenerstellung, getrennte Aufgaben pro Kind, Freigaben, Rückmeldungen und Punktebuchungen. Wer nur diese Funktionen braucht, kann direkt loslegen.

**Zwei Zusatzfunktionen benötigen eine separate Home-Assistant-Integration.** Du findest das [Installationspaket für den Tageswechsel und Eltern-Push](https://github.com/flybysun/yuvomi-ha-daily-tasks-reload) im eigenen Repository. Die [Schritt-für-Schritt-Anleitung](TAGESWECHSEL.md) erklärt, wie du die Geräte zuordnest.

- **Freiwillige Tagesaufgaben** verschwinden nach dem Abhaken aus der offenen Liste. Ab 02:00 Uhr (Europe/Berlin) legt die Integration die nächste Aufgabe an. Offene Aufgaben werden auf heute verschoben. Ausgelassene Tage bringen keine Punkte. Ohne die Integration bleibt die automatische Neuanlage aus.
- **Push für Eltern** informiert bis zu zwei Handys über passende Erledigungen mit Punkten. Jedes Gerät hat einen eigenen Schalter. Die Freigabe erfolgt weiterhin in Yuvomi.

### Installation und Updates

1. Als Administrator die Modulinstallation im Yuvomi-Server freischalten. Im Home-Assistant-Add-on heißt der Schalter **Module über die Weboberfläche installieren**. Bei einer eigenen Serverinstallation setze `MODULES_ALLOW_WEB_INSTALL=true`. Starte Yuvomi neu.
2. Öffne **Einstellungen → Eigenes Modul hinzufügen → Von GitHub** und füge diese Adresse ein.

   `https://github.com/flybysun/yuvomi-family-approvals`

3. Klicke auf **Installieren**. Prüfe das Modul unter **Aktive Module**, aktiviere es und kontrolliere die Berechtigungen der Familienmitglieder.

**Schon von Hand installiert?** Sichere zuerst den Ordner `modules/familienfreigaben` und verschiebe ihn aus dem Modulverzeichnis. Yuvomi überschreibt manuell kopierte Ordner nicht.

**Für ein Update** dieselbe Adresse erneut installieren, den Versionswechsel prüfen und das Modul wieder aktivieren. Installiere nur Code, dem du vertraust. [Yuvomis Anleitung für eigene Module](https://github.com/ulsklyc/yuvomi/blob/main/MODULES.md) erklärt die Berechtigungen und die Installation per ZIP.

Falls die Aufgabenliste auf dem Handy nach einer Freigabe noch den alten Stand zeigt, hilft das separate Modul [Neu laden](https://github.com/flybysun/yuvomi-quick-reload).

---

## English

**Yuvomi Family Tasks** · [Project overview](https://github.com/flybysun/yuvomi-family-approvals/blob/main/PROJEKT.md#english) · [Daily Tasks Reload setup](https://github.com/flybysun/yuvomi-family-approvals/blob/main/TAGESWECHSEL.md#english)

**Three children can see “Set the table”. One does the work. Who gets the points?**

Only the child who set the table. They check off the task in Yuvomi and you review it. If the glasses are missing, send it back with a short comment. Once you approve, the child can spend the points on your family’s Yuvomi rewards.

### Choose a task type

“Everyone” is **Jeder muss die Aufgabe erledigen**. **Freigabe erforderlich** means approval is required.

| Chore | Settings | Result |
| --- | --- | --- |
| Set the table | Several children, 2 points, Everyone off | One child completes it. Only that child earns the points after approval. |
| Tidy your room | Several children, 3 points, Everyone and approval on | Each child gets a separate task and review. |
| Pack your school bag | 0 points, approval on | Parents can confirm or request changes without changing the balance. |
| Water the plants | One child, 1 point, approval off | Yuvomi credits the point immediately. No approval request is sent. |
| Sweep the kitchen | Optional task on, 2 points | Anyone assigned can volunteer. [Daily Tasks Reload](https://github.com/flybysun/yuvomi-ha-daily-tasks-reload/blob/main/README.md#english) makes it available again tomorrow. |

### Try your first approval

1. As an admin, open **Freigaben → + Aufgabe** and select two members with the **Kind** (child) role.
2. Enter “Set the table” and **2 points**. Leave **Jeder muss die Aufgabe erledigen** and **Freiwillige Aufgabe** (optional task) off. Shared tasks worth points automatically require approval.
3. Have one child check it off in the regular task list. The points stay pending.
4. Open **Freigaben → Zur Prüfung** to approve or return it with a comment. Children can also check the **Rückmeldungen** widget.
5. Check **Belohnungen → Punkte → Verlauf** (Rewards → Points → History) for a single credit to the right child.

Check **Hinweise** for completions the module could not match reliably. Always check the history before awarding points manually.

### Push notifications for parents and children

| Event | Recipient and channel | Example message |
| --- | --- | --- |
| A child completes a task worth points that requires approval | Parents via the Home Assistant Companion app | Alex set the table. Please review the request for 2 points. |
| A parent requests changes | The child via a Yuvomi mention | @Alex, please put out the glasses too. |
| A parent awards points | The child via a Yuvomi mention | @Alex, you earned 2 points for setting the table! ⭐ |

**Parents** can open the request to review the task in Yuvomi. Home Assistant checks completions by selected children. Each of the two phones has its own switch. Reviews worth zero points do not trigger a request.

**Children** receive a task comment with an @mention from Family Approvals. Enable mention notifications in Yuvomi and allow notifications on the device. Children can also find requests for changes under **Rückmeldungen** (Feedback). They do not need the HA app.

**Missing a notification?** Check the points history first. A failed comment or push notification does not reverse a credit. Duplicate display names can prevent a points comment. Avoid awarding the points twice.

### Use existing tasks

**Freigaben** writes the note for new tasks. For an existing task, lock editing, set Yuvomi’s built-in points field to **0** and add exactly one of these lines to the note. Keep the German keywords and Markdown intact.

| Review | Line to copy |
| --- | --- |
| One point | `⭐ **1 Punkt**` |
| 2–99 points, replace the number as needed | `⭐ **2 Punkte**` |
| No points | `🔍 **Freigabe**` |

Zero prevents an immediate award. Approval credits a bonus later. Adding a note alone does not create separate tasks for each child.

### When do I need Home Assistant?

Family Approvals 2.3.0 handles task creation, individual assignments, reviews, feedback and points on its own. Install the [HA integration](https://github.com/flybysun/yuvomi-ha-daily-tasks-reload/blob/main/README.md#english) and follow the [setup guide](https://github.com/flybysun/yuvomi-family-approvals/blob/main/TAGESWECHSEL.md#english) for two extras.

- **Optional daily chores** disappear from the open list when checked off. At or after 02:00 (Europe/Berlin), Home Assistant creates a fresh task for each completed optional daily chore and moves unfinished ones to today. Skipped days earn no points. Automatic recreation requires the integration.
- **Parent notifications** alert up to two phones independently. Parents still approve tasks in Yuvomi.

### Installation and updates

1. As an administrator, enable **Module über die Weboberfläche installieren** in the Home Assistant add-on or set `MODULES_ALLOW_WEB_INSTALL=true` on a standalone server. Restart Yuvomi.
2. Open **Einstellungen → Eigenes Modul hinzufügen → Von GitHub** (Settings → Add custom module → From GitHub). Paste the repository URL below.

   `https://github.com/flybysun/yuvomi-family-approvals`

3. Choose **Installieren**, review and enable the module under **Aktive Module**, then check family members’ permissions.

**Switching from a manual installation?** Back up `modules/familienfreigaben` and move it outside the modules directory first. Yuvomi preserves manually copied folders.

To update, install from the same URL again, verify the version and re-enable the module. Only install code you trust. See [Yuvomi’s module guide](https://github.com/ulsklyc/yuvomi/blob/main/MODULES.md) for permissions and ZIP installation.

If your phone still shows an old list after approval, try [Quick Reload](https://github.com/flybysun/yuvomi-quick-reload/blob/main/README.md#english).

[Zurück zum deutschen Text](#deutsch) ↑
