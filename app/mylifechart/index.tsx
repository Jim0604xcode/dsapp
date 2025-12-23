/* eslint-disable */
import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'moti';
import { BackHandler, Dimensions, Platform } from 'react-native';
import { colors, Text, TouchableOpacity_ } from '@/components/ui';
import { ScrollView, TouchableOpacity } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { useMyLifeChartViewModel } from '@/viewModels/mylifechart/myLifeChartViewModel';
import { MyLifeChartTimeSelector } from '@/components/MyLifeChart/TimeSelector/MyLifeChartTimeSelector';
import { useNavigation, useRouter } from 'expo-router';
import MyLifeChartGraph from '@/components/MyLifeChart/LifeChart/MyLifeChartGraph';
import { PostsBottomSheet } from '@/components/MyLifeChart/PostsBottomSheet/PostsBottomSheet';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useMessage } from '@/constants/messageContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { translate } from '@/lib';
import { navigateToReplyPost } from '@/utils/navigation';
import { onReplyPressProps } from '@/viewModels/createReply/type';

const MyLifeChartScreen = () => {
  const { showMessage } = useMessage();
  const router = useRouter();
  const {
    timeRange,
    selectedDate,
    chartData,
    isLoading,
    handleTimeRangeChange,
    handleDateChange,
    selectedPostIds,
    bottomSheetRef,
    snapPoints,
    handleDataPointClick,
  } = useMyLifeChartViewModel();

  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const onBackPress = () => {
      router.back();
      return true;
    };

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress,
    );

    return () => subscription.remove();
  }, [bottomSheetRef, router]);

  useEffect(() => {
    // Allow all orientations for this screen

    ScreenOrientation.unlockAsync().catch(error => {
      // showMessage('error', 'Failed to unlock orientation:' + error);
      showMessage('error', translate('errors.unknownError.message'));
      console.error(error);
    });

    // When leaving, lock back to portrait
    return () => {
      ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.PORTRAIT_UP,
      ).catch(error => {
        // showMessage('error', 'Failed to lock orientation:' + error);
        showMessage('error', translate('errors.unknownError.message'));
        console.error(error);
      });
    };
  }, []);

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
      headerTitle: '',
    });
  }, [navigation]);

  const onReplyPress = useCallback(
    (props: onReplyPressProps) => {
      bottomSheetRef.ref.current?.dismiss();
      navigateToReplyPost(props);
    },
    [bottomSheetRef, navigateToReplyPost],
  );

  return (
    <ScrollView className="flex-1 bg-[#f5f5f5]">
      <View
        className="bg-white  px-4 pt-[30px] pb-2 flex-row items-center border-b border-textColors-border"
        style={{
          paddingTop: insets.top,
        }}>
        <TouchableOpacity_ onPress={() => router.back()}>
          <Ionicons name="close" size={22} color={colors.primary[500]} />
        </TouchableOpacity_>
        <View className="ml-[12px]">
          <Text className="text-lg font-bold text-textColors-primary font-bold_700">
            {translate('myLifeChart.header')}
          </Text>
          <Text className="text-xs mt-[4px] text-textColors-secondary font-bold_700 bg-[#FFEFEF] px-2 py-0.5 rounded-full">
            {translate('myLifeChart.subtitle')}
          </Text>
        </View>
        <View className="w-6" />
      </View>

      <MyLifeChartTimeSelector
        timeRange={timeRange}
        selectedDate={selectedDate}
        onTimeRangeChange={handleTimeRangeChange}
        onDateChange={handleDateChange}
      />
      <Text className="text-center bg-white text-[#ABABAB] font-base_500 text-xs pt-2">
        {translate('myLifeChart.checkMore')}
      </Text>

      {/* {aiFeedback && <AiFeedback feedback={aiFeedback} />} */}
      <View style={{ marginBottom: '30%' }}>
        <MyLifeChartGraph
          data={chartData || []}
          isLoading={isLoading}
          emptyText={translate('myLifeChart.empty')}
          onDataPointClick={handleDataPointClick}
        />
      </View>
      <PostsBottomSheet
        bottomSheetRef={bottomSheetRef.ref}
        postIds={selectedPostIds}
        snapPoints={snapPoints}
        onReplyPress={onReplyPress}
      />
    </ScrollView>
  );
};

export default MyLifeChartScreen;
