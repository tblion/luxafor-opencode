# OpenCode Luxafor Orb

**Langues :** [English](README.md) · Français · [Русский](README.ru.md) · [Español](README.es.md) · [Deutsch](README.de.md)

Les versions anglaise et française font référence ; les versions russe, espagnole et allemande s’alignent sur elles.

Ce plugin OpenCode utilise un **Luxafor Orb USB** pour indiquer l’état des sessions OpenCode locales. Le même statut apparaît dans la TUI et dans OpenCode Desktop.

> **Expérimental :** testé avec OpenCode 2.7.0 et un Orb sur macOS. Sous Windows 11 ARM64, l’installation du CLI et des dépendances ainsi que les 33 tests automatisés ont réussi, et le module HID natif s’est chargé. Aucun Orb n’était connecté à Windows : le pilotage USB sous Windows reste donc à valider. Linux n’est pas validé. Le paquet npm est préparé, mais n’a pas encore été publié.

## Fonctionnement

Une couleur résume les sessions prises en charge par le service OpenCode local :

| État | Couleur par défaut | Condition |
|---|---|---|
| `attention` | Rouge `#ff0000` | Une demande de permission ou un formulaire attend une réponse. |
| `working` | Orange `#ff8000` | Au moins une session est active. |
| `idle` | Vert `#00ff00` | Aucun état plus prioritaire n’est présent. |

La priorité par défaut est `attention`, puis `working`, puis `idle`. Les couleurs, la priorité et la luminosité sont réglables. L’interface n’affiche une couleur qu’après acceptation de la commande USB ; elle indique **Indisponible** en cas d’erreur ou de perte de confirmation. Une commande acceptée ne prouve pas visuellement que l’Orb a changé de couleur.

Le plugin actualise l’état toutes les deux secondes et réessaie si l’Orb est absent. En cas d’échec, la découverte initiale du service est réessayée après cinq secondes. Si les données de session nécessaires ne sont pas disponibles, le plugin signale une erreur plutôt que de deviner.

Après une heure continue à l’état `idle`, le plugin éteint l’Orb. L’interface affiche alors **Inactif — LED éteinte**. Dès qu’une session ou une demande reprend, la couleur correspondante est rétablie. Une indisponibilité du service met le délai en pause.

## Périmètre et limites

