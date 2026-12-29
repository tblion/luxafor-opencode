# Extinction de la LED après inactivité — Plan d’implémentation

> **Pour les agents d’exécution :** utiliser `superpowers:executing-plans` pour suivre les tâches pas à pas. Les étapes sont suivies avec des cases à cocher.

**Objectif :** éteindre l’Orb après une heure d’état `idle` continu et le rallumer dès le retour d’un état actif.

**Architecture :** séparer la lecture de l’état agrégé de l’écriture HID afin que le runner choisisse la couleur à envoyer. Le runner garde un minuteur d’inactivité en mémoire, met le délai en pause sur les erreurs et publie si l’Orb est éteint par économie d’énergie.

**Technologies :** Node.js ESM, `node:test`, HID existant.

**Spécification :** `docs/superpowers/specs/2026-12-29-idle-led-timeout-design.md`

## Contraintes globales

- Délai fixe : une heure d’état `idle` continu.
- Les erreurs de lecture suspendent le délai ; elles ne comptent pas comme de l’inactivité.
- Le retour à `working` ou `attention` restaure immédiatement la couleur configurée.
- Aucun changement au comportement d’arrêt configuré.

## Points de revue

- Le runner ne doit pas réécrire la couleur verte à chaque rafraîchissement après extinction.
- Une erreur puis un retour à `idle` doit conserver le temps déjà accumulé sans inclure la période indisponible.
- La TUI ne doit pas présenter une LED éteinte comme une LED verte.

---

### Task 1: Temporisation, commande HID et statut TUI

**Fichiers :**
- Créer : `src/idle-power.mjs`
- Modifier : `src/controller.mjs`, `src/runner.mjs`, `src/tui-status.mjs`
- Tests : `test/idle-power.test.mjs`, `test/controller.test.mjs`, `test/plugin.test.mjs`, `test/tui-status.test.mjs`

**Interfaces :**
- `createIdlePowerTracker({ timeout = 3_600_000 } = {})` expose `update(state, now)` et renvoie si l’état confirmé est au-delà du délai ; les états non-idle réinitialisent le délai, `unavailable` le suspend.
- `refresh(ctx, options)` renvoie `{ state, color }` sans écrire sur l’Orb ; le runner décide de la commande HID et publie un booléen `ledOff`.
- Le statut TUI consomme `ledOff` et affiche `Inactif — LED éteinte` en gris.

- [x] Ajouter des tests de temporisation : extinction au délai exact, réinitialisation en état actif, pause pendant `unavailable`.
- [x] Vérifier l’échec attendu avant implémentation.
- [x] Ajouter le tracker pur dans `src/idle-power.mjs`.
- [x] Modifier les tests controller/runner pour prouver que le runner éteint une fois, ne réécrit pas le vert et rallume au premier état actif.
- [x] Ajouter une régression : après une indisponibilité, renvoyer la commande d'extinction avant de republier cet état.
- [x] Exécuter les tests ciblés et vérifier leurs sorties.
- [x] Modifier la présentation TUI avec un test vérifiant le libellé et la couleur gris quand `ledOff` vaut `true`.
- [x] Exécuter `npm test` ; attendu : tous les tests passent.
