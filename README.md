# OpenCode Luxafor Orb

Plugin OpenCode qui utilise un **Luxafor Orb USB** pour indiquer l'état des sessions et affiche le même état dans la barre latérale du terminal.

> **Statut du projet : expérimental.** Le plugin a été essayé avec OpenCode 2.7.0 et un Orb sur macOS. L'installation et le matériel n'ont pas encore été validés sur Windows ou Linux. Cette version du projet n'a pas encore été publiée sur npm.

## Ce que fait le plugin

Par défaut, une couleur unique résume les sessions du service OpenCode local :

| État | Couleur | Condition |
|---|---|---|
| `attention` | Rouge `#ff0000` | Au moins une demande de permission ou un formulaire attend une réponse. |
| `working` | Orange `#ff8000` | Au moins une session est active. |
| `idle` | Vert `#00ff00` | Aucun des états plus prioritaires n'est présent. |

La priorité par défaut est `attention`, puis `working`, puis `idle`. Les couleurs, leur priorité et la luminosité sont réglables. La barre latérale affiche l'état après acceptation de la commande USB ; elle indique **Indisponible** en cas d'erreur ou de perte de confirmation. Une commande acceptée ne prouve pas visuellement que la lampe a changé de couleur.

Le plugin attend deux secondes entre deux actualisations et réessaie si l'Orb est absent ; une actualisation peut elle-même prendre plusieurs secondes. La découverte initiale du service est réessayée après cinq secondes en cas d'échec. Si toutes les données nécessaires ne sont pas disponibles, il signale une erreur plutôt que d'inventer un état.

## Périmètre et limites

