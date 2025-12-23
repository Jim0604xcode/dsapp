/* eslint-disable */
import React from 'react';
import { View, Button } from '@/components/ui';
import { Image } from '@/components/ui/Image'; // 使用 expo-image 替代原生 Image
import { StyleSheet, Dimensions } from 'react-native';
import styles from '@/constants/cssBase';
import { translate } from '@/lib';
const { width } = Dimensions.get('window');

const imageSize = (width - 130) / 2; // 每行顯示 3 張圖片，減去邊距
const Acknowledge: React.FC<{
  openFullScreen: (url: string) => void;
  privacyIsRead: boolean;
  tncIsRead: boolean;
  privacy_path: string;
  terms_and_conditions_path: string;
  cbSetPrivacyIsRead: (boo: boolean) => void;
  cbSetTncIsRead: (boo: boolean) => void;
}> = ({
  openFullScreen,
  privacyIsRead,
  tncIsRead,
  privacy_path,
  terms_and_conditions_path,
  cbSetPrivacyIsRead,
  cbSetTncIsRead,
}) => {
  return (
    <>
      {!privacyIsRead && (
        <View>
          <Image
            key={privacy_path}
            source={{
              uri: privacy_path.replace('http://', 'https://'),
            }}
            className="rounded-[8px] border-[1px] border-gray-100"
            style={ACKstyles.image}
            contentFit="cover" // 確保圖片適配
            cachePolicy="disk" // 啟用緩存
          />
          <View
            className="py-[12px] px-[16px] w-[100%] items-center"
            style={styles.bg_s}>
            <Button
              className="w-[100%]"
              onPress={() => cbSetPrivacyIsRead(true)}
              label={translate('common.button.read')}
              size="lg"
            />
          </View>
        </View>
      )}
      {!tncIsRead && (
        <View>
          <Image
            key={terms_and_conditions_path}
            source={{
              uri: terms_and_conditions_path.replace('http://', 'https://'),
            }}
            className="rounded-[8px] border-[1px] border-gray-100"
            style={ACKstyles.image}
            contentFit="cover" // 確保圖片適配
            cachePolicy="disk" // 啟用緩存
          />
          <View
            className="py-[12px] px-[16px] w-[100%] items-center"
            style={styles.bg_s}>
            <Button
              className="w-[100%]"
              onPress={() => cbSetTncIsRead(true)}
              label={translate('common.button.read')}
              size="lg"
            />
          </View>
        </View>
      )}
    </>
  );
};
const ACKstyles = StyleSheet.create({
  image: {
    width: imageSize,
    height: imageSize,
  },
});
export default React.memo(Acknowledge);
