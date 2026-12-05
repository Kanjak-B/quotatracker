import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Pressable, View } from 'react-native';

import { strings } from '../strings';
import { useTheme } from '../theme';
import { formatDateTime } from '../utils/format';
import { Text } from './Text';

type Props = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  error?: string;
};

/** Date + time field: opens the Android date picker, then the time picker. */
export function DateTimeField({ label, value, onChange, error }: Props) {
  const theme = useTheme();
  const { colors } = theme;

  const pickTime = (date: Date) =>
    DateTimePickerAndroid.open({
      value: date,
      mode: 'time',
      is24Hour: true,
      onChange: (event, time) => {
        if (event.type === 'set' && time) onChange(time.getTime());
      },
    });

  const open = () =>
    DateTimePickerAndroid.open({
      value: new Date(value),
      mode: 'date',
      onChange: (event, date) => {
        if (event.type === 'set' && date) pickTime(date);
      },
    });

  return (
    <View style={{ gap: theme.spacing.xs }}>
      <Text variant="caption" tone="textMuted">
        {label}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} : ${formatDateTime(value)}`}
        accessibilityHint={strings.dateField.hint}
        onPress={open}
        style={({ pressed }) => ({
          minHeight: theme.sizes.minTouch,
          justifyContent: 'center',
          paddingHorizontal: theme.spacing.md,
          borderRadius: theme.radii.md,
          borderWidth: theme.sizes.borderWidth,
          borderColor: error ? colors.danger : colors.border,
          backgroundColor: colors.surface,
          opacity: pressed ? theme.opacity.pressed : 1,
        })}
      >
        <Text>{formatDateTime(value)}</Text>
      </Pressable>
      {error ? (
        <Text variant="caption" tone="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
