/* eslint-disable */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
  Image,
  Platform,
  Alert,
} from 'react-native';
import { Text, View } from '@/components/ui';
import { ResData_by_accept } from '@/api/shareLove/userInheritor/userInheritorTypes';
import { translate } from '@/lib';
import { colors } from '@/components/ui';

import { usePassAwayInfoViewModel } from '@/viewModels/passAwayInfo/passAwayInfoViewModels';
import { LinearGradient } from 'expo-linear-gradient';

import { useNavigation, useRouter } from 'expo-router';
import { CustomHeader } from '@/components/ui/CustomHeader';
import PassAwayInfoItem from '@/components/ShareLove/PassAwayInfoItem';

import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import HighLightTitle from '@/components/ui/HighLightTitle';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
const PassAwayInfo: React.FC = () => {
  const { data, isLoading } = usePassAwayInfoViewModel(true);

  const router = useRouter();

  const [wd, setwd] = useState<ResData_by_accept[]>([]);

  const navigation = useNavigation();
  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          // showRightButtonPressAble={true}
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(shareLove)/shareLoveReadOnly', // 动态路由
          //   });
          // }}
          title={translate('shareLove.pass_away_info.header')}
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router]);

  useEffect(() => {
    if (data && data.length > 0) {
      setwd(data);
    } else {
      setwd([]);
    }
  }, [data]);

  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[140px]">
          {/* 標題 */}
          <HighLightTitle
            caption={translate('shareLove.pass_away_info.caption')}
          />

          {/* 列表 */}
          {isLoading && (
            <View>
              {[1, 2, 3].map(i => (
                <SkeletonLoading key={i} isPostCard />
              ))}
            </View>
          )}

          {!isLoading && wd.length === 0 && (
            <Empty
              readonly={true}
              isHighLigthTitle={false}
              emptyTitle={translate('secretBase.main.emptyTitle')}
              isEmptySubtitle={true}
              emptySubtitle={''}
            />
          )}
          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <PassAwayInfoItem i={i} item={obj} readOnly={true} />
            ))}
        </ScrollView>
      </View>
    </>
  );
};

export default PassAwayInfo;
