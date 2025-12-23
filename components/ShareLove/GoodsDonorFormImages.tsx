import React from 'react';
import { Text } from '@/components/ui';
import { Image } from '@/components/ui';
import { Dimensions } from 'react-native';
import { ResImagesData } from '@/api/shareLove/goodsDonor/goodsDonorTypes';

import TouchableOpacity_ from '@/components/ui/TouchableOpacity';
import { Ionicons } from '@expo/vector-icons';
import { FieldErrors } from 'react-hook-form';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CONTAINER_PADDING = 16 * 4;
const CONTAINER_WIDTH = SCREEN_WIDTH - CONTAINER_PADDING;
const getImageWidth = () => {
  return (CONTAINER_WIDTH - 32 - 32) / 3;
};

// Render image item
const renderImageItem = ({
  k,
  image_url,
  onSelectPhoto,
  onDeletePhoto,
  errors,
}: {
  k: 'image_url_1' | 'image_url_2' | 'image_url_3';
  image_url: string;
  onSelectPhoto: (key: 'image_url_1' | 'image_url_2' | 'image_url_3') => void;
  onDeletePhoto: (key: 'image_url_1' | 'image_url_2' | 'image_url_3') => void;
  errors: FieldType;
}) => {
  const itemWidth = getImageWidth();

  return (
    <>
      {image_url ? (
        <TouchableOpacity_
          key={k}
          onPress={() => {
            onSelectPhoto(k);
          }}
          style={{
            width: itemWidth,
            height: itemWidth,
            marginRight: k === 'image_url_3' ? 0 : 12,
          }}>
          <Image
            source={{ uri: image_url }}
            style={{
              width: itemWidth,
              height: itemWidth,
            }}
            className="w-[92px] h-[60px] rounded-[8px] border-[1px] border-gray-100"
            contentFit="cover" // 確保圖片適配
            cachePolicy="disk" // 啟用緩存
          />
          <TouchableOpacity_
            onPress={() => {
              // 添加刪除圖片的點擊事件
              onDeletePhoto(k); // 假設您有一個 onDeletePhoto 回調函數
            }}
            style={{
              // 絕對定位到右上角
              position: 'absolute',
              right: -8, // 稍微偏移以確保叉號可見
              top: -8,
              // 設置叉號按鈕樣式
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: 'rgba(0, 0, 0, 0.6)', // 半透明黑色背景
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            {/* 叉號圖標 */}
            <Text style={{ color: 'white', fontSize: 16, fontWeight: 'bold' }}>
              ×
            </Text>
          </TouchableOpacity_>
        </TouchableOpacity_>
      ) : (
        <TouchableOpacity_
          key={k}
          className="w-[92px] h-[60px] rounded-[8px] border-[1px] border-gray-100 flex-row justify-center items-center bg-[#F0F0F0]"
          onPress={() => onSelectPhoto(k)}
          style={{
            width: itemWidth,
            height: itemWidth,
            marginRight: k === 'image_url_3' ? 0 : 12,
          }}>
          <Ionicons name="add" size={30} color="#FF4D4F" />
        </TouchableOpacity_>
      )}
      {errors[k] && (
        <Text className="mt-1 text-sm font-base_400 text-error">
          {errors[k].message}
        </Text>
      )}
    </>
  );
};

type FieldType = FieldErrors<{
  image_url_1?: string | undefined;
  image_url_2?: string | undefined;
  image_url_3?: string | undefined;
}>;

const GoodsDonorFormImages: React.FC<{
  obj: ResImagesData;
  onSelectPhoto: (key: 'image_url_1' | 'image_url_2' | 'image_url_3') => void;
  onDeletePhoto: (key: 'image_url_1' | 'image_url_2' | 'image_url_3') => void;
  errors: FieldType;
}> = ({ obj, onSelectPhoto, onDeletePhoto, errors }) => {
  const imageItems = [obj.image_url_1, obj.image_url_2, obj.image_url_3];
  return (
    <>
      {imageItems.map((url, i) => (
        <>
          {i === 0 &&
            renderImageItem({
              k: 'image_url_1',
              image_url: url,
              onSelectPhoto: onSelectPhoto,
              onDeletePhoto,
              errors: errors,
            })}
          {i === 1 &&
            renderImageItem({
              k: 'image_url_2',
              image_url: url,
              onSelectPhoto: onSelectPhoto,
              onDeletePhoto,
              errors: errors,
            })}
          {i === 2 &&
            renderImageItem({
              k: 'image_url_3',
              image_url: url,
              onSelectPhoto: onSelectPhoto,
              onDeletePhoto,
              errors: errors,
            })}
        </>
      ))}
    </>
  );
};

export default React.memo(GoodsDonorFormImages);
