import React from 'react';
import { View, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { colors, Text } from './ui';

interface LoadingOverlayProps {
  visible: boolean;
  text?: string;
  style?: ViewStyle;
  indicatorColor?: string;
  indicatorSize?: 'small' | 'large' | number;
  backgroundColor?: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible,
  text,
  style,
  indicatorColor = 'white',
  indicatorSize = 'large',
  backgroundColor = colors.textColors.border,
}) => {
  if (!visible) return null;

  return (
    <View style={[styles.overlay, { backgroundColor }, style]}>
      <ActivityIndicator size={indicatorSize} color={indicatorColor} />
      {text && <Text className="text-white mt-2">{text}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    zIndex: 10,
  },
});

export default LoadingOverlay;
