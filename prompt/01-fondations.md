# PHASE 1 — Fondations : structure, design system, logique métier, CI

Respecte toutes les règles du PROMPT 0 (pas de commit sans mon accord, étapes une par une, rien en dur, pas de dégradé).

## Contexte de l'app (à connaître)

App Android (téléphone sous Android 10) qui suit ma consommation Internet pour que je ne dépasse jamais mon forfait.

- Un forfait = une **période libre** (en pratique 30 jours, **sans renouvellement automatique** : je saisis une nouvelle période à chaque nouveau forfait).
- Le forfait est composé de **2 lots** de Mo :
  - **Lot 1 = « Internet (mois) »** : s'épuise toujours en premier.
  - **Lot 2 = « Internet (bonus RDV) »** : n'est entamé que quand le lot 1 est épuisé.
- Un 3e lot, **« Internet Music Spotify (mois) »**, existe dans les SMS de l'opérateur : il est **ignoré complètement**.
- Le **plafond journalier est fixe** du début à la fin de la période : `plafond = (lot1_initial + lot2_initial) ÷ durée_en_jours`. Il n'est jamais recalculé.
- Les jours se comptent par **tranches de 24 h à partir de l'heure exacte de début** de la période (pas par jour calendaire). Le restant théorique se calcule en **continu**, proportionnellement au temps écoulé.

Exemple de référence : période du 04/12/2026 au 03/01/2027 à 22 h (30 jours), lot 1 = 20 510 Mo, lot 2 = 20 510 Mo, total = 41 020 Mo, plafond = 1 367,33 Mo/jour. Le lot 1 est vidé en théorie au bout de ~15 jours (15 × 1 367,33 ≈ 20 510), puis le lot 2.

## Étape 1.1 — Audit et mise en place du projet

1. Lis `package.json`, `app.json`/`app.config.*`, la structure actuelle, la version d'Expo, de React Native, et si Expo Router est utilisé. Résume-moi (court) ce que tu trouves.
2. Configure TypeScript en mode strict, ESLint et Prettier (config simple, scripts `lint`, `typecheck`, `format`, `test` dans `package.json`).
3. Installe et configure le framework de tests (Jest avec `jest-expo`).
4. Mets en place la structure de dossiers (adapte si le projet utilise Expo Router) :

```
src/
  config/        constantes métier (durée par défaut, libellés des lots, motif SMS, durée d'écoute)
  theme/         tokens, ThemeProvider, hook useTheme
  strings/       tous les textes en français
  components/    composants UI réutilisables
  core/          logique métier pure (calculs, parsing) + tests
  storage/       persistance locale
  features/      écrans et logique par fonctionnalité
  utils/         formats (nombres, dates)
doc/
```

Propose-moi la structure finale avant de la créer si elle diffère de celle-ci.

## Étape 1.2 — Design system

1. Crée `theme/` avec les tokens (palette du PROMPT 0 en clair et sombre, espacements, rayons, typographie, tailles) et un `ThemeProvider` qui suit le thème du système (`useColorScheme`).
2. Crée les composants de base, tous alimentés **uniquement** par le thème et les strings :
   `ScreenContainer`, `Text` (variantes : title, subtitle, body, caption, number), `Card`, `Button` (variantes : primary, secondary, ghost), `TextField` numérique avec unité (Mo), `StatBox` (libellé + valeur), `ProgressBar`, `StatusBadge` (en avance / dans les clous / en retard), `Divider`, `EmptyState`.
3. Pas de dégradé, pas de couleur en dur dans un composant.
4. Crée un écran temporaire de démonstration (galerie de composants) pour que je puisse les voir sur mon téléphone en clair et en sombre. Il sera supprimé plus tard.

## Étape 1.3 — Logique métier pure (`core/`)

Écris des **fonctions pures** et leurs **tests unitaires**. Aucune dépendance à React ou au stockage.

**Types** : `Plan` (début, fin, lot1Initial, lot2Initial), `Reading` (horodatage, lot1Restant, lot2Restant, source : `manual | sms | clipboard`).

**Fonctions attendues** :

1. `dailyCap(plan)` = (lot1Initial + lot2Initial) ÷ durée en jours (durée = fin − début, en jours, fractionnaire possible).
2. `elapsedDays(plan, at)` : jours écoulés depuis le début, borné entre 0 et la durée.
3. `theoreticalRemaining(plan, at)` : renvoie `{ lot1, lot2, total }`. Consommation théorique = `plafond × elapsedDays`. On retire d'abord du lot 1, puis du lot 2. Les valeurs ne descendent jamais sous 0.
4. `gap(plan, reading)` : écart = `restant réel total − restant théorique total` à l'horodatage du relevé. Positif = **en avance** (marge), négatif = **en retard** (consommation trop rapide). Renvoie aussi l'écart en **jours** (écart ÷ plafond).
5. `status(gap)` : `ahead | onTrack | behind`, avec une petite tolérance configurable dans `config/` (par ex. ± 0,25 jour de plafond).
6. `dailyForecast(plan)` : tableau prévisionnel, **une ligne par fin de tranche de 24 h**, avec date/heure, consommation du jour (le plafond), lot 1 restant, lot 2 restant. Dernière ligne = fin de période.
7. `daysLeft(plan, at)` et `todayBudgetUsed(...)` si utile pour l'accueil : Mo consommés depuis le début de la tranche de 24 h courante, d'après les relevés disponibles (à documenter clairement si approximatif).
8. `projectedEnd(plan, readings)` : projection simple de la date d'épuisement si je continue au rythme moyen observé (consommation réelle ÷ temps écoulé), comparée à la fin de période.

