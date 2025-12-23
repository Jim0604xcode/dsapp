import React from 'react';
import { Text, View } from '@/components/ui';
import { colors, Image } from '@/components/ui';
import Entypo from '@expo/vector-icons/Entypo';
import { Dimensions } from 'react-native';
import { ResData } from '@/api/shareLove/goodsDonor/goodsDonorTypes';
import { formatterDDMMYYYY } from '@/utils/moment';
import styles from '@/constants/cssBase';
import { translate } from '@/lib';
import TouchableOpacity_ from '@/components/ui/TouchableOpacity';
import HyperLinkDetect from '../HyperLinkDetect';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CONTAINER_PADDING = 16 * 2;
const CONTAINER_WIDTH = SCREEN_WIDTH - CONTAINER_PADDING;
const getImageWidth = (count: number) => {
  if (count === 1) return CONTAINER_WIDTH - 24;
  if (count === 2) return (CONTAINER_WIDTH - 24 - 12) / 2;
  if (count === 3) return (CONTAINER_WIDTH - 24 - 24) / 3;
  return CONTAINER_WIDTH;
};
// Render image item
const renderImageItem = ({
  id,
  image_url,
  images_len,
  openFullScreen,
}: {
  id: number;
  image_url: string;
  images_len: number;
  openFullScreen: (imageUri: string) => void;
}) => {
  const itemWidth = getImageWidth(images_len);
  return (
    <TouchableOpacity_
      key={id}
      onPress={() => openFullScreen(image_url.replace('http://', 'https://'))}
      className="relative"
      style={{
        width: itemWidth,
        height: itemWidth,
        marginRight: id === images_len ? 0 : 12,
      }}>
      <Image
        source={{ uri: image_url }}
        className=" rounded-lg"
        // resizeMode={imageMode}
        style={{
          width: itemWidth,
          height: itemWidth,
        }}
      />
    </TouchableOpacity_>
  );
};

const GoodsDonorItem: React.FC<{
  i: number;
  obj: ResData;
  readOnly: boolean;
  openGoodsDonorOptionsBottomSheet?: () => void;
  cbSetPid?: (id: number) => void;
  openFullScreen: (imageUri: string) => void;
}> = ({
  i,
  obj,
  readOnly,
  openGoodsDonorOptionsBottomSheet,
  cbSetPid,
  openFullScreen,
}) => {
  const imageItems = [obj.image_url_1, obj.image_url_2, obj.image_url_3].filter(
    v => v,
  );
  return (
    <View className="my-4" key={i}>
      <View className="rounded-[12px]" style={styles.bg_s}>
        <View className="p-[12px]">
          {!readOnly && (
            <View className="flex-row mb-[12px]">
              <HyperLinkDetect
                content={
                  <Text className="font-base_500 text-lg" style={styles.tx_p}>
                    {translate('shareLove.goods_donor.form_field1')}
                  </Text>
                }
              />
              <TouchableOpacity_
                className="ms-auto"
                onPress={() => {
                  openGoodsDonorOptionsBottomSheet!();
                  cbSetPid!(obj.goods_donor_id);
                }}>
                <Entypo
                  name="dots-three-horizontal"
                  size={24}
                  color={colors.textColors.secondary}
                />
              </TouchableOpacity_>
            </View>
          )}

          {imageItems.length > 0 && (
            <View className="w-100 flex-row mb-[12px]">
              {imageItems.map((url, id) =>
                renderImageItem({
                  id: id,
                  image_url: url,
                  images_len: imageItems.length,
                  openFullScreen: openFullScreen,
                }),
              )}
            </View>
          )}

          <View className="w-100">
            <HyperLinkDetect
              content={
                <>
                  <Text className="font-base_500 text-lg" style={styles.tx_p}>
                    {translate('shareLove.goods_donor.form_field2') +
                      ': ' +
                      obj.donor_organization}
                  </Text>
                  <Text className="font-base_500 text-lg" style={styles.tx_p}>
                    {translate('shareLove.goods_donor.form_field3') +
                      ': ' +
                      obj.goods_info}
                  </Text>

                  <Text className="font-base_500 text-sm" style={styles.tx_s}>
                    {translate('shareLove.goods_donor.form_caption2')}{' '}
                    {formatterDDMMYYYY(obj.updated_at)}
                  </Text>
                </>
              }
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default React.memo(GoodsDonorItem);
