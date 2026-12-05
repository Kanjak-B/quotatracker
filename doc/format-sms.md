# Format du SMS opérateur

Code : `src/core/sms.ts`, `parseQuotaSms(text, labels?, prefix?)` (tests : `src/core/__tests__/sms.test.ts`).

## Exemple

```
Vous avez : 532 MB MB Internet Music Spotify (mois) exp: 2027-01-03 21:36:24 , 20510 MB  Internet (bonus RDV)  exp: 2027-01-03 21:36:24 , 18360 MB Internet (mois)  exp: 2027-01-03 21:36:24 .
```

Chaque segment : `<quantité> MB <libellé> exp: <AAAA-MM-JJ HH:MM:SS>`.

## Particularités

- L'ordre des segments n'est pas fixe.
- Un lot épuisé **disparaît** du SMS : segment absent = 0 Mo.
- Le premier segment peut avoir un « MB MB » doublé.
- Espaces multiples possibles.
- `exp:` est la fin de période, sans fuseau : interprétée en **heure locale**.

## Règles d'extraction

1. Regex de segment (insensible à la casse) :
   `(\d+(?:[.,]\d+)?)\s*MB\s+(?:MB\s+)?(.+?)\s+exp:\s*(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})`
2. Le libellé est normalisé (trim, espaces réduits, minuscules) puis comparé par **égalité exacte** aux libellés configurés (`SMS_LOT_LABELS` dans `src/config`, modifiables dans les réglages) :
   - `Internet (mois)` → lot 1
   - `Internet (bonus RDV)` → lot 2
   - tout autre libellé (dont `Internet Music Spotify (mois)`) est ignoré. Il ne faut pas utiliser « contient » : le libellé Spotify contient `(mois)`.
3. Les décimales acceptent la virgule ou le point.
4. `expiration` est la date `exp:` du premier lot reconnu.

## Résultat

| Cas | Résultat |
|---|---|
| Au moins un lot reconnu | `{ ok: true, value: { lot1Remaining, lot2Remaining, expiration } }` (lot absent = 0) |
| Aucun lot reconnu, texte commençant par `Vous avez` (`SMS_PREFIX`) | `{ ok: false, error: 'unrecognizedFormat' }` |
| Aucun lot reconnu, autre texte | `{ ok: false, error: 'notQuotaSms' }` |

Conséquence : un SMS où les deux lots suivis sont épuisés (seul le segment Spotify reste) est signalé « format non reconnu », comme demandé, plutôt que de renvoyer 0 / 0.
