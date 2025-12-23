import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import { uriToFile } from '../components/ui';
import { MediaFile, FileType } from '@/viewModels/createpost/type';
import { translate } from '@/lib';

const MAX_SIZE = 8 * 1024 * 1024;

/**
 * Open camera to take photos or videos
 * @param maxFiles maximum number of files
 * @param allFiles current all files
 * @param setValue set form value function
 * @param photosName photos field name
 * @param videosName videos field name
 * @param photos current photos array
 * @param videos current videos array
 * @param mediaType media type 'photo'/'video'/'mixed'
 */
export const openCamera = async (
  maxFiles: number,
  allFiles: MediaFile[],
  setValue: (field: string, value: MediaFile[]) => void,
  photosName: string,
  videosName: string,
  photos: MediaFile[],
  videos: MediaFile[],
  mediaType: 'photo' | 'video' | 'mixed' = 'mixed',
) => {
  if (allFiles.length >= maxFiles) {
    Alert.alert(
      translate('errors.tip'),
      translate('errors.videoPicker.maxFiles', { maxFiles }),
    );
    return;
  }

  // check camera permission
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== ImagePicker.PermissionStatus.GRANTED) {
    Alert.alert(
      translate('errors.tip'),
      translate('errors.mediaPicker.permission'),
    );
    return;
  }

  try {
    // set media type options
    let mediaTypeOption;
    switch (mediaType) {
      case 'photo':
        mediaTypeOption = ImagePicker.MediaTypeOptions.Images;
        break;
      case 'video':
        mediaTypeOption = ImagePicker.MediaTypeOptions.Videos;
        break;
      case 'mixed':
      default:
        mediaTypeOption = ImagePicker.MediaTypeOptions.All;
        break;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: mediaTypeOption,
      allowsEditing: true,
      quality: 0.8,
      videoMaxDuration: 30,
      videoQuality: ImagePicker.UIImagePickerControllerQualityType.Medium,
    });

    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0]; // only single asset
      const isVideo = asset.type === 'video';
      const fileName =
        asset.fileName ||
        `${isVideo ? 'video' : 'image'}-${Date.now()}.${isVideo ? 'mp4' : 'jpg'}`;
      const mimeType = asset.mimeType || (isVideo ? 'video/mp4' : 'image/jpeg');

      const file = await uriToFile(asset.uri, fileName, mimeType);

      if (file.size > MAX_SIZE) {
        Alert.alert(
          translate('errors.tip'),
          translate('errors.videoPicker.maxFiles', { MAX_SIZE }),
        );
        return;
      }

      const newMedia: MediaFile = {
        id: Date.now().toString() + Math.random().toString(),
        uri: asset.uri,
        type: isVideo ? ('video' as FileType) : ('image' as FileType),
        name: fileName,
        file: file,
        mimeType: mimeType,
      };

      // add to corresponding array based on type
      if (isVideo) {
        setValue(videosName, [...videos, newMedia]);
      } else {
        setValue(photosName, [...photos, newMedia]);
      }
    }
  } catch (error) {
    console.error('Error capturing media:', error);
    Alert.alert(
      translate('errors.title'),
      translate('errors.mediaPicker.errorMsg'),
    );
  }
};
