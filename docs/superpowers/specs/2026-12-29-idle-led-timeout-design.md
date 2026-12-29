# Extinction de la LED après inactivité

## Intention

Éteindre le Luxafor Orb après une heure d'état `idle` continu pour éviter de laisser la LED allumée inutilement, puis la rallumer dès qu'une session ou une demande redevient active.

## Approche retenue

Garder le délai en mémoire dans le runner, à partir des états obtenus par les actualisations existantes. Après une heure d'inactivité continue, envoyer une seule commande d'extinction et publier un état distinct indiquant que la LED est éteinte. Un état `working` ou `attention` rétablit immédiatement la couleur normale. Une erreur de lecture met le délai en pause ; la durée indisponible ne compte pas comme de l'inactivité.

## Contraintes et hors périmètre

- Délai fixe d'une heure, sans nouvelle option de configuration.
- Aucun changement au protocole HID ou à la définition de l'état agrégé.
- Le statut TUI doit différencier une LED éteinte par économie d'énergie d'une LED verte au repos.
- L'extinction automatique n'altère pas le comportement de fermeture déjà configuré.
