import React from 'react';
import { SafeAreaView, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import LifeTrackFilterItem from './LifeTrackFilterItem';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../ui';
import { PostTypeFilterItemType } from '@/viewModels/lifeflow/types';
import { PostTypeFilterList } from '@/viewModels/lifeflow/types';
import { translate } from '@/lib';

interface LifeTrackFilterContentFlatListProps {
  initialCategories: PostTypeFilterList;
  selectedItemIds: string[];
  toggleItemSelection: (itemId: string) => void;
}

const LifeTrackFilterContentFlatList: React.FC<
  LifeTrackFilterContentFlatListProps
> = ({ initialCategories, selectedItemIds, toggleItemSelection }) => {
  const insets = useSafeAreaInsets();

  const renderItem = ({ item }: { item: PostTypeFilterItemType }) => {
    return (
      <>
        <LifeTrackFilterItem
          item={item}
          isFilterMode={true}
          isSelected={selectedItemIds.includes(item.id)}
          onToggle={() => {
            toggleItemSelection(item.id);
          }}
        />
      </>
    );
  };

  return (
    <SafeAreaView
      style={{
        marginHorizontal: 16,
        marginBottom: insets.bottom + 100,
        marginTop: 16,
      }}>
      <FlatList
        ListHeaderComponent={
          <View className="mb-79">
            <Text className="text-textColors-primary font-base_500 text-lg">
              {translate('post.lifeTrackFilter.title')}
            </Text>
            <Text className="text-textColors-secondaryfont-base_400 text-sm">
              {translate('post.lifeTrackFilter.desc')}
            </Text>
          </View>
        }
        data={initialCategories.items}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        numColumns={2}
        style={{ zIndex: 99 }}
      />
    </SafeAreaView>
  );
};

export default LifeTrackFilterContentFlatList;
