/* eslint-disable */
import React, { useCallback, useEffect, useMemo } from 'react';
import { View, ActivityIndicator, FlatList } from 'react-native';
import { useNavigation, useRouter, useLocalSearchParams } from 'expo-router';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { Button, colors, Text } from '@/components/ui';
import { useSayToYouListViewModel } from '@/viewModels/saytoyou/sayToYouListViewModel';
import { MoreOptionsMode } from '@/viewModels/lifeflow/types';
import PostCard from '@/components/PostCard/PostCard';
import { AntDesign } from '@expo/vector-icons';
import { PostType } from '@/viewModels/createpost/type';
import { translate } from '@/lib';
import { log } from '@/analysis/analytics';
import { SAY_TO_YOU_IDS } from '@/constants/buttonId/lifePlanning/sayToYou';
import { navigateToReplyPost } from '@/utils/navigation';

const SayToYouList: React.FC = () => {
  const navigation = useNavigation();
  const router = useRouter();
  const params = useLocalSearchParams();

  const type = params.type as string;
  const deaduserID = params.deaduserID as string | null;
  const {
    label,
    emptyMessage,
    pageStatus,
    items,
    handleAddNew,
    handleLoadMore,
    isLoadingMore,
  } = useSayToYouListViewModel(type, deaduserID);

  const _handleAddNew = useCallback(() => {
    log(SAY_TO_YOU_IDS.OPTIONS.COMPLETE);
    handleAddNew();
  }, [handleAddNew]);

  const setNavigationOption = useCallback(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          title={label}
          titleAlignment="left"
          showBackButton={true}
          onBackPress={() => router.back()}
          rightComponents={
            deaduserID
              ? []
              : [
                  <Button
                    key="addButton"
                    rightIcon={
                      <AntDesign
                        name="plus"
                        size={20}
                        color={colors.primary[400]}
                      />
                    }
                    variant="ghost"
                    onPress={_handleAddNew}
                    size="contentOnly"
                  />,
                ]
          }
        />
      ),
    });
  }, [navigation, router, label, _handleAddNew]);

  useEffect(() => {
    setNavigationOption();
  }, [setNavigationOption]);

  const renderEmptyState = () => {
    return (
      <View className="flex-1 justify-center items-center p-5">
        <View className="flex items-center justify-center gap-4 my-auto">
          <Text className="text-[rgba(0,0,0,0.84)] text-sm font-medium text-center">
            {translate('sayToYouList.emptyTitle')}
          </Text>
          {!deaduserID && (
            <>
              <Text className="text-[rgba(0,0,0,0.6)] text-sm font-medium text-center">
                {emptyMessage || translate('sayToYouList.emptyDesc')}
              </Text>
              <Button
                label={translate('sayToYouList.add')}
                onPress={_handleAddNew}
                variant="default"
              />
            </>
          )}
        </View>
      </View>
    );
  };

  const renderLoadingState = () => {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color={colors.primary[500]} />
        <Text className="mt-4 text-base text-gray-600">
          {translate('sayToYouList.loading')}
        </Text>
      </View>
    );
  };

  const renderFooter = useCallback(() => {
    if (!isLoadingMore) return null;
    return (
      <View style={{ padding: 16, alignItems: 'center' }}>
        <ActivityIndicator size="small" color={colors.primary[500]} />
      </View>
    );
  }, [isLoadingMore]);

  const optionMode = useMemo(() => {
    return !deaduserID ? MoreOptionsMode.EDIT : MoreOptionsMode.VIEW_ONLY;
  }, [deaduserID]);

  return (
    <View className="flex-1 bg-[#F2F1F0]">
      {pageStatus === 'loading' && renderLoadingState()}
      {pageStatus !== 'loading' && (
        <FlatList
          style={{
            paddingTop: 16,
          }}
          data={items}
          keyExtractor={item => item.id.toString()}
          ListEmptyComponent={renderEmptyState()}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 16 }}>
              <PostCard
                post={item}
                optionMode={optionMode}
                postType={PostType.SAY_TO_YOU}
                onReplyPress={() =>
                  navigateToReplyPost({
                    post: item,
                    postType: PostType.SAY_TO_YOU,
                    replyHeader: label,
                    postOptionMode: optionMode,
                  })
                }
                forDeadUser={!!deaduserID}
              />
            </View>
          )}
          contentContainerStyle={{
            paddingBottom: 32,
            flexGrow: 1,
          }}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={renderFooter}
        />
      )}
    </View>
  );
};

export default SayToYouList;
