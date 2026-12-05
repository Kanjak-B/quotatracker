import { TextInput, View } from 'react-native';

import { strings } from '../strings';
import { useTheme } from '../theme';
import { Text } from './Text';

type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  /** Numeric keyboard with a unit suffix (default); false for free text without unit. */
  numeric?: boolean;
  unit?: string;
  error?: string;
  placeholder?: string;
};

/** Input field, numeric with a unit suffix (Mo) by default. */
export function TextField({
  label,
  value,
  onChangeText,
  numeric = true,
  unit = numeric ? strings.units.mb : undefined,
  error,
  placeholder,
}: Props) {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <Text variant="caption" tone="textMuted">
        {label}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: theme.sizes.minTouch,
          paddingHorizontal: theme.spacing.md,
          borderRadius: theme.radii.md,
          borderWidth: theme.sizes.borderWidth,
          borderColor: error ? colors.danger : colors.border,
          backgroundColor: colors.surface,
        }}
      >
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          keyboardType={numeric ? 'decimal-pad' : 'default'}
          style={[theme.typography.body, { flex: 1, color: colors.text }]}
        />
        {unit ? <Text tone="textMuted">{unit}</Text> : null}
      </View>
      {error ? (
        <Text variant="caption" tone="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
