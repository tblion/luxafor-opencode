# OpenCode Luxafor Orb

**Sprachen:** [English](README.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [Español](README.es.md) · Deutsch

Die englische und französische Fassung sind die Referenzen; die russische, spanische und deutsche Fassung folgen ihnen.

Dieses OpenCode-Plugin verwendet einen **Luxafor Orb USB**, um den Status lokaler OpenCode-Sitzungen anzuzeigen. Derselbe Status erscheint in der Terminaloberfläche (TUI) und in OpenCode Desktop.

> **Experimentell:** getestet mit OpenCode 2.7.0 und einem Orb unter macOS. Unter Windows 11 ARM64 wurden CLI- und Abhängigkeitsinstallation validiert; alle 33 automatisierten Tests liefen erfolgreich und das native HID-Modul wurde geladen. Ein Orb war nicht mit Windows verbunden, daher ist die USB-Steuerung unter Windows noch nicht geprüft. Linux ist nicht validiert. Das npm-Paket ist vorbereitet, aber noch nicht veröffentlicht.

## Funktionen

Eine Farbe fasst die Sitzungen zusammen, die vom lokalen OpenCode-Dienst verwaltet werden:

| Status | Standardfarbe | Bedingung |
|---|---|---|
| `attention` | Rot `#ff0000` | Eine Berechtigungsanfrage oder ein Formular wartet auf eine Antwort. |
| `working` | Orange `#ff8000` | Mindestens eine Sitzung ist aktiv. |
| `idle` | Grün `#00ff00` | Es liegt kein Status mit höherer Priorität vor. |

Die Standardpriorität lautet `attention`, dann `working`, dann `idle`. Farben, Priorität und Helligkeit lassen sich konfigurieren. Die Oberfläche zeigt eine Farbe erst an, wenn der USB-Befehl angenommen wurde; bei einem Fehler oder ausbleibender Bestätigung zeigt sie **Nicht verfügbar**. Ein angenommener Befehl beweist nicht, dass der Orb sichtbar die Farbe gewechselt hat.

Das Plugin aktualisiert den Status alle zwei Sekunden und versucht es erneut, wenn der Orb fehlt. Bei einem Fehler wird die erste Diensterkennung nach fünf Sekunden wiederholt. Sind erforderliche Sitzungsdaten nicht verfügbar, meldet das Plugin einen Fehler, statt einen Status zu erraten.

Nach einer durchgehenden Stunde im Status `idle` schaltet das Plugin den Orb aus. Die Oberfläche zeigt dann **Inaktiv — LED aus**. Sobald eine Sitzung oder Anfrage fortgesetzt wird, wird die entsprechende Farbe wiederhergestellt. Eine Nichtverfügbarkeit des Dienstes pausiert den Timer.

## Umfang und Einschränkungen

- **Hardware:** Luxafor Orb USB HID mit Hersteller-ID `04d8`, Produkt-ID `f372` und einem Produktnamen, der `LUXAFOR ORB` enthält. Es wird das erste passende Gerät ausgewählt.
- **Sitzungen und gleichzeitige Nutzung:** Sitzungen und Anfragen werden innerhalb eines gemeinsam genutzten lokalen OpenCode-Dienstes zusammengefasst. CLI und Desktop können gleichzeitig verwendet werden, wenn beide mit demselben Dienst verbunden sind. Getrennte Dienste und `--standalone`-Sitzungen werden nicht zusammengeführt; der Betrieb eines Orbs mit mehreren getrennten Diensten ist nicht garantiert.
- **API:** Die Slot-Erkennung verwendet eine OpenCode-Diagnoseroute, die sich ändern kann. Die Kompatibilität mit anderen OpenCode-Versionen ist nicht garantiert; die OpenCode-Abhängigkeiten sind auf Version 2.7.0 festgelegt.
- **Desktop:** Die GUI verwendet die experimentelle Desktop-Plugin-API von OpenCode und fordert die Berechtigung `server-rpc` an. Desktop kann um Zustimmung bitten.
- **HID:** Der feste Farbbefehl folgt der [Luxafor-Flag-HID-Referenz](https://luxafor.com/help/developers/luxafor-flaghid-reference/). Der während der Entwicklung verwendete Orb hat den Befehl unter macOS angenommen; andere Modelle und Plattformen sind nicht geprüft.

## Voraussetzungen

1. OpenCode **2.7.0** mit verfügbarem gemeinsam genutztem lokalem Dienst.
2. Node.js und npm. Die Entwicklungstests wurden mit Node.js 22 unter macOS ausgeführt; eine Mindestversion für das gesamte Projekt wurde nicht festgelegt.
3. Ein per USB angeschlossener Luxafor Orb.
4. HID-Zugriffsrechte. `node-hid` enthält native Komponenten; verfügbare Binärdateien, Architektur und Build-Werkzeuge hängen von der Plattform ab.

### Hinweise zu Plattformen

- **macOS:** Ein Orb wurde erkannt und hat einen USB-Befehl angenommen. Prüfe jede Farbe zusätzlich visuell.
- **Windows 11 ARM64:** CLI- und Abhängigkeitsinstallation sowie alle 33 automatisierten Tests wurden validiert; das native HID-Modul wurde geladen. Da kein Orb verbunden war, sind Hardwarezugriff und Farbwechsel noch nicht getestet. Verwende in PowerShell `npm.cmd`, falls die Ausführungsrichtlinie `npm.ps1` blockiert.
- **Linux:** Unterstützung ist vorgesehen, aber nicht getestet. Der unprivilegierte Zugriff auf `hidraw` kann eine passende udev-Regel für VID/PID und Distribution erfordern. Prüfe die Geräterechte; starte OpenCode nicht als Administrator, um sie zu umgehen.

## Installation über npm

### 1. npm-Paket zu OpenCode hinzufügen

Füge nach der Veröffentlichung dieser Version den Paketnamen zum vorhandenen `plugins`-Array in deiner globalen `opencode.jsonc` hinzu. OpenCode löst das Paket und seine Abhängigkeiten über npm auf:

Ersetze nicht die übrige Konfiguration. Das Paket enthält eine native USB-Abhängigkeit; die Installation benötigt daher Zugriff auf die npm-Registry sowie plattformkompatible `node-hid`-Binärdateien oder Build-Werkzeuge.

```jsonc
{
  "plugins": [
    {
      "package": "opencode-luxafor-orb",
      "options": {
        "enabled": true
      }
    }
  ]
}
```

Ein Eintrag lädt Server-, TUI- und Desktop-Teil. Bei der ersten Aktivierung kann Desktop um die Berechtigung `server-rpc` bitten.

OpenCode kann nach einer Konfigurationsänderung neu laden. Schließe vorher ausstehende Berechtigungsanfragen und Formulare ab. Verwende bei Bedarf `/reload` in der TUI oder **Neu laden** beim Plugin in Desktop.

### 2. Funktion prüfen

Schließe den Orb an und öffne eine Sitzung in der TUI oder Desktop. Suche **Luxafor Orb** in der Seitenleiste. Starte eine Sitzung und prüfe, ob Status und physischer Orb übereinstimmen. Eine ausstehende Berechtigungsanfrage oder ein Formular hat standardmäßig Vorrang.

Bei Problemen siehe [Fehlerbehebung](#fehlerbehebung). Eine visuelle Prüfung und Tests auf jeder Plattform sind weiterhin erforderlich.

## Konfiguration

Lege die Optionen im Plugin-Eintrag fest. Vor der Veröffentlichung des npm-Pakets kannst du für die lokale Entwicklung weiterhin den absoluten Pfad zu diesem Repository unter `package` verwenden.

```jsonc
{
  "package": "opencode-luxafor-orb",
  "options": {
    "enabled": true,
    "brightness": 1,
    "colors": {
      "attention": "#ff0000",
      "working": "#ff8000",
      "idle": "#00ff00"
    },
    "priority": ["attention", "working", "idle"],
    "shutdown": "off"
  }
}
```

| Option | Standardwert | Beschreibung |
|---|---:|---|
| `enabled` | `true` | Mit `false` wird die Orb-Steuerung deaktiviert. |
| `brightness` | `1` | RGB-Komponentenfaktor von einschließlich `0` bis `1`. |
| `colors.attention` | `#ff0000` | Farbe für eine wartende Anfrage. |
| `colors.working` | `#ff8000` | Farbe für eine aktive Sitzung. |
| `colors.idle` | `#00ff00` | Farbe, wenn kein Status mit höherer Priorität vorliegt. |
| `priority` | `["attention", "working", "idle"]` | Muss jeden der drei Status genau einmal enthalten, von höchster bis niedrigster Priorität. `idle` ist immer ein Kandidat; steht es an erster Stelle, verdeckt es die anderen Status. |
| `shutdown` | `"off"` | `"off"` fordert beim Aufräumen das Ausschalten an; `"keep"` lässt die letzte Farbe bestehen. Bei erzwungenem Prozessende kann das Aufräumen ausbleiben. |

Farben müssen das Format `#RRGGBB` verwenden. Nicht angegebene Optionen nutzen ihre Standardwerte. Ist eine Option ungültig, protokolliert das Plugin einen Fehler und verwendet die vollständige Standardkonfiguration.

## Fehlerbehebung

### Status „Nicht verfügbar“ oder kein Licht

1. Prüfe die USB-Verbindung, ob das Gerät ein Orb ist und ob kein anderes Programm darauf zugreift.
2. Prüfe den Plugin-Pfad und ob `node-hid` im Projektordner installiert ist.
3. Verwende den gemeinsam genutzten lokalen OpenCode-Dienst, keinen entfernten oder eigenständigen Server.
4. Prüfe die OpenCode-Protokolle, häufig unter `~/.local/share/opencode/log/` auf macOS und Linux. Suche nach `luxafor-orb`; der Speicherort hängt von Plattform und Konfiguration ab.
5. Prüfe unter Linux HID-Rechte und udev-Regeln. Prüfe unter Windows, ob native Abhängigkeiten für deine Architektur installiert werden.

Entferne lokale Pfade, Gesprächsinhalte und Zugangsdaten, bevor du Protokolle teilst.

### Farben stimmen nicht

Prüfe `colors`, `brightness` und `priority`, besonders wenn `idle` vor den anderen Status steht. Warte die nächste Aktualisierung ab und vergleiche die Oberfläche mit dem Orb. Eine HID-Antwort bestätigt den Schreibvorgang, nicht die sichtbare Farbe.

### Deaktivieren oder deinstallieren

Setze `enabled` auf `false` oder entferne den Plugin-Eintrag aus `plugins`, um die Orb-Steuerung zu deaktivieren. Zum Deinstallieren entferne den Eintrag und lösche danach die referenzierte Projektkopie. Lösche keinen Ordner, den eine andere Installation noch verwendet.

## Entwicklung

Führe nach der Installation der Abhängigkeiten die Tests aus:

```sh
npm test
```

Die `node:test`-Tests decken Statusaggregation, Konfiguration, simulierte HID-Befehle, Lebenszyklus und Statusanzeige ab. Sie belegen weder Hardware- noch plattformübergreifende Kompatibilität.

| Pfad | Zuständigkeit |
|---|---|
| `src/index.mjs` | Plugin-Start, Diensterkennung und RPC-Registrierung. |
| `src/controller.mjs` | Erfasst Sitzungs- und Anfragezustände. |
| `src/state.mjs` | Prüft Optionen und Prioritäten und konvertiert Farben. |
| `src/hid.mjs` | Erkennt und steuert den Orb über HID. |
| `src/runner.mjs`, `src/shared.mjs` | Aktualisierungsschleife und gemeinsamer Gerätelebenszyklus. |
| `src/rpc.mjs`, `src/tui-status.mjs`, `tui.tsx` | RPC-Vertrag und TUI-Statusanzeige. |
| `gui/` | Manifest und Oberfläche des OpenCode-Desktop-Plugins. |
| `test/` | Automatisierte Tests ohne Hardware. |

Das Plugin erkennt den lokalen Dienst über `@opencode/client` und hält Authentifizierungsdaten im Arbeitsspeicher. Es liest Sitzungszustände, beantwortet aber keine Berechtigungsanfragen oder Formulare.
