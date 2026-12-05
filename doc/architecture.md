# Architecture

App Android Expo (SDK 58) / React Native, TypeScript strict. Navigation : Expo Router (`main: expo-router/entry`), routes dans `src/app/`.

## Structure

```
src/
  app/         routes Expo Router (fichiers minces qui réexportent les écrans de features/)
  config/      constantes métier (durée par défaut, tolérance, libellés et motif SMS, durées)
  theme/       tokens clair/sombre, ThemeProvider, useTheme
  strings/     textes de l'interface (français)
  components/  composants UI réutilisables, alimentés uniquement par le thème (voir composants.md)
  core/        logique métier pure (calculs, parsing SMS, validation des saisies) + tests
  storage/     persistance locale (repository, migrations) + QuotaDataProvider / useQuotaData
  features/    écrans et logique d'affichage par fonctionnalité (home, reading, forecast, settings, plan)
  utils/       formatage (nombres, dates), toasts et confirmations
```

## Navigation

```
src/app/_layout.tsx          Stack racine : ThemeProvider + QuotaDataProvider
  (tabs)/_layout.tsx         barre d'onglets
    index.tsx                Accueil
    reading.tsx              Relevé
    forecast.tsx             Prévisions
    settings.tsx             Réglages
  plan/new.tsx               Nouvelle période (écran empilé)
  about.tsx                  À propos (écran empilé)
```

Les écrans qui ont besoin d'une période passent par `PlanGate` (`features/shared`), qui gère le chargement, les erreurs et l'état vide « Aucune période ».

## Écoute SMS

L'écran Relevé dépend de l'interface `SmsListener` (`features/reading/listen/types.ts`) : `requestPermission`, `startListening`, `stopListening`, `getPendingSms`, `onSmsReceived`. `features/reading/listen/index.ts` utilise le module natif `modules/sms-listener` (voir `module-sms.md`) lorsqu'il est présent dans le binaire, sinon une implémentation factice (Expo Go) qui émet un SMS d'exemple 3 s après le début de l'écoute. La machine d'états (`listenMachine.ts`) est pure et testée.

## Couches

```
app (routes)  ──►  features (écrans)  ──►  components  ──►  theme, strings
      │
      ├──►  core (fonctions pures)  ──►  config
      │
      └──►  useQuotaData (storage/QuotaDataProvider)
                 │
                 ▼
           QuotaRepository  ──►  KeyValueStore (expo-sqlite/kv-store)
```

- **`core/`** ne dépend ni de React ni du stockage : entrées/sorties simples, horodatages en millisecondes epoch, quantités en Mo. Testé unitairement.
- **`storage/`** : l'UI ne l'appelle jamais directement. Elle passe par `useQuotaData()`, qui expose les données et les actions (`startPlan`, `deleteArchivedPlan`, `updateCurrentPlanEnd`, `addReading`, `deleteReading`, `updateSettings`).
- **`features/*/…Summary.ts`, `forecastLines.ts`** : dérivation pure des données affichées (testée), séparée du rendu.
- **`components/`** : aucune couleur, taille ou texte en dur. Tout vient de `theme/` et `strings/`.

## Flux de données

1. Au démarrage, `QuotaDataProvider` charge le document stocké (`repository.load()`), en appliquant les migrations si nécessaire.
2. Une action (ex. nouveau relevé) passe par le repository, qui lit, modifie et réécrit le document, puis renvoie le nouvel état, poussé dans le contexte React.
3. Les écrans dérivent l'affichage (restant théorique, écart, état, prévisions) en appelant les fonctions de `core/` sur ces données.

## Stockage

Choix : `expo-sqlite/kv-store` (API identique à AsyncStorage, module Expo officiel, inclus dans Expo Go). Le volume est faible (une période ≈ quelques dizaines de relevés), donc un seul document JSON suffit, sans requêtes SQL. L'interface `QuotaRepository` permet de passer à des tables SQL plus tard sans toucher à l'UI.

Document stocké sous la clé `quotatracker:data` :

| Champ | Contenu |
|---|---|
| `schemaVersion` | version du schéma (actuellement 2 ; la v2 ajoute `settings.themeMode`) |
| `currentPlan` | période courante + ses relevés triés par date, ou `null` |
| `history` | périodes archivées (avec leurs relevés), la plus récente en premier |
| `settings` | libellés SMS des lots, préférence de thème (`system`, `light`, `dark`) |

- **Écritures sérialisées** : deux mises à jour simultanées ne s'écrasent pas.
- **Migrations** : `migrations[n]` fait passer un document de la version n à n + 1. Une donnée illisible ou d'une version plus récente lève une erreur au lieu d'être écrasée.
- **Nouvelle période** : la précédente est archivée dans `history`, jamais supprimée silencieusement.

## Thème

`ThemeProvider` reçoit la préférence enregistrée (`settings.themeMode`) : `system` suit le téléphone (`useColorScheme`), `light` / `dark` forcent un mode (bouton de l'en-tête ou Réglages > Apparence). Les composants natifs (alertes, sélecteur de date) suivent toujours le téléphone. Couleurs unies uniquement, sans dégradé ; les variantes `*Soft` servent de fonds teintés et les cartes ont une ombre légère en mode clair. `app.json` déclare `userInterfaceStyle: "automatic"`. `expo-system-ui` est installé, car il est requis pour que ce réglage soit pris en compte sur Android en development build. Les couleurs `success` et `warning` du mode clair sont plus foncées que la palette du prompt 0, pour atteindre un contraste de 4,5:1 sur fond blanc.
