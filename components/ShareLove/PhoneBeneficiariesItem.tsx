import React, { useRef, useState } from 'react';
import { Text, View } from '@/components/ui';
import { colors } from '@/components/ui';
import Entypo from '@expo/vector-icons/Entypo';
import { LayoutChangeEvent, TouchableOpacity } from 'react-native';
import { ResData } from '@/api/shareLove/userBeneficiaries/userBeneficiariesTypes';
import styles from '@/constants/cssBase';
import { translate } from '@/lib';
import { formatterDDMMYYYY } from '@/utils/moment';
import HyperLinkDetect from '../HyperLinkDetect';
const PhoneBeneficiariesItem: React.FC<{
  i: number;
  obj: ResData;
  readOnly: boolean;
  openOptionsBottomSheet?: () => void;
  cbSetPid?: (id: number) => void;
}> = ({ i, obj, readOnly, openOptionsBottomSheet, cbSetPid }) => {
  const viewRef = useRef<View>(null); // 创建 useRef 引用 View
  const viewRef2 = useRef<View>(null); // 创建 useRef 引用 View
  const [viewWidth, setViewWidth] = useState<number>(0); // 存储 View 的宽度
  const [viewWidth2, setViewWidth2] = useState<number>(0); // 存储 View 的宽度

  // 使用 onLayout 获取 View 的宽度
  const handleLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setViewWidth(width);
  };
  const handleLayout2 = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setViewWidth2(width);
  };
  return (
    <View className="my-4" key={i}>
      <View className="rounded-[8px]" style={styles.bg_s}>
        <View
          ref={viewRef}
          className="p-[12px] flex-row justify-between border-b-2 border-textColors-border"
          onLayout={handleLayout} // 在 View 布局时触发
        >
          <HyperLinkDetect
            content={
              <Text
                className="font-base_500 text-base"
                style={[styles.tx_p, { width: viewWidth - 48 }]}>
                {obj.platform_or_company}
              </Text>
            }
          />
          {!readOnly && (
            <TouchableOpacity
              onPress={() => {
                openOptionsBottomSheet!();
                cbSetPid!(obj.beneficiary_id);
              }}>
              <Entypo
                name="dots-three-horizontal"
                size={24}
                color={colors.textColors.secondary}
              />
            </TouchableOpacity>
          )}
        </View>

        <View
          ref={viewRef2}
          className="flex-row pt-[12px] pb-[12px] pe-[12px]"
          onLayout={handleLayout2} // 在 View 布局时触发
        >
          <View className="w-[64px] flex-row justify-center items-center">
            <View
              className="rounded-[50] w-[40px] h-[40px] flex-row justify-center items-center"
              style={{ backgroundColor: colors.grey[500] }}>
              <HyperLinkDetect
                content={
                  <Text
                    className="font-base_500 text-sm"
                    style={{ color: colors.white }}>
                    {(obj.first_name || '').slice(0, 2)}{' '}
                  </Text>
                }
              />
            </View>
          </View>

          <View className="w-auto">
            <HyperLinkDetect
              content={
                <Text
                  className="font-base_500 text-base"
                  style={[styles.tx_p, { width: viewWidth2 - 64 }]}>
                  <Text>
                    {obj.first_name} {obj.last_name}
                  </Text>
                  <Text> . </Text>
                  <Text>{obj.relation}</Text>
                </Text>
              }
            />

            <HyperLinkDetect
              content={
                <Text className="font-base_500 text-sm" style={styles.tx_s}>
                  {obj.contact_country_code} {obj.contact_number}
                </Text>
              }
            />
            <HyperLinkDetect
              content={
                <Text className="font-base_500 text-sm" style={styles.tx_s}>
                  {translate('shareLove.phone_beneficiaries.form_caption2')}{' '}
                  {formatterDDMMYYYY(obj.updated_at)}
                </Text>
              }
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default React.memo(PhoneBeneficiariesItem);
