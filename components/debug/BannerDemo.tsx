import { AD_BANNERS } from '@/assets/images';
import { getStorageLanguage } from '@/lib/storage';
import { onOpenInAppBrowser } from '@/utils/webViewUtil';
import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  Animated,
  Image,
  ListRenderItemInfo,
  ImageSourcePropType,
  FlatList,
  ViewToken,
} from 'react-native';
import { ExpandingDot } from 'react-native-animated-pagination-dots';
const BANNER_HEIGHT = 160;

interface AdBanner {
  uri: ImageSourcePropType;
  link: string;
}

const AD_BANNERS_EN: AdBanner[] = [
  {
    uri: AD_BANNERS.en.mBar,
    link: 'https://www.mber.com.hk',
  },
  {
    uri: AD_BANNERS.en.iBeauty,
    link: 'https://www.buybuy-online.com/categories/healthcare-zone',
  },
];

const AD_BANNERS_ZH: AdBanner[] = [
  {
    uri: AD_BANNERS.zh_hk.mBar,
    link: 'https://www.mber.com.hk',
  },
  {
    uri: AD_BANNERS.zh_hk.iBeauty,
    link: 'https://www.buybuy-online.com/categories/healthcare-zone',
  },
];

const BannerDemo = () => {
  const { width } = useWindowDimensions();
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const totalBanners = AD_BANNERS_ZH.length;
  const language = getStorageLanguage();
  const adBanners = language === 'en' ? AD_BANNERS_EN : AD_BANNERS_ZH;

  // auto scroll
  useEffect(() => {
    const interval = setInterval(() => {
      if (currentIndex < totalBanners - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setCurrentIndex(0);
      }

      flatListRef.current?.scrollToIndex({
        animated: true,
        index: currentIndex,
      });
    }, 3000); // every 3 seconds

    return () => clearInterval(interval);
  }, [currentIndex, totalBanners]);

  // handle scroll end event, update current index
  const handleViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (
        viewableItems.length > 0 &&
        viewableItems[0].index !== null &&
        viewableItems[0].index !== undefined
      ) {
        setCurrentIndex(viewableItems[0].index);
      }
    },
    [],
  );

  const handlePress = (link: string) => {
    onOpenInAppBrowser(link);
  };

  const renderItem = ({ item }: ListRenderItemInfo<AdBanner>) => (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => handlePress(item.link)}
      style={[styles.bannerWrapper, { width, padding: 10 }]}>
      <Image
        source={item.uri}
        style={[styles.bannerImage, { height: BANNER_HEIGHT + 10 }]}
        resizeMode="cover"
      />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Animated.FlatList
        ref={flatListRef}
        data={adBanners}
        keyExtractor={(_, index) => index.toString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        renderItem={renderItem}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false },
        )}
        onViewableItemsChanged={handleViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        scrollEventThrottle={16}
      />
      <ExpandingDot
        data={AD_BANNERS_ZH}
        expandingDotWidth={30}
        scrollX={scrollX}
        inActiveDotOpacity={0.3}
        activeDotColor="#FF6F61"
        inActiveDotColor="#999"
        dotStyle={{
          width: 8,
          height: 8,
          borderRadius: 4,
          marginHorizontal: 4,
        }}
        containerStyle={styles.dotContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: BANNER_HEIGHT + 40,
  },
  bannerWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerImage: {
    width: '100%',
    borderRadius: 12,
    backgroundColor: '#eee',
  },
  dotContainer: {
    position: 'absolute',
    bottom: -8,
    alignSelf: 'center',
  },
});

export default BannerDemo;
