import React, { useEffect } from 'react';
import { BottomSheetModal, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import PostTypeFilterContentFlatList from './PostTypeFilterContentFlatList';
import { PostTypeFilterList } from '@/viewModels/lifeflow/types';
import { Button, Text, View } from '../ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { translate } from '@/lib';
import { MY_LIFE_MOMENTS_IDS } from '@/constants/buttonId/myLifeMoments';
import { log } from '@/analysis/analytics';

interface PostTypeFilterBottomSheetProps {
  bottomSheetModalRef: React.RefObject<BottomSheetModal>;
  initialCategories: PostTypeFilterList;
  submitFilter: (itemId: string[]) => void;
}

const PostTypeFilterBottomSheet: React.FC<PostTypeFilterBottomSheetProps> = ({
  bottomSheetModalRef,
  initialCategories,
  submitFilter,
}) => {
  const insets = useSafeAreaInsets();

  const [_selectedMoments, setSelectedMoments] = React.useState<string[]>(
    initialCategories.items.map(option => option.id),
  );

  useEffect(() => {
    // remove the selected moments that are not in the initialCategories anymore
    setSelectedMoments(prevSelected =>
      prevSelected.filter(id =>
        initialCategories.items.some(option => option.id === id),
      ),
    );
  }, [initialCategories]);

  const _applyFilters = () => {
    log(MY_LIFE_MOMENTS_IDS.MOMENT_FILTER.APPLY_TAG_FILTER);
    submitFilter(_selectedMoments);
  };

  const _handleMomentSelection = (momentId: string) => {
    log(`lifeFlow_filter_${momentId}`);
    setSelectedMoments(prev => {
      if (prev.includes(momentId)) {
        return prev.filter(id => id !== momentId);
      }
      return [...prev, momentId];
    });
  };

  // // Reset selections
  const resetSelections = () => {
    setSelectedMoments([]);
  };

  const _resetSelections = () => {
    log(MY_LIFE_MOMENTS_IDS.MOMENT_FILTER.CLEAR_ALL_TAGS);
    resetSelections();
  };

  // Select all moments
  const selectAllMoments = () => {
    setSelectedMoments(initialCategories.items.map(option => option.id));
  };

  const _selectAllMoments = () => {
    log(MY_LIFE_MOMENTS_IDS.MOMENT_FILTER.SELECT_ALL_TAGS);
    selectAllMoments();
  };

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={0}
      animationConfigs={{
        duration: 300,
      }}
      snapPoints={['95%']}
      enableDynamicSizing={false}
      backdropComponent={props => <BottomSheetBackdrop {...props} />}>
      <View className="flex-row bg-white justify-between items-center p-4">
        <Button
          textClassName="text-primary-500 font-base_500 text-base"
          onPress={_resetSelections}
          label={translate('post.postTypeFilter.clear')}
          variant="ghost"
          size="contentOnly"
        />
        <Text className="text-textColors-primary font-base_500 text-base">
          {translate('post.postTypeFilter.header')}
        </Text>
        <Button
          textClassName="text-primary-500 font-base_500 text-base"
          onPress={_selectAllMoments}
          label={translate('post.postTypeFilter.selectAll')}
          variant="ghost"
          size="contentOnly"
        />
      </View>

      <View style={{ backgroundColor: '#F2F1F0', flex: 1 }}>
        <PostTypeFilterContentFlatList
          initialCategories={initialCategories}
          selectedItemIds={_selectedMoments}
          toggleItemSelection={_handleMomentSelection}
        />
        <View
          className="bg-white py-4 px-6 shadow-lg absolute left-0 right-0 bottom-0"
          style={{
            bottom: 0,
            paddingBottom: insets.bottom,
          }}>
          <Button
            onPress={_applyFilters}
            label={`${translate('post.postTypeFilter.apply')} (${_selectedMoments.length})`}
            size="lg"
          />
        </View>
      </View>
    </BottomSheetModal>
  );
};

export default PostTypeFilterBottomSheet;
