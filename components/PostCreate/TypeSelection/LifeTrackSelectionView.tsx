import React, { useMemo } from 'react';
import { useLifeFlowFilterLogic } from '@/viewModels/lifeflow/lifeFlowFilterLogic';
import { TabType } from '@/viewModels/lifeflow/types';
import { LifePostTypeItem } from '@/store/user-model';
import LifeTrackFilterItem from '@/components/PostFilterBottomSheet/LifeTrackFilterItem';
import { Text } from '@/components/ui';
import { translate } from '@/lib';
import { FlatList } from 'react-native-gesture-handler';

interface LifeTrackSelectionViewProps {
  handleSelectOption: (id: string) => void;
  openOptionsBottomSheet?: () => void;
  setSelectedItem?: (
    id: number,
    isLifeMoment: boolean,
    typeName: string,
    typeDescription: string,
  ) => void;
  language: 'zh_hk' | 'en' | 'zh_hans';
}

const LifeTrackSelectionView = ({
  handleSelectOption,
  openOptionsBottomSheet,
  setSelectedItem,
  language,
}: LifeTrackSelectionViewProps) => {
  const { lifeTrackFilterOptions } = useLifeFlowFilterLogic(
    TabType.LIFE_TRACK,
    0,
    null,
    language,
  );

  const lifeTrackSelectionOptions: LifePostTypeItem[] = useMemo(() => {
    const customOptions: LifePostTypeItem = {
      id: 'AddMoreLifeTrack',
      label: translate('post.lifeTrackSelectionView.customType'),
      description: translate('post.lifeTrackSelectionView.customTypeDesc'),
      isCustomItemsType: false,
    };
    return [...(lifeTrackFilterOptions?.items ?? []), customOptions];
  }, [lifeTrackFilterOptions]);

  const renderItem = ({ item }: { item: LifePostTypeItem }) => (
    <LifeTrackFilterItem
      item={item}
      isFilterMode={false}
      isSelected={false}
      onToggle={() => {
        handleSelectOption(item.id);
      }}
      onOpenMoreOption={() => {
        openOptionsBottomSheet && openOptionsBottomSheet();
        setSelectedItem &&
          setSelectedItem(Number(item.id), false, item.label, item.description);
      }}
    />
  );

  return (
    <FlatList
      style={{
        flex: 1,
        marginHorizontal: 16,
        paddingTop: 12,
      }}
      ListHeaderComponent={
        <Text className="text-sm text-textColors-secondary font-base_400 ">
          {translate('post.lifeTrackSelectionView.headerDesc')}
        </Text>
      }
      data={lifeTrackSelectionOptions}
      renderItem={renderItem}
      keyExtractor={item => item.id}
      numColumns={2}
    />
  );
};

export default React.memo(LifeTrackSelectionView);
