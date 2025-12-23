import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { TabView } from 'react-native-tab-view';
import { useWindowDimensions } from 'react-native';
import { Text, colors, useModal } from '@/components/ui';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { TouchableOpacity_ } from '@/components/ui/TouchableOpacity';
import { useLifeFlowViewModel } from '@/viewModels/lifeflow/lifeFlowViewModel';
import { router } from 'expo-router';
import { translate } from '@/lib';
import { TabRoute, TabType } from '@/viewModels/lifeflow/types';
import TabLifeMoment from '@/components/LifeFlow/TabLifeMoment';
import TabLifeTrack from '@/components/LifeFlow/TabLifeTrack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PostCreateSelectBottomSheet from '@/components/PostCreate/TypeSelection/PostCreateSelectBottomSheet';
import { PostType } from '@/viewModels/createpost/type';
import SCREENS from '@/constants/screens';
import DraftNotificationBar from '@/components/PostCreate/Draf/DraftNotificationBar';
import MotionSupportHotlineBottomSheet from '@/components/MotionSupportHotlineBottomSheet';
import { MY_LIFE_MOMENTS_IDS } from '@/constants/buttonId/myLifeMoments';
import { MENTAL_HEALTH_RESOURCES_IDS } from '@/constants/buttonId/ad/partenerBanner';
import LottieView from 'lottie-react-native';
// 导入 Lottie 动画文件
import tiktokHeart from '@/assets/images/tiktok_heart.json';
interface LifeFlowScreenProps {
  deaduserID?: string | null;
}

