import { AD_BANNERS } from '@/assets/images';
import { getStorageLanguage } from '@/lib/storage';
import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';
import {
  View,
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
import { TouchableOpacity_ } from '../ui';
import { AD_PARTNER_BANNER_IDS } from '@/constants/buttonId/ad/partenerBanner';
import DeviceInfo from 'react-native-device-info';
import { onOpenInAppBrowser } from '@/utils/webViewUtil';

const BANNER_HEIGHT = DeviceInfo.isTablet() ? 460 : 160;

interface AdBanner {
  uri: ImageSourcePropType;
  link: string;
  eventId: string;
}

const GET_HOME_AD_BANNERS_EN = (): AdBanner[] => [
  {
    uri: AD_BANNERS.en.awakenHome,
    link: 'https://youtu.be/xPiD8iqn34k',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_8,
  },
  {
    uri: AD_BANNERS.en.lifeInspiration,
    link: 'https://lifeinspiration.com.hk/',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_10,
  },
  {
    uri: AD_BANNERS.en.clifford,
    link: 'https://www.facebook.com/profile.php?id=61575023015510',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_9,
  },
  {
    uri: AD_BANNERS.en.caregiver,
    link: 'https://www.cgahk.org',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_5,
  },
  {
    uri: AD_BANNERS.en.mBar,
    link: 'https://www.mber.com.hk',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_1,
  },
  {
    uri: AD_BANNERS.en.iBeauty,
    link: 'https://www.buybuy-online.com/categories/healthcare-zone',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_2,
  },
  {
    uri: AD_BANNERS.en.greenESG,
    link: 'https://www.greenpro.hk/en/index.html',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_3,
  },
  {
    uri: AD_BANNERS.en.tooth,
    link: 'https://www.facebook.com/profile.php?id=61571000316743',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_4,
  },
];

const GET_HOME_AD_BANNERS_ZH_HK = (): AdBanner[] => [
  {
    uri: AD_BANNERS.zh_hk.awakenHome,
    link: 'https://youtu.be/xPiD8iqn34k',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_8,
  },
  {
    uri: AD_BANNERS.zh_hk.lifeInspiration,
    link: 'https://lifeinspiration.com.hk/',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_10,
  },
  {
    uri: AD_BANNERS.zh_hk.clifford,
    link: 'https://www.facebook.com/profile.php?id=61575023015510',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_9,
  },
  {
    uri: AD_BANNERS.zh_hk.caregiver,
    link: 'https://www.cgahk.org',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_5,
  },
  {
    uri: AD_BANNERS.zh_hk.mBar,
    link: 'https://www.mber.com.hk',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_1,
  },
  {
    uri: AD_BANNERS.zh_hk.iBeauty,
    link: 'https://www.buybuy-online.com/categories/healthcare-zone',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_2,
  },
  {
    uri: AD_BANNERS.zh_hk.greenESG,
    link: 'https://www.greenpro.hk/zh-hant/index.html',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_3,
  },
  {
    uri: AD_BANNERS.zh_hk.tooth,
    link: 'https://www.facebook.com/profile.php?id=61571000316743',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_4,
  },
];

const GET_HOME_AD_BANNERS_ZH_HANS = (): AdBanner[] => [
  {
    uri: AD_BANNERS.zh_hans.awakenHome,
    link: 'https://youtu.be/xPiD8iqn34k',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_8,
  },
  {
    uri: AD_BANNERS.zh_hans.lifeInspiration,
    link: 'https://lifeinspiration.com.hk/',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_10,
  },
  {
    uri: AD_BANNERS.zh_hans.clifford,
    link: 'https://www.facebook.com/profile.php?id=61575023015510',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_9,
  },
  {
    uri: AD_BANNERS.zh_hans.caregiver,
    link: 'https://www.cgahk.org',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_5,
  },
  {
    uri: AD_BANNERS.zh_hans.mBar,
    link: 'https://www.mber.com.hk',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_1,
  },
  {
    uri: AD_BANNERS.zh_hans.iBeauty,
    link: 'https://www.buybuy-online.com/categories/healthcare-zone',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_2,
  },
  {
    uri: AD_BANNERS.zh_hans.greenESG,
    link: 'https://www.greenpro.hk/zh-hant/index.html',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_3,
  },
  {
    uri: AD_BANNERS.zh_hans.tooth,
    link: 'https://www.facebook.com/profile.php?id=61571000316743',
    eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_4,
  },
];

const GET_FINAL_CHAPTER_AD_BANNERS_EN = (section: 'A' | 'B'): AdBanner[] => {
  if (section === 'A') {
    return [
      {
        uri: AD_BANNERS.en.venus,
        link: 'https://venusfuneralservice.com',
        eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_7,
      },
    ];
  } else {
    return [
      {
        uri: AD_BANNERS.en.heaart,
        link: 'https://www.heaartcounselling.com',
        eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_6,
      },
    ];
  }
};

const GET_FINAL_CHAPTER_AD_BANNERS_ZH_HK = (section: 'A' | 'B'): AdBanner[] => {
  if (section === 'A') {
    return [
      {
        uri: AD_BANNERS.zh_hk.venus,
        link: 'https://venusfuneralservice.com',
        eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_7,
      },
    ];
  } else {
    return [
      {
        uri: AD_BANNERS.zh_hk.heaart,
        link: 'https://www.heaartcounselling.com',
        eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_6,
      },
    ];
  }
};
const GET_FINAL_CHAPTER_AD_BANNERS_ZH_HANS = (
  section: 'A' | 'B',
): AdBanner[] => {
  if (section === 'A') {
    return [
      {
        uri: AD_BANNERS.zh_hans.venus,
        link: 'https://venusfuneralservice.com',
        eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_7,
      },
    ];
  } else {
    return [
      {
        uri: AD_BANNERS.zh_hans.heaart,
        link: 'https://www.heaartcounselling.com',
        eventId: AD_PARTNER_BANNER_IDS.AD_PARTNER_BANNER_6,
      },
    ];
  }
};

const PartnerBanner: React.FC<{
  bannerAt: 'home' | 'finalChapter_section_a' | 'finalChapter_section_b';
}> = ({ bannerAt }) => {
  const { width } = useWindowDimensions();
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  // const totalBanners = AD_BANNERS_ZH_HK.length;

  const language = getStorageLanguage();

  const totalBanners = useMemo(() => {
    if (bannerAt === 'home') {
      return GET_HOME_AD_BANNERS_EN().length;
    } else if (bannerAt === 'finalChapter_section_a') {
      return GET_FINAL_CHAPTER_AD_BANNERS_EN('A').length;
    } else {
      return GET_FINAL_CHAPTER_AD_BANNERS_EN('B').length;
    }
  }, [bannerAt]);
  // const adBanners = language === 'en' ? AD_BANNERS_EN : AD_BANNERS_ZH_HK;
  const adBanners = useMemo(() => {
    if (bannerAt === 'home') {
      if (language === 'en') {
        return GET_HOME_AD_BANNERS_EN();
      } else if (language === 'zh_hk') {
        return GET_HOME_AD_BANNERS_ZH_HK();
      } else {
        return GET_HOME_AD_BANNERS_ZH_HANS();
      }
    } else if (bannerAt === 'finalChapter_section_a') {
      if (language === 'en') {
        return GET_FINAL_CHAPTER_AD_BANNERS_EN('A');
      } else if (language === 'zh_hk') {
        return GET_FINAL_CHAPTER_AD_BANNERS_ZH_HK('A');
      } else {
        return GET_FINAL_CHAPTER_AD_BANNERS_ZH_HANS('A');
      }
    } else {
      if (language === 'en') {
        return GET_FINAL_CHAPTER_AD_BANNERS_EN('B');
      } else if (language === 'zh_hk') {
        return GET_FINAL_CHAPTER_AD_BANNERS_ZH_HK('B');
      } else {
        return GET_FINAL_CHAPTER_AD_BANNERS_ZH_HANS('B');
      }
    }
  }, [bannerAt, language]);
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

  const extraBannerHeight = useMemo(() => {
    if (width <= 375) {
      return 10;
    } else if (width <= 414) {
      return 30;
    } else {
      return 50;
    }
  }, [width]);

  const renderItem = ({ item }: ListRenderItemInfo<AdBanner>) => (
    <TouchableOpacity_
      activeOpacity={0.9}
      eventId={item.eventId}
      onPress={() => handlePress(item.link)}
      style={[styles.bannerWrapper, { width, padding: 10 }]}>
      <Image
        source={item.uri}
        style={[
          styles.bannerImage,
          { height: BANNER_HEIGHT + extraBannerHeight },
        ]}
        resizeMode="contain"
      />
    </TouchableOpacity_>
  );

  return (
    <View
      style={[
        styles.container,
        { marginBottom: bannerAt === 'home' ? 0 : 10 },
      ]}>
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
        data={adBanners}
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

export default React.memo(PartnerBanner);
