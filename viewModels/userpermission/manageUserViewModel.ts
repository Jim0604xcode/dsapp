import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import {
  GroupData,
  PermissionGroupWithMembers,
  PermissionsUser,
  UserData,
} from '@/api/posts/types';
import {
  useGetPermissionsGroups,
  useManageUserGroup,
} from '@/api/posts/permissionServices';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { translate } from '@/lib';
import { useLocalSearchParams, useRouter } from 'expo-router';
export function useManageUserViewModel() {
  const params = useLocalSearchParams<{
    permissionGroups: string;
    selectedUser: string;
  }>();
  const router = useRouter();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  const manageUserGroup = useManageUserGroup();
  const { refetch } = useGetPermissionsGroups();

  const handleSubmitManageUserGroup = useCallback(
    (formData: Array<GroupData>, userData: UserData) => {
      setLoading(true);
      const groupData = formData.map(
        ({ pgm_row_id, group_id, selected_user_is_exist }) => ({
          pgm_row_id,
          group_id,
          selected_user_is_exist,
        }),
      );
      manageUserGroup.mutate(
        {
          groupData: groupData,
          selected_user_data: userData,
        },
        {
          onSuccess: () => {
            void refetch().then(() => {
              setLoading(false); // 停止加載
              router.back();
            });
          },

          onError: error => {
            console.error('Error:', error);
            setLoading(false); // 停止加載
            showMessage('error', translate('setting.manageUser.submitFailed'));
          },
        },
      );
    },
    [manageUserGroup, refetch, router, showMessage, setLoading],
  );

  const [formData, setFormData] = useState<Array<GroupData>>([]);
  const [userData, setUserData] = useState<UserData>();

  const handleCheckboxChange = useCallback(
    (groupId: number, checked: boolean) => {
      setFormData(prev => {
        const newData = [...prev].map(obj => {
          if (obj.group_id === groupId) {
            return Object.assign(obj, { selected_user_is_exist: checked });
          } else {
            return obj;
          }
        });
        return newData;
      });
    },
    [],
  );
  const allData = useMemo(() => {
    const data = params.permissionGroups
      ? (JSON.parse(params.permissionGroups) as PermissionGroupWithMembers[])
      : [];
    const selectedUser = JSON.parse(params.selectedUser) as UserData;
    const groupData = data.map(obj => {
      if (obj.members.length > 0) {
        const findObj = obj.members.find(
          user => user.user_id === selectedUser.user_id,
        ) as PermissionsUser;
        return {
          group_name: obj.group.group_name,
          group_id: obj.group.id,
          selected_user_is_exist: findObj ? true : false,
          pgm_row_id: findObj ? findObj.id : null,
        };
      } else {
        return {
          group_name: obj.group.group_name,
          group_id: obj.group.id,
          selected_user_is_exist: false,
          pgm_row_id: null,
        };
      }
    });
    return { groupData: groupData, userData: selectedUser };
  }, [params.permissionGroups, params.selectedUser]);

  useEffect(() => {
    setUserData(allData.userData);
    setFormData(allData.groupData);
  }, [allData.groupData, allData.userData, setFormData, setUserData]);

  return {
    formData,
    userData,
    handleSubmitManageUserGroup,
    handleCheckboxChange,
  };
}
