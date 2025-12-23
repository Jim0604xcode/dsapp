import { log } from '@/analysis/analytics';
import React, { useRef } from 'react';
import {
  TouchableOpacity as RNTouchableOpacity,
  TouchableOpacityProps as RNTouchableOpacityProps,
  StyleSheet,
  ActivityIndicator,
  GestureResponderEvent,
} from 'react-native';
import { twMerge } from 'tailwind-merge';

export interface TouchableOpacityProps extends RNTouchableOpacityProps {
  /**
   * Whether the touchable is in a loading state
   */
  loading?: boolean;

  /**
   * Loading indicator color, defaults to white
   */
  loadingColor?: string;

  /**
   * Custom class name using tailwind
   */
  className?: string;

  /**
   * Active opacity (transparency when pressed)
   * Defaults to 0.7 for better feedback than React Native's default 0.2
   */
  activeOpacity?: number;

  /**
   * Children components
   */
  children: React.ReactNode;

  /**
   * make touch point bigger
   */
  hitSlop?: RNTouchableOpacityProps['hitSlop'];

  /**
   * Event id to log
   */
  eventId?: string | null;
  /* Debounce delay in milliseconds to prevent rapid clicks
   * Defaults to 300ms
   */
  debounceDelay?: number;
}

/**
 * A custom TouchableOpacity component with consistent styling and behavior
 */
export const TouchableOpacity_ = ({
  loading = false,
  loadingColor = '#fff',
  className = '',
  activeOpacity = 0.7,
  disabled = false,
  style,
  children,
  onPress,
  hitSlop = { top: 10, bottom: 10, left: 10, right: 10 },
  eventId = null,
  debounceDelay = 300,
  ...props
}: TouchableOpacityProps) => {
  // Use ref to track the last press time for debouncing
  const lastPressTime = useRef<number>(0);

  // Merge styles with className
  const combinedStyle = [disabled && styles.disabled, style];

  // Log event id when not null
  const logEventId = () => {
    if (eventId) {
      log(eventId);
    }
  };
  // Handle press when not loading and not disabled
  //
  // Handle press with debounce logic to prevent rapid clicks
  const handlePress = (e: GestureResponderEvent) => {
    const currentTime = Date.now();
    const timeSinceLastPress = currentTime - lastPressTime.current;

    // Check if enough time has passed since the last press
    if (timeSinceLastPress < debounceDelay) {
      return; // Ignore this press - too soon after the last one
    }

    // Update the last press time
    lastPressTime.current = currentTime;

    // Proceed with the press if not loading and not disabled
    if (!loading && !disabled && onPress) {
      logEventId();
      onPress(e);
    }
  };

  return (
    <RNTouchableOpacity
      className={twMerge(
        // 'items-center justify-center',
        disabled ? 'opacity-50' : '',
        className,
      )}
      style={combinedStyle}
      activeOpacity={activeOpacity}
      disabled={disabled || loading}
      onPress={handlePress}
      hitSlop={hitSlop}
      {...props}>
      {loading ? (
        // Show loading indicator when in loading state
        <ActivityIndicator color={loadingColor} size="small" />
      ) : (
        // Show children when not loading
        <>{children}</>
      )}
    </RNTouchableOpacity>
  );
};

const styles = StyleSheet.create({
  disabled: {
    opacity: 0.5,
  },
});

export default TouchableOpacity_;
