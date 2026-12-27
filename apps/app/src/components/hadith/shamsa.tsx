import { Image } from 'expo-image';
import { View, type StyleProp, type ViewStyle } from 'react-native';

/** The medallion of manuscript bindings, drawn in one colour. Decoration only. */
export function Shamsa({ size, color, opacity, style }: { size: number; color: string; opacity: number; style?: StyleProp<ViewStyle> }) {
  // The view carries the position: expo-image does not mirror `start` and `end` on the web.
  return (
    <View style={[{ position: 'absolute', width: size, height: size, opacity, pointerEvents: 'none' }, style]}>
      <Image source={require('../../../assets/images/shamsa.svg')} tintColor={color} style={{ width: size, height: size }} accessible={false} />
    </View>
  );
}
