# Consignes pour les agents

- Lire `README.md` pour le comportement, la configuration, les limites matérielles et les consignes d’installation ; vérifier les commandes dans `package.json`.
- Installer les dépendances avec `npm ci`, puis lancer `npm test`. Pour cibler un fichier : `node --test test/<nom>.test.mjs`. Les tests `node:test` simulent le HID ; ils ne valident pas le matériel ni la compatibilité des plateformes.
- Le paquet est ESM, privé, sans étapes déclarées de lint, typecheck ou build. Ne pas inventer de pipeline de publication npm.
- Entrées : `src/index.mjs` (plugin/service/RPC) et `tui.tsx` (extension TUI). `src/controller.mjs` agrège les états et demandes, `src/state.mjs` calcule l’état/couleur, `src/hid.mjs` pilote l’Orb ; `src/runner.mjs` gère l’actualisation et l’arrêt.
- Le serveur doit être le service OpenCode local partagé du processus courant : `src/service.mjs` vérifie le PID. Ne pas étendre silencieusement le périmètre aux services distants ou `--standalone`.
- `node-hid` est natif et chargé à l’exécution après découverte du service. Les changements HID, de plateforme ou de version OpenCode demandent une validation distincte ; des tests simulés seuls ne prouvent pas la compatibilité matérielle.
