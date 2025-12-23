import React from 'react';
import { View, Image, ImageSourcePropType } from 'react-native';
import { Text, TouchableOpacity_ } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/components/ui';
import { Images } from '@/assets/images';
import { PROFILE_IDS } from '@/constants/buttonId/profile';

interface PhotoSelectorProps {
  imageUri?: string | null;
  placeholder?: ImageSourcePropType;
  size?: 'sm' | 'md' | 'lg';
  editable?: boolean;
  onPress?: () => void;
  label?: string;
  showEditIcon?: boolean;
}

export const ProfilePhotoSelector = ({
  imageUri,
  placeholder = Images.DefaultAvatar,
  size = 'md',
  editable = true,
  onPress,
  label,
  showEditIcon = true,
}: PhotoSelectorProps) => {
  // Size mappings
  const sizesMap = {
    sm: 80,
    md: 100,
    lg: 120,
  };

  const photoSize = sizesMap[size];

  return (
    <View className="items-center my-4">
      {label && (
        <Text className="text-sm font-base_500 text-textColors-secondary mb-2">
          {label}
        </Text>
      )}

      <TouchableOpacity_
        eventId={PROFILE_IDS.CHANGE_ICON}
        className="relative"
        onPress={editable ? onPress : undefined}
        disabled={!editable}>
        <View>
          <Image
            source={imageUri ? { uri: imageUri } : placeholder}
            style={{
              width: photoSize,
              height: photoSize,
              borderRadius: photoSize / 2,
              borderWidth: 1,
              borderColor: colors.grey[300],
            }}
          />

          {editable && showEditIcon && (
            <View className="absolute right-0 bottom-0 bg-primary rounded-full p-1.5 shadow-lg bg-white">
              <Ionicons
                name="camera-outline"
                size={20}
                color={colors.primary[500]}
              />
            </View>
          )}
        </View>
      </TouchableOpacity_>
    </View>
  );
};

export default ProfilePhotoSelector;
