# PHASE 2 — Écrans et fonctionnalités

Prérequis : phase 1 terminée et validée. Respecte toutes les règles du PROMPT 0 (pas de commit sans mon accord, étapes une par une, composants réutilisables, rien en dur, aucun dégradé, interface en français).

Tu utilises uniquement les composants, le thème, les strings, la logique `core/` et le stockage créés en phase 1. Si un composant manque, crée-le dans `components/` (pas dans l'écran).

## Navigation

4 écrans via une barre d'onglets en bas, simple et lisible :

1. **Accueil**
2. **Relevé** (saisie)
3. **Prévisions**
4. **Réglages**

Au premier lancement (aucun plan enregistré), l'app affiche un état vide qui renvoie directement vers la création d'une période.

## Étape 2.1 — Réglages : création et gestion de la période

- Formulaire « Nouvelle période » :
  - date et heure de **début**, date et heure de **fin** (la durée par défaut est 30 jours, valeur dans `config/` ; la fin se pré-remplit à début + 30 jours mais reste modifiable librement),
  - **lot 1** initial en Mo (Internet (mois)),
  - **lot 2** initial en Mo (Internet (bonus RDV)),
  - aperçu en direct du **plafond journalier** calculé (total ÷ durée) avant validation.
- Validation claire : fin après début, lots positifs, nombres valides. Messages d'erreur en français sous les champs.
- Créer une nouvelle période archive la précédente dans l'historique (pas de suppression silencieuse).
- Liste des périodes passées (consultation simple) et suppression avec confirmation.
- Section « Avancé » : libellés des lots reconnus dans le SMS (modifiables, avec valeurs par défaut de `config/`), au cas où l'opérateur les changerait.
- Un sélecteur de thème (Auto / Clair / Sombre) est un plus facultatif, seulement s'il reste simple.

## Étape 2.2 — Écran Relevé (3 modes d'entrée)

L'écran propose 3 options claires, présentées en sections ou onglets internes :

**A. Saisie manuelle**
- Deux champs : restant lot 1 et restant lot 2 (en Mo). Le champ lot 2 est pré-rempli avec le dernier relevé.
- Date/heure du relevé = maintenant par défaut, modifiable (utile si j'ai oublié de saisir hier soir).
- Bouton « Enregistrer ». Après enregistrement, retour à l'accueil avec confirmation discrète.

**B. Coller le SMS** (filet de sécurité sans aucune permission)
- Bouton « Coller depuis le presse-papiers » qui lit le texte copié, applique `parseQuotaSms` et affiche un **récapitulatif à confirmer** (lot 1, lot 2, fin d'expiration) avant d'enregistrer.
- Erreur claire si le texte n'est pas reconnu.

**C. Mode Écoute SMS** (branché en phase 3)
- Dans cette phase, construis **toute l'interface** et la machine d'états de ce mode avec une **implémentation factice** derrière une interface (`SmsListener`) : états `inactif → écoute (compte à rebours) → SMS reçu → confirmation` / `expiré` / `permission refusée`.
- Le vrai module natif sera branché en phase 3 sans changer l'UI.
- Textes d'aide courts : « 1. Touche Écouter. 2. Compose ton code USSD. 3. Attends le SMS. »
- Le résultat du SMS passe par le même écran de **confirmation** que le mode B avant enregistrement.

Règle commune : si le SMS contient une date `exp:` différente de la fin de la période courante, propose de **mettre à jour la fin de période** (avec confirmation, jamais automatiquement).

Chaque relevé est enregistré avec sa source (`manual`, `clipboard`, `sms`) dans l'historique. Prévois une liste des derniers relevés avec suppression d'un relevé erroné.

## Étape 2.3 — Accueil : lisible d'un coup d'œil

Objectif : en 2 secondes, je sais **si je suis en avance ou en retard** et **combien il me reste**. Pas de surcharge. Aucun dégradé.

Éléments, du haut vers le bas :

1. **Bandeau d'état** (`StatusBadge` grand format) : « En avance de 1 045 Mo (0,8 jour) » en vert, « Dans les clous » en neutre/bleu, ou « En retard de 600 Mo (0,4 jour) » en rouge. Toujours avec texte et icône, pas seulement la couleur.
2. **Jauge principale** : barre empilée horizontale (ou anneau si plus lisible) montrant le **restant réel** découpé par lot (couleurs lot 1 / lot 2), avec un **repère** indiquant où devrait se situer le restant théorique à cet instant. L'écart saute aux yeux.
3. **3 chiffres clés** (`StatBox`) : **Restant total** (Mo), **Plafond par jour** (Mo), **Jours restants**.
4. **Graphe d'évolution** : courbe du restant total théorique (ligne droite descendante grisée = plafond) et points/ligne des **relevés réels**, sur toute la période. Une ligne verticale « maintenant ». Lecture immédiate : au-dessus de la ligne théorique = en avance, en dessous = en retard.
5. **Projection** : une phrase simple, ex. « À ce rythme, tu atteindras la fin de ta période avec 3 200 Mo de reste » ou « tu seras à court le 28 déc. vers 14 h ».
6. Une indication discrète « Dernier relevé : il y a 3 h (SMS) » et un bouton d'action principal **« Nouveau relevé »** bien visible.

Contraintes :
- Pour les graphiques, privilégie `react-native-svg` avec des composants maison (`ProgressBar`, `LineChart` dans `components/`) pour limiter les dépendances ; si tu estimes qu'une librairie est nettement mieux, propose-la avant de l'installer.
- Les couleurs viennent du thème. Les graphes respectent le mode sombre.
- États vides gérés : pas de plan, pas encore de relevé (afficher le théorique et inviter à saisir un premier relevé), période terminée (message et bouton nouvelle période).

## Étape 2.4 — Écran Prévisions

- Tableau jour par jour (une ligne par tranche de 24 h) : date/heure de fin de tranche, à consommer (plafond), lot 1 restant théorique, lot 2 restant théorique.
- La ligne de la **tranche en cours** est mise en évidence.
- Colonne optionnelle « Réel » : si un relevé existe pour cette tranche, afficher le restant réel et la couleur d'écart.
- Défilement fluide (`FlatList`), lisible sur petit écran (colonnes compactes, nombres formatés à la française : `20 510`, `1 367,33`).

## Étape 2.5 — Finitions et robustesse

- Formatage des nombres et dates centralisé dans `utils/` (locale française, fuseau local).
- Rafraîchissement de l'accueil : recalcul du théorique à chaque ouverture de l'app et toutes les minutes tant que l'écran est affiché.
- Gestion de l'accessibilité : labels, contrastes, taille de texte dynamique.
- Tests des hooks/composants critiques (au minimum : formulaire de période, flux de confirmation d'un relevé, `StatusBadge`).
- Supprime l'écran de démo de la phase 1.

## Étape 2.6 — Clôture de phase 2

Applique la section 8 du PROMPT 0, et en plus :

- Mets à jour `doc/` : parcours utilisateur, écrans, composants disponibles (`doc/composants.md`).
- Dis-moi précisément quoi tester sur mon téléphone (scénario : créer la période de l'exemple, saisir le relevé 20 188 / 20 510, vérifier que l'accueil indique « en avance »).
- Propose les commits (sans les exécuter) et attends mon accord avant la phase 3.
