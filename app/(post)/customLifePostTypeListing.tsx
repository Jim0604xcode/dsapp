import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, ScrollView, StyleSheet, Modal, Alert } from 'react-native';
import { useNavigation } from 'expo-router';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { AntDesign } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';

import { Text, Button, colors, useModal } from '@/components/ui';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { TouchableOpacity_ } from '@/components/ui/TouchableOpacity';
import {
  usePostTypeListing,
  useDeleteCustomPostType,
  useUpdateCustomPostType,
} from '@/api/posts/postTypeService';
import LoadingOverlay from '@/components/LoadingOverlay';
import PostTypeFilterItem from '@/components/PostFilterBottomSheet/PostTypeFilterItem';
import { useCustomPostType } from '@/providers/CustomPostTypeProvider';
import SelectOptionListBottomSheet, {
  SelectOptionListBottomSheetOption,
} from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { SvgImages } from '@/assets/images';
import { useMessage } from '@/constants/messageContext';
import { Input } from '@/components/ui/Input';
import { translate } from '@/lib';
import { CUSTOM_LIFE_MOMENT_TYPE_IDS } from '@/constants/buttonId/settings/postSettings/customLifeMomentType';
import { log } from '@/analysis/analytics';
import { RouteProp, useRoute } from '@react-navigation/native';

function EditIcon() {
  return SvgImages.EditIcon({
    fill: colors.grey[500],
    width: 20,
    height: 20,
  });
}
function DeleteIcon() {
  return SvgImages.DeleteIcon({
    fill: colors.error,
    width: 20,
    height: 20,
  });
}

const EmptyState: React.FC<{ onAddNew: () => void }> = ({ onAddNew }) => {
  return (
    <View style={styles.emptyStateContainer}>
      <View style={styles.emptyStateContent}>
        <Text style={styles.emptyStateText}>
          {translate('post.customLifePostTypeListing.empty')}
        </Text>
        <TouchableOpacity_
          style={styles.addButton}
          onPress={onAddNew}
          eventId={CUSTOM_LIFE_MOMENT_TYPE_IDS.ADD}>
          <Text style={styles.addButtonLabel}>
            {translate('post.customLifePostTypeListing.add')}
          </Text>
        </TouchableOpacity_>
      </View>
    </View>
  );
};