- **Matériel :** Luxafor Orb USB HID avec l’identifiant fabricant `04d8`, l’identifiant produit `f372` et un nom contenant `LUXAFOR ORB`. Le premier périphérique correspondant est sélectionné.
- **Sessions et usage simultané :** les sessions et demandes sont agrégées au sein d’un seul service OpenCode local partagé. Le CLI et Desktop peuvent être utilisés ensemble s’ils se connectent à ce même service. Les services séparés et les sessions `--standalone` ne sont pas agrégés ; l’usage d’un Orb par plusieurs services séparés n’est pas garanti.
- **API :** l’énumération des emplacements utilise une route de diagnostic OpenCode susceptible d’évoluer. La compatibilité avec d’autres versions n’est pas garantie ; les dépendances OpenCode sont épinglées à 2.7.0.
- **Desktop :** l’interface utilise l’API GUI expérimentale d’OpenCode et demande la capacité `server-rpc`. Desktop peut demander votre autorisation.
- **HID :** la commande de couleur fixe suit la [référence HID Luxafor Flag](https://luxafor.com/help/developers/luxafor-flaghid-reference/). Une commande a été acceptée par l’Orb de développement sur macOS ; les autres modèles et plateformes ne sont pas vérifiés.

## Prérequis

1. OpenCode **2.7.0** avec son service local partagé disponible.
2. Node.js et npm. Les tests de développement ont été exécutés avec Node.js 22 sur macOS ; aucune version minimale de Node.js n’a été établie pour le projet complet.
3. Un Luxafor Orb connecté en USB.
4. Les droits d’accès HID. `node-hid` contient des composants natifs ; les binaires disponibles, l’architecture et les outils de compilation dépendent de la plateforme.

### Notes par plateforme

- **macOS :** un Orb a été détecté et a accepté une commande USB. Il est recommandé de vérifier visuellement chaque couleur.
- **Windows 11 ARM64 :** l’installation du CLI et des dépendances ainsi que les 33 tests automatisés ont été validés. Le module HID natif s’est chargé, mais aucun Orb n’était connecté ; l’accès matériel et les changements de couleur restent à tester. Dans PowerShell, utilisez `npm.cmd` si la stratégie d’exécution bloque `npm.ps1`.
- **Linux :** compatibilité visée, mais non testée. L’accès non privilégié à `hidraw` peut nécessiter une règle udev adaptée au VID/PID et à la distribution. Vérifiez les permissions de votre système ; ne lancez pas OpenCode en administrateur pour les contourner.

## Installation npm

### 1. Ajouter le paquet npm à OpenCode

Après la publication de cette version, ajoutez le nom du paquet au tableau `plugins` existant de votre fichier global `opencode.jsonc`. OpenCode résoudra le paquet et ses dépendances via npm :

Ne remplacez pas le reste de votre configuration. Le paquet inclut une dépendance USB native ; l’installation nécessite donc l’accès au registre npm ainsi que des binaires `node-hid` ou des outils de compilation compatibles avec la plateforme.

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

Une seule entrée charge les parties serveur, TUI et Desktop. Lors de la première activation, Desktop peut demander l’autorisation `server-rpc`.

OpenCode peut se recharger après un changement de configuration. Terminez d’abord toute demande de permission ou tout formulaire en attente. Dans la TUI, utilisez `/reload` si nécessaire ; dans Desktop, utilisez l’action **Recharger** du plugin.

### 2. Vérifier

Branchez l’Orb et ouvrez une session dans la TUI ou Desktop. Repérez **Luxafor Orb** dans la barre latérale. Démarrez une session et vérifiez que le statut et l’Orb physique correspondent. Par défaut, une demande de permission ou un formulaire en attente est prioritaire.

Consultez la section [Dépannage](#dépannage) en cas de problème. Une vérification visuelle et des essais sur chaque plateforme restent nécessaires.

## Configuration

Les options se placent dans l’entrée du plugin. Avant la publication du paquet npm, le développement local peut toujours utiliser le chemin absolu de ce dépôt dans `package`.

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

| Option | Valeur par défaut | Description |
|---|---:|---|
| `enabled` | `true` | `false` désactive le pilotage de l’Orb. |
| `brightness` | `1` | Multiplicateur des composantes RGB, de `0` à `1` inclus. |
| `colors.attention` | `#ff0000` | Couleur d’une demande en attente. |
| `colors.working` | `#ff8000` | Couleur d’une session active. |
| `colors.idle` | `#00ff00` | Couleur lorsqu’aucun état plus prioritaire n’est présent. |
| `priority` | `["attention", "working", "idle"]` | Doit contenir exactement une fois chacun des trois états, du plus au moins prioritaire. `idle` est toujours candidat ; le placer en premier masque les autres états. |
| `shutdown` | `"off"` | `"off"` demande l’extinction au nettoyage ; `"keep"` conserve la dernière couleur. Une fermeture forcée peut empêcher le nettoyage. |

Les couleurs doivent être au format `#RRGGBB`. Les options omises utilisent leurs valeurs par défaut. Si une option est invalide, le plugin journalise une erreur et reprend toute la configuration par défaut.

## Dépannage

### Statut « Indisponible » ou Orb éteint

1. Vérifiez le câble USB, que le périphérique est bien un Orb et qu’aucun autre programme ne l’utilise.
2. Vérifiez le chemin du plugin et l’installation de `node-hid` dans le dossier du projet.
3. Utilisez le service OpenCode local partagé, pas un serveur distant ou `--standalone`.
4. Consultez les journaux OpenCode, souvent dans `~/.local/share/opencode/log/` sous macOS et Linux. Recherchez `luxafor-orb` ; les emplacements varient selon le système et la configuration.
5. Sous Linux, vérifiez les permissions HID et les règles udev. Sous Windows, vérifiez que les dépendances natives s’installent pour votre architecture.

Avant de partager des journaux, retirez les chemins locaux, le contenu des conversations et les identifiants.

### Les couleurs ne correspondent pas

Vérifiez `colors`, `brightness` et `priority`, surtout si `idle` précède les autres états. Attendez l’actualisation suivante et comparez l’interface à l’Orb. Une réponse HID confirme l’écriture, pas la couleur visible.

### Désactiver ou désinstaller

Mettez `enabled` à `false` ou retirez l’entrée du tableau `plugins` pour désactiver le pilotage. Pour désinstaller, retirez l’entrée puis supprimez la copie du projet référencée. Ne supprimez pas un dossier encore utilisé par une autre installation.

## Développement

Après installation des dépendances, lancez les tests :

```sh
npm test
```

Les tests `node:test` couvrent l’agrégation des états, la configuration, les commandes HID simulées, le cycle de vie et la présentation du statut. Ils ne prouvent pas la compatibilité matérielle ou multiplateforme.

| Chemin | Rôle |
|---|---|
| `src/index.mjs` | Démarrage du plugin, découverte du service et enregistrement RPC. |
| `src/controller.mjs` | Collecte des états de session et des demandes. |
| `src/state.mjs` | Validation des options, priorités et conversion des couleurs. |
| `src/hid.mjs` | Détection et pilotage HID de l’Orb. |
| `src/runner.mjs`, `src/shared.mjs` | Boucle d’actualisation et cycle de vie partagé du périphérique. |
| `src/rpc.mjs`, `src/tui-status.mjs`, `tui.tsx` | Contrat RPC et indicateur TUI. |
| `gui/` | Manifeste et interface du plugin OpenCode Desktop. |
| `test/` | Tests automatisés sans matériel. |

Le plugin découvre le service local avec `@opencode/client` et conserve ses données d’authentification en mémoire. Il lit l’état des sessions, mais ne répond pas aux demandes de permission ni aux formulaires.
