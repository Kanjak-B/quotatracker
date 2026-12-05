# Module SMS (`modules/sms-listener`)

Module Expo local en Kotlin, détecté automatiquement par l'autolinking d'Expo (dossier `modules/` + `expo-module.config.json`). Il n'existe que dans l'APK (ou un development build) : **Expo Go ne peut pas recevoir de SMS**. Dans Expo Go, l'app utilise une implémentation factice (`fakeSmsListener`), qui émet un SMS d'exemple.

## Fichiers

| Fichier | Rôle |
|---|---|
| `android/src/main/AndroidManifest.xml` | Permission `RECEIVE_SMS` et receiver statique. Fusionné par Gradle dans le manifeste de l'app : rien à configurer dans `app.json`, `expo prebuild --clean` ne casse rien. |
| `SmsReceiver.kt` | `BroadcastReceiver` sur `android.provider.Telephony.SMS_RECEIVED`. Concatène les parties d'un SMS long et transmet le texte à `SmsStore`. |
| `SmsStore.kt` | `SharedPreferences` privées : fenêtre d'écoute (fin + motif) et SMS capturé en attente. |
| `SmsListenerModule.kt` | API exposée au JS, demande de permission, envoi de l'événement. |
| `src/SmsListenerModule.ts` | Types TS ; `requireOptionalNativeModule` renvoie `null` hors APK. |

Côté app : `src/features/reading/listen/nativeSmsListener.ts` adapte le module à l'interface `SmsListener`, et `index.ts` choisit le module natif s'il existe, sinon le factice.

## API

| Fonction | Effet |
|---|---|
| `requestPermission()` | Popup Android `RECEIVE_SMS`. Résout `granted`, `denied` ou `blocked` (refus définitif : Android ne redemandera plus). |
| `startListening(durationMs, pattern)` | Ouvre une fenêtre d'écoute (2 min, `SMS_LISTEN_DURATION_MS`) pour les SMS correspondant à `pattern` : expression régulière `SMS_CAPTURE_PATTERN` (commence par « Vous avez », contient un nombre suivi de « MB » puis « exp: »). Un autre SMS commençant par « Vous avez » ne consomme donc pas la fenêtre. |
| `stopListening()` | Ferme la fenêtre. |
| `getPendingSms()` | Renvoie puis efface le SMS capturé en arrière-plan (`{ body, receivedAt }` ou `null`). |
| événement `onSmsReceived` | `{ body, receivedAt }`, émis si l'app est au premier plan **et** que l'écran d'écoute est abonné. Sinon le SMS reste en attente pour `getPendingSms()`. |

## Déroulé

1. « Écouter » : permission demandée si besoin, puis `startListening` enregistre la fin de fenêtre et le motif. En cas d'erreur native, l'écran affiche « autorisation refusée » au lieu de rester bloqué.
2. Tu composes le code USSD hors de l'app : elle passe en arrière-plan (voire est suspendue).
3. Le SMS arrive. Android réveille le receiver, **déclaré dans le manifeste**, même si l'app n'est plus active (`SMS_RECEIVED` fait partie des broadcasts autorisés en arrière-plan depuis Android 8).
4. Le receiver garde le SMS **seulement si** une fenêtre est ouverte et que le texte correspond au motif. Il le stocke et ferme la fenêtre (un seul SMS par fenêtre).
5. Si l'app est au premier plan et l'écran d'écoute affiché, le module envoie aussitôt `onSmsReceived`. Sinon, au retour dans l'app (`AppState` → `active`), `getPendingSms()` récupère le SMS.
6. Le texte passe par `parseQuotaSms` puis par l'écran de confirmation, comme le copier-coller. Le relevé est refusé s'il tombe hors de la période (avant le début ou après la fin) : proposer alors une nouvelle période.

## Sécurité et vie privée

- **Seule permission sensible : `RECEIVE_SMS`**. Pas de `READ_SMS`, pas d'accès à la boîte de réception.
- Le receiver est protégé par `android:permission="android.permission.BROADCAST_SMS"` : seul le système peut lui envoyer un SMS.
- Les SMS hors fenêtre ou ne correspondant pas au motif ne sont ni lus au-delà du test du motif, ni stockés, ni journalisés.
- Rien ne quitte le téléphone (aucun appel réseau dans l'app).
- Permissions inutiles du modèle Expo retirées via `android.blockedPermissions` dans `app.json` (stockage externe, superposition, vibration). `INTERNET` reste déclarée par le modèle (permission normale, requise par les builds de développement) mais n'est pas utilisée.

## Tests

Le code Kotlin n'a pas de tests automatisés (il faudrait un émulateur Android). Côté JS, ces tests utilisent un faux module :

- `nativeSmsListener.test.ts` : transmission des appels et abonnement à l'événement ;
- `useSmsListen.test.ts` : écoute, SMS au premier plan, SMS en attente à la reprise, refus définitif, arrêt ;
- `listenMachine.test.ts` : machine d'états ;
- `capturePattern.test.ts` : le motif de capture accepte les vrais SMS de quota et ignore les autres « Vous avez… ».

## Déboguer sur le téléphone (facultatif)

Si un SMS n'est pas capté, installer seulement les **platform-tools** Android (`adb`, zip d'environ 15 Mo, sans Android Studio), activer le **débogage USB**, brancher le téléphone puis :

```bash
adb logcat | grep -i -E "smslistener|SmsReceiver|AndroidRuntime"
```
