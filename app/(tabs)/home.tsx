import React, { useState, useEffect } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import HomeHeader from '@/components/HomePagev1/Header';
import AIFeedBAck from '@/components/HomePagev1/AIFeedBAck';
import { useHomeViewModel } from '@/viewModels/home/homeViewModel';
import PostSection from '@/components/HomePagev1/PostSection';
import { SectionPostType } from '@/viewModels/createpost/type';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { colors } from '@/components/ui';
import { translate } from '@/lib';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PartnerBanner from '@/components/AdPartner/PartnerBanner';
import { log } from '@/analysis/analytics';
import { MAIN_IDS } from '@/constants/buttonId/main';
import { HomeSectionKey } from '@/viewModels/createpost/type';
import { onReplyPressProps } from '@/viewModels/createReply/type';
import { navigateToReplyPost } from '@/utils/navigation';

export default function HomeScreen() {
  const {
    msgToMeData,
    myLifeMomentsData,
    sharedLifeExperiencesData,
    lifeFeedbackData,
    navigateToLifeMomentTabs,
    openPostCardListingPage,
    isLoading,
    refetchHomepageData,
  } = useHomeViewModel();
  const tabBarHeight = useBottomTabBarHeight();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!isLoading && refreshing) {
      const timer = setTimeout(() => {
        setRefreshing(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isLoading, refreshing]);

  const handleRefresh = () => {
    setRefreshing(true);
    refetchHomepageData();
  };

  const _navigateToLifeMomentTabs = () => {
    log(MAIN_IDS.VIEW_MORE.HAPPY_MOMENTS);
    navigateToLifeMomentTabs();
  };

  const _navigateToReplyPost = (props: onReplyPressProps) => {
    navigateToReplyPost(props);
  };

  const _openPostCardListingPage = (postType: SectionPostType) => {
    if (postType === SectionPostType.LIFE_MOMENT) {
      log(MAIN_IDS.VIEW_MORE.RELATIVES);
    } else if (postType === SectionPostType.SAY_TO_YOU) {
      log(MAIN_IDS.VIEW_MORE.MSG_TO_ME);
    }
    openPostCardListingPage(postType);
  };

  const sectionData = [
    {
      postKey: HomeSectionKey.MY_LIFE_MOMENTS,
      title: translate('indexSection.myLifeMoments'),
      data: myLifeMomentsData,
      postType: SectionPostType.LIFE_MOMENT,
      onPress: _navigateToLifeMomentTabs,
      onReplyPress: _navigateToReplyPost,
    },
    {
      postKey: HomeSectionKey.SHARED_LIFE_MOMENTS,
      title: translate('indexSection.sharedLifeMoments'),
      data: sharedLifeExperiencesData,
      postType: SectionPostType.LIFE_MOMENT_AND_LIFE_TRACK,
      onPress: () =>
        _openPostCardListingPage(SectionPostType.LIFE_MOMENT_AND_LIFE_TRACK),
      onReplyPress: _navigateToReplyPost,
    },
    {
      postKey: HomeSectionKey.MSG_TO_ME,
      title: translate('indexSection.msgToMe'),
      data: msgToMeData,
      postType: SectionPostType.SAY_TO_YOU,
      onPress: () => _openPostCardListingPage(SectionPostType.SAY_TO_YOU),
      onReplyPress: _navigateToReplyPost,
    },
  ];

  const insets = useSafeAreaInsets();

  return (
    <>
      <FlatList
        style={{
          flex: 1,
          marginBottom: tabBarHeight + 12,
        }}
        data={sectionData}
        keyExtractor={item => item.postKey}
        ListHeaderComponent={
          <>
            <HomeHeader />
            <AIFeedBAck
              lifeFeedbackData={lifeFeedbackData}
              isLoading={isLoading}
            />
            <PartnerBanner bannerAt="home" />
          </>
        }
        refreshControl={
          <RefreshControl
            style={{
              height: refreshing || isLoading ? insets.top : 0,
            }}
            refreshing={refreshing || isLoading}
            onRefresh={handleRefresh}
            colors={[colors.primary[500]]}
            progressViewOffset={insets.top}
            title={translate('common.refresh')}
            tintColor={colors.primary[500]}
          />
        }
        renderItem={({ item }) => (
          <PostSection
            isRefreshing={refreshing}
            title={item.title}
            data={item.data}
            postKey={item.postKey}
            postType={item.postType}
            onPress={item.onPress}
            isLoading={isLoading}
            onReplyPress={item.onReplyPress}
          />
        )}
      />
    </>
  );
}
