import { TextInput, View } from 'react-native';

import { strings } from '../strings';
import { useTheme } from '../theme';
import { Text } from './Text';

type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  unit?: string;
  error?: string;
  placeholder?: string;
};

/** Numeric input with a unit suffix (Mo by default). */
export function TextField({
  label,
  value,
  onChangeText,
  unit = strings.units.mb,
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
          keyboardType="decimal-pad"
          style={[theme.typography.body, { flex: 1, color: colors.text }]}
        />
        <Text tone="textMuted">{unit}</Text>
      </View>
      {error ? (
        <Text variant="caption" tone="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
