# Contexte de l'app : suivi du quota Internet

## L'idée

Une application Android simple qui m'aide à **ne jamais épuiser mon forfait Internet avant la fin de la période**. Elle compare ma consommation réelle à un rythme idéal et me dit, d'un coup d'œil, si je suis **en avance** (j'ai de la marge) ou **en retard** (je consomme trop vite).

## Le forfait

- Une **période libre**, en pratique de 30 jours. Rien ne se renouvelle automatiquement : je saisis une nouvelle période à chaque nouveau forfait.
- **Deux lots de Mo** :
  - **Lot 1, « Internet (mois) »** : il s'épuise toujours en premier.
  - **Lot 2, « Internet (bonus RDV) »** : il n'est entamé qu'une fois le lot 1 vide.
- Le lot « Internet Music Spotify » est ignoré.

## Le principe de calcul

- Un **plafond journalier fixe** pendant toute la période : total des lots ÷ nombre de jours. Il ne change jamais.
- Les jours sont comptés par **tranches de 24 h** à partir de l'heure exacte de début.
- À chaque instant, l'app sait combien il devrait me rester si je respectais le plafond (le **restant théorique**). L'**écart** avec mon restant réel donne mon avance ou mon retard.

## Comment l'app connaît mon restant réel

Deux façons de faire un relevé :

1. **Saisie manuelle** : je note ce qu'il me reste, en fin de journée ou avant de dormir.
2. **Mode Écoute SMS** : j'appuie sur « Écouter », je compose mon code USSD hors de l'app, puis l'app capte le SMS de l'opérateur et en extrait les Mo restants des deux lots.

Un filet de sécurité existe aussi : coller le texte du SMS depuis le presse-papiers.

## Ce que je veux voir

- Une **page d'accueil lisible en deux secondes** : état (en avance / en retard), restant par lot, plafond du jour, jours restants, graphe de l'évolution.
- Un tableau de prévisions jour par jour.
- Un design **beau mais simple, sans dégradés**, en français, thème clair/sombre automatique.

## Contraintes

- Plateforme : **Android** (React Native + Expo).
- Données **stockées en local**, avec historique des relevés. Aucune donnée ne quitte le téléphone.
- Permission SMS minimale : seulement la réception de SMS, pendant une fenêtre d'écoute que je déclenche.
