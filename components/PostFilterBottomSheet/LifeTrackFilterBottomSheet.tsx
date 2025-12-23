import React, { useCallback, useEffect } from 'react';
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { Button, Text, View } from '../ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LifeTrackFilterContentFlatList from './LifeTrackFilterContentFlatList';
import { PostTypeFilterList } from '@/viewModels/lifeflow/types';
import { translate } from '@/lib';
import { MY_LIFE_MOMENTS_IDS } from '@/constants/buttonId/myLifeMoments';
import { log } from '@/analysis/analytics';

interface LifeTrackFilterBottomSheetProps {
  bottomSheetModalRef: React.RefObject<BottomSheetModal>;
  initialCategories: PostTypeFilterList;
  submitFilter: (itemId: string[]) => void;
}

const LifeTrackFilterBottomSheet: React.FC<LifeTrackFilterBottomSheetProps> = ({
  bottomSheetModalRef,
  initialCategories,
  submitFilter,
}) => {
  const insets = useSafeAreaInsets();

  const [_selectedTracks, setSelectedTracks] = React.useState<string[]>(
    initialCategories.items.map(option => option.id),
  );

  useEffect(() => {
    // remove the selected tracks that are not in the initialCategories anymore
    setSelectedTracks(prev => {
      return prev.filter(id =>
        initialCategories.items.find(option => option.id === id),
      );
    });
  }, [initialCategories]);

  const _applyFilters = useCallback(() => {
    log(MY_LIFE_MOMENTS_IDS.TRACK_FILTER.APPLY_TAG_FILTER);
    submitFilter(_selectedTracks);
  }, [_selectedTracks, submitFilter]);

  const _handleTrackSelection = (trackId: string) => {
    log(`lifeTrack_track_filter_${trackId}`);
    setSelectedTracks(prev => {
      // Create a new array to avoid mutating the state
      if (prev.includes(trackId)) {
        const updatedTracks = prev.filter(id => id !== trackId);
        return updatedTracks;
      } else {
        const updatedTracks = [...prev, trackId];
        return updatedTracks;
      }
    });
  };

  // Reset selections
  const resetSelections = () => {
    setSelectedTracks([]);
  };

  const _resetSelections = () => {
    log(MY_LIFE_MOMENTS_IDS.TRACK_FILTER.CLEAR_ALL_TAGS);
    resetSelections();
  };

  // Select all tracks
  const selectAllTracks = () => {
    setSelectedTracks(initialCategories.items.map(option => option.id));
  };

  const _selectAllTracks = () => {
    log(MY_LIFE_MOMENTS_IDS.TRACK_FILTER.SELECT_ALL_TAGS);
    selectAllTracks();
  };

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={0}
      animationConfigs={{
        duration: 300,
      }}
      enableDynamicSizing={true}
      backdropComponent={props => <BottomSheetBackdrop {...props} />}>
      <BottomSheetView className="flex-1 ">
        <View className="flex-row bg-white justify-between items-center p-[16px]">
          <Button
            textClassName="text-primary-500 font-base_500 text-base"
            onPress={_resetSelections}
            label={translate('post.lifeTrackFilter.clear')}
            variant="ghost"
            size="contentOnly"
          />
          <Text className="text-textColors-primary font-base_500 text-base">
            {translate('post.lifeTrackFilter.header')}
          </Text>
          <Button
            textClassName="text-primary-500 font-base_500 text-base"
            onPress={_selectAllTracks}
            label={translate('post.lifeTrackFilter.selectAll')}
            variant="ghost"
            size="contentOnly"
          />
        </View>

        <View style={{ backgroundColor: '#F2F1F0', flex: 1 }}>
          <LifeTrackFilterContentFlatList
            initialCategories={initialCategories}
            selectedItemIds={_selectedTracks}
            toggleItemSelection={_handleTrackSelection}
          />
        </View>
        <View
          className="bg-white py-4 px-6 shadow-lg absolute left-0 right-0 bottom-0"
          style={{
            bottom: 0,
            paddingBottom: insets.bottom,
          }}>
          <Button
            onPress={_applyFilters}
            label={`${translate('post.lifeTrackFilter.apply')} (${_selectedTracks.length})`}
            size="lg"
          />
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
};

export default LifeTrackFilterBottomSheet;