const LifeFlowScreen = ({ deaduserID }: LifeFlowScreenProps) => {
  const { activeTabId, tabs, handleTabChange } = useLifeFlowViewModel();

  const layout = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const postCreateSelectBottomSheetRef = useModal();
  const motionSupportBottomSheetRef = useModal();
  const [showSecondLottie, setShowSecondLottie] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSecondLottie(true);
    }, 500);

    return () => clearTimeout(timer);
  }, []);
  // Handle navigation to search page
  const handleOpenSearchPage = useCallback(() => {
    router.push(SCREENS.LIFE_FLOW_SEARCH);
  }, []);

  // Handle open motion support sheet
  const handleOpenMotionSupport = useCallback(() => {
    motionSupportBottomSheetRef.present();
  }, [motionSupportBottomSheetRef]);

  // Memoize the scene renderer to prevent unnecessary re-renders
  const renderScene = useCallback(
    ({ route }: { route: TabRoute }) => {
      // Convert string key to TabType enum
      const tabType = route.key as unknown as TabType;

      switch (tabType) {
        case TabType.LIFE_MOMENT:
          return (
            // <></>
            <TabLifeMoment
              postType={PostType.LIFE_MOMENT}
              deaduserID={deaduserID}
            />
          );
        case TabType.LIFE_TRACK:
          return (
            <TabLifeTrack
              postType={PostType.LIFE_TRACK}
              deaduserID={deaduserID}
            />
          );
        default:
          return null;
      }
    },
    [deaduserID],
  );

  // Memoize the navigation state
  const navigationState = useMemo(
    () => ({
      index: tabs.findIndex(tab => tab.key === activeTabId),
      routes: tabs,
    }),
    [tabs, activeTabId],
  );

  // Memoize the tab bar to prevent unnecessary re-renders
  const renderTabBar = useCallback(
    (props: {
      navigationState: {
        index: number;
        routes: TabRoute[];
      };
      jumpTo: (key: string) => void;
    }) => (
      <View>
        <View className=" bg-white flex-row w-full h-auto border-t-2 border-textColors-border">
          {props.navigationState.routes.map((route: TabRoute, i: number) => (
            <TouchableOpacity_
              key={route.key}
              className={
                'flex-1 border-b-[2px] ' +
                (props.navigationState.index === i
                  ? 'border-primary-500'
                  : 'border-textColors-border')
              }
              onPress={() => props.jumpTo(route.key)}>
              <Text
                className={
                  'text-center font-bold_700 text-base py-[12px] ' +
                  (props.navigationState.index === i
                    ? 'text-primary-500'
                    : 'text-grey-500')
                }>
                {route.title}
              </Text>
            </TouchableOpacity_>
          ))}
        </View>
        {!deaduserID && (
          <DraftNotificationBar
            postType={[PostType.LIFE_MOMENT, PostType.LIFE_TRACK]}
          />
        )}

        <TouchableOpacity_
          className="bg-[#FFE8E9] py-3 px-4 flex-row justify-center items-center"
          eventId={MENTAL_HEALTH_RESOURCES_IDS.BAR}
          onPress={handleOpenMotionSupport}>
          <View className="flex-row items-center">
            <LottieView
              source={tiktokHeart} // Path to your Lottie file
              autoPlay // Automatically play the animation
              loop // Loop the animation
              speed={0.7}
              style={{ width: 24, height: 24 }} // Styling for the animation
            />
            {/* <Ionicons
              name="heart"
              size={18}
              color={colors.primary[500]}
              style={{ marginRight: 8 }}
            /> */}
            <Text className="text-base font-base_500 text-textColors-primary">
              {translate('moodSupport.resourceDatabase')}
            </Text>
            {showSecondLottie && (
              <LottieView
                source={tiktokHeart} // Path to your Lottie file
                autoPlay // Automatically play the animation
                loop // Loop the animation
                speed={0.7}
                style={{ width: 24, height: 24 }} // Styling for the animation
              />
            )}
          </View>
          {/* <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.primary[500]}
          /> */}
        </TouchableOpacity_>
      </View>
    ),
    [deaduserID, handleOpenMotionSupport, showSecondLottie],
  );

  return (
    <View style={styles.container}>
      <CustomHeader
        title={translate('post.lifeFlow.headerTitle')}
        leftComponents={[
          deaduserID ? (
            <TouchableOpacity_
              style={{ marginHorizontal: 10 }}
              onPress={() => router.back()}>
              <Ionicons
                name="arrow-back"
                size={20}
                color={colors.primary[400]}
              />
            </TouchableOpacity_>
          ) : (
            <View style={{ width: 14 }} />
          ),
        ]}
        rightComponents={[
          <TouchableOpacity_
            key="search"
            onPress={handleOpenSearchPage}
            eventId={MY_LIFE_MOMENTS_IDS.NAV_SEARCH}>
            <Ionicons
              name="search-outline"
              size={20}
              color={colors.primary[400]}
            />
          </TouchableOpacity_>,
        ]}
      />

      <TabView
        navigationState={navigationState}
        renderScene={renderScene}
        onIndexChange={handleTabChange}
        initialLayout={{ width: layout.width }}
        renderTabBar={renderTabBar}
      />

      {!deaduserID && (
        <TouchableOpacity_
          eventId={MY_LIFE_MOMENTS_IDS.ADD_LIFE_MOMENT}
          onPress={() => {
            postCreateSelectBottomSheetRef.present();
          }}
          style={[
            styles.floatingButton,
            {
              marginBottom: insets.bottom,
            },
          ]}>
          <MaterialIcons
            name="add"
            size={30}
            color={colors.white}
            style={{
              textAlign: 'center',
            }}
          />
        </TouchableOpacity_>
      )}

      <PostCreateSelectBottomSheet
        bottomSheetModalRef={postCreateSelectBottomSheetRef.ref}
        dismiss={postCreateSelectBottomSheetRef.dismiss}
        entryPoint={'lifeFlow'}
      />

      <MotionSupportHotlineBottomSheet
        bottomSheetModalRef={motionSupportBottomSheetRef.ref}
        onClose={motionSupportBottomSheetRef.dismiss}
        isVisibleHotlines={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  floatingButton: {
    display: 'flex',
    backgroundColor: colors.primary[500], // Replace with your primary color
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 58,
    right: 30,
    elevation: 5, // For Android shadow
    shadowColor: '#000', // For iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    width: 60, // 默认宽度为 60
    height: 60, // 确保高度和宽度一致
    borderRadius: 60 / 2, // 圆形效果
  },
});

export default LifeFlowScreen;
