import React, { useRef, useState } from 'react';
import { Text, View } from '@/components/ui';
import { colors } from '@/components/ui';
import Entypo from '@expo/vector-icons/Entypo';
import { LayoutChangeEvent, TouchableOpacity } from 'react-native';
import { ResData } from '@/api/shareLove/userBeneficiaries/userBeneficiariesTypes';
import { formatterDDMMYYYY } from '@/utils/moment';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';
import HyperLinkDetect from '../HyperLinkDetect';
const InsuranceBeneficiariesItem: React.FC<{
  i: number;
  obj: ResData;
  readOnly: boolean;
  openInsuranceBeneficiariesOptionsBottomSheet?: () => void;
  cbSetPid?: (id: number) => void;
}> = ({
  i,
  obj,
  readOnly,
  openInsuranceBeneficiariesOptionsBottomSheet,
  cbSetPid,
}) => {
  const viewRef = useRef<View>(null); // 创建 useRef 引用 View
  const [viewWidth, setViewWidth] = useState<number>(0); // 存储 View 的宽度

  // 使用 onLayout 获取 View 的宽度
  const handleLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setViewWidth(width);
  };

  return (
    <View className="my-4" key={i}>
      <View className="rounded-[12px]" style={styles.bg_s}>
        <View
          ref={viewRef}
          className="flex-row ps-[12px] pe-[12px] pt-[12px] justify-between"
          onLayout={handleLayout} // 在 View 布局时触发
        >
          <HyperLinkDetect
            content={
              <Text
                className="font-base_500 text-lg"
                style={[styles.tx_p, { width: viewWidth - 48 }]}>
                {obj.platform_or_company}
              </Text>
            }
          />
          {!readOnly && (
            <TouchableOpacity
              onPress={() => {
                openInsuranceBeneficiariesOptionsBottomSheet!();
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

        <View className="w-100 p-[12px]">
          <HyperLinkDetect
            content={
              <>
                <Text className="font-base_500 text-lg" style={styles.tx_p}>
                  <Text>
                    {obj.first_name} {obj.last_name}
                  </Text>
                  <Text> . </Text>
                  <Text className="font-base_500 text-lg" style={styles.tx_p}>
                    {obj.relation}
                  </Text>
                </Text>

                <Text
                  className="font-base_500 text-sm mt-[8px]"
                  style={styles.tx_s}>
                  {translate('shareLove.phone_beneficiaries.form_caption2')}{' '}
                  {formatterDDMMYYYY(obj.updated_at)}
                </Text>
              </>
            }
          />
        </View>
      </View>
    </View>
  );
};

export default React.memo(InsuranceBeneficiariesItem);
