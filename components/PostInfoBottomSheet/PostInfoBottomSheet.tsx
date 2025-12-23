// i need at this file change code for 內容詳情會記住過去的subtype formvalue
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomSheetModal, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { Text } from '@/components/ui';
import InfoRow from './InfoRow';
import moment from 'moment';
import {
  LifeMomentItem,
  LifeTrajectoryItem,
  MessageToYouItem,
} from '@/api/posts/types';
import _ from 'lodash';
import SharedUsersBottomSheet from './SharedUsersBottomSheet';
import { translate } from '@/lib';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useModal } from '../ui/Modal';
import { SayToYouSubType } from '@/viewModels/createpost/type';
import { usePathname } from 'expo-router';
import { MAIN_IDS } from '@/constants/buttonId/main';
import { log } from '@/analysis/analytics';
import { MY_LIFE_CHART_IDS } from '@/constants/buttonId/myLifeChart';
import { MY_LIFE_MOMENTS_IDS } from '@/constants/buttonId/myLifeMoments';
import { SAY_TO_YOU_IDS } from '@/constants/buttonId/lifePlanning/sayToYou';

interface PostInfoBottomSheetProps {
  bottomSheetModalRef: React.RefObject<BottomSheetModal>;
  postInfo?: LifeMomentItem | LifeTrajectoryItem | MessageToYouItem;
}

