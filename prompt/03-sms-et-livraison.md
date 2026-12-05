# PHASE 3 — Lecture SMS Android, livraison (CD), documentation

Prérequis : phases 1 et 2 terminées et validées. Respecte toutes les règles du PROMPT 0 (pas de commit sans mon accord, étapes une par une, rien en dur, aucun dégradé).

## Contexte technique

- Mon téléphone est sous **Android 10**. La permission `RECEIVE_SMS` se demande normalement via la popup standard au runtime. Pas de « paramètres restreints » (c'est propre à Android 13+, ne perds pas de temps dessus).
- **Expo Go ne peut pas lire les SMS.** Il faut un **development build** avec du code natif (`expo prebuild` + build local ou EAS).
- Je veux **le moins de permissions possible** : seulement `RECEIVE_SMS`. **Pas de `READ_SMS`**, pas d'accès à la boîte de réception, uniquement les SMS entrants pendant une fenêtre d'écoute que je déclenche.
- Ne pas utiliser `react-native-android-sms-listener` (peu maintenue, risque d'incompatibilité avec les versions récentes d'Expo). On écrit un **petit module Expo local en Kotlin**.

Si le module de ta version d'Expo impose une autre approche (Expo Modules API, config plugin), consulte la doc officielle et dis-moi ce que tu retiens avant de coder.

## Étape 3.1 — Recherche et plan (sous-agent de recherche)

Utilise un sous-agent pour lire la doc officielle Expo sur : Expo Modules API (module local), config plugins, `expo prebuild`, ajout de permissions Android. Reviens avec un plan de 10 lignes max :

- structure du module local (ex. `modules/sms-listener/`),
- comment la permission et le receiver sont déclarés (config plugin ou manifest du module),
- comment les événements remontent au JS,
- comment on construit et installe le development build sur mon téléphone.

Attends mon « ok » avant de coder.

## Étape 3.2 — Module natif Kotlin `sms-listener`

Comportement attendu :

1. **API JS** (derrière l'interface `SmsListener` déjà définie en phase 2) :
   - `requestPermission()` : demande `RECEIVE_SMS` (popup Android) ; renvoie `granted | denied`.
   - `startListening(durationMs)` : démarre une fenêtre d'écoute.
   - `stopListening()`.
   - événement `onSmsReceived({ body, receivedAt })`.
   - `getPendingSms()` : renvoie un SMS capturé pendant que l'app était en arrière-plan (voir point 3).
2. **BroadcastReceiver** sur `android.provider.Telephony.SMS_RECEIVED`. Il ne traite un SMS **que si** une fenêtre d'écoute est active (horodatage de fin d'écoute stocké dans des `SharedPreferences`) **et** que le texte correspond au motif configuré (`Vous avez`, venant de `config/`, passé au module au démarrage de l'écoute).
3. **Important : je compose le code USSD en dehors de l'app**, donc l'app passe en arrière-plan pendant l'écoute et peut être suspendue. Le receiver doit donc être **déclaré dans le manifest** (statique), stocker le SMS capturé dans les `SharedPreferences`, puis :
   - émettre l'événement au JS si l'app est au premier plan,
   - sinon, permettre à l'app de le récupérer avec `getPendingSms()` à la reprise (`AppState` → `active`).
4. L'écoute s'arrête **automatiquement** après la durée définie (valeur dans `config/`, par défaut 2 minutes) ou dès qu'un SMS correspondant est capturé. Ne capture qu'**un seul** SMS par fenêtre.
5. Aucun SMS non correspondant n'est lu, stocké ni journalisé. Aucune donnée ne quitte le téléphone.
6. Gère les SMS multi-parties (concaténer les `pdus` du même message).
7. Config plugin Expo (ou configuration du module) qui ajoute `RECEIVE_SMS` au manifest et déclare le receiver, de façon **reproductible** : un `expo prebuild --clean` ne doit pas casser la fonctionnalité.

## Étape 3.3 — Branchement dans l'app

1. Remplace l'implémentation factice de phase 2 par le vrai module, sans changer l'UI.
2. Flux de l'écran Relevé, mode C :
   - Je touche « Écouter » → permission demandée si nécessaire → compte à rebours visible.
   - Je compose le code USSD (hors app), le SMS arrive.
   - À mon retour dans l'app (ou si elle est restée ouverte), l'app affiche le récapitulatif de confirmation (lot 1, lot 2, fin d'expiration) **via le même parseur** `parseQuotaSms`.
   - Si le parseur échoue : message clair + proposition de copier-coller le SMS (mode B).
3. Si la permission est refusée définitivement : explique comment l'activer dans les réglages d'Android et propose le mode B (coller).
4. Si l'écoute expire sans SMS : état « expiré » avec bouton pour réessayer.
5. Tests : parseur avec les SMS réels (déjà fait), machine d'états du mode Écoute avec un faux module, gestion du SMS en attente à la reprise.

## Étape 3.4 — Build et installation sur mon téléphone

1. Produis le development build / l'APK et explique-moi, en étapes simples et vérifiées, comment l'installer sur mon téléphone Android 10 (build local avec Android SDK si installé, sinon EAS Build ; dis-moi lequel tu recommandes et pourquoi).
2. Donne-moi un **scénario de test réel** : créer la période, appuyer sur Écouter, composer mon code USSD, vérifier que le SMS est capté et que les valeurs sont correctes (y compris quand un lot est épuisé).
3. Liste les pièges connus sur Android 10 (économiseur de batterie, démarrage en arrière-plan) et ce qu'il faut régler si le SMS n'est pas capté.
4. Documente tout dans `doc/module-sms.md` et `doc/build.md`.

## Étape 3.5 — Pipeline CD

1. Crée `.github/workflows/release.yml` (ou équivalent selon l'hébergeur) :
   - déclenchement manuel (`workflow_dispatch`) et sur tag `v*`,
   - installation, `expo prebuild`, build Gradle d'un APK Android, publication de l'APK en **artefact** du workflow (et en release GitHub si le tag est utilisé),
   - cache des dépendances et de Gradle.
2. Signature : liste précisément les secrets nécessaires (keystore, mots de passe) et comment les créer et les ajouter. **N'invente aucun secret.** Sans keystore configuré, le workflow doit produire un APK de debug/non signé et le dire clairement.
3. Documente dans `doc/ci-cd.md` (mise à jour de la version de phase 1).
4. Si le build CI échoue pour une raison d'environnement, dis-le honnêtement et propose une alternative.

## Étape 3.6 — README et documentation finale

1. **README.md** à la racine, clair, simple, **court** :
   - ce que fait l'app (3 lignes),
   - fonctionnalités principales (liste courte),
   - prérequis, installation, lancement, build de l'APK,
   - structure du projet (dossiers principaux),
   - lien vers `doc/` pour le détail.
2. **`doc/`** contient toute la documentation : `architecture.md`, `calculs.md`, `format-sms.md`, `composants.md`, `module-sms.md`, `build.md`, `ci-cd.md`. Ajoute un `doc/README.md` qui sert d'index.
3. Vérifie que rien n'est documenté en double ailleurs, que les exemples de calcul sont à jour et que les commandes décrites fonctionnent réellement.

## Étape 3.7 — Revue finale (sous-agent de revue)

Lance un sous-agent de revue sur l'ensemble du projet et corrige ou signale :

- valeurs en dur restantes dans les écrans (couleurs, textes, constantes métier),
- gradients ou couleurs hors thème,
- composants dupliqués ou écrans trop longs,
- cas limites non gérés (période terminée, SMS inconnu, lot absent, relevé avant le début),
- dépendances inutiles, avertissements lint/TypeScript,
- permissions Android : seulement `RECEIVE_SMS`.

## Étape 3.8 — Clôture

Applique la section 8 du PROMPT 0. Donne-moi :

- le récapitulatif de ce qui a été livré,
- ce qui reste à tester à la main,
- les améliorations possibles pour plus tard (ex. notifications, widget, export des relevés), **sans les implémenter**,
- la liste des commits proposés (sans les exécuter). J'indiquerai quand commit et push.
