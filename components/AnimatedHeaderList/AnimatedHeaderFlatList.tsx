import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  RefreshControl,
  ViewStyle,
  ListRenderItem,
} from 'react-native';
import { List } from '../ui';
import { useCollapsibleHeaderViewModel } from './CollapsibleHeaderViewModel';
import DeviceInfo from 'react-native-device-info';
const AnimatedFlatList = Animated.createAnimatedComponent(List);

interface AnimatedHeaderFlatListProps<T> {
  data: T[];
  renderItem: ListRenderItem<T>;
  headerComponent?: React.ReactNode;
  filterComponent?: React.ReactNode;
  onRefresh?: () => Promise<void>;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  ListEmptyComponent?: React.ComponentType<unknown> | React.ReactElement | null;
  ListFooterComponent?:
    | React.ComponentType<unknown>
    | React.ReactElement
    | null;
  onEndReached?: () => void;
  onEndReachedThreshold?: number;
  keyExtractor?: (item: T, index: number) => string;
}

function AnimatedHeaderFlatList<T>({
  data,
  renderItem,
  headerComponent,
  filterComponent,
  onRefresh,
  style,
  contentContainerStyle,
  ListEmptyComponent,
  ListFooterComponent,
  onEndReached,
  onEndReachedThreshold = 0.2,
  keyExtractor = (_, index) => index.toString(),
  ...props
}: AnimatedHeaderFlatListProps<T>): React.ReactElement {
  // Use the view model to handle all the animation logic
  const {
    headerTranslation,
    filterOpacity,
    headerHeight,
    filterHeight,
    handleScroll,
    refreshing,
    handleRefresh,
    setFilterHeight,
  } = useCollapsibleHeaderViewModel(onRefresh);

  const _handleRefresh = () => {
    if (onRefresh) {
      handleRefresh().catch(console.error);
    }
  };
  const [fontScale, setFontScale] = useState<number>(1);
  useEffect(() => {
    // 获取系统字体缩放比例
    DeviceInfo.getFontScale()
      .then(scale => {
        setFontScale(scale);
      })
      .catch(error => {
        console.error('获取字体缩放比例失败:', error);
      });
  }, []);
  return (
    <View style={[styles.container, style]}>
      {/* Header - hides on scroll down, shows on scroll up */}
      {headerComponent && (
        <Animated.View
          style={[
            styles.headerContainer,
            { transform: [{ translateY: headerTranslation }] },
          ]}>
          {headerComponent}
        </Animated.View>
      )}

      {/* Filters - only visible at the top */}
      {filterComponent && (
        <Animated.View
          onLayout={event => {
            const { height } = event.nativeEvent.layout;
            if (height > 0 && height !== filterHeight) {
              setFilterHeight(height);
            }
          }}
          style={[
            styles.filterContainer,
            { top: headerHeight },
            { opacity: filterOpacity },
            { transform: [{ translateY: headerTranslation }] },
          ]}>
          {filterComponent}
        </Animated.View>
      )}
      <View style={{ marginTop: fontScale > 1 ? 6 : 0 }}>
        <AnimatedFlatList
          data={data}
          renderItem={renderItem as ListRenderItem<unknown>}
          keyExtractor={
            keyExtractor as (item: unknown, index: number) => string
          }
          contentContainerStyle={[
            styles.contentContainer,
            headerComponent ? { marginTop: 60 } : null,
            contentContainerStyle,
          ]}
          onScroll={handleScroll}
          scrollEventThrottle={8}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={_handleRefresh}
              tintColor="#666"
            />
          }
          ListEmptyComponent={ListEmptyComponent}
          ListFooterComponent={ListFooterComponent}
          onEndReached={onEndReached}
          onEndReachedThreshold={onEndReachedThreshold}
          {...props}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  filterContainer: {
    backgroundColor: 'transparent',
    minHeight: 50,
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
});

export default React.memo(AnimatedHeaderFlatList);