- **Matériel :** Luxafor Orb USB HID identifié par le fabricant `04d8` et le produit `f372`, avec un nom produit contenant `LUXAFOR ORB`. La sélection prend le premier périphérique correspondant.
- **Sessions :** le plugin agrège les sessions actives et les demandes des emplacements chargés par **un seul service OpenCode local partagé**. Il ne regroupe pas les services séparés ou les sessions lancées en mode `--standalone`. Il ne pilote pas la lampe depuis un serveur différent du service découvert.
- **API :** l'énumération des emplacements utilise une route de diagnostic OpenCode. Elle peut évoluer ; la compatibilité avec d'autres versions n'est pas garantie. Les dépendances OpenCode sont épinglées à 2.7.0.
- **HID :** le format de couleur fixe suit la [référence HID Luxafor Flag](https://luxafor.com/help/developers/luxafor-flaghid-reference/). Une écriture a été acceptée sur l'Orb macOS utilisé pendant le développement ; les autres modèles et systèmes ne sont pas validés.
- **TUI :** l'indicateur est un composant de la barre latérale de l'interface terminal OpenCode. Il n'ajoute pas d'interface à OpenCode Desktop.
- **Distribution :** installation locale uniquement à ce stade. Le paquet est marqué `private` et n'est pas publiable sur npm en l'état.

## Prérequis

1. OpenCode **2.7.0** avec son service local partagé fonctionnel.
2. Node.js et npm pour installer les dépendances et lancer les tests. Les tests de développement ont été exécutés avec Node.js 22 sur macOS ; aucune version minimale de Node n'a été validée pour le projet complet.
3. Un Luxafor Orb branché en USB.
4. Les droits d'accès au périphérique HID. `node-hid` contient des composants natifs : les binaires disponibles, l'architecture et les outils nécessaires dépendent de la plateforme.

### Particularités par système

- **macOS :** un Orb a été détecté et une commande USB a été acceptée. Une confirmation visuelle de chaque couleur reste nécessaire.
- **Windows :** compatibilité visée, mais installation et accès à un Orb réel non testés. Dans PowerShell, utiliser `npm.cmd` si la politique d'exécution bloque `npm.ps1`.
- **Linux :** compatibilité visée, mais non testée. L'accès sans privilèges à `hidraw` peut nécessiter une règle udev adaptée au VID/PID et à la distribution. Vérifier la règle et le groupe d'accès de votre système ; ne lancez pas OpenCode en administrateur pour contourner ce problème.

## Installation locale

### 1. Récupérer les fichiers

Copiez ce dossier sur la machine cible, ou clonez le dépôt GitHub une fois que cette version y aura été envoyée :

```sh
git clone https://github.com/tblion/luxafor-opencode.git
cd luxafor-opencode
```

Placez le projet à un emplacement que vous conserverez : la configuration OpenCode référencera son chemin.

### 2. Installer les dépendances

Dans un terminal ouvert **dans le dossier du projet** :

```sh
npm ci
```

Cette commande installe les dépendances décrites dans `package-lock.json`, y compris un module USB natif. Elle nécessite l'accès au registre npm. Sous Windows, utilisez `npm.cmd ci` si nécessaire.

### 3. Ajouter le plugin à OpenCode

Ajoutez une entrée au tableau `plugins` existant de votre configuration globale `opencode.jsonc`, sans supprimer les autres entrées. Remplacez le chemin par le **chemin absolu du dossier où se trouve `package.json`** :

```jsonc
{
  "plugins": [
    {
      "package": "/chemin/absolu/vers/luxafor-orb",
      "options": {
        "enabled": true
      }
    }
  ]
}
```

Cet extrait illustre la forme de l'entrée ; fusionnez-le avec votre fichier existant, ne remplacez pas toute votre configuration. Une seule entrée charge les parties serveur et TUI du package. Sous Windows, un chemin JSON peut utiliser des barres obliques, par exemple `C:/Users/UTILISATEUR/projets/luxafor-orb`.

OpenCode surveille sa configuration. Un rechargement peut annuler les permissions ou formulaires en attente : terminez-les avant de modifier la configuration. Si nécessaire, utilisez `/reload` dans OpenCode après enregistrement.

### 4. Vérifier

Branchez l'Orb et ouvrez une session dans la TUI OpenCode. La section **Luxafor Orb** de la barre latérale indique l'état ou une erreur. Lancez une session de travail, puis vérifiez que l'indicateur et la couleur physique correspondent. Une demande de permission ou un formulaire en attente doit prendre la priorité par défaut.

Si l'affichage ne correspond pas à la lampe, consultez [Dépannage](#dépannage). Les essais visuels et les essais sur chaque système restent à effectuer.

## Configuration

Toutes les options se placent dans `options` sur l'entrée du plugin :

```jsonc
{
  "package": "/chemin/absolu/vers/luxafor-orb",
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
|---|---|---|
| `enabled` | `true` | `false` désactive le pilotage. |
| `brightness` | `1` | Multiplicateur de chaque composante RGB, de `0` à `1` inclus. |
| `colors.attention` | `#ff0000` | Couleur de l'état d'attente. |
| `colors.working` | `#ff8000` | Couleur de l'état actif. |
| `colors.idle` | `#00ff00` | Couleur de l'état disponible. |
| `priority` | `["attention", "working", "idle"]` | Les trois états exactement une fois, du plus au moins prioritaire. `idle` est toujours candidat : le placer en premier masque les autres états. |
| `shutdown` | `"off"` | `"off"` demande l'extinction au nettoyage ; `"keep"` conserve la dernière couleur. Une extinction brutale ne garantit pas l'exécution du nettoyage. |

Les couleurs doivent être au format `#RRGGBB`. Les options omises utilisent leurs valeurs par défaut. Si une option est invalide, le plugin journalise l'erreur et reprend **l'ensemble** de la configuration par défaut.

## Dépannage

### « Indisponible » ou aucune lumière

1. Vérifiez le branchement USB, que l'appareil est bien un Orb et qu'un autre logiciel ne monopolise pas son accès.
2. Vérifiez le chemin du plugin et l'installation de `node-hid` dans le dossier du projet.
3. Vérifiez que vous utilisez le service local partagé, pas un serveur OpenCode autonome ou distant.
4. Consultez les journaux OpenCode, généralement sous `~/.local/share/opencode/log/` sur macOS et Linux. Cherchez `luxafor-orb`. Les emplacements peuvent varier selon le système et la configuration.
5. Sous Linux, vérifiez l'accès au périphérique HID et la configuration udev. Sous Windows, vérifiez que les dépendances natives s'installent sur votre architecture.

Évitez de publier des journaux bruts : ils peuvent contenir des chemins, des conversations ou des identifiants. Supprimez ces informations avant tout partage.

### Les couleurs ne correspondent pas

Vérifiez `colors`, `brightness` et `priority`, notamment si `idle` a été placé avant les autres états. Attendez la prochaine actualisation, puis comparez l'indicateur et la lampe. La réponse HID confirme l'écriture, pas l'observation visuelle.

### Désinstaller ou désactiver

Pour désactiver le pilotage, mettez `enabled` à `false` ou retirez l'entrée du tableau `plugins`. Pour désinstaller, retirez cette entrée puis supprimez la copie du projet dont elle dépend. Ne supprimez pas un dossier encore utilisé par une autre installation.

## Développement et tests

Après installation des dépendances :

```sh
npm test
```

Les tests utilisent `node:test` et couvrent notamment l'agrégation, la configuration, les commandes HID simulées, le cycle de vie et la présentation de l'état. Ils n'établissent pas à eux seuls la compatibilité matérielle ou multiplateforme.

| Fichier | Responsabilité |
|---|---|
| `src/index.mjs` | Démarrage du plugin, découverte du service et enregistrement RPC. |
| `src/controller.mjs` | Collecte des états et demandes. |
| `src/state.mjs` | Validation des options, priorités et conversion des couleurs. |
| `src/hid.mjs` | Détection et commandes HID de l'Orb. |
| `src/runner.mjs`, `src/shared.mjs` | Actualisation périodique et partage du pilote entre emplacements. |
| `src/rpc.mjs`, `src/tui-status.mjs`, `tui.tsx` | Contrat RPC et indicateur de la barre latérale. |
| `test/` | Tests automatisés sans matériel. |

Le service local est découvert avec `@opencode/client` et ses informations d'authentification restent en mémoire. Les états des sessions sont lus ; le plugin ne répond pas aux demandes de permission ni aux formulaires.

## Mise sur GitHub

Ce dossier est un dépôt Git indépendant, associé à `https://github.com/tblion/luxafor-opencode.git`. Les modifications locales doivent encore être revues et envoyées pour apparaître sur GitHub. Avant de les publier :

1. Vérifiez la licence [MIT](LICENSE) déjà présente et les éventuelles obligations liées aux dépendances.
2. Relisez le contenu, notamment les journaux, chemins locaux et éventuels secrets ; `node_modules/` est exclu et n'est pas inclus dans la copie.
3. Testez une installation propre et l'Orb sur les plateformes que vous souhaitez annoncer comme prises en charge.
4. Créez un commit et envoyez-le vers le dépôt distant selon votre procédure.

Par exemple, après revue des fichiers, depuis ce dossier :

```sh
git add -- .gitignore README.md LICENSE package.json package-lock.json src test tui.tsx
git status
git commit -m "Add Luxafor Orb plugin"
git push origin main
```

La dernière commande suppose que la branche à publier est `main` et que vous avez accès au dépôt distant. Vérifiez le contenu de `git status` avant le commit ; ces commandes ne sont pas exécutées automatiquement.

Ne publiez pas le paquet sur npm sans revoir le champ `private`, le nom du paquet, la licence et le processus de distribution.
