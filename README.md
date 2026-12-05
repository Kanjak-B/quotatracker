# QuotaTracker

Application Android qui suit la consommation d'un forfait Internet à deux lots et indique, d'un coup d'œil, si l'on est en avance ou en retard sur un plafond journalier fixe. Les données restent sur le téléphone.

> En cours de développement (phase 1 : fondations).

## Prérequis

- Node.js LTS et npm
- Expo Go ou un development build sur un téléphone Android

## Installation et lancement

```bash
npm install
npm start          # puis scanner le QR code avec Expo Go
```

## Vérifications

```bash
npm run lint
npm run typecheck
npm test
```

## Structure

`src/` : `config`, `theme`, `strings`, `components`, `core` (logique pure), `storage`, `features`, `utils`.

Documentation détaillée : [`doc/`](doc/) (architecture, calculs, format SMS, CI/CD).
