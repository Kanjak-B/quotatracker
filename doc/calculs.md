# Calculs

Code : `src/core/quota.ts` (tests : `src/core/__tests__/quota.test.ts`). Quantités en Mo, temps en millisecondes epoch, 1 jour = 24 h.

## Formules

| Fonction | Formule |
|---|---|
| `durationDays(plan)` | `(fin − début) / 24 h` (fractionnaire possible) |
| `dailyCap(plan)` | `(lot1Initial + lot2Initial) / durée`. **Fixe** pour toute la période ; 0 si durée ≤ 0 |
| `elapsedDays(plan, t)` | `(t − début) / 24 h`, borné entre 0 et la durée |
| `daysLeft(plan, t)` | `durée − elapsedDays` |
| `theoreticalRemaining(plan, t)` | consommation théorique `c = plafond × elapsedDays`, retirée **d'abord du lot 1**, puis du lot 2 : `lot1 = max(0, lot1Initial − c)`, `lot2 = max(0, lot2Initial − max(0, c − lot1Initial))`. Tout vaut 0 à partir de la fin |
| `gap(plan, relevé)` | `Mo = restant réel total − restant théorique total` à l'heure du relevé ; `jours = Mo / plafond`. Positif = en avance, négatif = en retard |
| `status(gap)` | `ahead` si `jours > tolérance`, `behind` si `jours < −tolérance`, sinon `onTrack`. Tolérance : `STATUS_TOLERANCE_DAYS` = 0,25 jour |

Les jours sont des **tranches de 24 h à partir de l'heure exacte de début**, pas des jours calendaires. Le restant théorique évolue en continu.

## Prévisions — `dailyForecast(plan)`

Une ligne par fin de tranche de 24 h : `{ index, at, consumption, lot1, lot2 }`, où `consumption` est le plafond (proportionnel pour une dernière tranche partielle). La dernière ligne est la fin de période (tout à 0).

## Budget du jour — `todayBudgetUsed(plan, relevés, t)` (approximatif)

Mo consommés pendant la tranche de 24 h en cours :

- **référence** : dernier relevé antérieur ou égal au début de la tranche, sinon les quantités initiales (début de période) ;
- **dernier relevé** : le plus récent jusqu'à `t`. S'il précède le début de la tranche, le résultat est 0.

Approximation : si le relevé de référence date d'avant le début de la tranche, la consommation entre ce relevé et le début de la tranche est comptée dans la tranche en cours.

## Projection — `projectedEnd(plan, relevés)`

À partir du dernier relevé : `rythme = (total initial − restant réel) / temps écoulé depuis le début`.

- `exhaustionAt` = date du relevé + restant / rythme (ou `null` si rien n'a été consommé) ;
- `remainingAtEnd` = restant estimé à la fin de période (≥ 0) ;
- `runsOutBeforeEnd` = épuisement avant la fin.

Renvoie `null` s'il n'y a aucun relevé après le début.

## Exemple de référence

Période du 04/12/2026 22 h au 03/01/2027 22 h (30 jours), lot 1 = lot 2 = 20 510 Mo (voir `doc/exemple_quota_internet_2026-12_2027-01.md`).

- Plafond : 41 020 / 30 = **1 367,33 Mo/jour**.
- À début + 1 jour : lot 1 théorique = **19 142,67**, lot 2 = 20 510.
- À début + 15 jours : lot 1 ≈ 0, lot 2 = 20 510 ; à début + 16 jours : lot 2 = 19 142,67.
- À la fin : 0 / 0.
- Relevé à début + 1 jour : lot 1 = 20 188, lot 2 = 20 510, soit un total de 40 698 contre 39 652,67 théoriques. Écart **+1 045,33 Mo (+0,76 jour)** : **en avance**. Projection à ce rythme (322 Mo/jour) : il resterait 31 360 Mo à la fin.
