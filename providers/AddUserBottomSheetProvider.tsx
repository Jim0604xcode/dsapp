import React, { createContext, useState, useContext, useCallback } from 'react';
import { PermissionsUser } from '@/api/posts/types';
import AddUserBottomSheet from '@/components/UserPermission/AddUserBottomSheet';
import { View } from 'react-native';
import { useModal } from '@/components/ui';

interface AddUserBottomSheetContextType {
  openAddUserBottomSheet: (options: {
    groupId: number;
    onAddUser?: (user: PermissionsUser) => void;
    onSuccess?: () => void;
    user?: PermissionsUser | null;
    mode?: 'add' | 'edit';
  }) => void;
}

const AddUserBottomSheetContext =
  createContext<AddUserBottomSheetContextType | null>(null);

export const useAddUserBottomSheet = (): AddUserBottomSheetContextType => {
  const context = useContext(AddUserBottomSheetContext);
  if (!context) {
    throw new Error(
      'useAddUserBottomSheet must be used inside AddUserBottomSheetProvider',
    );
  }
  return context;
};

export const AddUserBottomSheetProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  // Bottom sheet reference
  const bottomSheetModalRef = useModal();

  // State management
  const [isVisible, setIsVisible] = useState(false);
  const [groupId, setGroupId] = useState<number | null>(null);
  const [selectedUser, setSelectedUser] = useState<PermissionsUser | null>(
    null,
  );
  const [mode, setMode] = useState<'add' | 'edit'>('add');
  const [onAddUserCallback, setOnAddUserCallback] = useState<
    ((user: PermissionsUser) => void) | undefined
  >(undefined);

  const [onSuccessCallback, setOnSuccessCallback] = useState<
    (() => void) | undefined
  >(undefined);

  // Reset all state
  const resetState = useCallback(() => {
    setIsVisible(false);
    setGroupId(null);
    setSelectedUser(null);
    setMode('add');
    setOnAddUserCallback(undefined);
    setOnSuccessCallback(undefined);
  }, []);

  // Open add user bottom sheet function
  const openAddUserBottomSheet = useCallback(
    ({
      groupId,
      onAddUser,
      onSuccess,
      user = null,
      mode = 'add',
    }: {
      groupId: number;
      onAddUser?: (user: PermissionsUser) => void;
      onSuccess?: () => void;
      user?: PermissionsUser | null;
      mode?: 'add' | 'edit';
    }) => {
      setGroupId(groupId);
      setSelectedUser(user);
      setMode(mode);
      setOnAddUserCallback(() => onAddUser);
      setOnSuccessCallback(() => onSuccess);
      setIsVisible(true);

      // Ensure bottom sheet is rendered
      setTimeout(() => {
        bottomSheetModalRef.present();
      }, 100);
    },
    [bottomSheetModalRef],
  );

  // Custom success handler with cleanup
  const handleSuccess = useCallback(() => {
    if (onSuccessCallback) {
      onSuccessCallback();
    }

    // Run callback for the added/edited user if provided
    if (onAddUserCallback && selectedUser) {
      onAddUserCallback(selectedUser);
    }

    // Clean up state after success
    bottomSheetModalRef.dismiss();
  }, [onSuccessCallback, onAddUserCallback, selectedUser, bottomSheetModalRef]);

  return (
    <AddUserBottomSheetContext.Provider value={{ openAddUserBottomSheet }}>
      <View className="flex-1">
        {children}
        {isVisible && groupId !== null && (
          <AddUserBottomSheet
            bottomSheetModalRef={bottomSheetModalRef.ref}
            groupId={groupId}
            onSuccess={handleSuccess}
            user={selectedUser}
            mode={mode}
            onClose={resetState}
          />
        )}
      </View>
    </AddUserBottomSheetContext.Provider>
  );
};
