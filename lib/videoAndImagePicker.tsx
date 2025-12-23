import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import { MediaFile, FileType } from '@/viewModels/createpost/type';
import { translate } from '@/lib';
import { getFileSize } from '@/utils/fileUtil';

/**
 * Function to select both videos and images
 * @param maxFiles maximum number of files
 * @param allFiles current all files
 * @param setValue set form value function
 * @param photosName photos field name
 * @param videosName videos field name
 * @param photos current photos array
 * @param videos current videos array
 */
export const pickVideoAndImage = async (
  maxFiles: number,
  allFiles: MediaFile[],
  setValue: (field: string, value: MediaFile[]) => void,
  photosName: string,
  videosName: string,
  photos: MediaFile[],
  videos: MediaFile[],
) => {
  // filter out possible HTTPS URLs (uploaded files)
  const localFiles = allFiles.filter(file => !file.uri.startsWith('http'));

  if (localFiles.length >= maxFiles) {
    Alert.alert(
      translate('errors.tip'),
      translate('errors.videoPicker.maxFiles', { maxFiles }),
    );
    return;
  }

  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: false,
      allowsMultipleSelection: true,
      quality: 0.7,
      videoMaxDuration: 300,
      videoQuality: ImagePicker.UIImagePickerControllerQualityType.Medium,
      selectionLimit: maxFiles - localFiles.length,
    });

    if (!result.canceled && result.assets.length > 0) {
      // check file size
      const sizeChecks = await Promise.all(
        result.assets.map(async (asset: ImagePicker.ImagePickerAsset) => {
          return await getFileSize(asset.uri);
        }),
      );
      const overLimit = sizeChecks.some(size => size > 400 * 1024 * 1024); // 400MB
      if (overLimit) {
        Alert.alert(
          translate('errors.tip'),
          translate('errors.mediaPicker.maxSize'),
        );
        return;
      }

      // directly process files, no URI to File conversion
      const newFiles = result.assets.map(
        (asset: ImagePicker.ImagePickerAsset) => {
          // check if the asset is a video
          const isVideo =
            asset.type === 'video' ||
            (asset.mimeType && asset.mimeType.startsWith('video/')) ||
            (asset.fileName &&
              /\.(mp4|mov|avi|wmv|flv|mkv)$/i.test(asset.fileName));

          const fileName =
            asset.fileName ||
            `${isVideo ? 'video' : 'image'}-${Date.now()}.${isVideo ? 'mp4' : 'jpg'}`;
          const mimeType =
            asset.mimeType || (isVideo ? 'video/mp4' : 'image/jpeg');

          return {
            id: Date.now().toString() + Math.random().toString(),
            uri: asset.uri,
            type: isVideo ? ('video' as FileType) : ('image' as FileType),
            name: fileName,
            mimeType: mimeType,
          } as MediaFile;
        },
      );

      // separate images and videos
      const newImages = newFiles.filter(file => file.type === 'image');
      const newVideos = newFiles.filter(file => file.type === 'video');

      // update form values - preserve all existing files (both local and remote)
      if (newImages.length > 0) {
        const existingImages = photos || [];
        setValue(photosName, [...existingImages, ...newImages]);
      }

      if (newVideos.length > 0) {
        const existingVideos = videos || [];
        setValue(videosName, [...existingVideos, ...newVideos]);
      }
    }
  } catch (error) {
    console.error('Error picking media:', error);
    Alert.alert(
      translate('errors.title'),
      translate('errors.mediaPicker.errorMsg'),
    );
  }
};
