# Écrans et parcours utilisateur

## Parcours

1. **Premier lancement** : aucun plan enregistré. Les onglets Accueil, Relevé et Prévisions affichent « Aucune période », avec un bouton vers **Nouvelle période**.
2. **Nouvelle période** : début, fin (pré-remplie à début + 30 jours tant qu'elle n'est pas modifiée à la main), lot 1 et lot 2 en Mo. Le plafond journalier et la durée s'affichent en direct. Si une période existe déjà, elle est archivée dans l'historique.
3. **Relevé** : bouton **Écouter le SMS** sur l'accueil, ou saisie manuelle et copier-coller dans l'onglet Relevé. Un toast discret confirme l'enregistrement.
4. **Accueil** : état (en avance, dans les clous, en retard), restant par lot, chiffres clés, graphe et projection.
5. **Prévisions** : tableau jour par jour.
6. **Fin de période** : l'accueil affiche « Période terminée » avec un bouton vers une nouvelle période.

## Navigation et en-tête

- **Barre d'onglets** en bas, avec des icônes seules (Accueil, Relevé, Prévisions, Réglages). L'onglet actif a une icône pleine dans une pastille teintée, pas seulement une couleur. Chaque onglet a un libellé lu par le lecteur d'écran.
- **En-tête** : logo « QT », titre de l'écran et bouton soleil/lune pour basculer entre mode clair et mode sombre. Le choix est mémorisé. Le mode **Auto** (qui suit le téléphone) se règle dans Réglages > Apparence.

## Accueil

De haut en bas :

- **Carte principale** : anneau du restant réel par lot (lot 1 bleu, lot 2 violet) avec un repère au restant théorique **maintenant**, et au centre le total restant en Mo et en %. Dessous : l'état (`StatusBadge`, ex. « ▲ En avance de 1 045 Mo (0,8 jour) »), calculé sur le **dernier relevé**, puis la légende des lots. Sans relevé, l'anneau montre le théorique et une invite à faire un premier relevé.
- **Relevé par SMS** : gros bouton **Écouter le SMS**. Compte à rebours de 2 min, puis l'écran de confirmation s'affiche directement sur l'accueil. Les états : expiré (réessayer), autorisation refusée (lien vers le copier-coller ; si refus définitif, explication pour l'activer dans Android). Un lien mène à la saisie manuelle et au copier-coller.
- **Tuiles** : plafond par jour, jours restants, restant théorique maintenant.
- **Projection** : « À ce rythme, tu atteindras la fin de ta période avec X Mo de reste » (coche verte) ou « tu seras à court le 28 déc. vers 14:00 » (flèche rouge), sur le rythme moyen observé (voir `calculs.md`).
- **Graphe** : ligne théorique grise, relevés réels (points bleus), ligne verticale pointillée « maintenant ».
- **Dernier relevé** : « Dernier relevé : il y a 3 h (SMS) ».

Rafraîchissement : chaque minute tant que l'écran est affiché, et au retour au premier plan.

## Relevé

Sélecteur à 2 modes (l'écoute SMS est sur l'accueil) :

| Mode | Fonctionnement |
|---|---|
| **Saisie** | Restant lot 1 et lot 2 (lot 2 pré-rempli avec le dernier relevé, sinon avec le lot 2 initial), date/heure (maintenant par défaut, modifiable). Validation : nombres positifs, dans la période, pas dans le futur. |
| **Coller** | Lit le presse-papiers et applique `parseQuotaSms` avec les libellés des Réglages. Message clair si le texte est vide, n'est pas un SMS de quota ou n'est pas reconnu. |

Le copier-coller et l'écoute SMS de l'accueil passent par le même **écran de confirmation** (lot 1, lot 2, date de réception, fin indiquée par le SMS) avant l'enregistrement. Si la date `exp:` du SMS diffère de la fin de période de plus d'une minute (et reste après le début), un bouton propose de **mettre à jour la fin de période**. La mise à jour demande une confirmation et n'est jamais automatique.

En bas de l'écran : les 10 derniers relevés (date, source, lots), chacun supprimable après confirmation.

## Prévisions

Une ligne par tranche de 24 h : fin de tranche, à consommer (plafond), lot 1 et lot 2 théoriques, colonne **Réel** (dernier relevé de la tranche, avec l'icône et la couleur de son état). La tranche en cours est en gras avec une bordure bleue. L'en-tête reste visible au défilement.

## Réglages

- **Période en cours** : dates, lots, plafond, et le bouton **Nouvelle période**.
- **Périodes passées** : dates, lots, nombre de relevés, suppression après confirmation.
- **Apparence** : Auto / Clair / Sombre.
- **Avancé** : libellés des lots reconnus dans le SMS (modifiables, rétablissables par défaut).
- **À propos de QuotaTracker** : ouvre l'écran À propos.

## À propos

Logo, nom et accroche de l'app, puis version (lue dans `app.json`), date de sortie, auteur, liens (profil GitHub, e-mail, code source, signaler un problème) et engagements de confidentialité. Les informations sont dans `APP_INFO` (`src/config/index.ts`).
