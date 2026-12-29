# Interface Luxafor Orb dans OpenCode Desktop

## Intention

Afficher l'état du Luxafor Orb dans l'application OpenCode Desktop, pas uniquement dans sa TUI terminal.

## Approche retenue

Ajouter la partie GUI expérimentale officielle du plugin : un emplacement compact dans la barre latérale, alimenté par l'appel RPC `luxafor-orb.status` au démarrage puis par ses événements. Le serveur reste l'unique propriétaire du HID ; la GUI ne fait qu'afficher le statut partagé.

## Contraintes et hors périmètre

- Utiliser le contrat GUI `1.23` déclaré par les types et le schéma `@opencode/plugin` 2.7.0 installé.
- Déclarer la capacité `server-rpc` et exporter `./gui-experimental` vers `gui/plugin.toml`.
- Réutiliser les libellés existants, dont `Inactif — LED éteinte`, et montrer les erreurs de connexion.
- Conserver les parties serveur et TUI ; ne pas ajouter de dépendance GUI au HID.
- L'API GUI est expérimentale. La validation automatisée couvre le contrat et le packaging ; l'activation visuelle finale requiert OpenCode Desktop.
