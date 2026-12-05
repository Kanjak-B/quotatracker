# CI/CD

Workflows GitHub Actions, dans `.github/workflows/`.

## CI — `ci.yml`

- **Déclenchement** : push et pull request vers `develop` et `main` (une pull request `develop` → `main` est donc vérifiée avant la fusion). Un nouveau commit annule le run précédent de la même branche.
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

## CD — `release.yml` (APK Android)

- **Déclenchement** : manuel (onglet **Actions** > **Android APK** > **Run workflow**) ou push d'un tag `v*` (ex. `v1.0.0`).
- **Étapes** : `npm ci`, tests unitaires, `expo prebuild` (génère `android/`, dont le module `sms-listener`), `./gradlew assembleRelease` avec JDK 17, signature, publication.
- **Taille** : seul le code natif `arm64-v8a` est inclus (tous les téléphones Android récents ; `x86`/`x86_64` ne servent qu'aux émulateurs, `armeabi-v7a` aux vieux téléphones 32 bits), et les ressources inutilisées sont retirées. Pour un téléphone 32 bits, remplacer par `-PreactNativeArchitectures=armeabi-v7a`.
- **Résultat** : l'APK `quotatracker-<branche ou tag>.apk` est disponible en **artefact** du run (zip `quotatracker-apk`). Sur un tag, il est aussi joint à une **release GitHub**.
- **Cache** : npm (lockfile) et Gradle (`gradle/actions/setup-gradle`).
- Durée indicative : 10 à 15 min.

### Signature

| Cas | Signature | Conséquence |
|---|---|---|
| Aucun secret configuré (par défaut) | clé de debug du projet généré par Expo (toujours la même) | Les APK s'installent par-dessus les précédents, sans perte de données. La clé est publique : convient à un usage personnel, pas à une publication. |
| Secrets configurés | votre keystore (re-signature avec `apksigner`) | Signature privée. **Le premier passage de la clé de debug à votre clé impose de désinstaller l'app une fois** (les données locales sont alors perdues). |

Secrets facultatifs (GitHub > **Settings** > **Secrets and variables** > **Actions** > **New repository secret**) :

| Secret | Contenu |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | le fichier keystore encodé en base64 |
| `ANDROID_KEYSTORE_PASSWORD` | mot de passe du keystore |
| `ANDROID_KEY_ALIAS` | alias de la clé |
| `ANDROID_KEY_PASSWORD` | mot de passe de la clé |

Créer le keystore (une fois, avec le `keytool` fourni par le JDK) puis l'encoder :

```bash
keytool -genkeypair -v -keystore quotatracker.keystore -alias quotatracker -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 quotatracker.keystore   # PowerShell : [Convert]::ToBase64String([IO.File]::ReadAllBytes("quotatracker.keystore"))
```

Conservez le keystore et ses mots de passe hors du dépôt : sans eux, impossible de publier une mise à jour signée avec la même clé.
