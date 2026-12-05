# Construire et installer l'APK

L'APK est construit par GitHub Actions (workflow `release.yml`, voir `ci-cd.md`) : rien à installer sur l'ordinateur, pas besoin d'Android Studio ni de compte Expo.

> Pourquoi un APK ? Expo Go ne contient pas notre module natif de réception des SMS. Pour le reste de l'app (sans écoute SMS réelle), `npm start` + Expo Go suffit toujours.

## 1. Lancer le build

1. Pousser le code : `git push origin develop`.
2. Créer et pousser un tag de version (le numéro doit être nouveau à chaque build) :
   ```bash
   git tag v0.1.1
   git push origin v0.1.1
   ```
3. Attendre la fin dans l'onglet **Actions** (environ 10 à 15 min, coche verte). L'APK est joint à la **release** du tag (onglet **Releases**), facile à télécharger depuis le téléphone.

Le bouton manuel **Actions** > **Android APK** > **Run workflow** n'apparaît que lorsque le workflow est présent sur la branche par défaut (`master`) : avant la fusion de `develop` dans `master`, passer par un tag.

## 2. Récupérer l'APK

Dans le run terminé, section **Artifacts**, télécharger **quotatracker-apk** (fichier zip). Le dézipper : il contient `quotatracker-develop.apk`.

Pour le mettre sur le téléphone, au choix :
- télécharger le zip directement depuis le navigateur du téléphone (connecté à GitHub), puis l'extraire avec l'app **Fichiers** ;
- ou copier l'APK depuis l'ordinateur (câble USB, Google Drive, e-mail à soi-même).

## 3. Installer sur Android 10

1. Ouvrir l'APK depuis l'app **Fichiers** (ou le navigateur).
2. Si Android bloque l'installation : **Paramètres** > **Applications** > **Accès spéciaux** > **Installer des applis inconnues** > choisir l'app utilisée pour ouvrir l'APK (Fichiers, Chrome…) > **Autoriser**. Revenir et relancer l'installation.
3. Si le message « You can't install the app on your device » (ou « Bloquée par Play Protect ») apparaît : c'est **Play Protect** qui se méfie d'une app hors Play Store utilisant les SMS. Ouvrir **Play Store** > photo de profil > **Play Protect** > ⚙️ > désactiver **Analyser les applis avec Play Protect**, installer l'APK, puis **réactiver** Play Protect (l'app installée reste en place).
4. Ouvrir **quotatracker**.

**Mises à jour** : refaire les mêmes étapes. Le nouvel APK s'installe par-dessus l'ancien et **les données sont conservées** (même clé de signature). Ne pas désinstaller l'app : cela efface les données locales.

## 4. Scénario de test réel

1. **Réglages** > **Nouvelle période** : saisir la période et les lots de ton forfait actuel.
2. **Relevé** > **Écoute SMS** > **Écouter** : accepter l'autorisation « recevoir des SMS ».
3. Pendant le compte à rebours, quitter l'app, composer ton code USSD, attendre le SMS de l'opérateur.
4. Revenir dans l'app : l'écran de confirmation affiche lot 1, lot 2 et la fin indiquée par le SMS. Comparer avec le SMS reçu.
5. Confirmer : l'accueil se met à jour.
6. Cas « lot épuisé » : quand un lot n'apparaît plus dans le SMS, vérifier qu'il est affiché à 0.
7. Refaire le test **en gardant l'app ouverte** (le SMS doit apparaître sans quitter l'app), puis **sans rien faire pendant 2 min** (état « Aucun SMS reçu à temps »).
8. Refuser l'autorisation deux fois : l'app doit expliquer comment l'activer et proposer le copier-coller.

## 5. Si le SMS n'est pas capté (pièges Android 10)

| Cause | Solution |
|---|---|
| L'app a été **forcée à l'arrêt** (Paramètres > Applications > Forcer l'arrêt) | Android ne réveille plus ses receivers tant qu'elle n'est pas rouverte : rouvrir l'app, relancer l'écoute. |
| **Économiseur de batterie** / optimisation | Paramètres > Applications > quotatracker > Batterie > **Ne pas optimiser** (ou désactiver l'économiseur pendant le test). |
| Surcouche constructeur (Xiaomi, Huawei, Oppo, Samsung…) | Autoriser le **démarrage automatique** / retirer l'app des « applis en veille ». |
| Autorisation refusée définitivement | Paramètres > Applications > quotatracker > Autorisations > **SMS** > Autoriser. |
| Fenêtre expirée (2 min) | Relancer « Écouter » avant de composer le code USSD. |
| La réponse arrive en **pop-up USSD** et non par SMS | Rien à capter : utiliser la saisie manuelle. |
| Libellés des lots changés par l'opérateur | Réglages > Avancé : corriger les libellés. |

Filet de sécurité dans tous les cas : copier le SMS, puis **Relevé** > **Coller**.

Pour aller plus loin : `adb logcat` (voir `module-sms.md`).