const CustomLifePostTypeListing: React.FC = () => {
  const route =
    useRoute<
      RouteProp<
        Record<string, { isLifeMoment: boolean; isLifeTrajectory: boolean }>,
        string
      >
    >();

  const isLifeMoment = useMemo(
    () => route.params?.isLifeMoment.toString() === 'true',
    [route.params?.isLifeMoment],
  );
  const isLifeTrajectory = useMemo(
    () => route.params?.isLifeTrajectory.toString() === 'true',
    [route.params?.isLifeTrajectory],
  );

  const {
    data,
    isLoading: isLoadingGetPostTypes,
    error,
    refetch: refetchLifeMomentTypes,
  } = usePostTypeListing(isLifeMoment, isLifeTrajectory);

  const { mutate: deleteCustomPostType } = useDeleteCustomPostType();
  const { showMessage } = useMessage();

  const {
    showCreateCustomType,
    showEditCustomType,
    isLoading: isLoadingCustomPostType,
    refetchPostTypes,
  } = useCustomPostType();

  useFocusEffect(
    useCallback(() => {
      refetchLifeMomentTypes().catch(error => {
        console.error('Error refetching life moment types:', error);
      });
    }, [refetchLifeMomentTypes]),
  );

  const { mutate: updateCustomPostType } = useUpdateCustomPostType();
  const [isUpdating, setIsUpdating] = useState(false);

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const insets = useSafeAreaInsets();

  const isLoading = useMemo(
    () => isLoadingGetPostTypes || isLoadingCustomPostType,
    [isLoadingGetPostTypes, isLoadingCustomPostType],
  );

  const postTypeData = useMemo(() => {
    if (isLoading || error) {
      return [];
    }
    if (data?.length && data.length > 0) {
      return data;
    }
    return [];
  }, [data, isLoading, error]);

  const hasCustomTypes = postTypeData?.length > 0;

  const OptionsBottomSheetRef = useModal();
  const openOptionsBottomSheet = () => OptionsBottomSheetRef.present();

  const handleDeleteType = useCallback(() => {
    {
      Alert.alert(
        translate('post.customLifePostTypeListing.confirmDeleteTitle'),
        translate('post.customLifePostTypeListing.confirmDeleteMsg'),
        [
          {
            text: translate('post.customLifePostTypeListing.cancel'),
            style: 'cancel',
          },
          {
            text: translate('post.customLifePostTypeListing.delete'),
            style: 'destructive',
            onPress: () => {
              if (selectedItemId) {
                const selectedItem = postTypeData.find(
                  item => item.id.toString() === selectedItemId,
                );
                if (selectedItem) {
                  deleteCustomPostType(
                    {
                      id: Number(selectedItemId),
                      is_life_trajectory: isLifeTrajectory,
                      is_life_moment: isLifeMoment,
                    },
                    {
                      onSuccess: () => {
                        setSelectedItemId(null);
                        refetchPostTypes();
                        showMessage(
                          'success',
                          translate(
                            'post.customLifePostTypeListing.deleteSuccess',
                          ),
                        );
                      },
                      onError: error => {
                        // eslint-disable-next-line
                        if (error.error?.code == 'ERR_PER_003') {
                          Alert.alert(
                            translate(
                              'post.customLifePostTypeListing.error.postTypeIsUsed',
                            ),
                          );
                          return;
                        }
                        console.error(
                          'Error deleting custom post type:',
                          error,
                        );
                        showMessage(
                          'error',
                          translate(
                            'post.customLifePostTypeListing.deleteFail',
                          ),
                        );
                      },
                    },
                  );
                }
              }
            },
          },
        ],
        { cancelable: true },
      );
    }
  }, [
    deleteCustomPostType,
    postTypeData,
    refetchPostTypes,
    selectedItemId,
    showMessage,
    isLifeMoment,
    isLifeTrajectory,
  ]);

  const getOptions = useCallback((): SelectOptionListBottomSheetOption[] => {
    return [
      {
        id: 'edit',
        label: translate('post.customLifePostTypeListing.edit'),
        leftIcon: EditIcon,
        onPress: () => {
          log(CUSTOM_LIFE_MOMENT_TYPE_IDS.OPTIONS.EDIT);
          OptionsBottomSheetRef.dismiss();
          if (selectedItemId) {
            const selectedItem = postTypeData.find(
              item => item.id.toString() === selectedItemId,
            );
            if (selectedItem) {
              showEditCustomType(
                {
                  id: selectedItem.id,
                  isLifeTrack: isLifeTrajectory,
                  isLifeMoment: isLifeMoment,
                  typeName: selectedItem.type_name,
                  typeDescription: selectedItem.type_description,
                },
                () => {
                  setSelectedItemId(null);
                  refetchPostTypes();
                  showMessage(
                    'success',
                    translate('post.customLifePostTypeListing.updateSuccess'),
                  );
                },
              );
            }
          }
        },
      },
      {
        id: 'delete',
        label: translate('post.customLifePostTypeListing.delete'),
        leftIcon: DeleteIcon,
        textColor: colors.error,
        onPress: () => {
          log(CUSTOM_LIFE_MOMENT_TYPE_IDS.OPTIONS.DELETE);
          OptionsBottomSheetRef.dismiss();
          handleDeleteType();
        },
      },
    ];
  }, [
    OptionsBottomSheetRef,
    refetchPostTypes,
    selectedItemId,
    postTypeData,
    showEditCustomType,
    showMessage,
    handleDeleteType,
    isLifeMoment,
    isLifeTrajectory,
  ]);

  const navigation = useNavigation();

  const handleAddNew = useCallback(() => {
    showCreateCustomType(isLifeTrajectory);
  }, [showCreateCustomType, isLifeTrajectory]);

  const _handleAddNew = useCallback(() => {
    log(CUSTOM_LIFE_MOMENT_TYPE_IDS.ADD);
    handleAddNew();
  }, [handleAddNew]);

  const setNavigationOption = useCallback(() => {
    const title =
      isLifeMoment === true
        ? translate('post.customLifePostTypeListing.header')
        : translate('post.customLifePostTypeListing.lifeTrackHeader');

    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          title={title}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Button
              key="add-new"
              onPress={_handleAddNew}
              label={translate('post.customLifePostTypeListing.add')}
              variant="ghost"
              size="contentOnly">
              <AntDesign name="plus" size={20} color={colors.primary[400]} />
            </Button>,
          ]}
        />
      ),
    });
  }, [navigation, _handleAddNew, isLifeMoment]);

  useEffect(() => {
    setNavigationOption();
  }, [setNavigationOption]);

  const handleItemToggle = (itemId: string) => {
    setSelectedItemId(itemId);
    openOptionsBottomSheet();
  };

  if (isLoading) {
    return (
      <LoadingOverlay
        visible={true}
        text={translate('post.customLifePostTypeListing.loading')}
      />
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {translate('post.customLifePostTypeListing.loadFail')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View
      style={{
        flex: 1,
        paddingBottom: insets.bottom,
        paddingTop: 8,
      }}>
      <View style={styles.content}>
        {hasCustomTypes ? (
          <ScrollView
            style={styles.scrollContainer}
            showsVerticalScrollIndicator={false}>
            {postTypeData.map(item => (
              <PostTypeFilterItem
                key={item.id}
                item={{
                  id: item.id.toString(),
                  label: item.type_name,
                  description: item.type_description,
                }}
                // isSelected={selectedItems.includes(item.id)}
                isFilterMode={'option'}
                onToggle={() => handleItemToggle(item.id.toString())}
              />
            ))}
          </ScrollView>
        ) : (
          <EmptyState onAddNew={handleAddNew} />
        )}
      </View>

      {/* Success Snackbar */}
      {/* {!hasCustomTypes && (
        <View style={styles.snackbar}>
          <Ionicons name="checkmark-circle" size={20} color="white" />
          <Text style={styles.snackbarText}>
            {translate('post.customLifePostTypeListing.snackbarAdd')}
          </Text>
        </View>
      )} */}
      <SelectOptionListBottomSheet
        bottomSheetModalRef={OptionsBottomSheetRef.ref}
        options={getOptions()}
      />
      <Modal
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}>
        <View
          style={{ padding: 24, backgroundColor: 'white', borderRadius: 12 }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 16 }}>
            {translate('post.customLifePostTypeListing.editModalTitle')}
          </Text>
          <Input
            value={editName}
            onChangeText={setEditName}
            placeholder={translate(
              'post.customLifePostTypeListing.editModalName',
            )}
            style={{ marginBottom: 12 }}
          />
          <Input
            value={editDescription}
            onChangeText={setEditDescription}
            placeholder={translate(
              'post.customLifePostTypeListing.editModalDesc',
            )}
            style={{ marginBottom: 20 }}
          />
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              gap: 12,
            }}>
            <Button
              label={translate('post.customLifePostTypeListing.cancel')}
              variant="ghost"
              onPress={() => setEditModalVisible(false)}
              style={{ marginRight: 8 }}
            />
            <Button
              label={
                isUpdating
                  ? translate('post.customLifePostTypeListing.saving')
                  : translate('post.customLifePostTypeListing.save')
              }
              disabled={isUpdating || !editName.trim()}
              onPress={() => {
                if (!selectedItemId) return;
                const selectedItem = postTypeData.find(
                  item => item.id.toString() === selectedItemId,
                );
                if (!selectedItem) return;
                setIsUpdating(true);
                updateCustomPostType(
                  {
                    id: selectedItem.id,
                    is_life_trajectory: isLifeTrajectory,
                    is_life_moment: isLifeMoment,
                    type_name: editName,
                    type_description: editDescription,
                  },
                  {
                    onSuccess: () => {
                      setEditModalVisible(false);
                      setSelectedItemId(null);
                      refetchPostTypes();
                      showMessage(
                        'success',
                        translate(
                          'post.customLifePostTypeListing.updateSuccess',
                        ),
                      );
                      setIsUpdating(false);
                    },
                    onError: error => {
                      showMessage(
                        'error',
                        translate('post.customLifePostTypeListing.updateFail'),
                      );
                      setIsUpdating(false);
                      console.error('Error updating custom post type:', error);
                    },
                  },
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F1F0',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  scrollContainer: {
    flex: 1,
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyStateContent: {
    alignItems: 'center',
    gap: 20,
  },
  emptyStateText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(0, 0, 0, 0.84)',
    textAlign: 'center',
  },
  addButton: {
    backgroundColor: '#FF3A42',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  addButtonLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: 'rgba(0, 0, 0, 0.6)',
  },
  snackbar: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    alignSelf: 'center',
  },
  snackbarText: {
    fontSize: 16,
    fontWeight: '500',
    color: 'white',
  },
});

export default CustomLifePostTypeListing;
