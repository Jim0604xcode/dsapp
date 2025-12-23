import React from 'react';
import { SafeAreaView } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import PostTypeFilterItem from './PostTypeFilterItem';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../ui';
import { PostTypeFilterItemType } from '@/viewModels/lifeflow/types';
import { PostTypeFilterList } from '@/viewModels/lifeflow/types';
import { translate } from '@/lib';

interface PostTypeFilterContentFlatListProps {
  initialCategories: PostTypeFilterList;
  selectedItemIds: string[];
  toggleItemSelection: (itemId: string) => void;
}

const PostTypeFilterContentFlatList: React.FC<
  PostTypeFilterContentFlatListProps
> = ({ initialCategories, selectedItemIds, toggleItemSelection }) => {
  const insets = useSafeAreaInsets();

  const renderItem = ({
    item,
    index,
  }: {
    item: PostTypeFilterItemType;
    index: number;
  }) => {
    return (
      <>
        {index === 0 && (
          <Text className="mb-[12px] mt-[16px] text-textColors-primary font-base_500 text-lg">
            {translate('post.postTypeFilter.title')}
          </Text>
        )}
        <PostTypeFilterItem
          item={item}
          isSelected={selectedItemIds.includes(item.id)}
          onToggle={() => toggleItemSelection(item.id)}
        />
      </>
    );
  };

  return (
    <SafeAreaView
      style={{
        marginHorizontal: 16,
        marginBottom: insets.bottom + 100,
      }}>
      <FlatList
        data={initialCategories.items}
        renderItem={renderItem}
        keyExtractor={item => item.id}
      />
    </SafeAreaView>
  );
};

export default PostTypeFilterContentFlatList;
