import { client } from '../common/client';
import { createMutation } from 'react-query-kit';
import { getImageMimeType } from '../common/utils';
import moment from 'moment';
import { ProfileFormData } from '@/viewModels/profile/type';
import { ApiErrorResponseModel } from '../types';

export interface ProfileUpdateData {
  standardAttributes: {
    family_name: string;
    given_name: string;
    nickname: string;
    gender: string;
    birthdate: string;
    picture: string;
  };
  customAttributes: {
    is_deceased: number;
    pending_confirm_decease: number;
  };
}

export interface ProfileResponse {
  id: string;
  status: string;
  message: string;
}

export interface UploadImageResponse {
  url: string;
  status: string;
  message: string;
}

export const useCompleteProfileUpdate = createMutation<
  ProfileResponse,
  ProfileFormData & { originalPhotoUrl?: string },
  ApiErrorResponseModel | Error
>({
  mutationFn: async data => {
    let imageUrl = data.photo;

    // Step 1: Upload the image (only if photo exists AND is different from original)
    if (data.photo && data.photo !== data.originalPhotoUrl) {
      const formData = new FormData();

      // Extract filename from the URI
      const uriParts = data.photo.split('/');
      const name = uriParts[uriParts.length - 1];

      // Append the image to the form data
      formData.append('file', {
        uri: data.photo,
        type: getImageMimeType(data.photo),
        name,
      } as unknown as string | Blob);

      // Upload image
      const uploadResponse = await client.post<UploadImageResponse>(
        '/auth/profile/image/upload',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      if (!uploadResponse.data || !uploadResponse.data.url) {
        throw new Error('Failed to upload image');
      }

      imageUrl = uploadResponse.data.url;
    }

    // Step 2: Update profile with the image URL (if available)
    const formattedDate = data.birthday
      ? moment(data.birthday).format('YYYY-MM-DD')
      : '';

    const profileData: ProfileUpdateData = {
      standardAttributes: {
        family_name: data.firstName,
        given_name: data.lastName,
        nickname: data.nickName,
        gender: data.gender,
        birthdate: formattedDate,
        picture: imageUrl ?? '',
      },
      customAttributes: {
        is_deceased: 0,
        pending_confirm_decease: 0,
      },
    };

    const profileResponse = await client.post<ProfileResponse>(
      '/auth/profile/fullyRegister',
      profileData,
    );

    return profileResponse.data;
  },

  onError(error) {
    console.error('Profile update failed:', error);
  },
});
