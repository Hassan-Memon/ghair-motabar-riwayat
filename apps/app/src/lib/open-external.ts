import * as WebBrowser from 'expo-web-browser';
import { Linking } from 'react-native';

/**
 * Open a website link or PDF in an in-app browser sheet on phones; `tel:` and `mailto:` links
 * go to the phone's dialler or mail app.
 */
export function openExternal(url: string): void {
  if (!/^https?:/i.test(url)) {
    void Linking.openURL(url).catch(() => undefined);
    return;
  }
  void WebBrowser.openBrowserAsync(url).catch(() => undefined);
}
