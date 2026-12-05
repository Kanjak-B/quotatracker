# Écrans et parcours utilisateur

## Parcours

1. **Premier lancement** : aucun plan enregistré. Les onglets Accueil, Relevé et Prévisions affichent « Aucune période », avec un bouton vers **Nouvelle période**.
2. **Nouvelle période** : début, fin (pré-remplie à début + 30 jours tant qu'elle n'est pas modifiée à la main), lot 1 et lot 2 en Mo. Le plafond journalier et la durée s'affichent en direct. Si une période existe déjà, elle est archivée dans l'historique.
3. **Relevé** : saisie manuelle, copier-coller du SMS ou écoute SMS. Après enregistrement, retour à l'accueil avec un toast discret.
4. **Accueil** : état (en avance, dans les clous, en retard), restant par lot, chiffres clés, graphe et projection.
5. **Prévisions** : tableau jour par jour.
6. **Fin de période** : l'accueil affiche « Période terminée » avec un bouton vers une nouvelle période.

## Accueil

De haut en bas :

- **Bandeau d'état** (`StatusBadge` grand format) : icône + texte + couleur, ex. « En avance de 1 045 Mo (0,8 jour) ». Il est calculé sur le **dernier relevé**. Sans relevé, une carte invite à saisir un premier relevé.
- **Jauge** : barre empilée du restant réel par lot (lot 1 bleu, lot 2 violet), avec un repère au restant théorique **maintenant**. Sans relevé, la barre montre le théorique.
- **Chiffres clés** : restant total, plafond par jour, jours restants.
- **Graphe** : ligne théorique grise (du total initial à 0), relevés réels (points bleus, en partant du total initial au début), ligne verticale pointillée « maintenant ».
- **Projection** : « À ce rythme, tu atteindras la fin de ta période avec X Mo de reste » ou « tu seras à court le 28 déc. vers 14:00 » (rythme moyen observé, voir `calculs.md`).
- **Dernier relevé** : « Dernier relevé : il y a 3 h (SMS) » et le bouton **Nouveau relevé**.

Rafraîchissement : chaque minute tant que l'écran est affiché, et au retour au premier plan.

## Relevé

Sélecteur à 3 modes :

| Mode | Fonctionnement |
|---|---|
| **Saisie** | Restant lot 1 et lot 2 (lot 2 pré-rempli avec le dernier relevé, sinon avec le lot 2 initial), date/heure (maintenant par défaut, modifiable). Validation : nombres positifs, pas avant le début de période, pas dans le futur. |
| **Coller** | Lit le presse-papiers et applique `parseQuotaSms` avec les libellés des Réglages. Message clair si le texte est vide, n'est pas un SMS de quota ou n'est pas reconnu. |
| **Écoute SMS** | États : inactif → demande d'autorisation → écoute (compte à rebours de 2 min) → SMS reçu → confirmation ; ou expiré (réessayer), ou autorisation refusée (proposer le copier-coller ; si refus définitif, expliquer comment l'activer dans Android). Implémentation factice pour l'instant (voir `architecture.md`). |

Les modes Coller et Écoute passent par le même **écran de confirmation** (lot 1, lot 2, date de réception, fin indiquée par le SMS) avant l'enregistrement. Si la date `exp:` du SMS diffère de la fin de période de plus d'une minute, un bouton propose de **mettre à jour la fin de période**. La mise à jour demande une confirmation et n'est jamais automatique.

En bas de l'écran : les 10 derniers relevés (date, source, lots), chacun supprimable après confirmation.

## Prévisions

Une ligne par tranche de 24 h : fin de tranche, à consommer (plafond), lot 1 et lot 2 théoriques, colonne **Réel** (dernier relevé de la tranche, avec l'icône et la couleur de son état). La tranche en cours est en gras avec une bordure bleue. L'en-tête reste visible au défilement.

## Réglages

- **Période en cours** : dates, lots, plafond, et le bouton **Nouvelle période**.
- **Périodes passées** : dates, lots, nombre de relevés, suppression après confirmation.
- **Avancé** : libellés des lots reconnus dans le SMS (modifiables, rétablissables par défaut).

Le sélecteur de thème (Auto / Clair / Sombre), facultatif dans la spec, n'est pas implémenté : le thème suit le système.
