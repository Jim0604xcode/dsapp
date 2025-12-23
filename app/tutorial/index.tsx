import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  StatusBar,
  SafeAreaView,
  NativeSyntheticEvent,
  NativeScrollEvent,
  ImageSourcePropType,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Images } from '../../assets/images';
import { Button, colors } from '@/components/ui';
import { translate } from '@/lib';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// Tutorial content data
type TutorialItem = {
  id: string;
  title: string;
  description: string;
  image: ImageSourcePropType;
};

const tutorialData: TutorialItem[] = [
  {
    id: '1',
    title: translate('tutorial.steps.1.title'),
    description: translate('tutorial.steps.1.desc'),
    image: Images.TutorialStep1,
  },
  {
    id: '2',
    title: translate('tutorial.steps.2.title'),
    description: translate('tutorial.steps.2.desc'),
    image: Images.TutorialStep2,
  },
  {
    id: '3',
    title: translate('tutorial.steps.3.title'),
    description: translate('tutorial.steps.3.desc'),
    image: Images.TutorialStep3,
  },
  {
    id: '4',
    title: translate('tutorial.steps.4.title'),
    description: translate('tutorial.steps.4.desc'),
    image: Images.TutorialStep4,
  },
  {
    id: '5',
    title: translate('tutorial.steps.5.title'),
    description: translate('tutorial.steps.5.desc'),
    image: Images.TutorialStep5,
  },
];

interface TutorialProps {
  onFinishTutorial?: () => void;
}

const Tutorial: React.FC<TutorialProps> = ({ onFinishTutorial }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList<TutorialItem> | null>(null);
  const insets = useSafeAreaInsets();
  // const screenWidth = Dimensions.get('window').width;
  // const screenHeight = Dimensions.get('window').height;

  // Combined render function for both image and description
  const renderItem = ({ item }: { item: TutorialItem }) => {
    return (
      <View style={styles.slide}>
        <View style={styles.imageContainer}>
          <Image
            source={item.image}
            style={styles.image}
            resizeMode="contain"
          />
        </View>
        <View style={styles.textContainer}>
          <Text className="font-bold_700 text-2xl text-textColors-primary mb-[12px]">
            {item.title}
          </Text>

          <ScrollView style={{ maxHeight: 120 }}>
            <Text className="text-base font-base_500 text-textColors-secondary text-left">
              {item.description}
            </Text>
          </ScrollView>
        </View>
      </View>
    );
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(contentOffsetX / width);
    if (newIndex !== currentIndex) {
      setCurrentIndex(newIndex);
    }
  };

  const goToNextSlide = () => {
    if (currentIndex < tutorialData.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      // Call onFinishTutorial if provided, otherwise fallback
      if (onFinishTutorial) {
        onFinishTutorial();
      } else {
        router.replace('/');
      }
    }
  };

  const goToSlide = (index: number) => {
    flatListRef.current?.scrollToIndex({
      index,
      animated: true,
    });
  };

  const buttonText =
    currentIndex === tutorialData.length - 1
      ? translate('tutorial.registerOrLogin')
      : translate('tutorial.next');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <FlatList
        ref={flatListRef}
        data={tutorialData}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        keyExtractor={(item: TutorialItem) => item.id}
        style={styles.flatList}
      />
      <View style={styles.pagination}>
        {tutorialData.map((_, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.paginationDot,
              {
                width: index === currentIndex ? 16 : 8,
                backgroundColor:
                  index === currentIndex ? colors.primary[600] : '#DDDDDD',
              },
            ]}
            onPress={() => goToSlide(index)}
          />
        ))}
      </View>
      <View style={styles.separator} />

      <View style={styles.paginationContainer}>
        <Button
          onPress={goToNextSlide}
          label={buttonText}
          size="lg"
          className="bg-primary-600"
          textClassName={'text-base font-base_500'}
          style={{
            marginBottom: Platform.OS === 'android' ? insets.bottom + 20 : 0,
          }}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flatList: {
    flex: 1,
  },
  slide: {
    width,
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 100,
    marginTop: 50,
  },
  image: {
    width: width * 0.8,
    height: height * 0.35,
  },
  textContainer: {
    width: width * 0.8,
    justifyContent: 'flex-start',
    alignItems: 'center',
    alignSelf: 'center',
  },

  paginationContainer: {
    paddingHorizontal: 20,
    width: '100%',
  },
  separator: {
    height: 1,
    backgroundColor: '#EEEEEE',
    width: '100%',
    marginBottom: 20,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  button: {
    backgroundColor: '#FF3A42',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default Tutorial;
