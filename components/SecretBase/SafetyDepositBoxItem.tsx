import React, { useRef, useState } from 'react';
import { View } from '@/components/ui';
import { colors } from '@/components/ui';
import Entypo from '@expo/vector-icons/Entypo';
import { LayoutChangeEvent, TouchableOpacity } from 'react-native';
import { ResData } from '@/api/secretBase/safetyDepositBox/safetyDepositBoxTypes';
import styles from '@/constants/cssBase';
import HyperLinkDetect from '../HyperLinkDetect';
const SafetyDepositBoxItem: React.FC<{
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
    <View className="mb-[12px]" key={i}>
      <View
        ref={viewRef}
        className="p-[12px] gap-[12px] rounded-[12px]"
        style={styles.bg_s}
        onLayout={handleLayout} // 在 View 布局时触发
      >
        <View className="flex-row">
          <View style={{ width: viewWidth - 48 }}>
            <HyperLinkDetect
              content={obj.safety_deposit_box_name}
              contentClassName={'font-base_500 text-lg'}
              contentStyle={styles.tx_p}
            />
          </View>
          <View className="w-auto flex-row justify-end">
            {!readOnly && (
              <TouchableOpacity
                onPress={() => {
                  openOptionsBottomSheet!();
                  cbSetPid!(obj.safety_deposit_box_id);
                }}>
                <Entypo
                  name="dots-three-horizontal"
                  size={24}
                  color={colors.textColors.secondary}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View className="flex-row">
          <View className="w-12/12">
            <HyperLinkDetect
              content={obj.safety_deposit_box_address}
              contentClassName={'font-base_500 text-lg'}
              contentStyle={styles.tx_p}
            />
          </View>
        </View>

        <View className="flex-row">
          <View className="w-12/12">
            <HyperLinkDetect
              content={obj.safety_deposit_box_open_method}
              contentClassName={'font-base_400 text-[12px]'}
              contentStyle={styles.tx_s}
            />
          </View>
        </View>

        <View className="flex-row">
          <View className="w-12/12">
            <HyperLinkDetect
              content={obj.remarks}
              contentClassName={'font-base_400 text-[12px]'}
              contentStyle={styles.tx_s}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default React.memo(SafetyDepositBoxItem);
