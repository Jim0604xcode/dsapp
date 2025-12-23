import React, { useCallback } from 'react';
import { Text, TouchableOpacity, Alert } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';

import { translate } from '@/lib';
import { ReplyItemTypeBase } from '@/viewModels/createReply/type';
import { SvgImages } from '@/assets/images';
import { colors } from '@/components/ui';

interface ReplyOptionsBottomSheetProps {
  bottomSheetModalRef: React.RefObject<BottomSheetModal>;
  reply: ReplyItemTypeBase | null;
  onDelete: (reply: ReplyItemTypeBase) => Promise<void>;
  onModify: (reply: ReplyItemTypeBase) => void;
}

const ReplyOptionsBottomSheet: React.FC<ReplyOptionsBottomSheetProps> = ({
  bottomSheetModalRef,
  reply,
  onDelete,
  onModify,
}) => {
  const handleDelete = () => {
    if (!reply) return;

    bottomSheetModalRef.current?.dismiss();

    Alert.alert(
      translate('post.postCard.confirmDeleteReplyTitle'),
      translate('post.postCard.confirmDeleteReplyMsg'),
      [
        {
          text: translate('common.button.cancel'),
          style: 'cancel',
        },
        {
          text: translate('post.postCard.delete'),
          style: 'destructive',
          onPress: () => void onDelete(reply),
        },
      ],
    );
  };

  const handleModify = () => {
    if (!reply) return;
    bottomSheetModalRef.current?.dismiss();
    onModify(reply);
  };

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

  const renderBackdrop = useCallback(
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

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={0}
      snapPoints={['25%']}
      enablePanDownToClose={true}
      backgroundStyle={{ backgroundColor: '#FFFFFF' }}
      handleIndicatorStyle={{ backgroundColor: 'rgba(60, 60, 67, 0.3)' }}
      backdropComponent={renderBackdrop}>
      <BottomSheetView className="flex-1 p-4">
        <TouchableOpacity
          className="flex-row items-center py-4 border-b border-gray-200"
          onPress={handleModify}>
          <EditIcon />
          <Text className="ml-4 text-base text-blue-600">
            {translate('post.postCard.edit')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-row items-center py-4"
          onPress={handleDelete}>
          <DeleteIcon />
          <Text className="ml-4 text-base text-red-500">
            {translate('post.postCard.delete')}
          </Text>
        </TouchableOpacity>
      </BottomSheetView>
    </BottomSheetModal>
  );
};

export default ReplyOptionsBottomSheet;
