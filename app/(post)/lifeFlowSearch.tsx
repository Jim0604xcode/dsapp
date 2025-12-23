import React, { useCallback, useEffect, useMemo } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { Text, colors } from '@/components/ui';
import { TouchableOpacity_ } from '@/components/ui/TouchableOpacity';
import { Ionicons } from '@expo/vector-icons';
import SearchHeader from '@/components/ui/SearchHeader';
import { TabView } from 'react-native-tab-view';
import { useLifeFlowSearchViewModel } from '../../viewModels/lifeflow/useLifeFlowSearchViewModel';
import { useLifeFlowViewModel } from '@/viewModels/lifeflow/lifeFlowViewModel';
import { PostType } from '@/viewModels/createpost/type';
import TabLifeTrack from '@/components/LifeFlow/TabLifeTrack';
import { TabRoute, TabType } from '@/viewModels/lifeflow/types';
import TabLifeMoment from '@/components/LifeFlow/TabLifeMoment';
import { translate } from '@/lib';
import { SEARCH_IDS } from '@/constants/buttonId/search';
import { useNavigation } from 'expo-router';

const LifeFlowSearchScreen = () => {
  const layout = useWindowDimensions();
  const {
    searchHistory,
    searchText,
    setSearchText,
    isFocusedSearch,
    setIsFocusedSearch,
    searchInputRef,
    handleSearch,
    handleHistoryItemPress,
    clearAllHistory,
    removeSearchItem,
    isShowSearchView,
  } = useLifeFlowSearchViewModel(true);

  const { activeTabId, tabs, handleTabChange } = useLifeFlowViewModel();
  const navigation = useNavigation();
  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // Memoize the navigation state
  const navigationState = useMemo(
    () => ({
      index: tabs.findIndex(tab => tab.key === activeTabId),
      routes: tabs,
    }),
    [tabs, activeTabId],
  );

  const renderScene = useCallback(
    ({ route }: { route: TabRoute }) => {
      // Convert string key to TabType enum
      const tabType = route.key as unknown as TabType;

      switch (tabType) {
        case TabType.LIFE_MOMENT:
          return (
            <TabLifeMoment
              postType={PostType.LIFE_MOMENT}
              searchText={searchText}
            />
          );
        case TabType.LIFE_TRACK:
          return (
            <TabLifeTrack
              postType={PostType.LIFE_TRACK}
              searchText={searchText}
            />
          );
        default:
          return null;
      }
    },
    [searchText],
  );

  const renderTabBar = useCallback(
    (props: {
      navigationState: {
        index: number;
        routes: TabRoute[];
      };
      jumpTo: (key: string) => void;
    }) => (
      <View className="bg-white flex-row w-full h-auto border-t-2 border-textColors-border">
        {props.navigationState.routes.map((route: TabRoute, i: number) => (
          <TouchableOpacity_
            key={route.key}
            className={
              'flex-1 border-b-[2px] ' +
              (props.navigationState.index === i
                ? 'border-primary-500'
                : 'border-textColors-border')
            }
            onPress={() => props.jumpTo(route.key)}>
            <Text
              className={
                'text-center font-bold_700 text-base py-[12px] ' +
                (props.navigationState.index === i
                  ? 'text-primary-500'
                  : 'text-grey-500')
              }>
              {route.title}
            </Text>
          </TouchableOpacity_>
        ))}
      </View>
    ),
    [],
  );
  const searchingView = useMemo(() => {
    return (
      <View className="flex-1 ">
        {searchHistory.length > 0 && (
          <View className="flex-row justify-between items-center p-4 bg-white">
            <Text className="text-lg font-bold_700 text-textColors-primary">
              {translate('post.lifeFlowSearch.recent')}
            </Text>
            <TouchableOpacity_
              onPress={clearAllHistory}
              eventId={SEARCH_IDS.DELETE_ALL_SEARCHES}>
              <Text className="text-base font-base_500 text-primary-500">
                {translate('post.lifeFlowSearch.clearAll')}
              </Text>
            </TouchableOpacity_>
          </View>
        )}
        <ScrollView className="flex-1">
          {searchHistory.map(item => (
            <TouchableOpacity
              key={item.id}
              className="flex-row justify-between items-center p-4 border-b border-grey-100 bg-white"
              onPress={() => handleHistoryItemPress(item.text)}>
              <View className="flex-row items-center gap-2">
                <Text className="text-base text-textColors-primary font-base_500">
                  {item.text}
                </Text>
              </View>
              <TouchableOpacity_
                onPress={() => removeSearchItem(item.id)}
                eventId={SEARCH_IDS.DELETE_SEARCH}>
                <Ionicons name="close" size={20} color={colors.grey[300]} />
              </TouchableOpacity_>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  }, [
    searchHistory,
    clearAllHistory,
    handleHistoryItemPress,
    removeSearchItem,
  ]);

  return (
    <View className="flex-1 bg-[#f5f5f5]">
      <SearchHeader
        onSearchChange={text => {
          setSearchText(text);
          if (text === '') {
            setIsFocusedSearch(true);
          }
        }}
        onSearchSubmit={handleSearch}
        onClearSearch={() => {
          setSearchText('');
          setIsFocusedSearch(true);
        }}
        isFocused={isFocusedSearch}
        setIsFocused={setIsFocusedSearch}
        searchText={searchText || ''}
        inputRef={searchInputRef}
      />

      {isShowSearchView ? (
        searchingView
      ) : (
        <TabView
          navigationState={navigationState}
          renderScene={renderScene}
          onIndexChange={handleTabChange}
          initialLayout={{ width: layout.width }}
          renderTabBar={renderTabBar}
        />
      )}
    </View>
  );
};

export default LifeFlowSearchScreen;
