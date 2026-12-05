# Composants

Tous dans `src/components/`, importés via `src/components/index.ts`. Ils ne contiennent aucune valeur en dur : couleurs, espacements, tailles et graisses viennent de `theme/`, et les textes par défaut de `strings/`.

| Composant | Rôle | Props principales |
|---|---|---|
| `ScreenContainer` | Fond d'écran, marges, zones sûres latérales, défilement | `scroll` (défaut `true`) |
| `Text` | Texte thémé | `variant` (`title`, `subtitle`, `body`, `caption`, `number`), `tone` (`text`, `textMuted`, `primary`, `success`, `warning`, `danger`…) |
| `Card` | Carte (surface, bordure fine, coins arrondis) | `ViewProps` |
| `Button` | Bouton ≥ 44 px | `label`, `onPress`, `variant` (`primary`, `secondary`, `ghost`), `disabled` |
| `TextField` | Champ, numérique avec unité Mo par défaut | `label`, `value`, `onChangeText`, `numeric`, `unit`, `error` |
| `DateTimeField` | Date + heure (sélecteurs Android date puis heure) | `label`, `value` (ms), `onChange`, `error` |
| `SegmentedControl` | Choix exclusif (option active remplie et en gras) | `options`, `value`, `onChange` |
| `StatBox` | Libellé + valeur + unité | `label`, `value`, `unit` |
| `ProgressBar` | Barre (empilée) avec repère optionnel | `segments` (`ratio`, `color`), `marker`, `accessibilityLabel` |
| `StatusBadge` | État avec icône + texte + couleur | `status`, `detail`, `size` (`md`, `lg`) |
| `LineChart` | Graphe de lignes (react-native-svg), largeur adaptative | `series`, `xDomain`, `yDomain`, `markerX`, `height`, `xLabels`, `yMaxLabel` |
| `LegendItem` | Pastille de couleur + libellé | `color`, `label`, `dashed` |
| `TableRow` | Ligne de tableau compacte | `cells` (`text`, `tone`, `flex`, `align`), `header`, `highlighted` |
| `Divider` | Séparateur fin | — |
| `EmptyState` | Titre, message, action optionnelle | `title`, `message`, `actionLabel`, `onAction` |
| `LoadingState` | Indicateur de chargement | — |

Accessibilité : une information n'est jamais transmise par la couleur seule (icône, texte ou graisse en plus). Les zones tactiles font au moins 44 px, et les textes suivent la taille de police du système.
