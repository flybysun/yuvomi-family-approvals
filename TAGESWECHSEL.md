# Daily Tasks Reload and Parent Notifications · Setup Guide

[For English, scroll down](#english) ↓

## Deutsch

**Tageswechsel und Eltern-Push einrichten**

[Zur Projektübersicht](PROJEKT.md) · [Familienfreigaben](README.md) · [Neu laden](https://github.com/flybysun/yuvomi-quick-reload)

Diese Anleitung gilt für die **neutrale Variante 2.4.0** mit zwei frei belegbaren Handyplätzen. Das [öffentliche HA-Repository](https://github.com/flybysun/yuvomi-ha-daily-tasks-reload) enthält das Installationspaket. Die neutrale Variante wurde noch nicht in einem laufenden Home Assistant getestet.

**Du musst keine Namen, IDs oder Tokens in den Quellcode schreiben.** Nach dem Kopieren der Integration erledigst du die Einrichtung über zwei Dialoge in Home Assistant. Für den Tageswechsel brauchst du kein Handy.

**Eigene Namen, Push-Texte oder ein Update?** Die [Dateiübersicht mit Beispielen](https://github.com/flybysun/yuvomi-ha-daily-tasks-reload/blob/main/README.md#welche-dateien-muss-ich-ändern) zeigt, welche Zeilen ihr lokal ändern könnt. Für die normale Einrichtung reichen die beiden Dialoge. HACS, eine GitHub-Adresse in HA und das Yuvomi-Modul „Neu laden“ sind dafür nicht erforderlich.

### 1. In Yuvomi vorbereiten

- Installiere und aktiviere [Familienfreigaben](README.md). Prüfe, dass die Kinder als Kinder geführt werden.
- Entscheide dich für **ein Elternkonto**, mit dem ihr die freiwilligen Aufgaben und Aufgaben für den Eltern-Push anlegt. Die Integration verwaltet eine Yuvomi-Instanz und ein Erstellerkonto. Beide Eltern können Benachrichtigungen empfangen.
- Melde dich mit diesem Konto an. Öffne **Freigaben → Einstellungen und Notizvorlage** und notiere die Zahl neben **Yuvomi-Kontonummer für den HA-Tageswechsel**. Sie bezeichnet das Elternkonto in Yuvomi. Kinder-ID, HA-Benutzer und Handynummer gehören hier nicht hinein.
- Erstelle mit demselben Konto in der API-Token-Verwaltung von Yuvomi einen eigenen Token mit **Aufgaben lesen und schreiben**. Bewahre ihn privat auf. Gib ihn nur im Einrichtungsdialog ein.

### 2. Dateien in Home Assistant installieren

1. Sichere Home Assistant und Yuvomi. Öffne [ff_rollover-2.4.0.zip](https://github.com/flybysun/yuvomi-ha-daily-tasks-reload/blob/main/ff_rollover-2.4.0.zip), lade die Datei über den Download-Button herunter und entpacke sie.
2. Kopiere den kompletten Ordner `custom_components/ff_rollover` einschließlich `translations` in den Ordner `custom_components` deiner HA-Konfiguration. Vom Konfigurationsordner aus muss die Datei unter `custom_components/ff_rollover/manifest.json` liegen. In HAOS ist das je nach Zugriff etwa `/config/custom_components/ff_rollover/manifest.json` oder `/homeassistant/custom_components/ff_rollover/manifest.json`.
3. Starte **Home Assistant Core** neu. Öffne **Einstellungen → Geräte & Dienste → Integration hinzufügen** und suche nach **Familienfreigaben – Tageswechsel**.

> Die neutrale und die personalisierte Variante verwenden beide `ff_rollover`. Installiere sie nicht parallel. Bei einem Wechsel zuerst sichern und anschließend Handys, Schalter und darauf aufbauende Automationen neu prüfen.

### 3. Erster Dialog · Yuvomi verbinden

| Feld | Was gehört hinein? |
| --- | --- |
| Yuvomi-Adresse | Die von HA erreichbare HTTPS-Basisadresse mit gültigem Zertifikat, z. B. `https://familie.example.org`. Ohne `/tasks`, `/api/v1` oder andere Pfade. |
| Yuvomi-API-Token | Der eigene Token aus Schritt 1. Nur den Wert einfügen. |

Nach dem Speichern kann HA passende überfällige freiwillige Altserien sofort auf heute verschieben. **Für die nächtliche Neuanlage fehlt jetzt noch die Kontonummer.**

### 4. Zweiter Dialog · Zahnrad neben dem Dienst Yuvomi

Gehe zu **Einstellungen → Geräte & Dienste → Familienfreigaben – Tageswechsel** und öffne das Zahnrad am Eintrag **Yuvomi**.

| Feld | Beispiel für einen Haushalt | Bedeutung |
| --- | --- | --- |
| Yuvomi-Kontonummer | Eigene Zahl aus Schritt 1 | Muss zum Token und zum Ersteller der Aufgaben passen. Bei 0 sind Neuanlage und Eltern-Push aus. |
| Kinder für Push | Nur die gewünschten Kinder auswählen | Diese Auswahl filtert Benachrichtigungen. Sie weist keine Aufgaben zu. |
| Elternteil 1 | Erster Dienst mit `mobile_app_` | Empfänger für Hinweise. |
| Elternteil 2 | Anderer Handydienst oder `—` | Optional. Derselbe Dienst kann nicht zweimal ausgewählt werden. |

**Nur Tageswechsel?** Trage die Kontonummer ein, lasse die Kinderliste leer und beide Geräte auf `—`. Für ein einzelnes Handy wähle mindestens ein Kind und nur den ersten Dienst. Das zweite Gerät kannst du später ergänzen.

Für Push muss die Home Assistant Companion App auf dem jeweiligen Handy mit diesem Server verbunden sein und Benachrichtigungen senden dürfen. Die Schalter **Freigaben Push Elternteil 1** und **Freigaben Push Elternteil 2** erscheinen für konfigurierte Geräte unter **Entitäten**. Sie sind anfangs eingeschaltet und lassen sich getrennt bedienen. Wer beide Schalter bedienen darf, kann beide ändern. Beachte die Vorschau auf dem Sperrbildschirm, da Name, Aufgabentitel und Punktzahl enthalten sind.

### 5. Freiwillige Aufgabe anlegen

Öffne mit dem Elternkonto aus Schritt 1 **Freigaben → + Aufgabe**. Wähle einen eindeutigen Titel, heute als Fälligkeit, die Kinder, einen Punkt und **Freiwillige Aufgabe**. Lass „Jeder muss die Aufgabe erledigen“ für eine gemeinsame Aufgabe aus. Die Freigabe ist bei freiwilligen Punkteaufgaben automatisch aktiv.

Der Dialog ergänzt die Notiz selbst. Zur Kontrolle sehen die ersten Zeilen bei einem Punkt so aus.

```text
🎯 **Freiwillig**
🌙 **Täglich um 02:00**
⭐ **1 Punkt**
```

Die ersten beiden Zeilen müssen ganz oben stehen. Das native Punktefeld bleibt auf 0, die Bearbeitung gesperrt und Startdatum und Fälligkeit gleich. Verwende keine zusätzliche Yuvomi-Serie, feste Uhrzeit, Rotation, Unteraufgaben, Dokumente, Synchronisierung, Erinnerungen oder Countdown. Unterscheide gleich zugewiesene Aufgaben durch eigene Titel wie „Tisch decken morgens“ und „Tisch decken abends“. Die Integration gruppiert nach Titel und zugewiesenen Personen.

### 6. Funktion prüfen

1. Warte nach der Einrichtung etwa eine Minute. Der erste erfolgreiche Abruf pro Handy erfasst bestehende Erledigungen ohne Versand.
2. Lass ein ausgewähltes Kind die Aufgabe selbst abhaken. HA prüft alle 30 Sekunden bis zu 200 aktuelle Erledigungen. Ein Elternteil, das stellvertretend abhakt, löst für diesen Test keine passende Meldung aus.
3. Prüfe den Hinweis auf den aktivierten Handys. Gib in Yuvomi einmal frei und kontrolliere die einzelne Gutschrift. HA vergibt selbst keine Punkte.
4. Kontrolliere am nächsten Morgen, dass genau eine offene Aufgabe für heute vorhanden ist. Bei einer zweiten, absichtlich ausgelassenen Aufgabe sollte nur das Datum vorgerückt sein.

#### Beide Nachrichtenwege testen

Die HA-Schalter steuern die **Freigabeanfragen an die Eltern**. Die **Rückmeldung an das Kind** kommt unabhängig davon als Yuvomi-Kommentar mit @Erwähnung. Auf dem Kindergerät müssen Mitteilungen von Yuvomi und Benachrichtigungen für Erwähnungen erlaubt sein. Die HA-App ist dort nicht erforderlich.

Gib eine neue Testaufgabe mit einem kurzen Hinweis zur Nachbesserung zurück. Prüfe auf dem Kindergerät den Kommentar und die Push-Nachricht. Lass das Kind die Aufgabe nach der Korrektur erneut abhaken. Gib die Punkte einmal frei und prüfe die Bestätigung mit Aufgabentitel und Punktzahl. Falls der Push fehlt, kontrolliere zuerst den Punkteverlauf und den eindeutigen Anzeigenamen des Kindes.

[Beispielnachrichten ansehen](README.md#push-benachrichtigungen-für-eltern-und-kinder)

### Wenn etwas fehlt

| Beobachtung | Zuerst prüfen |
| --- | --- |
| Verbindung scheitert | Erreichbarkeit aus HA, HTTPS-Zertifikat, Basisadresse und Aufgabenrechte des Tokens. |
| Kein Gerät auswählbar | Companion App mit dem richtigen HA-Server verbinden, Benachrichtigungen erlauben und Optionen erneut öffnen. |
| Kein Push | Kontonummer, Erstellerkonto, Auswahl der Kinder und Geräteschalter prüfen. Erforderlich sind eine gesperrte erledigte Aufgabe, eine gültige Punkteangabe in der Notiz und 0 native Punkte. Die Nachricht kann sich mit einer schnellen Freigabe überschneiden. |
| Morgens keine neue Aufgabe | Kontonummer, Ersteller, Notizanfang, Datum und doppelte Titel derselben Gruppe prüfen. HA prüft den Tageswechsel ab 02:00 Uhr in Europe/Berlin im Viertelstundentakt. Nach einem erfolgreichen Tageslauf wartet es bis zum nächsten Tag. Suche im HA-Protokoll nach `ff_rollover`. |
| Falsches Elternkonto verwendet | Verwende für neue Aufgaben das Konto des Tokens. Der zweite Handyplatz ist kein zweites Erstellerkonto. |

---

## English

[Project overview](https://github.com/flybysun/yuvomi-family-approvals/blob/main/PROJEKT.md#english) · [Family Approvals](https://github.com/flybysun/yuvomi-family-approvals/blob/main/README.md#english) · [Quick Reload](https://github.com/flybysun/yuvomi-quick-reload/blob/main/README.md#english) · [HA package and file reference](https://github.com/flybysun/yuvomi-ha-daily-tasks-reload/blob/main/README.md#english)

Version 2.4.0 has two configurable phone slots. Daily resets and notifications have been tested with simulated data. A live Home Assistant test is still pending. Both the personalized and public versions use `ff_rollover`. Install only one at a time. Back up before switching, then reassign phones and switches and check any automations that use them.

**No source edits are required.** After copying the integration, configure it in two Home Assistant dialogs. Daily Tasks Reload works without a phone. German labels below match the module’s interface.

**Custom names, notification text or updates?** The [file guide with examples](https://github.com/flybysun/yuvomi-ha-daily-tasks-reload/blob/main/README.md#which-files-do-i-need-to-edit) shows exactly which lines to change locally. For normal setup, use the two dialogs below. No HACS, GitHub URL in HA or Quick Reload module is required.

### 1. Prepare Yuvomi

- Install and enable [Family Approvals](https://github.com/flybysun/yuvomi-family-approvals/blob/main/README.md#english). Verify that each child has the **Kind** role.
- Choose **one parent account** to create optional tasks and tasks that should trigger parent notifications. The integration supports one Yuvomi instance and one task creator. Both parents can receive alerts.
- Sign into that account and open **Freigaben → Einstellungen und Notizvorlage**. Copy the number beside **Yuvomi-Kontonummer für den HA-Tageswechsel**. This identifies the parent in Yuvomi. A child ID, HA username or phone number will not work.
- In the same account, create a dedicated Yuvomi API token with permission to **read and write tasks**. Keep it private and enter it only in the setup dialog.

### 2. Install the files in Home Assistant

1. Back up Home Assistant and Yuvomi. Open [ff_rollover-2.4.0.zip](https://github.com/flybysun/yuvomi-ha-daily-tasks-reload/blob/main/ff_rollover-2.4.0.zip), click Download and extract the archive. If you downloaded the whole repository, extract the ZIP inside it too.
2. Copy the complete `custom_components/ff_rollover` folder, including `translations`, into `custom_components` in your HA configuration directory. Verify that `custom_components/ff_rollover/manifest.json` exists there. Depending on how you access HAOS, the full path may be `/config/custom_components/ff_rollover/manifest.json` or `/homeassistant/custom_components/ff_rollover/manifest.json`.
3. Restart **Home Assistant Core**. Go to **Settings → Devices & services → Add integration** and search for **Familienfreigaben – Tageswechsel**.

### 3. Connect Yuvomi in the first dialog

| Field | Value |
| --- | --- |
| Yuvomi-Adresse | A base URL that HA can reach over HTTPS with a valid certificate, such as `https://family.example.org`. Omit paths like `/tasks` or `/api/v1`. |
| Yuvomi-API-Token | Paste only the token value from step 1. |

Saving may immediately move eligible overdue optional tasks from older series to today. **Nightly task creation still requires the account number.**

### 4. Configure the second dialog

Open **Settings → Devices & services → Familienfreigaben – Tageswechsel**. Click the gear next to **Yuvomi**.

| Field | What to select |
| --- | --- |
| Yuvomi-Kontonummer | Enter the number from step 1. It must match both the token owner and task creator. Zero disables task recreation and parent notifications. |
| Kinder für Push | Select children whose completions should trigger alerts. This filter does not assign tasks. |
| Elternteil 1 | Choose the first phone’s `mobile_app_` service. |
| Elternteil 2 | Choose a different phone service or leave it at `—`. Each service can be selected once. |

**Daily Tasks Reload only?** Enter the account number, leave the child list empty and both devices at `—`. For one phone, select at least one child and the first service. You can add the other phone later.

Connect the Home Assistant Companion app on each phone to this server and allow notifications. Under **Entities**, configured phones have separate switches named **Freigaben Push Elternteil 1** and **Freigaben Push Elternteil 2**. Both default to on. Anyone with access to both switches can change both. Lock screen previews may show the child’s name, task title and points.

### 5. Create an optional chore

Using the account from step 1, open **Freigaben → + Aufgabe**. Choose a unique title, today’s due date, the children, one point and **Freiwillige Aufgabe**. For a shared chore, leave **Jeder muss die Aufgabe erledigen** off. Optional tasks worth points automatically require approval.

The form generates the note. For one point, check that it starts with these exact lines. Keep them in German.

```text
🎯 **Freiwillig**
🌙 **Täglich um 02:00**
⭐ **1 Punkt**
```

Keep the first two lines at the very top. Set native points to 0, lock editing and use the same start and due date. Avoid a Yuvomi repeat schedule, fixed time, rotation, subtasks, documents, synchronization, reminders or countdown. The integration groups tasks by title and assignees. Use distinct titles such as “Set the breakfast table” and “Set the dinner table” for the same children.

### 6. Verify the setup

1. Wait about a minute. The first successful check per phone records existing completions without sending alerts.
2. Have a selected child check off the chore personally. A parent acting on their behalf will not trigger this test. HA checks up to 200 recent completions every 30 seconds.
3. Check all enabled phones. Approve once in Yuvomi and verify a single credit. HA never awards points itself.
4. The next morning, look for exactly one open task due today. For a second task deliberately left undone, only the date should have advanced.

#### Test both notification channels

The HA switches control **requests to parents**. **Feedback to children** comes separately through a Yuvomi comment with an @mention. Allow Yuvomi notifications on the child’s device and enable mention alerts in Yuvomi. Children do not need the HA app.

Return a fresh test task with a short request for changes. Verify the comment and push notification on the child’s device. After the child corrects the issue and checks it off again, approve once. Check that the confirmation includes the title and points. If the notification is missing, check the points history and verify that the child’s display name is unique.

[See example notifications](README.md#push-notifications-for-parents-and-children)

### Troubleshooting

| Symptom | What to check |
| --- | --- |
| Connection fails | Check reachability from HA, the HTTPS certificate, base URL and token permissions for tasks. |
| No phones listed | Connect the Companion app to the correct HA server, allow notifications and reopen options. |
| No parent alert | Check account number, creator, selected children and phone switches. The completed task must be locked with a valid points line in the note and zero native points. An alert can arrive after a quick approval. |
| No new task in the morning | Check account number, creator, first note lines, date and duplicate titles for the same assignees. HA checks every 15 minutes from 02:00 Europe/Berlin until one daily run succeeds, then waits until the next day. Search HA logs for `ff_rollover`. |
| Wrong parent created the task | Create future tasks with the token owner’s account. The second phone slot adds a recipient only. |

[Zurück zum deutschen Text](#deutsch) ↑
