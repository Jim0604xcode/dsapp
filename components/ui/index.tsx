import { cssInterop } from 'nativewind';
import Svg from 'react-native-svg';

export * from './Button';
export * from './Checkbox';
export { default as colors } from './colors';
export * from './FocusAwareStatusBar';
export * from './Image';
export * from './Input';
export * from './List';
export * from './Modal';
export * from './ProgressBar';
export * from './Text';
export * from './utils';
export * from './TouchableOpacity';

// export base components from react-native
export {
  ActivityIndicator,
  Pressable,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
export { SafeAreaView } from 'react-native-safe-area-context';

// Apply cssInterop to Svg to resolve className string into style
cssInterop(Svg, {
  className: {
    target: 'style',
  },
});
