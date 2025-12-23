import { createQuery, createMutation } from 'react-query-kit';

import { buildQueryParams, client } from '../common';
import API_URL from '../common/api-urls';
import { ApiErrorResponseModel } from '../types';

// Type definitions for post types response
interface DefaultPostType {
  type_code: string;
  zh_hk_type_name: string;
  zh_hk_type_description: string;
  en_type_name: string;
  en_type_description: string;
  zh_hans_type_name: string;
  zh_hans_type_description: string;
}

interface CustomPostType {
  id: number;
  is_life_moment: boolean;
  is_life_trajectory: boolean;
  type_name: string;
  type_description: string;
  updated_at: string;
}

export interface PostTypesResponse {
  default_types: DefaultPostType[];
  custom_types: CustomPostType[];
}

export interface CustomPostTypeResponse {
  id: number;
  type_name: string;
  type_description: string;
  updated_at: string;
}

// Query parameters
interface CustomLifePostTypeParams {
  is_life_trajectory?: boolean;
  is_life_moment?: boolean;
}

// Parameters for creating a custom post type
export interface CreateCustomPostTypeParams {
  is_life_trajectory: boolean;
  is_life_moment: boolean;
  type_name: string;
  type_description: string;
}

// Response from creating a custom post type
export interface CreateCustomPostTypeResponse {
  id: string;
  type_name: string;
  type_description: string;
  updated_at: string;
}

// Parameters for updating a custom post type
export interface UpdateCustomPostTypeParams {
  id: number;
  is_life_trajectory: boolean;
  is_life_moment: boolean;
  type_name: string;
  type_description: string;
}

// Parameters for deleting a custom post type
export interface DeleteCustomPostTypeParams {
  id: number;
  is_life_trajectory: boolean;
  is_life_moment: boolean;
}

// Create a custom post type using mutation
export const useCreateCustomPostType = createMutation<
  CreateCustomPostTypeResponse,
  CreateCustomPostTypeParams,
  ApiErrorResponseModel | Error
>({
  mutationKey: ['create-custom-post-type'],
  mutationFn: async params => {
    const response = await client.post<CreateCustomPostTypeResponse>(
      API_URL.CREATE_CUSTOM_POST_TYPE,
      params,
    );
    return response.data;
  },
});

// Update a custom post type using mutation
export const useUpdateCustomPostType = createMutation<
  CustomPostTypeResponse,
  UpdateCustomPostTypeParams,
  ApiErrorResponseModel | Error
>({
  mutationKey: ['update-custom-post-type'],
  mutationFn: async params => {
    const { id, ...data } = params;
    const response = await client.put<CustomPostTypeResponse>(
      `${API_URL.UPDATE_CUSTOM_POST_TYPE}/${id}`,
      data,
    );
    return response.data;
  },
});

// Delete a custom post type using mutation
export const useDeleteCustomPostType = createMutation<
  void,
  DeleteCustomPostTypeParams,
  ApiErrorResponseModel | Error
>({
  mutationKey: ['delete-custom-post-type'],
  mutationFn: async params => {
    const { id, is_life_trajectory, is_life_moment } = params;
    await client.post(`${API_URL.DELETE_CUSTOM_POST_TYPE}/${id}`, {
      is_life_trajectory: is_life_trajectory,
      is_life_moment: is_life_moment,
    });
  },
});

// New query for custom life post types
export const usePostTypes = createQuery<
  CustomPostTypeResponse[],
  CustomLifePostTypeParams | void,
  ApiErrorResponseModel | Error
>({
  queryKey: ['post-types'],
  fetcher: async params => {
    const queryString = buildQueryParams(params || {});
    //TODO: isDeadAPI
    const url = `${API_URL.GET_POST_TYPE}?${queryString}`;
    const response = await client.get<CustomPostTypeResponse[]>(url);
    return response.data;
  },
});

// Convenience hooks for specific post types
export const usePostTypeListing = (
  is_life_moment: boolean,
  is_life_trajectory: boolean,
) => {
  const result = usePostTypes({
    variables: {
      is_life_trajectory,
      is_life_moment,
    },
  });

  return {
    ...result,
    data: result.data,
  };
};

// Hook to get all post types
export const useAllPostTypes = () => {
  return usePostTypes();
};