**Tests obligatoires** (au minimum) :

- Avec l'exemple de référence : plafond = 1 367,33 ; à t = début + 1 jour, lot 1 théorique = 19 142,67 et lot 2 = 20 510 ; à t = début + 15 jours, le lot 1 est à ~0 et le lot 2 commence à baisser ; à la fin, tout est à 0.
- Relevé du premier exemple : à t = début + 1 jour avec lot 1 réel = 20 188 et lot 2 = 20 510 → je suis **en avance** (j'ai consommé 322 Mo contre 1 367,33 théoriques).
- Cas limites : avant le début, après la fin, lots à 0, période de durée différente de 30 jours.

Montre-moi le résultat des tests avant de passer à la suite.

## Étape 1.4 — Parsing des SMS (`core/`)

Le SMS de l'opérateur contient des segments de la forme `nombre MB libellé exp: date`. Exemples réels :

```
Vous avez : 532 MB MB Internet Music Spotify (mois) exp: 2027-01-03 21:36:24 , 20510 MB  Internet (bonus RDV)  exp: 2027-01-03 21:36:24 , 18360 MB Internet (mois)  exp: 2027-01-03 21:36:24 .
Vous avez : 542 MB MB Internet Music Spotify (mois) exp: 2027-01-03 21:36:24 , 20510 MB  Internet (bonus RDV)  exp: 2027-01-03 21:36:24 , 20238 MB Internet (mois)  exp: 2027-01-03 21:36:24 .
Vous avez : 532 MB MB Internet Music Spotify (mois) exp: 2027-01-03 21:36:24 , 20510 MB  Internet (bonus RDV)  exp: 2027-01-03 21:36:24 , 18546 MB Internet (mois)  exp: 2027-01-03 21:36:24 .
Vous avez : 243 MB MB Internet Music Spotify (mois) exp: 2026-12-27 20:35:18 , 4892 MB  Internet (bonus RDV)  exp: 2026-12-27 20:35:18 .
Vous avez : 233 MB MB Internet Music Spotify (mois) exp: 2026-12-27 20:35:18 , 3556 MB  Internet (bonus RDV)  exp: 2026-12-27 20:35:18 .
```

Observations importantes :

- L'ordre des segments **n'est pas fixe** : ne te fie jamais à la position.
- Quand un lot est épuisé, **son segment disparaît** du SMS : segment absent = **0 Mo** pour ce lot.
- Le premier segment a un « MB MB » doublé (particularité de l'opérateur) : le parseur doit l'accepter.
- Il peut y avoir des espaces multiples.
- La date `exp:` est la **fin de la période**, sans fuseau : à interpréter en heure locale.

Écris `parseQuotaSms(text)` :

1. Regex de départ (à valider avec les tests, à améliorer si besoin) :
   `/(\d+(?:[.,]\d+)?)\s*MB\s+(?:MB\s+)?(.+?)\s+exp:\s*(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})/gi`
2. Normalise chaque libellé (trim, espaces multiples réduits à un seul, casse ignorée) puis compare par **égalité exacte** avec les libellés configurés dans `config/` :
   - `Internet (mois)` → lot 1
   - `Internet (bonus RDV)` → lot 2
   - tout autre libellé (dont Spotify) → **ignoré**. Attention : ne pas utiliser un simple « contient », car `Internet Music Spotify (mois)` contient `(mois)`.
3. Renvoie `{ lot1Restant, lot2Restant, expiration } `, ou une erreur explicite si le texte ne ressemble pas à un SMS de quota (aucun segment reconnu).
4. Si aucun segment lot 1 ni lot 2 n'est trouvé mais que le texte commence par `Vous avez`, signale « format non reconnu » plutôt que de renvoyer 0 partout.
5. Les libellés et le motif de reconnaissance (`Vous avez`) sont dans `config/`, jamais dans la fonction.

**Tests** : les 5 SMS ci-dessus (valeurs attendues vérifiées à la main), plus : segment lot 1 absent, segment lot 2 absent, texte sans rapport, espaces multiples, ordre inversé des segments, décimales avec virgule.

## Étape 1.5 — Stockage local

1. Choisis entre `expo-sqlite` et `AsyncStorage` : justifie en 3 lignes. Recommandation : `expo-sqlite` si l'historique doit être interrogeable, sinon `AsyncStorage` suffit pour une petite app. Je valide ton choix avant l'implémentation.
2. Couche `storage/` avec une interface claire (repository) pour : plan courant, historique des plans passés, relevés (liste triée par date, ajout, suppression), réglages.
3. L'UI ne parle jamais directement au stockage : elle passe par des hooks.
4. Prévois une migration de schéma simple (version de schéma stockée).
5. Tests du repository avec un mock.

## Étape 1.6 — CI

1. Crée `.github/workflows/ci.yml` (voir PROMPT 0, section 6) : push/PR vers `develop`, installation avec cache, `lint`, `typecheck`, `test`.
2. Vérifie localement que les mêmes commandes passent.
3. Documente dans `doc/ci-cd.md`.

## Étape 1.7 — Clôture de phase 1

Applique la section 8 du PROMPT 0. Crée au passage :

- `doc/architecture.md` (structure, couches, flux de données),
- `doc/calculs.md` (formules du plafond fixe, restant théorique, écart, avec l'exemple de référence),
- `doc/format-sms.md` (format du SMS, règles d'extraction),
- un `README.md` minimal (sera complété en phase 3).

Propose-moi les commits par étape, sans les exécuter, et attends mon accord avant la phase 2.
