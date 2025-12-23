import React from 'react';
import { Text, View } from '@/components/ui';
import { colors } from '@/components/ui';
import Entypo from '@expo/vector-icons/Entypo';
import { LayoutChangeEvent, TouchableOpacity } from 'react-native';
import { ResData } from '@/api/shareLove/organsDonor/organsDonorTypes';
import styles from '@/constants/cssBase';
import { translate } from '@/lib';
import HyperLinkDetect from '../HyperLinkDetect';
const OrgansDonarItem: React.FC<{
  i: number;
  obj: ResData;
  readOnly: boolean;
  openOptionsBottomSheet?: () => void;
  cbSetPid?: (id: number) => void;
  viewRef: React.RefObject<View | null>;
  handleLayout: (event: LayoutChangeEvent) => void;
  viewWidth: number;
}> = ({
  i,
  obj,
  readOnly,
  openOptionsBottomSheet,
  cbSetPid,
  viewRef,
  handleLayout,
  viewWidth,
}) => {
  return (
    <View
      className="flex-row my-[25px] p-[12px] justify-between items-center bg-white rounded-[8px]"
      key={i}
      ref={viewRef}
      onLayout={handleLayout} // 在 View 布局时触发
    >
      <View className="flex-1">
        <HyperLinkDetect
          content={
            <Text className="font-base_500 text-base" style={styles.tx_p}>
              {translate('shareLove.organs_donor.header_inedit_c') + ': '}
              {obj.did_arrange_organ_donor === 'YES'
                ? translate('shareLove.organs_donor.select1')
                : obj.did_arrange_organ_donor === 'NO'
                  ? translate('shareLove.organs_donor.select2')
                  : translate('shareLove.organs_donor.select3')}
            </Text>
          }
        />

        {obj.comment && (
          <HyperLinkDetect
            content={
              <Text
                className="font-base_400 text-sm mt-[4px]"
                style={[styles.tx_s, { width: viewWidth - 48 }]}>
                {obj.comment}
              </Text>
            }
          />
        )}
        {obj.contact_organization && (
          <HyperLinkDetect
            content={
              <Text
                className="font-base_400 text-sm mt-[4px]"
                style={[styles.tx_s, { width: viewWidth - 48 }]}>
                {translate('shareLove.organs_donor.form_field2')}:{' '}
                {obj.contact_organization}
              </Text>
            }
          />
        )}
      </View>

      {!readOnly && (
        <TouchableOpacity
          onPress={() => {
            cbSetPid!(obj.organs_donor_id);
            openOptionsBottomSheet!();
          }}>
          <Entypo
            name="dots-three-horizontal"
            size={24}
            color={colors.grey[300]}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default React.memo(OrgansDonarItem);
