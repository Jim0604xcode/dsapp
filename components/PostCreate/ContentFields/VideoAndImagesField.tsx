import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import { FontAwesome, Feather, FontAwesome6 } from '@expo/vector-icons';
import VideoPlayer from '../../VideoPlayer';
import { TouchableOpacity_ } from '../../ui';
import {
  ComponentProps,
  FileType,
  MediaFile,
} from '@/viewModels/createpost/type';
import { pickVideoAndImage } from '@/lib/videoAndImagePicker';
import { openCamera } from '@/lib/openCamera';
import {
  UseFormGetValues,
  UseFormSetValue,
  FieldErrors,
  FieldValues,
} from 'react-hook-form';
import { translate } from '@/lib';
import { useLoading } from '@/constants/loadingContext';
import { EDIT_LIFE_MOMENT_IDS } from '@/constants/buttonId/editLifeMoment';

// Update component props interface
interface VideoAndImagesFieldProps
  extends Omit<ComponentProps, 'errors' | 'setValue' | 'getValues'> {
  errors: FieldErrors<FieldValues> | undefined;
  setValue: UseFormSetValue<FieldValues> | undefined;
  getValues: UseFormGetValues<FieldValues> | undefined;
  photosName?: string;
  videosName?: string;
  label?: string;
  required?: boolean;
  maxFiles?: number;
}

const VideoAndImagesField: React.FC<VideoAndImagesFieldProps> = ({
  errors,
  setValue,
  getValues,
  photosName = 'photos',
  videosName = 'videos',
  label = translate('post.videoAndImagesField.label'),
  required = false,
  maxFiles = 9,
}) => {
  const photos: MediaFile[] = (getValues?.(photosName) as MediaFile[]) || [];
  const videos: MediaFile[] = (getValues?.(videosName) as MediaFile[]) || [];
  const allFiles = [...photos, ...videos];

  const { setLoading } = useLoading();

  const showLoading = () => {
    setLoading(true);
  };

  const hideLoading = () => {
    setLoading(false);
  };

  const hasError = errors?.[photosName] || errors?.[videosName];
  const containerWidth = Dimensions.get('window').width - 32 * 3;

  const videoAndImagePicker = () => {
    showLoading();
    if (setValue) {
      void pickVideoAndImage(
        maxFiles,
        allFiles,
        setValue,
        photosName,
        videosName,
        photos,
        videos,
      ).finally(() => {
        hideLoading();
      });
    }
  };

  const openCameraHandler = () => {
    if (setValue) {
      void openCamera(
        maxFiles,
        allFiles,
        setValue,
        photosName,
        videosName,
        photos,
        videos,
        'mixed', // allow both photos and videos
      );
    }
  };
  const openCameraForVideoHandler = () => {
    if (setValue) {
      void openCamera(
        maxFiles,
        allFiles,
        setValue,
        photosName,
        videosName,
        photos,
        videos,
        'video', // allow only videos
      );
    }
  };
  const removeFile = (id: string, type: FileType) => {
    if (type === 'image' && setValue) {
      setValue(
        photosName,
        photos.filter((file: MediaFile) => file.id !== id),
      );
    } else if (type === 'video' && setValue) {
      setValue(
        videosName,
        videos.filter((file: MediaFile) => file.id !== id),
      );
    }
  };

  const renderMediaItem = (file: MediaFile) => {
    const getItemWidth = () => {
      if (allFiles.length === 1) {
        return containerWidth;
      }
      if (allFiles.length === 2) {
        return containerWidth * 0.48;
      }
      return containerWidth * 0.4;
    };

    return (
      <View key={file.id} style={[styles.mediaItem, { width: getItemWidth() }]}>
        {file.type === 'image' ? (
          <Image source={{ uri: file.uri }} style={styles.thumbnail} />
        ) : (
          <View style={styles.videoContainer}>
            <VideoPlayer uri={file.uri} />
          </View>
        )}
        <TouchableOpacity_
          eventId={EDIT_LIFE_MOMENT_IDS.REMOVE_MEDIA}
          style={styles.removeButton}
          onPress={() => removeFile(file.id, file.type)}>
          <FontAwesome name="close" size={12} color="#fff" />
        </TouchableOpacity_>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* 标题 */}
      <View style={styles.labelContainer}>
        <Text className="text-base font-base_500 text-textColors-primary">
          {label}
          {required && <Text className="text-red-500">*</Text>}
        </Text>
      </View>

      <View style={[styles.contentContainer, hasError && styles.errorBorder]}>
        {allFiles.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollContainer}>
            {allFiles.map((file: MediaFile) => renderMediaItem(file))}
          </ScrollView>
        )}

        {/* Bottom buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity_ onPress={videoAndImagePicker}>
            <FontAwesome6 name="images" size={20} color="#FF4049" />
          </TouchableOpacity_>
          <TouchableOpacity_ onPress={openCameraHandler}>
            <Feather name="camera" size={20} color="#FF4049" />
          </TouchableOpacity_>
          {Platform.OS === 'android' && (
            <TouchableOpacity_ onPress={openCameraForVideoHandler}>
              <FontAwesome6 name="video" size={20} color="#FF4049" />
            </TouchableOpacity_>
          )}
        </View>
      </View>

      {errors?.[photosName] && (
        <Text className="text-red-500 text-xs mt-1 ml-1">
          {errors[photosName]?.message?.toString()}
        </Text>
      )}
      {errors?.[videosName] && (
        <Text className="text-red-500 text-xs mt-1 ml-1">
          {errors[videosName]?.message?.toString()}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  labelContainer: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  contentContainer: {
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.12)',
    borderRadius: 6,
    backgroundColor: '#fff',
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  errorBorder: {
    borderColor: '#FF4049',
  },
  scrollContainer: {
    gap: 12,
    paddingBottom: 8,
    flexDirection: 'row',
  },
  mediaItem: {
    position: 'relative',
    height: 120,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.12)',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  videoContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: '#fff',
    fontSize: 12,
  },
  playIconContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: 'rgba(0, 0, 0, 0.5)',
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 20,
  },

  errorText: {
    color: '#FF4049',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
});

export default VideoAndImagesField;
