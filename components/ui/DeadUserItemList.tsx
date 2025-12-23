/* eslint-disable */

import { View as RNView } from 'react-native';
import { View, Text, TouchableOpacity_, colors } from '@/components/ui';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';
import SCREENS from '@/constants/screens';
import { SvgImages } from '@/assets/images';
import { DeadUserPermission } from '@/api/deadUser/deadUserServices';
import { AntDesign } from '@expo/vector-icons';
interface DeadUserItemData {
  id: string;
  title: string;
  icon: React.JSX.Element;
  routerIcon: React.JSX.Element;
  isReady: boolean;
  onPress: () => void;
}
const DeadUserItemList: React.FC<{
  deadUserID: string;
  deadUserPermission: DeadUserPermission;
}> = ({ deadUserID, deadUserPermission }) => {
  const router = useRouter();
  const [enabled, setEnabled] = useState(deadUserPermission.LET ?? false);

  useEffect(() => {
    setEnabled(deadUserPermission.LET ?? false);
  }, [deadUserPermission]);
  function ArrowRightIcon() {
    return (
      <SvgImages.ArrowRightIcon width={25} height={25} key="ArrowRightIcon" />
    );
  }
  function FlowTabIcon() {
    return (
      <SvgImages.TabBar.Flow
        fill={colors.primary[500]}
        width={25}
        height={25}
        key="FlowTabIcon"
      />
    );
  }
  function LifeChartIcon() {
    return (
      <AntDesign
        name="areachart"
        size={25}
        color={colors.primary[300]}
        key="LifeChartIcon"
      />
    );
  }
  const [deadUserItemData] = useState<DeadUserItemData[]>([
    {
      id: '1',
      onPress: () => {
        router.push({
          pathname: 'tabPageReadonly',
          params: { deaduserID: deadUserID },
        });
      },
      title: translate('setting.profile.lifePlanTitle7'),
      icon: FlowTabIcon(),
      routerIcon: ArrowRightIcon(),
      isReady: true,
    },
    {
      id: '2',
      onPress: () => {
        router.push({
          pathname: SCREENS.LIFE_CHART,
          params: { deaduserID: deadUserID },
        });
      },
      title: translate('myLifeChart.header'),
      icon: LifeChartIcon(),
      routerIcon: ArrowRightIcon(),
      isReady: true,
    },
  ]);

  return (
    <>
      <View className="rounded-[10px]" style={styles.bg_s}>
        {deadUserItemData.map((item, i) => (
          <RNView key={i}>
            <TouchableOpacity_
              disabled={!enabled}
              onPress={() => {
                if (item.isReady) {
                  item.onPress();
                }
              }}
              className="flex-row justify-between items-center p-[15px] border-b-[1px] border-textColors-border">
              <View className="flex-row items-center justify-between w-full">
                <View className="flex-row items-center">
                  {item.icon}

                  <View className="ms-[15px]">
                    <Text
                      className="font-base_500 text-base"
                      style={styles.tx_p}>
                      {item.title}
                    </Text>
                  </View>
                </View>
                {item.isReady ? (
                  item.routerIcon
                ) : (
                  <Text className="font-base_500 text-sm" style={styles.tx_s}>
                    {translate('common.ui.notReady')}
                  </Text>
                )}
              </View>
            </TouchableOpacity_>
          </RNView>
        ))}
      </View>
    </>
  );
};

export default React.memo(DeadUserItemList);
