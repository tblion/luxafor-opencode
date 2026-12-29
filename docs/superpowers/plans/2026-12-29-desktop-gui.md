# Interface Luxafor Orb dans OpenCode Desktop — Plan d’implémentation

> **Pour les agents d’exécution :** utiliser `superpowers:executing-plans` pour suivre les tâches pas à pas. Les étapes sont suivies avec des cases à cocher.

**Objectif :** afficher le statut du Luxafor Orb dans la barre latérale d'OpenCode Desktop.

**Architecture :** ajouter la partie GUI expérimentale de l'export de plugin existant. La fenêtre récupère le statut initial par RPC et écoute les événements RPC du serveur ; elle ne pilote jamais l'Orb.

**Technologies :** plugin GUI OpenCode 2.7.0, `plugin.toml`, `node:test`.

**Spécification :** `docs/superpowers/specs/2026-12-29-desktop-gui-design.md`

## Contraintes globales

- Contrat GUI : `1.23`.
- Capacité requise : `server-rpc`.
- L'export `./gui-experimental` pointe vers `gui/plugin.toml`.
- Le statut et ses événements RPC incluent `ledOff`.

## Points de revue

- Une réponse RPC invalide ou un serveur hors ligne doit afficher un statut indisponible, jamais une fausse couleur.
- Après un événement RPC, la barre latérale doit refléter l'état récent sans démarrer de deuxième pilote HID.
- Une LED éteinte par inactivité doit garder son libellé et son indicateur gris dans Desktop.

---

### Task 1: Partie GUI Desktop et contrat RPC

**Fichiers :**
- Créer : `gui/plugin.toml`, `gui/init.ts`, `gui/tsconfig.json`, `test/gui.test.mjs`
- Modifier : `package.json`, `src/rpc.mjs`, `src/index.mjs`, `README.md`

**Interfaces :**
- La GUI demande `Server.RpcAsync("luxafor-orb", "status", {})` et écoute `Server.OnEvent("rpc.luxafor-orb.status")`.
- Le contrat RPC expose `ledOff: boolean` dans la méthode et l'événement `status`.
- La vue utilise `presentLampStatus` depuis `src/tui-status.mjs` pour le même libellé/couleur que la TUI.

- [x] Ajouter des assertions que l'export GUI résout vers le manifeste, que le manifeste a le contrat/capacité attendus et que le RPC exige `ledOff`.
- [x] Exécuter `node --test test/gui.test.mjs` et vérifier l'échec attendu.
- [x] Étendre le schéma RPC et le statut indisponible avec `ledOff: false`.
- [x] Ajouter le manifeste GUI `1.23` avec la capacité `server-rpc`, puis son export package.
- [x] Ajouter un slot `sidebar.section` recevant le statut initial RPC et les événements, puis affichant libellé, pastille couleur et erreur.
- [x] Hériter du tsconfig GUI officiel afin de vérifier les types exposés par le contrat Desktop local.
- [x] Documenter dans `README.md` l'affichage Desktop et le caractère expérimental de son API.
- [x] Exécuter `node --test test/gui.test.mjs`, puis `npm test` ; attendu : tous les tests passent.
