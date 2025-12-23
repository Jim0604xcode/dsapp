import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useLifeFlowFilterLogic } from '@/viewModels/lifeflow/lifeFlowFilterLogic';
import { TabType } from '@/viewModels/lifeflow/types';
import { LifePostTypeItem } from '@/store/user-model';
import PostTypeFilterItem from '@/components/PostFilterBottomSheet/PostTypeFilterItem';
import { translate } from '@/lib';
import { FlatList } from 'react-native-gesture-handler';
import { Text } from '@/components/ui';

const LifeMomentSelectionView = ({
  handleSelectOption,
  openOptionsBottomSheet,
  setSelectedItem,
  language,
}: {
  handleSelectOption: (id: string) => void;
  openOptionsBottomSheet?: () => void;
  setSelectedItem?: (
    id: number,
    isLifeMoment: boolean,
    typeName: string,
    typeDescription: string,
  ) => void;
  language: 'zh_hk' | 'en' | 'zh_hans';
}) => {
  // console.log('LifeMomentSelectionView language',language)
  const { momentFilterOptions } = useLifeFlowFilterLogic(
    TabType.LIFE_MOMENT,
    0,
    null,
    language,
  );

  const lifeMomentSelectionOption: LifePostTypeItem[] = useMemo(() => {
    // console.log('momentFilterOptions in LifeMomentSelectionView',momentFilterOptions?.items)
    const customOptions: LifePostTypeItem = {
      id: 'AddMore',
      label: translate('post.lifeMomentSelectionView.customType'),
      description: translate('post.lifeMomentSelectionView.customTypeDesc'),
      isCustomItemsType: false,
    };
    return [...(momentFilterOptions?.items ?? []), customOptions];
  }, [momentFilterOptions]);

  const renderItem = ({
    item,
    index,
  }: {
    item: LifePostTypeItem;
    index: number;
  }) => (
    <View className={`pb-[12px] ${index === 0 ? 'pt-[12px]' : ''}`}>
      <PostTypeFilterItem
        item={item}
        isFilterMode={'select'}
        onToggle={() => handleSelectOption(item.id)}
        onOpenMoreOption={() => {
          openOptionsBottomSheet && openOptionsBottomSheet();
          setSelectedItem &&
            setSelectedItem(
              Number(item.id),
              true,
              item.label,
              item.description,
            );
        }}
      />
    </View>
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
          {translate('post.lifeMomentSelectionView.headerDesc')}
        </Text>
      }
      data={lifeMomentSelectionOption}
      renderItem={renderItem}
      keyExtractor={item => item.id}
    />
  );
};

export default React.memo(LifeMomentSelectionView);
