import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { DraftPost, PostType, PLOType } from '@/viewModels/createpost/type';
import {
  addDraftEventListener,
  removeDraftEventListener,
  getDraftPostsByPostType,
} from '@/viewModels/createpost/draftService';

import { FontAwesome6 } from '@expo/vector-icons';
import { colors, TouchableOpacity_ } from '../../ui';
import { router } from 'expo-router';
import SCREENS from '@/constants/screens';
import { translate } from '@/lib';
import { MY_LIFE_MOMENTS_IDS } from '@/constants/buttonId/myLifeMoments';
import { SAY_TO_YOU_IDS } from '@/constants/buttonId/lifePlanning/sayToYou';

interface DraftNotificationBarProps {
  postType: Array<PostType | PLOType>;
}

const DraftNotificationBar: React.FC<DraftNotificationBarProps> = ({
  postType,
}) => {
  const [draftPosts, setDraftPosts] = useState<DraftPost[]>([]);
  const [slideAnim] = useState(new Animated.Value(0));

  const fetchDraftPosts = useCallback(async () => {
    try {
      const drafts = await getDraftPostsByPostType(postType);
      setDraftPosts(drafts);

      if (drafts.length > 0) {
        Animated.spring(slideAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 50,
          friction: 7,
        }).start();
      }
    } catch (error) {
      console.error('Get Draft post error:', error);
    }
  }, [slideAnim, postType]);

  useEffect(() => {
    void fetchDraftPosts();
    // Subscribe to draftDeleted event
    const handleDraftFetch = () => {
      void fetchDraftPosts();
    };
    addDraftEventListener('draftDeleted', handleDraftFetch);
    addDraftEventListener('draftSaved', handleDraftFetch);

    return () => {
      removeDraftEventListener('draftDeleted', handleDraftFetch);
      removeDraftEventListener('draftSaved', handleDraftFetch);
    };
  }, [fetchDraftPosts]);

  if (draftPosts.length === 0) {
    return null;
  }

  const onPressNavigation = () => {
    router.push({
      pathname: SCREENS.MY_DRAF_LIST,
      params: { postType: JSON.stringify(postType) },
    });
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            {
              translateY: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [-100, 0],
              }),
            },
          ],
        },
      ]}>
      <TouchableOpacity_
        onPress={onPressNavigation}
        eventId={
          postType[0] === PostType.SAY_TO_YOU
            ? SAY_TO_YOU_IDS.NAV_DRAFTS
            : MY_LIFE_MOMENTS_IDS.NAV_DRAFT
        }>
        <View className="flex-row justify-between items-center">
          <Text className="text-textColors-primary font-base_500 text-base">
            {translate('post.draftNotificationBar.draftStatus', {
              count: draftPosts.length,
            })}
          </Text>
          <FontAwesome6
            name="chevron-right"
            size={20}
            color={colors.grey[800]}
          />
        </View>
      </TouchableOpacity_>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F4CB95',
    padding: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  actionButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  closeButton: {
    padding: 6,
  },
  closeButtonText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '500',
  },
});

export default React.memo(DraftNotificationBar);
