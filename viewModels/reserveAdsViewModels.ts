import { useMemo } from 'react';
import { Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const useReserveAdsViewModels = () => {
  const insets = useSafeAreaInsets();
  const { height } = Dimensions.get('window');
  const viewHeight = useMemo(() => {
    return (height - insets.top - 56 - insets.bottom) * 0.66;
  }, [height, insets.top, insets.bottom]);
  return {
    viewHeight,
  };
};
