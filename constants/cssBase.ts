import { StyleSheet } from 'react-native';
import { colors } from '@/components/ui';
const styles = StyleSheet.create({
  tx_p: {
    color: colors.textColors.primary,
  },
  tx_s: {
    color: colors.textColors.secondary,
  },
  tx_placeHolder: {
    color: colors.textColors.placeholder,
  },
  tx_error: {
    color: colors.error,
  },

  bg_p: {
    backgroundColor: colors.bgPrimary,
  },
  bg_s: {
    backgroundColor: colors.bgSecondary,
  },
});

export default styles;
