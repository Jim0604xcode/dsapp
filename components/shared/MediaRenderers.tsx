import React from 'react';
import { View, Dimensions } from 'react-native';
import TouchableOpacity_ from '../ui/TouchableOpacity';
import { Image } from '../ui';
import VideoPlayer from '@/components/VideoPlayer';
import { useImageFullScreen } from '@/providers/ImageFullScreenProvider';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_PADDING = 16 * 2;
const CONTAINER_WIDTH = SCREEN_WIDTH - CARD_PADDING;

export const getImageWidth = (count: number) => {
  if (count === 1) return CONTAINER_WIDTH - 36;
  if (count === 2) return (CONTAINER_WIDTH - 48) / 2;
  if (count > 3) return CONTAINER_WIDTH / 2 - 5;
  return CONTAINER_WIDTH / 2.5;
};

export const getVideoWidth = (count: number) => {
  if (count === 1) return CONTAINER_WIDTH - 36;
  if (count === 2) return (CONTAINER_WIDTH - 48) / 2;
  if (count > 3) return CONTAINER_WIDTH / 2 - 5;
  return CONTAINER_WIDTH / 2.5;
};

export const useMediaRenderers = (imageItems: string[]) => {
  const { openImagePreview } = useImageFullScreen();

  const handleImagePress = (index: number) => {
    openImagePreview({
      images: imageItems,
      initialIndex: index,
    });
  };

  const renderImageItem = ({
    item,
    index,
  }: {
    item: string;
    index: number;
  }) => {
    const itemWidth = getImageWidth(imageItems.length);
    return (
      <TouchableOpacity_
        onPress={() => handleImagePress(index)}
        className="relative"
        style={{
          width: itemWidth,
          height: itemWidth,
          marginRight: 12,
        }}>
        <Image
          source={{ uri: item }}
          className="rounded-lg"
          style={{
            width: itemWidth,
            height: itemWidth,
          }}
        />
      </TouchableOpacity_>
    );
  };

  const renderVideoItem = ({ item }: { item: string }) => {
    const itemWidth = getVideoWidth(imageItems.length);
    return (
      <View
        style={{
          width: itemWidth,
          height: itemWidth / 2,
          marginRight: 12,
        }}>
        <VideoPlayer uri={item} />
      </View>
    );
  };

  return { renderImageItem, renderVideoItem };
};
