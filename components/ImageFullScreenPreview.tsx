import React, { useState, useRef, useCallback, useEffect, memo } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, SafeAreaView, Text } from './ui';
import { ImageZoom } from '@likashefqet/react-native-image-zoom';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Portal } from 'react-native-paper';

const { width, height } = Dimensions.get('window');

interface ImageFullScreenPreviewProps {
  images: string[];
  initialIndex: number;
  visible: boolean;
  onClose: () => void;
}

// Memoized image component to prevent unnecessary re-renders
const ZoomableImage = memo(({ uri }: { uri: string }) => (
  <ImageZoom
    uri={uri}
    minScale={0.5}
    maxScale={3}
    isPanEnabled={true}
    isPinchEnabled={true}
    isDoubleTapEnabled={true}
    doubleTapScale={2.5}
    style={styles.image}
    onError={() => {
      console.error('[Image Error] cannot load image', uri);
    }}
    resizeMode="contain"
  />
));

const ImageFullScreenPreview: React.FC<ImageFullScreenPreviewProps> = ({
  images,
  initialIndex,
  visible,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  // Reset to initial index when visibility changes
  useEffect(() => {
    if (visible && scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({
          x: initialIndex * width,
          animated: false,
        });
        setCurrentIndex(initialIndex);
      }, 100);
    }
  }, [visible, initialIndex]);

  // Memoized scroll handler to prevent recreating on each render
  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const contentOffsetX = event.nativeEvent.contentOffset.x;
      const index = Math.round(contentOffsetX / width); // Use Math.round for more accurate indexing
      if (index >= 0 && index < images.length) {
        setCurrentIndex(index);
      }
    },
    [images.length],
  );

  // Direct handler for close button
  const handleClosePress = () => {
    onClose();
  };
  const insets = useSafeAreaInsets();
  const imageHeight = height - insets.top - insets.bottom;

  if (!visible) return null;

  return (
    <Portal>
      <View style={styles.portalOverlay} pointerEvents="box-none">
        <SafeAreaView style={styles.container}>
          {/* Fixed header with absolute positioning to ensure visibility */}
          <View style={styles.header}>
            {/* Larger, simplified close button */}
            <TouchableOpacity
              onPress={handleClosePress}
              style={styles.backButton}
              activeOpacity={0.6}>
              <MaterialIcons name="arrow-back" size={28} color={colors.white} />
            </TouchableOpacity>

            {/* Index indicator with background for better visibility */}
            <View style={styles.indexContainer}>
              <Text
                style={
                  styles.indexText
                }>{`${currentIndex + 1} / ${images.length}`}</Text>
            </View>

            {/* Empty view for balance */}
            <View style={{ width: 44 }} />
          </View>

          <View style={[styles.imageContainer, { paddingTop: insets.top }]}>
            <ScrollView
              ref={scrollViewRef}
              horizontal
              pagingEnabled
              removeClippedSubviews={true}
              showsHorizontalScrollIndicator={false}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              decelerationRate="fast"
              contentOffset={{ x: initialIndex * width, y: 0 }}>
              {images.map((image, index) => (
                <View
                  key={index}
                  style={[styles.imageWrapper, { height: imageHeight }]}>
                  <ZoomableImage uri={image} />
                </View>
              ))}
            </ScrollView>
          </View>
        </SafeAreaView>
      </View>
    </Portal>
  );
};

const styles = StyleSheet.create({
  portalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    zIndex: 9999,
    backgroundColor: 'rgba(0,0,0,0.97)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
  },
  header: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 30,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 100,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  indexContainer: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  indexText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageWrapper: {
    width,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});

export default memo(ImageFullScreenPreview);
ImageFullScreenPreview.displayName = 'ImageFullScreenPreview';
ZoomableImage.displayName = 'ZoomableImage';
