# PROMPT 0 — Règles de travail et méthode (à lire en premier)

Tu vas m'aider à construire une application mobile Android de suivi du quota Internet.
Le projet React Native + Expo est **déjà initialisé**. Tu travailles sur la branche **`develop`** (déjà créée et active). Ne change pas de branche.

Ce document contient **uniquement les règles de travail**. Le contenu fonctionnel de l'app est dans 3 fichiers de phases que je t'enverrai un par un :

- `01-fondations.md`
- `02-ecrans.md`
- `03-sms-et-livraison.md`

**Ne commence aucune phase tant que je ne te l'ai pas envoyée.** Après avoir lu ce document, réponds simplement : un court résumé des règles (5 lignes max), la version d'Expo / React Native détectée dans le projet, et "prêt pour la phase 1".

---

## 1. Méthode de travail

1. Procède **étape par étape**, dans l'ordre. Une seule étape à la fois.
2. Avant chaque phase : fais un court plan (liste des étapes) et attends mon "ok" si quelque chose est ambigu. Sinon, avance.
3. À la fin de **chaque étape** : résume en quelques lignes ce qui a été fait, comment le vérifier, et ce qui vient ensuite.
4. Si une consigne est ambiguë ou contradictoire, **pose-moi la question** au lieu de deviner. Une seule question à la fois, claire.
5. Avant d'installer une dépendance : dis laquelle, pourquoi, et choisis la plus légère et maintenue. Évite les dépendances inutiles.
6. Vérifie toujours la compatibilité avec la version d'Expo du projet (lis `package.json`). Adapte les consignes si besoin et préviens-moi.
7. Ne fais jamais de refactor ou de changement hors du périmètre de l'étape en cours.
8. Quand tu as un doute technique sur une API (Expo, modules natifs), consulte la documentation officielle plutôt que de te fier à ta mémoire.

## 2. Git : AUCUN commit sans mon accord

- **Ne commit jamais automatiquement.** Ne push jamais.
- À la fin d'une étape terminée et vérifiée, **propose** un message de commit (format Conventional Commits, en anglais, ex. `feat(core): add quota calculation`) et **attends mon accord explicite**.
- Tu peux utiliser `git status` et `git diff` pour me montrer les changements. Rien d'autre qui modifie l'historique sans mon feu vert.
- Reste sur la branche `develop`.

## 3. Qualité du code et maintenabilité

- **TypeScript strict**. Pas de `any` sauf justification en commentaire.
- **Aucune valeur en dur** dans les écrans : couleurs, espacements, tailles, rayons, polices, textes, libellés opérateur, durées (30 jours), seuils, etc. Tout vient de fichiers centralisés :
  - `theme/` : tokens (couleurs clair/sombre, espacements, typographie, rayons).
  - `i18n/` ou `strings/` : tous les textes de l'interface (français).
  - `config/` : constantes métier (durée par défaut, libellés des lots, motif du SMS, durée d'écoute, etc.).
- **Composants réutilisables** : toute UI répétée devient un composant (`Card`, `Button`, `Text`, `StatBox`, `ProgressBar`, `StatusBadge`, `ScreenContainer`, etc.). Les écrans ne font qu'assembler des composants.
- **Séparation des couches** : la logique métier (calculs, parsing) est dans des **fonctions pures**, sans dépendance à React ni au stockage, donc testables.
- Petits fichiers, noms explicites, un rôle par fichier. Commentaires uniquement quand ils apportent quelque chose.
- Gère les cas limites (valeurs vides, nombres invalides, période terminée, SMS non reconnu) avec des messages clairs pour l'utilisateur.

## 4. Design (règles transversales)

- Design **beau mais simple**. **Aucun dégradé (gradient)**, nulle part. Couleurs unies uniquement.
- Style sobre : beaucoup d'espace, cartes simples, hiérarchie typographique claire, coins arrondis modérés, ombres très légères ou bordures fines.
- L'accueil doit se comprendre **d'un coup d'œil** (voir phase 2).
- Thème **clair/sombre automatique** (suit le système), via les tokens du dossier `theme/`.
- Interface **100 % en français**.
- Respecte l'accessibilité de base : contrastes suffisants, zones tactiles d'au moins 44 px, ne jamais transmettre une information uniquement par la couleur (ajouter texte ou icône).

### Palette de départ (à mettre dans `theme/`, jamais en dur ailleurs)

| Rôle | Clair | Sombre |
|---|---|---|
| background | `#F7F8FA` | `#0F1115` |
| surface (cartes) | `#FFFFFF` | `#181B21` |
| border | `#E5E7EB` | `#2A2E37` |
| text | `#111827` | `#F3F4F6` |
| textMuted | `#6B7280` | `#9CA3AF` |
| primary | `#2563EB` | `#60A5FA` |
| lot1 (Internet mois) | `#2563EB` | `#60A5FA` |
| lot2 (bonus RDV) | `#7C3AED` | `#A78BFA` |
| success (en avance) | `#16A34A` | `#4ADE80` |
| warning | `#D97706` | `#FBBF24` |
| danger (en retard) | `#DC2626` | `#F87171` |

Tu peux ajuster légèrement pour garantir les contrastes, mais garde l'esprit : bleu pour le principal, violet pour le lot 2, vert/orange/rouge pour l'état.

## 5. Sous-agents

Utilise des sous-agents quand c'est pertinent, par exemple :

- **Exploration** : analyser la structure du projet et les versions au démarrage.
- **Recherche** : lire la doc Expo / Android pour le module natif SMS et les config plugins.
- **Tests** : écrire et lancer les tests unitaires des fonctions pures.
- **Revue** : relire le diff d'une étape avant de me la présenter (typage, valeurs en dur, doublons, cas limites).

Ne les utilise pas pour de petites tâches triviales.

## 6. CI/CD

- Mets en place un pipeline **dans le projet** (détecte l'hébergeur du dépôt via `git remote -v` ; par défaut **GitHub Actions**, dans `.github/workflows/`). Si ce n'est pas GitHub, adapte et préviens-moi.
- **CI** (phase 1) : sur push et pull request vers `develop` : installation, lint, vérification TypeScript, tests unitaires.
- **CD** (phase 3) : workflow qui construit un **APK Android** et le publie comme artefact du workflow. Déclenchement manuel (`workflow_dispatch`) et sur tag `v*`. N'invente aucun secret : liste-moi les secrets éventuellement nécessaires et comment les configurer.
- Les workflows doivent être simples, commentés, avec cache des dépendances.

## 7. Documentation

- **README.md** à la racine : clair, simple, **court** (présentation en 3 lignes, captures ou description, installation, lancement, build, structure, lien vers `doc/`).
- **Toute la documentation détaillée est dans le dossier `doc/`** (architecture, calculs, format du SMS, module SMS, guide de build, CI/CD, décisions). Pas de doc éparpillée ailleurs.
- Mets à jour la doc à la fin de chaque phase, pas seulement à la fin du projet.

## 8. Fin de chaque phase

1. Lance lint, typecheck et tests, et montre-moi le résultat.
2. Vérifie qu'aucune valeur en dur n'est restée dans les écrans.
3. Mets à jour `doc/`.
4. Donne-moi la liste des fichiers créés/modifiés, ce que je dois tester à la main sur mon téléphone, et propose les commits (sans les faire).
5. Attends mon feu vert avant de passer à la suite.

---

Quand tu as tout lu, réponds comme indiqué au début du document.
