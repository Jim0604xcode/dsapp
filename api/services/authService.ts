import { client } from '../common';
import { createMutation } from 'react-query-kit';
import { ApiErrorResponseModel } from '../types';
import { getUniqueId } from 'react-native-device-info';

interface TokenValidationResponse {
  id: string;
}
interface ReqParams {
  old_phone_number: string;
  new_phone_number: string;
}

/**
 * Hook for validating user token
 * Using mutation instead of query for explicit control over execution
 */
export const useValidateUserToken = createMutation<
  TokenValidationResponse, // Response data type
  void, // No input parameters needed
  ApiErrorResponseModel | Error
>({
  mutationKey: ['validate-token'],
  mutationFn: async () => {
    const device_uuid = await getUniqueId();
    // console.log('device_uuid', device_uuid);
    const response = await client.post<TokenValidationResponse>(
      '/auth/validation',
      {
        device_uuid: device_uuid,
      },
    );
    return response.data;
  },
  onError: error => {
    throw error;
  },
});

export const useEditUserMobile = createMutation({
  mutationFn: async (req: ReqParams) => {
    const res = await client.put<boolean>(`/auth/updateMobile`, req);
    return res.data;
  },
});
