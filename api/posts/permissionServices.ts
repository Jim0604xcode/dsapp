import { useMutation, useQuery } from '@tanstack/react-query';
import { client } from '../common';
import {
  CommonNoDataResponse,
  CreatePermissionsGroupsResponse,
  PermissionsGroupsResponse,
  ReqParams,
  UserAddOrEditPermissionInfoResponse,
} from './types';
import { createMutation } from 'react-query-kit';
import { ApiErrorResponseModel } from '../types';

/**
 * Hook to get all permission groups
 */
export const useGetPermissionsGroups = () => {
  return useQuery<PermissionsGroupsResponse>({
    queryKey: ['permissions_groups'],
    queryFn: async () => {
      //TODO: isDeadAPI
      const response = await client.get('/posts/get/permissions_groups');
      return response.data as PermissionsGroupsResponse;
    },
  });
};

/**
 * Hook to create a new permission group
 */
export const useCreatePermissionGroup = createMutation<
  CreatePermissionsGroupsResponse,
  { group_name: string },
  ApiErrorResponseModel | Error
>({
  mutationKey: ['create-permission-type'],
  mutationFn: async params => {
    const response = await client.post<CreatePermissionsGroupsResponse>(
      '/posts/create/permissions_group',
      params,
    );
    return response.data;
  },
});

/**
 * Hook to update a permission group
 */
export const useUpdatePermissionGroup = () => {
  return useMutation<
    CommonNoDataResponse,
    Error,
    { id: number; group_name: string }
  >({
    mutationFn: async (params: { id: number; group_name: string }) => {
      const response = await client.put<CommonNoDataResponse>(
        `/posts/edit/permissions_group/${params.id}`,
        {
          group_name: params.group_name,
        },
      );
      return response.data;
    },
  });
};

/**
 * Hook to update a user in a permission group
 */
export const useUpdateUserInPermissionGroup = () => {
  return useMutation<
    UserAddOrEditPermissionInfoResponse,
    Error,
    {
      group_id: number;
      group_member_id: number;
      phone_number_prefix: number;
      phone_number: number;
      first_name: string;
      last_name: string;
    }
  >({
    mutationFn: async (params: {
      group_id: number;
      group_member_id: number;
      phone_number_prefix: number;
      phone_number: number;
      first_name: string;
      last_name: string;
    }) => {
      const response = await client.put<UserAddOrEditPermissionInfoResponse>(
        `/posts/edit/permissions_group/${params.group_id}/group_member/${params.group_member_id}`,
        {
          phone_number_prefix: params.phone_number_prefix,
          phone_number: params.phone_number,
          first_name: params.first_name,
          last_name: params.last_name,
        },
      );
      return response.data;
    },
  });
};

/**
 * Hook to add a user to a permission group
 */
export const useAddUserToPermissionGroup = () => {
  return useMutation<
    UserAddOrEditPermissionInfoResponse,
    Error,
    {
      group_id: number;
      members: Array<{
        phone_number_prefix: number;
        phone_number: number;
        first_name: string;
        last_name: string;
      }>;
    }
  >({
    mutationFn: async (params: {
      group_id: number;
      members: Array<{
        phone_number_prefix: number;
        phone_number: number;
        first_name: string;
        last_name: string;
      }>;
    }) => {
      const response = await client.post<UserAddOrEditPermissionInfoResponse>(
        `/posts/add/permissions_group/${params.group_id}/members`,
        {
          members: params.members,
        },
      );
      return response.data;
    },
  });
};

/**
 * Hook to remove a user from a permission group
 */
export const useRemoveUserFromPermissionGroup = () => {
  return useMutation<
    CommonNoDataResponse,
    Error,
    {
      group_id: number;
      phone_number_prefix: number | string;
      phone_number: number | string;
    }
  >({
    mutationFn: async (params: {
      group_id: number;
      phone_number_prefix: number | string;
      phone_number: number | string;
    }) => {
      const response = await client.delete<CommonNoDataResponse>(
        `/posts/removeV2/permissions_group/${params.group_id}/members/${params.phone_number_prefix.toString()}${params.phone_number.toString()}`,
      );
      return response.data;
    },
  });
};

/**
 * Hook to delete a permission group
 */
export const useDeletePermissionGroup = () => {
  return useMutation<CommonNoDataResponse, Error, { id: number }>({
    mutationFn: async (params: { id: number }) => {
      const response = await client.delete<CommonNoDataResponse>(
        `/posts/remove/permissions_group/${params.id}`,
      );
      return response.data;
    },
  });
};

export const useManageUserGroup = createMutation({
  mutationFn: async (req: ReqParams) => {
    console.log('req', req);
    const res = await client.post<boolean>(`/posts/manage_user_group`, req, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return res.data;
  },
});
