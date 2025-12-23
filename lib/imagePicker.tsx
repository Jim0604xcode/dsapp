import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import { uriToFile } from '../components/ui';
import { MediaFile, FileType } from '@/viewModels/createpost/type';
import { translate } from '@/lib';

const MAX_SIZE = 8 * 1024 * 1024;

export const pickImage = async (
  maxFiles: number,
  allFiles: MediaFile[],
  setValue: (field: string, value: MediaFile[]) => void,
  photosName: string,
  photos: MediaFile[],
) => {
  if (allFiles.length >= maxFiles) {
    Alert.alert(
      translate('errors.tip'),
      translate('errors.imagePicker.maxFiles', { maxFiles }),
    );
    return;
  }

  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.7,
      allowsMultipleSelection: true,
      selectionLimit: maxFiles - allFiles.length,
    });

    if (!result.canceled && result.assets.length > 0) {
      const newFiles = await Promise.all(
        result.assets.map(async (asset: ImagePicker.ImagePickerAsset) => {
          const fileName = asset.fileName || `image-${Date.now()}.jpg`;
          const mimeType = asset.mimeType || 'image/jpeg';
          const file = await uriToFile(asset.uri, fileName, mimeType);
          if (file.size > MAX_SIZE) {
            Alert.alert('錯誤', '圖片文件不能超過 8MB');
            return;
          }
          return {
            id: Date.now().toString() + Math.random().toString(),
            uri: asset.uri,
            type: 'image' as FileType,
            name: fileName,
            file: file,
            mimeType: mimeType,
          };
        }),
      );
      const filteredFiles = newFiles.filter(file => file !== undefined);

      setValue(photosName, [...photos, ...filteredFiles]);
    }
  } catch (error) {
    console.error('Error picking image:', error);
    Alert.alert(
      translate('errors.title'),
      translate('errors.imagePicker.errorMsg'),
    );
  }
};
