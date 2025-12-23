import React from 'react';
import { View, FlatList, TouchableOpacity } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { Text, colors } from '@/components/ui';
import { PermissionsUser } from '@/api/posts/types';
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome6 } from '@expo/vector-icons';
import { translate } from '@/lib';

interface SharedUsersBottomSheetProps {
  bottomSheetModalRef: React.RefObject<BottomSheetModal>;
  sharedUsers: PermissionsUser[] | null;
}

const SharedUsersBottomSheet: React.FC<SharedUsersBottomSheetProps> = ({
  bottomSheetModalRef,
  sharedUsers,
}) => {
  const insets = useSafeAreaInsets();
  const snapPoints = React.useMemo(() => ['70%'], []);

  const renderBackdrop = React.useCallback(
    (
      props: React.JSX.IntrinsicAttributes & BottomSheetDefaultBackdropProps,
    ) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior="close"
      />
    ),
    [],
  );

  const renderUserItem = ({ item }: { item: PermissionsUser }) => (
    <View className="flex-row items-center py-3 px-4 border-b border-[rgba(0,0,0,0.12)]">
      <View className="w-10 h-10 rounded-full bg-grey-600 justify-center items-center mr-3">
        <Text className="text-white text-sm font-base_500">
          {item.last_name.charAt(0)}
        </Text>
      </View>
      <View className="flex-1">
        <Text className="text-base font-base_500 text-textColors-primary">
          {item.last_name}
          {item.first_name}
        </Text>
        <Text className="text-sm text-textColors-secondary">
          +{item.phone_number_prefix} {item.phone_number}
        </Text>
      </View>
    </View>
  );

  const handleClose = () => {
    bottomSheetModalRef.current?.dismiss();
  };

  // 底部表单指示器样式
  const indicatorStyle = {
    backgroundColor: colors.grey[300],
    width: 36,
    height: 5,
  };

  // 底部表单背景样式
  const backgroundStyle = {
    backgroundColor: colors.white,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  };

  // 内容容器样式
  const contentContainerStyle = {
    flex: 1,
    backgroundColor: colors.grey[50],
    paddingBottom: insets.bottom,
  };

  // FlatList内容容器样式
  const listContentContainerStyle = {
    backgroundColor: colors.white,
    marginTop: 12,
    marginHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.textColors.border,
  };

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={0}
      snapPoints={snapPoints}
      enableDynamicSizing={false}
      backdropComponent={renderBackdrop}
      handleIndicatorStyle={indicatorStyle}
      animationConfigs={{
        duration: 300,
      }}
      backgroundStyle={backgroundStyle}>
      <BottomSheetView style={contentContainerStyle}>
        <View className="flex-row justify-between items-center p-3 px-4 bg-white border-b border-[rgba(0,0,0,0.12)]">
          <TouchableOpacity className="w-6" onPress={handleClose}>
            <FontAwesome6
              name="chevron-left"
              size={20}
              color={colors.primary[500]}
            />
          </TouchableOpacity>
          <Text className="flex-1 text-center text-base font-base_500 text-textColors-primary">
            {translate('post.postInfoBottomSheet.sharedUsers')}
          </Text>
          <View className="w-6" />
        </View>

        {sharedUsers === null || sharedUsers.length > 0 ? (
          <FlatList
            data={sharedUsers}
            renderItem={renderUserItem}
            keyExtractor={(item, index) => `${item.phone_number}-${index}`}
            contentContainerStyle={listContentContainerStyle}
          />
        ) : (
          <View className="flex-1 justify-center items-center bg-white mt-3 mx-4 rounded-lg border border-[rgba(0,0,0,0.12)] p-5">
            <Text className="text-base text-textColors-secondary text-center">
              {translate('post.postInfoBottomSheet.noSharedUsers')}
            </Text>
          </View>
        )}
      </BottomSheetView>
    </BottomSheetModal>
  );
};

export default SharedUsersBottomSheet;
