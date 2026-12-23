# Familienfreigaben für Yuvomi · 2.3.0

Eltern können erledigte Aufgaben prüfen, zur Nachbesserung zurückgeben und Punkte gezielt dem Kind gutschreiben, das die Aufgabe erledigt hat.

## Installation

1. Sichere Yuvomi und die bisherigen Moduldateien. Verschiebe einen manuell installierten Ordner `familienfreigaben` aus dem Modulverzeichnis.
2. Aktiviere im Yuvomi-Add-on die Installation über die Weboberfläche und starte das Add-on neu.
3. Öffne in Yuvomi **Einstellungen → Eigenes Modul hinzufügen** und gib `https://github.com/flybysun/yuvomi-familienfreigaben` ein.
4. Prüfe das Modul, aktiviere es unter **Aktive Module** und kontrolliere die Berechtigungen. Nach jedem Ersetzen erneut aktivieren.

## Verwendung

Erstelle die erste Testaufgabe über **Freigaben → + Aufgabe**. Wähle das Kind, die Punkte und die Freigabe aus. Verwende für die manuelle Gutschrift keine zusätzlichen nativen Aufgabenpunkte. Prüfe nach der Freigabe im Punkteverlauf, ob genau eine Buchung beim richtigen Kind angekommen ist.

Der nächtliche Tageswechsel für freiwillige Aufgaben und die Push-Nachrichten an Eltern benötigen eine separate Home-Assistant-Integration. Die täglichen freiwilligen Aufgaben erst nach Einrichtung des Tageswechsels verwenden.
