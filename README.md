# QuotaTracker

Application Android qui suit un forfait Internet à deux lots et indique, d'un coup d'œil, si l'on est en avance ou en retard sur un plafond journalier fixe.
Les relevés se font à la main, par copier-coller du SMS opérateur ou en écoutant le SMS reçu après un code USSD.
Toutes les données restent sur le téléphone.

## Fonctionnalités

- Accueil : anneau du restant par lot, état (en avance / en retard), bouton **Écouter le SMS**, plafond du jour, jours restants, graphe, projection
- Relevés : écoute du SMS (permission `RECEIVE_SMS` uniquement), saisie manuelle, copier-coller du SMS
- Prévisions jour par jour, historique des périodes
- Barre d'onglets à icônes, thème clair / sombre (bouton dans l'en-tête ou automatique), écran À propos, interface en français

## Prérequis

- Node.js LTS et npm
- Un téléphone Android (Android 10 ou plus récent)

## Installation et lancement

```bash
npm install
npm start          # puis scanner le QR code avec Expo Go (écoute SMS simulée)
npm run lint && npm run typecheck && npm test
```

## Build de l'APK

Construit par GitHub Actions : onglet **Actions** > **Android APK** > **Run workflow**, puis télécharger l'artefact. Détails et installation : [`doc/build.md`](doc/build.md).

## Structure

```
src/app/               routes (Expo Router)
src/features/          écrans
src/components/        composants UI
src/core/              logique métier pure (calculs, parsing SMS)
src/storage/           persistance locale
src/config, theme, strings, utils
modules/sms-listener/  module natif Kotlin (réception des SMS)
```

Documentation détaillée : [`doc/`](doc/README.md).
