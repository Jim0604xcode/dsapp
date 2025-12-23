import { useRef, useState, useCallback } from 'react';
import {
  Animated,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const useCollapsibleHeaderViewModel = (
  onRefresh?: () => Promise<void>,
) => {
  // State and refs
  const scrollY = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const [refreshing, setRefreshing] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);
  const insets = useSafeAreaInsets();

  // Change from const to state to allow dynamic updates
  const [filterHeight, setFilterHeight] = useState(180);

  // Animation values
  const headerTranslation = useRef(new Animated.Value(0)).current;
  const headerHeight = 50 + insets.top;

  // Animation control
  const isAnimating = useRef(false);
  const SCROLL_THRESHOLD = 5;
  const lastScrollDirection = useRef<'up' | 'down' | null>(null);
  const animConfig = { useNativeDriver: true, tension: 80, friction: 10 };

  // Filter opacity animation
  const filterOpacity = scrollY.interpolate({
    inputRange: [0, 60],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  // Function to animate the header translation
  const animateHeader = (toValue: number, callback?: () => void) => {
    if (isAnimating.current) return;

    isAnimating.current = true;
    Animated.spring(headerTranslation, {
      toValue,
      ...animConfig,
    }).start(() => {
      isAnimating.current = false;
      if (callback) callback();
    });
  };

  // Handle scroll events
  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: true,
      listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const currentScrollY = event.nativeEvent.contentOffset.y;
        const scrollDelta = currentScrollY - lastScrollY.current;

        // Always show header when at the top
        if (currentScrollY <= 0) {
          setIsAtTop(true);
          if (headerTranslation._value !== 0) {
            animateHeader(0);
          }
        } else {
          setIsAtTop(false);

          // Only proceed if we've scrolled enough and not animating
          if (Math.abs(scrollDelta) < SCROLL_THRESHOLD || isAnimating.current) {
            lastScrollY.current = currentScrollY;
            return;
          }

          // Determine scroll direction
          const currentDirection: 'up' | 'down' =
            scrollDelta > 0 ? 'down' : 'up';

          // Only animate if direction has changed or initial state
          if (currentDirection !== lastScrollDirection.current) {
            lastScrollDirection.current = currentDirection;

            if (currentDirection === 'down' && headerTranslation._value === 0) {
              // Hide header when scrolling down
              animateHeader(-headerHeight);
            } else if (
              currentDirection === 'up' &&
              headerTranslation._value === -headerHeight
            ) {
              // Show header when scrolling up
              animateHeader(0);
            }
          }
        }

        // Update last scroll position
        lastScrollY.current = currentScrollY;
      },
    },
  );

  // Handle refresh
  const handleRefresh = useCallback(async () => {
    if (onRefresh) {
      setRefreshing(true);
      try {
        await onRefresh();
      } catch (error) {
        console.error('Refresh error:', error);
      } finally {
        setRefreshing(false);
      }
    }
  }, [onRefresh]);

  return {
    // Animation values
    scrollY,
    headerTranslation,
    filterOpacity,

    // State
    refreshing,
    isAtTop,

    // Dimensions
    headerHeight,
    filterHeight,

    // Handlers
    handleScroll,
    handleRefresh,

    // Add the setFilterHeight function to the return object
    setFilterHeight,
  };
};
