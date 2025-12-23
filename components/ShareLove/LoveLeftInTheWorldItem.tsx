import React, { useRef, useState } from 'react';
import { Text, View } from '@/components/ui';
import { colors } from '@/components/ui';
import Entypo from '@expo/vector-icons/Entypo';
import { LayoutChangeEvent, TouchableOpacity } from 'react-native';
import { ResData } from '@/api/shareLove/loveLeftInTheWorld/loveLeftInTheWorldTypes';
import { formatterDDMMYYYY } from '@/utils/moment';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';
import HyperLinkDetect from '../HyperLinkDetect';
const LoveLeftInTheWorldItem: React.FC<{
  i: number;
  obj: ResData;
  readOnly: boolean;
  openOptionsBottomSheet?: () => void;
  cbSetPid?: (id: number) => void;
}> = ({ i, obj, readOnly, openOptionsBottomSheet, cbSetPid }) => {
  const viewRef = useRef<View>(null); // 创建 useRef 引用 View
  const [viewWidth, setViewWidth] = useState<number>(0); // 存储 View 的宽度

  // 使用 onLayout 获取 View 的宽度
  const handleLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setViewWidth(width);
  };
  return (
    <View className="my-4" key={i}>
      <View className="rounded-[12px] p-[12px]" style={styles.bg_s}>
        <View
          ref={viewRef}
          className="flex-row mb-[12px] justify-between"
          onLayout={handleLayout} // 在 View 布局时触发
        >
          <HyperLinkDetect
            content={
              <Text
                className="font-base_500 text-lg"
                style={[styles.tx_p, { width: viewWidth - 24 }]}>
                {obj.title}
              </Text>
            }
          />
          {!readOnly && (
            <TouchableOpacity
              onPress={() => {
                openOptionsBottomSheet!();
                cbSetPid!(obj.love_left_in_the_world_id);
              }}>
              <Entypo
                name="dots-three-horizontal"
                size={24}
                color={colors.textColors.secondary}
              />
            </TouchableOpacity>
          )}
        </View>

        <View className="flex-row">
          <View className="w-12/12">
            <HyperLinkDetect
              content={
                <>
                  <Text
                    className="font-base_500 text-lg mb-[8px]"
                    style={styles.tx_p}>
                    {obj.content}
                  </Text>
                  <Text className="font-base_500 text-sm" style={styles.tx_s}>
                    {translate(
                      'shareLove.love_left_in_the_world.form_caption1',
                    )}{' '}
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

export default React.memo(LoveLeftInTheWorldItem);
