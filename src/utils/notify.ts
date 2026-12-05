import { Alert, Platform, ToastAndroid } from 'react-native';

import { strings } from '../strings';

/** Short, discreet confirmation message. */
export function showToast(message: string): void {
  if (Platform.OS === 'android') ToastAndroid.show(message, ToastAndroid.SHORT);
}

/** Asks for confirmation before a destructive or important action. */
export function confirmAction(
  title: string,
  message: string,
  confirmLabel: string,
  onConfirm: () => void,
  destructive = false,
): void {
  Alert.alert(title, message, [
    { text: strings.common.cancel, style: 'cancel' },
    { text: confirmLabel, style: destructive ? 'destructive' : 'default', onPress: onConfirm },
  ]);
}
