# CI/CD

Workflows GitHub Actions, dans `.github/workflows/`.

## CI — `ci.yml`

- **Déclenchement** : push et pull request vers `develop`. Un nouveau commit annule le run précédent de la même branche.
- **Environnement** : Ubuntu, Node 24 (LTS), cache npm basé sur `package-lock.json`.
- **Étapes** :

| Étape | Commande | Vérifie |
|---|---|---|
| Installation | `npm ci` | dépendances exactes du lockfile |
| Lint | `npm run lint` | ESLint (`eslint-config-expo`) + formatage Prettier |
| Typecheck | `npm run typecheck` | TypeScript strict (`tsc --noEmit`) |
| Tests | `npm test -- --ci` | tests unitaires Jest (`jest-expo`) |

Aucun secret n'est nécessaire.

### Reproduire en local

```bash
npm ci
npm run lint
npm run typecheck
npm test
```

`npm run format` corrige le formatage avant un commit.

## CD

Construction de l'APK Android : ajoutée en phase 3.
