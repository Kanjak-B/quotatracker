# Composants

Tous dans `src/components/`, importés via `src/components/index.ts`. Ils ne contiennent aucune valeur en dur : couleurs, espacements, tailles et graisses viennent de `theme/`, et les textes par défaut de `strings/`.

| Composant | Rôle | Props principales |
|---|---|---|
| `Icon` | Icône Ionicons (`@expo/vector-icons`) colorée par le thème, décorative | `name`, `color`, `size` |
| `IconButton` | Bouton rond 44 px avec icône seule | `icon`, `accessibilityLabel`, `onPress`, `color`, `background` |
| `Logo` | Monogramme « QT » | `size` (`small`, `large`) |
| `RingGauge` | Anneau de progression (arcs successifs) avec repère et contenu central | `segments`, `marker`, `accessibilityLabel`, `children` |
| `StatTile` | Tuile : pastille d'icône, valeur, libellé | `icon`, `label`, `value`, `unit`, `tone` |
| `ListRow` | Ligne type réglages (icône, libellé, valeur, chevron si cliquable) | `icon`, `label`, `value`, `onPress` |
| `ScreenContainer` | Fond d'écran, marges, zones sûres latérales, défilement | `scroll` (défaut `true`) |
| `Text` | Texte thémé | `variant` (`title`, `subtitle`, `body`, `caption`, `number`), `tone` (`text`, `textMuted`, `primary`, `success`, `warning`, `danger`…) |
| `Card` | Carte (surface, bordure fine, coins arrondis) | `ViewProps` |
| `Button` | Bouton ≥ 44 px, icône facultative | `label`, `onPress`, `variant` (`primary`, `secondary`, `ghost`), `icon`, `size` (`normal`, `large`), `disabled` |
| `TextField` | Champ, numérique avec unité Mo par défaut | `label`, `value`, `onChangeText`, `numeric`, `unit`, `error` |
| `DateTimeField` | Date + heure (sélecteurs Android date puis heure) | `label`, `value` (ms), `onChange`, `error` |
| `SegmentedControl` | Choix exclusif (option active remplie et en gras) | `options`, `value`, `onChange` |
| `StatBox` | Libellé + valeur + unité | `label`, `value`, `unit` |
| `ProgressBar` | Barre (empilée) avec repère optionnel | `segments` (`ratio`, `color`), `marker`, `accessibilityLabel` |
| `StatusBadge` | Pastille d'état teintée : icône + texte + couleur | `status`, `detail`, `size` (`md`, `lg`) |
| `LineChart` | Graphe de lignes (react-native-svg), largeur adaptative | `series`, `xDomain`, `yDomain`, `markerX`, `height`, `xLabels`, `yMaxLabel` |
| `LegendItem` | Pastille de couleur + libellé | `color`, `label`, `dashed` |
| `TableRow` | Ligne de tableau compacte | `cells` (`text`, `tone`, `flex`, `align`), `header`, `highlighted` |
| `Divider` | Séparateur fin | — |
| `EmptyState` | Titre, message, action optionnelle | `title`, `message`, `actionLabel`, `onAction` |
| `LoadingState` | Indicateur de chargement | — |

Accessibilité : une information n'est jamais transmise par la couleur seule (icône, texte ou graisse en plus). Les zones tactiles font au moins 44 px, et les textes suivent la taille de police du système.