const PostInfoBottomSheet: React.FC<PostInfoBottomSheetProps> = ({
  bottomSheetModalRef,
  postInfo,
}) => {
  const snapPoints = React.useMemo(() => ['70%'], []);
  const sharedUsersBottomSheetRef = useModal();
  const { bottom: insertBottomSafeAreaInsets } = useSafeAreaInsets();
  const pathname = usePathname();

  const isMessageToYou =
    _.get(postInfo, 'post_type_code') === SayToYouSubType.THANKS_TO_YOU;

  return (
    <>
      <BottomSheetModal
        ref={bottomSheetModalRef}
        index={0}
        snapPoints={snapPoints}
        animationConfigs={{
          duration: 300,
        }}
        enableDynamicSizing={false}
        handleIndicatorStyle={styles.indicator}
        backgroundStyle={styles.bottomSheetBackground}>
        <BottomSheetScrollView style={styles.contentContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {translate('post.postInfoBottomSheet.header')}
            </Text>
          </View>

          <View style={styles.section}>
            {!isMessageToYou && (
              <View style={styles.dateContainer}>
                {_.get(postInfo, 'start_date') && (
                  <InfoRow
                    label={translate('post.postInfoBottomSheet.startDate')}
                    value={
                      _.get(postInfo, 'start_date')
                        ? moment(_.get(postInfo, 'start_date')).format(
                            'DD/MM/YYYY',
                          )
                        : ''
                    }
                    isDateTime={true}
                    style={styles.halfWidth}
                    secondLabel={translate('post.postInfoBottomSheet.endDate')}
                    secondValue={
                      _.get(postInfo, 'end_date')
                        ? moment(_.get(postInfo, 'end_date')).format(
                            'DD/MM/YYYY',
                          )
                        : ''
                    }
                  />
                )}
              </View>
            )}

            {_.get(postInfo, 'weather') && (
              <InfoRow
                label={translate('post.postInfoBottomSheet.weather')}
                isWeather={true}
                value={_.get(postInfo, 'weather', '')}
              />
            )}

            {_.get(postInfo, 'participants') && (
              <InfoRow
                label={translate('post.postInfoBottomSheet.participants')}
                value={_.get(postInfo, 'participants', '')}
                isUpAndDown={true}
              />
            )}

            {_.get(postInfo, 'location') && (
              <InfoRow
                label={translate('post.postInfoBottomSheet.location')}
                value={_.get(postInfo, 'location', '')}
                isUpAndDown={true}
              />
            )}
            {_.get(postInfo, 'age') && (
              <InfoRow
                label={translate('post.postInfoBottomSheet.age')}
                value={(_.get(postInfo, 'age') ?? '').toString()}
                isUpAndDown={true}
              />
            )}
            {_.get(postInfo, 'restaurant_name') && (
              <InfoRow
                label={translate('post.postInfoBottomSheet.restaurantName')}
                value={_.get(postInfo, 'restaurant_name', '')}
                isUpAndDown={true}
              />
            )}
            {_.get(postInfo, 'food_name') && (
              <InfoRow
                label={translate('post.postInfoBottomSheet.foodName')}
                value={(_.get(postInfo, 'food_name') ?? '').toString()}
                isUpAndDown={true}
              />
            )}
            {_.get(postInfo, 'academic_work_interest') && (
              <InfoRow
                label={translate('post.postInfoBottomSheet.interest')}
                value={(
                  _.get(postInfo, 'academic_work_interest') ?? ''
                ).toString()}
                isUpAndDown={true}
              />
            )}
            {_.get(postInfo, 'school_score') && (
              <InfoRow
                label={translate('post.postInfoBottomSheet.schoolScore')}
                value={(_.get(postInfo, 'school_score') ?? '').toString()}
                isUpAndDown={true}
              />
            )}

            {_.get(postInfo, 'title') && (
              <InfoRow
                label={translate('post.postInfoBottomSheet.title')}
                value={_.get(postInfo, 'title', '')}
                isUpAndDown={true}
              />
            )}

            {_.get(postInfo, 'content') && (
              <InfoRow
                label={translate('post.postInfoBottomSheet.content')}
                value={_.get(postInfo, 'content', '')}
                isUpAndDown={true}
              />
            )}

            {!_.isUndefined(_.get(postInfo, 'motion_rate')) &&
              _.get(postInfo, 'motion_rate') !== null && (
                <InfoRow
                  label={translate('post.postInfoBottomSheet.mood')}
                  value={(_.get(postInfo, 'motion_rate') ?? '').toString()}
                  hasEmotionIcon
                />
              )}
          </View>
          <View style={styles.section}>
            {!_.isUndefined(_.get(postInfo, 'when_can_read_the_post')) &&
              _.get(postInfo, 'when_can_read_the_post') !== null && (
                <>
                  <InfoRow
                    label={translate('post.postInfoBottomSheet.readPermission')}
                    value={translate(
                      'post.postInfoBottomSheet.readPermissionDesc',
                    )}
                    isUpAndDown={true}
                  />
                  <InfoRow
                    label={translate(
                      'post.postInfoBottomSheet.whenCanReadThePost',
                    )}
                    value={(
                      moment(_.get(postInfo, 'when_can_read_the_post')).format(
                        'DD/MM/YYYY',
                      ) ?? ''
                    ).toString()}
                    isUpAndDown={true}
                  />
                </>
              )}
            {_.get(postInfo, 'shared_to_list') !== null && (
              <InfoRow
                label={translate('post.postInfoBottomSheet.sharedUsers')}
                value={_.size(_.get(postInfo, 'shared_to_list', [])).toString()}
                onPress={() => {
                  // log when clicked show browsable users list
                  if (pathname === '/home') {
                    log(MAIN_IDS.LIFE_MOMENT_OPTIONS.SHOW_BROWSABLE_USERS);
                  } else if (pathname === '/mylifechart') {
                    log(MY_LIFE_CHART_IDS.OPTIONS.SHOW_BROWSABLE_USERS);
                  } else if (pathname === '/lifeFlow') {
                    if (postInfo && 'academic_work_interest' in postInfo) {
                      log(
                        MY_LIFE_MOMENTS_IDS.LIFE_MOMENT_OPTIONS
                          .SHOW_BROWSABLE_USERS,
                      );
                    } else {
                      log(
                        MY_LIFE_MOMENTS_IDS.LIFE_TRACK_OPTIONS
                          .SHOW_BROWSABLE_USERS,
                      );
                    }
                  } else if (pathname === '/sayToYouList') {
                    log(SAY_TO_YOU_IDS.OPTIONS.SHOW_BROWSABLE_USERS);
                  }
                  sharedUsersBottomSheetRef.present();
                }}
              />
            )}
          </View>

          <View style={{ marginBottom: insertBottomSafeAreaInsets }} />
        </BottomSheetScrollView>
      </BottomSheetModal>

      <SharedUsersBottomSheet
        bottomSheetModalRef={sharedUsersBottomSheetRef.ref}
        sharedUsers={_.get(postInfo, 'shared_to_list', [])}
      />
    </>
  );
};

const styles = StyleSheet.create({
  bottomSheetBackground: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  indicator: {
    backgroundColor: 'rgba(60, 60, 67, 0.3)',
    width: 36,
    height: 5,
  },
  contentContainer: {
    flex: 1,
    backgroundColor: '#F2F1F0',
  },
  header: {
    padding: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(0, 0, 0, 0.84)',
  },
  section: {
    marginTop: 12,
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.12)',
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 0,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
  },
  halfWidth: {
    flex: 1,
  },
});

export default PostInfoBottomSheet;
