# Familienfreigaben für Yuvomi

**Familienaufgaben mit Yuvomi** · [Projektübersicht](https://github.com/flybysun/yuvomi-familienfreigaben/blob/main/PROJEKT.md) · [Tageswechsel und Eltern-Push einrichten](https://github.com/flybysun/yuvomi-familienfreigaben/blob/main/TAGESWECHSEL.md)

**Drei Kinder sehen „Tisch decken“. Eines übernimmt die Aufgabe. Wer bekommt die Punkte?**

Mit Familienfreigaben erhält genau das Kind die Punkte, das den Tisch gedeckt hat. Es hakt die Aufgabe in Yuvomi ab, du prüfst das Ergebnis und gibst die Punkte frei. Fehlen noch die Gläser, schickst du die Aufgabe mit einem kurzen Hinweis zurück. Die gesammelten Punkte können die Kinder für eure Prämien in Yuvomi einlösen.

## Welche Aufgabe passt zu euch?

| Beispiel | So richtest du es ein | Was passiert? |
| --- | --- | --- |
| Tisch decken | Mehrere Kinder auswählen, 2 Punkte, „Jeder muss die Aufgabe erledigen“ aus | Ein Kind übernimmt. Nur dieses Kind erhält nach der Freigabe 2 Punkte. |
| Zimmer aufräumen | 3 Punkte, „Jeder muss die Aufgabe erledigen“ an | Jedes Kind erhält eine eigene Aufgabe und kann unabhängig von den anderen fertig werden. |
| Schulranzen packen | 0 Punkte, „Freigabe erforderlich“ an | Du kannst die Erledigung bestätigen oder um Nachbesserung bitten. Das Punktekonto bleibt unverändert. |
| Blumen gießen | Ein Kind, 1 Punkt, Freigabe aus | Yuvomi vergibt den Punkt direkt beim Abhaken. |
| Freiwillig die Küche fegen | „Freiwillige Aufgabe“ an, 2 Punkte | Wer möchte, hilft heute mit. Morgen gibt es eine neue Gelegenheit. Dafür ist der separate HA-Tageswechsel erforderlich. |

## In fünf Minuten ausprobieren

1. Öffne als Admin **Freigaben → + Aufgabe**. Wähle zwei Familienmitglieder mit der Rolle **Kind** aus.
2. Gib „Tisch decken“ und **2 Punkte** ein. Lass „Jeder muss die Aufgabe erledigen“ und „Freiwillige Aufgabe“ ausgeschaltet. Bei gemeinsamen Punkteaufgaben ist die Freigabe automatisch aktiv.
3. Ein Kind hakt die Aufgabe im normalen Aufgabenbereich ab. Bis zur Freigabe bleiben die Punkte offen.
4. Öffne **Freigaben → Zur Prüfung**. Gib die Punkte frei oder sende die Aufgabe mit einem Kommentar zurück. Kinder finden Rückmeldungen auch in der Kachel **Rückmeldungen**.
5. Prüfe unter **Belohnungen → Punkte → Verlauf**, ob die Gutschrift beim richtigen Kind angekommen ist.

**Tipp:** Unter **Hinweise** findest du Erledigungen, die das Modul nicht eindeutig zuordnen kann. Prüfe vor einer manuellen Gutschrift immer den Punkteverlauf.

## Push-Benachrichtigungen für Eltern und Kinder

| Wann? | Wer bekommt die Nachricht? | Beispiel |
| --- | --- | --- |
| Ein Kind hakt eine Punkteaufgabe mit Freigabe ab | Eltern über die Home Assistant Companion App | „Alex hat ‚Tisch decken‘ erledigt. Bitte 2 Punkte prüfen.“ |
| Ein Elternteil gibt die Aufgabe zur Nachbesserung zurück | Das Kind über eine Erwähnung in Yuvomi | „@Alex, bitte nachbessern. Die Gläser fehlen noch.“ |
| Ein Elternteil gibt die Punkte frei | Das Kind über eine Erwähnung in Yuvomi | „@Alex, du hast für ‚Tisch decken‘ 2 Punkte verdient! ⭐“ |

**Für Eltern** prüft die HA-Integration neue Erledigungen der ausgewählten Kinder. Öffne die Anfrage, um die Aufgabe in Yuvomi zu prüfen. Jedes der beiden Handys hat einen eigenen Push-Schalter. Bei einer Prüfung ohne Punkte versendet die Integration keine Anfrage.

**Für Kinder** schreibt das Modul Familienfreigaben einen Aufgabenkommentar mit persönlicher @Erwähnung. Damit daraus eine Push-Nachricht wird, müssen Yuvomi-Benachrichtigungen für Erwähnungen und die Mitteilungen auf dem Gerät erlaubt sein. Die Kinder brauchen dafür keine HA-App. Hinweise zur Nachbesserung finden sie auch unter **Rückmeldungen**.

**Keine Nachricht trotz Gutschrift?** Prüfe zuerst den Punkteverlauf. Die Buchung bleibt gültig, auch wenn der Kommentar oder die Push-Zustellung fehlschlägt. Bei mehrdeutigem Anzeigenamen kann der Punktekommentar ausbleiben. Bitte keine zweite Gutschrift auslösen.

## Bestehende Aufgaben verwenden

Am einfachsten legst du neue Aufgaben direkt in **Freigaben** an. Das Modul schreibt die passende Notiz für dich. Für eine vorhandene Aufgabe sperrst du die Bearbeitung, setzt das normale Yuvomi-Punktefeld auf **0** und ergänzt genau eine eigene Zeile in der Notiz.

| Gewünschte Prüfung | Zeile zum Kopieren |
| --- | --- |
| Mit einem Punkt | `⭐ **1 Punkt**` |
| Mit 2 bis 99 Punkten | `⭐ **2 Punkte**` |
| Ohne Punkte | `🔍 **Freigabe**` |

Das Punktefeld bleibt bei diesen Prüfaufgaben auf 0, damit Yuvomi beim Abhaken keine Punkte vorab vergibt. Erst die Freigabe bucht die Punkte als Bonus. Eine Notiz allein erzeugt keine separaten Aufgaben pro Kind.

## Was funktioniert ohne Home Assistant?

**Im Yuvomi-Modul 2.3.0 enthalten** sind Aufgabenerstellung, getrennte Aufgaben pro Kind, Freigaben, Rückmeldungen und Punktebuchungen. Wer nur diese Funktionen braucht, kann direkt loslegen.

**Zwei Zusatzfunktionen benötigen eine separate Home-Assistant-Integration.** Du findest das [Installationspaket für den Tageswechsel und Eltern-Push](https://github.com/flybysun/yuvomi-ha-tageswechsel) im eigenen Repository. Die [Schritt-für-Schritt-Anleitung](TAGESWECHSEL.md) erklärt, wie du die Geräte zuordnest.

- **Freiwillige Tagesaufgaben** verschwinden nach dem Abhaken aus der offenen Liste. Ab 02:00 Uhr (Europe/Berlin) legt die Integration die nächste Aufgabe an. Offene Aufgaben werden auf heute verschoben. Ausgelassene Tage bringen keine Punkte. Ohne die Integration bleibt die automatische Neuanlage aus.
- **Push für Eltern** informiert bis zu zwei Handys über passende Erledigungen mit Punkten. Jedes Gerät hat einen eigenen Schalter. Die Freigabe erfolgt weiterhin in Yuvomi.

## Installation und Updates

1. Als Administrator die Modulinstallation im Yuvomi-Server freischalten. Im Home-Assistant-Add-on heißt der Schalter **Module über die Weboberfläche installieren**. Bei einer eigenen Serverinstallation setze `MODULES_ALLOW_WEB_INSTALL=true`. Starte Yuvomi neu.
2. Öffne **Einstellungen → Eigenes Modul hinzufügen → Von GitHub** und füge diese Adresse ein.

   `https://github.com/flybysun/yuvomi-familienfreigaben`

3. Klicke auf **Installieren**. Prüfe das Modul unter **Aktive Module**, aktiviere es und kontrolliere die Berechtigungen der Familienmitglieder.

**Schon von Hand installiert?** Sichere zuerst den Ordner `modules/familienfreigaben` und verschiebe ihn aus dem Modulverzeichnis. Yuvomi überschreibt manuell kopierte Ordner nicht.

**Für ein Update** dieselbe Adresse erneut installieren, den Versionswechsel prüfen und das Modul wieder aktivieren. Installiere nur Code, dem du vertraust. [Yuvomis Anleitung für eigene Module](https://github.com/ulsklyc/yuvomi/blob/main/MODULES.md) erklärt die Berechtigungen und die Installation per ZIP.

Falls die Aufgabenliste auf dem Handy nach einer Freigabe noch den alten Stand zeigt, hilft das separate Modul [Neu laden](https://github.com/flybysun/yuvomi-neu-laden).
