# Tageswechsel und Eltern-Push einrichten

[Zur Projektübersicht](PROJEKT.md) · [Familienfreigaben](README.md) · [Neu laden](https://github.com/flybysun/yuvomi-neu-laden)

Diese Anleitung gilt für die **neutrale Variante 2.4.0** mit zwei frei belegbaren Handyplätzen. Das [öffentliche HA-Repository](https://github.com/flybysun/yuvomi-ha-tageswechsel) enthält das Installationspaket. Die neutrale Variante wurde noch nicht in einem laufenden Home Assistant getestet.

**Du musst keine Namen, IDs oder Tokens in den Quellcode schreiben.** Nach dem Kopieren der Integration erledigst du die Einrichtung über zwei Dialoge in Home Assistant. Für den Tageswechsel brauchst du kein Handy.

## 1. In Yuvomi vorbereiten

- Installiere und aktiviere [Familienfreigaben](README.md). Prüfe, dass die Kinder als Kinder geführt werden.
- Entscheide dich für **ein Elternkonto**, mit dem ihr die freiwilligen Aufgaben und Aufgaben für den Eltern-Push anlegt. Die Integration verwaltet eine Yuvomi-Instanz und ein Erstellerkonto. Beide Eltern können Benachrichtigungen empfangen.
- Melde dich mit diesem Konto an. Öffne **Freigaben → Einstellungen und Notizvorlage** und notiere die Zahl neben **Yuvomi-Kontonummer für den HA-Tageswechsel**. Sie bezeichnet das Elternkonto in Yuvomi. Kinder-ID, HA-Benutzer und Handynummer gehören hier nicht hinein.
- Erstelle mit demselben Konto in der API-Token-Verwaltung von Yuvomi einen eigenen Token mit **Aufgaben lesen und schreiben**. Bewahre ihn privat auf. Gib ihn nur im Einrichtungsdialog ein.

## 2. Dateien in Home Assistant installieren

1. Sichere Home Assistant und Yuvomi. Öffne [ff_rollover-2.4.0.zip](https://github.com/flybysun/yuvomi-ha-tageswechsel/blob/main/ff_rollover-2.4.0.zip), lade die Datei über den Download-Button herunter und entpacke sie.
2. Kopiere den kompletten Ordner `custom_components/ff_rollover` einschließlich `translations` in den Ordner `custom_components` deiner HA-Konfiguration. Vom Konfigurationsordner aus muss die Datei unter `custom_components/ff_rollover/manifest.json` liegen. In HAOS ist das je nach Zugriff etwa `/config/custom_components/ff_rollover/manifest.json` oder `/homeassistant/custom_components/ff_rollover/manifest.json`.
3. Starte **Home Assistant Core** neu. Öffne **Einstellungen → Geräte & Dienste → Integration hinzufügen** und suche nach **Familienfreigaben – Tageswechsel**.

> Die neutrale und die personalisierte Variante verwenden beide `ff_rollover`. Installiere sie nicht parallel. Bei einem Wechsel zuerst sichern und anschließend Handys, Schalter und darauf aufbauende Automationen neu prüfen.

## 3. Erster Dialog · Yuvomi verbinden

| Feld | Was gehört hinein? |
| --- | --- |
| Yuvomi-Adresse | Die von HA erreichbare HTTPS-Basisadresse mit gültigem Zertifikat, z. B. `https://familie.example.org`. Ohne `/tasks`, `/api/v1` oder andere Pfade. |
| Yuvomi-API-Token | Der eigene Token aus Schritt 1. Nur den Wert einfügen. |

Nach dem Speichern kann HA passende überfällige freiwillige Altserien sofort auf heute verschieben. **Für die nächtliche Neuanlage fehlt jetzt noch die Kontonummer.**

## 4. Zweiter Dialog · Zahnrad neben dem Dienst Yuvomi

Gehe zu **Einstellungen → Geräte & Dienste → Familienfreigaben – Tageswechsel** und öffne das Zahnrad am Eintrag **Yuvomi**.

| Feld | Beispiel für einen Haushalt | Bedeutung |
| --- | --- | --- |
| Yuvomi-Kontonummer | Eigene Zahl aus Schritt 1 | Muss zum Token und zum Ersteller der Aufgaben passen. Bei 0 sind Neuanlage und Eltern-Push aus. |
| Kinder für Push | Nur die gewünschten Kinder auswählen | Diese Auswahl filtert Benachrichtigungen. Sie weist keine Aufgaben zu. |
| Elternteil 1 | Erster Dienst mit `mobile_app_` | Empfänger für Hinweise. |
| Elternteil 2 | Anderer Handydienst oder `—` | Optional. Derselbe Dienst kann nicht zweimal ausgewählt werden. |

**Nur Tageswechsel?** Trage die Kontonummer ein, lasse die Kinderliste leer und beide Geräte auf `—`. Für ein einzelnes Handy wähle mindestens ein Kind und nur den ersten Dienst. Das zweite Gerät kannst du später ergänzen.

Für Push muss die Home Assistant Companion App auf dem jeweiligen Handy mit diesem Server verbunden sein und Benachrichtigungen senden dürfen. Die Schalter **Freigaben Push Elternteil 1** und **Freigaben Push Elternteil 2** erscheinen für konfigurierte Geräte unter **Entitäten**. Sie sind anfangs eingeschaltet und lassen sich getrennt bedienen. Wer beide Schalter bedienen darf, kann beide ändern. Beachte die Vorschau auf dem Sperrbildschirm, da Name, Aufgabentitel und Punktzahl enthalten sind.

## 5. Freiwillige Aufgabe anlegen

Öffne mit dem Elternkonto aus Schritt 1 **Freigaben → + Aufgabe**. Wähle einen eindeutigen Titel, heute als Fälligkeit, die Kinder, einen Punkt und **Freiwillige Aufgabe**. Lass „Jeder muss die Aufgabe erledigen“ für eine gemeinsame Aufgabe aus. Die Freigabe ist bei freiwilligen Punkteaufgaben automatisch aktiv.

Der Dialog ergänzt die Notiz selbst. Zur Kontrolle sehen die ersten Zeilen bei einem Punkt so aus.

```text
🎯 **Freiwillig**
🌙 **Täglich um 02:00**
⭐ **1 Punkt**
```

Die ersten beiden Zeilen müssen ganz oben stehen. Das native Punktefeld bleibt auf 0, die Bearbeitung gesperrt und Startdatum und Fälligkeit gleich. Verwende keine zusätzliche Yuvomi-Serie, feste Uhrzeit, Rotation, Unteraufgaben, Dokumente, Synchronisierung, Erinnerungen oder Countdown. Unterscheide gleich zugewiesene Aufgaben durch eigene Titel wie „Tisch decken morgens“ und „Tisch decken abends“. Die Integration gruppiert nach Titel und zugewiesenen Personen.

## 6. Funktion prüfen

1. Warte nach der Einrichtung etwa eine Minute. Der erste erfolgreiche Abruf pro Handy erfasst bestehende Erledigungen ohne Versand.
2. Lass ein ausgewähltes Kind die Aufgabe selbst abhaken. HA prüft alle 30 Sekunden bis zu 200 aktuelle Erledigungen. Ein Elternteil, das stellvertretend abhakt, löst für diesen Test keine passende Meldung aus.
3. Prüfe den Hinweis auf den aktivierten Handys. Gib in Yuvomi einmal frei und kontrolliere die einzelne Gutschrift. HA vergibt selbst keine Punkte.
4. Kontrolliere am nächsten Morgen, dass genau eine offene Aufgabe für heute vorhanden ist. Bei einer zweiten, absichtlich ausgelassenen Aufgabe sollte nur das Datum vorgerückt sein.

### Beide Nachrichtenwege testen

Die HA-Schalter steuern die **Freigabeanfragen an die Eltern**. Die **Rückmeldung an das Kind** kommt unabhängig davon als Yuvomi-Kommentar mit @Erwähnung. Auf dem Kindergerät müssen Mitteilungen von Yuvomi und Benachrichtigungen für Erwähnungen erlaubt sein. Die HA-App ist dort nicht erforderlich.

Gib eine neue Testaufgabe mit einem kurzen Hinweis zur Nachbesserung zurück. Prüfe auf dem Kindergerät den Kommentar und die Push-Nachricht. Lass das Kind die Aufgabe nach der Korrektur erneut abhaken. Gib die Punkte einmal frei und prüfe die Bestätigung mit Aufgabentitel und Punktzahl. Falls der Push fehlt, kontrolliere zuerst den Punkteverlauf und den eindeutigen Anzeigenamen des Kindes.

[Beispielnachrichten ansehen](README.md#push-benachrichtigungen-für-eltern-und-kinder)

## Wenn etwas fehlt

| Beobachtung | Zuerst prüfen |
| --- | --- |
| Verbindung scheitert | Erreichbarkeit aus HA, HTTPS-Zertifikat, Basisadresse und Aufgabenrechte des Tokens. |
| Kein Gerät auswählbar | Companion App mit dem richtigen HA-Server verbinden, Benachrichtigungen erlauben und Optionen erneut öffnen. |
| Kein Push | Kontonummer, Erstellerkonto, Auswahl der Kinder und Geräteschalter prüfen. Erforderlich sind eine gesperrte erledigte Aufgabe, eine gültige Punkteangabe in der Notiz und 0 native Punkte. Die Nachricht kann sich mit einer schnellen Freigabe überschneiden. |
| Morgens keine neue Aufgabe | Kontonummer, Ersteller, Notizanfang, Datum und doppelte Titel derselben Gruppe prüfen. HA prüft den Tageswechsel ab 02:00 Uhr in Europe/Berlin im Viertelstundentakt. Nach einem erfolgreichen Tageslauf wartet es bis zum nächsten Tag. Suche im HA-Protokoll nach `ff_rollover`. |
| Falsches Elternkonto verwendet | Verwende für neue Aufgaben das Konto des Tokens. Der zweite Handyplatz ist kein zweites Erstellerkonto. |
