import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { PermissionGroupWithMembers } from '../../api/posts/types';
import { useLocalSearchParams } from 'expo-router';
import {
  registerBeforeLogout,
  unregisterBeforeLogout,
} from '@/lib/logoutEvents';
import { saveDraftPost } from '../createpost/draftService';
import { FormValues, PostType } from '../createpost/type';
export const usePermissionSelect = (
  initialGroups: PermissionGroupWithMembers[] = [],
  initialSelectedUserIds: number[] = [],
) => {
  // Get params from router
  const { postData, postType, draftPostId } = useLocalSearchParams(); // 获取传递参数

  const prasePostData = useMemo(() => {
    if (postData) {
      return null;
    }
    try {
      return JSON.parse(postData) as FormValues;
    } catch (error) {
      console.error('Error parsing post data:', error);
      return null;
    }
  }, [postData]);

  const prasePostType = useMemo(
    () => (postType as PostType) ?? null,
    [postType],
  );
  const [permissionGroups, setPermissionGroups] =
    useState<PermissionGroupWithMembers[]>(initialGroups);
  const [selectedUsers, setSelectedUsers] = useState<number[]>(
    initialSelectedUserIds,
  );
  const [selectedGroups, setSelectedGroups] = useState<number[]>([]);

  const prevInitialIdsRef = useRef(initialSelectedUserIds);

  useEffect(() => {
    const prevIds = prevInitialIdsRef.current;
    const areEqual =
      prevIds.length === initialSelectedUserIds.length &&
      initialSelectedUserIds.every((id, index) => id === prevIds[index]);

    if (!areEqual) {
      setSelectedUsers(initialSelectedUserIds);
      prevInitialIdsRef.current = [...initialSelectedUserIds];
    }
  }, [initialSelectedUserIds]);

  const setGroups = useCallback((groups: PermissionGroupWithMembers[]) => {
    setPermissionGroups(groups);
  }, []);

  const syncSelectedUserIds = useCallback((userIds: number[]) => {
    setSelectedUsers(userIds);
  }, []);

  const toggleUserSelection = useCallback((permissionMemberId: number) => {
    setSelectedUsers(prev => {
      if (prev.includes(permissionMemberId)) {
        return prev.filter(id => id !== permissionMemberId);
      } else {
        return [...prev, permissionMemberId];
      }
    });
  }, []);

  const getSelectedUserIds = useCallback(() => {
    return [...selectedUsers];
  }, [selectedUsers]);

  const isGroupSelected = useCallback(
    (groupId: number): boolean => {
      return selectedGroups.includes(groupId);
    },
    [selectedGroups],
  );

  const toggleGroupSelection = useCallback((groupId: number) => {
    setSelectedGroups(prev => {
      if (prev.includes(groupId)) {
        return prev.filter(id => id !== groupId);
      } else {
        return [...prev, groupId];
      }
    });
  }, []);

  // Check if all users in a group are selected
  const areAllUsersInGroupSelected = useCallback(
    (groupId: number): boolean => {
      const group = permissionGroups.find(g => g.group.id === groupId);
      if (!group || group.members.length === 0) return false;

      return group.members.every(member => selectedUsers.includes(member.id));
    },
    [permissionGroups, selectedUsers],
  );

  // Handle selecting/unselecting all users in a group
  const toggleGroupUsers = useCallback(
    (groupId: number) => {
      const group = permissionGroups.find(g => g.group.id === groupId);
      if (!group) return;

      // Check current visual state (either explicitly selected or all members selected)
      const currentlyShownAsSelected =
        isGroupSelected(groupId) || areAllUsersInGroupSelected(groupId);

      // Get members of the group
      const groupMemberIds = group.members.map(member => member.id);

      if (currentlyShownAsSelected) {
        // Deselect all members of the group
        setSelectedUsers(prev =>
          prev.filter(id => !groupMemberIds.includes(id)),
        );
      } else {
        // Select all members of the group
        setSelectedUsers(prev => {
          const newSelection = [...prev];
          groupMemberIds.forEach(id => {
            if (!newSelection.includes(id)) {
              newSelection.push(id);
            }
          });
          return newSelection;
        });
      }

      // Toggle the group selection state if needed
      if (currentlyShownAsSelected === isGroupSelected(groupId)) {
        toggleGroupSelection(groupId);
      }
    },
    [
      permissionGroups,
      isGroupSelected,
      areAllUsersInGroupSelected,
      toggleGroupSelection,
    ],
  );

  const selectAllUsers = useCallback(() => {
    const allMemberIds = permissionGroups.flatMap(group =>
      group.members.map(member => member.id),
    );
    setSelectedUsers(allMemberIds);
  }, [permissionGroups]);

  const unselectAllUsers = useCallback(() => {
    setSelectedUsers([]);
  }, []);

  const isUserSelected = useCallback(
    (permissionMemberId: number): boolean => {
      return selectedUsers.includes(permissionMemberId);
    },
    [selectedUsers],
  );

  const selectedUsersCount = useMemo(() => {
    return selectedUsers.length;
  }, [selectedUsers]);

  const allUsersSelected = useMemo(() => {
    const allMemberIds = permissionGroups.flatMap(group =>
      group.members.map(member => member.id),
    );
    return (
      allMemberIds.length > 0 &&
      allMemberIds.length === selectedUsers.length &&
      allMemberIds.every(id => selectedUsers.includes(id))
    );
  }, [permissionGroups, selectedUsers]);

  const finishSelection = useCallback(() => {
    return selectedUsers;
  }, [selectedUsers]);

  const autoSaveDraft = useCallback(() => {
    if (!prasePostData) return;
    void saveDraftPost(
      prasePostType,
      prasePostData,
      prasePostData.subType ? prasePostData.subType : undefined,
      draftPostId ? Number(draftPostId) : undefined,
    );
  }, [prasePostType, prasePostData, draftPostId]);

  useEffect(() => {
    registerBeforeLogout(autoSaveDraft);
    return () => {
      unregisterBeforeLogout(autoSaveDraft);
    };
  }, [autoSaveDraft]);
  return {
    // state
    permissionGroups,
    selectedUsers,
    selectedUsersCount,
    allUsersSelected,

    setPermissionGroups: setGroups,
    toggleUserSelection,
    selectAllUsers,
    unselectAllUsers,
    isUserSelected,
    finishSelection,
    // Group selection handle
    toggleGroupUsers,
    isGroupSelected,
    areAllUsersInGroupSelected,
    toggleGroupSelection,
    getSelectedUserIds,
    syncSelectedUserIds,
  };
};
