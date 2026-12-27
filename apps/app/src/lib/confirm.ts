import { Alert, Platform } from 'react-native';

/** Asks before something that cannot be undone. `Alert` does nothing in the browser. */
export function confirm(message: string, yes: string, no: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onYes();
    return;
  }
  Alert.alert(message, undefined, [
    { text: no, style: 'cancel' },
    { text: yes, style: 'destructive', onPress: onYes },
  ]);
}
