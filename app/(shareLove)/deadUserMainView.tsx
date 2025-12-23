import React, { useEffect } from 'react';
import LifeMonitor from '@/components/ui/LifeMonitor';
import PersonalExploration from '@/components/ui/PersonalExploration';
import { ScrollView, View as RNView } from 'react-native';
import { View } from '@/components/ui';
import { useRouter } from 'expo-router';
import { translate } from '@/lib';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import HighLightTitle from '@/components/ui/HighLightTitle';
import styles from '@/constants/cssBase';
import DeadUserItemList from '@/components/ui/DeadUserItemList';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import {
  DeadUserPermission,
  useGetDeadUserPermission,
} from '@/api/deadUser/deadUserServices';
import { useLoading } from '@/constants/loadingContext';

const DEFAULT_PERMISSION: DeadUserPermission = {
  LB: false, // 為愛人間
  OP: false, // 代發訃聞
  LET: false, // 人生經歷
  SB: false, // 秘密基地
  HM: false, // 健康監察
  MTS: false, // 有話同佢講
  LS: false, // 人生總結
  FC: false, // 最中章
  PE: false, // 個人探索
};

const DeadUserMainView = () => {
  const navigation = useNavigation();
  const router = useRouter();
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );

  const { data: deadUserPermission, isLoading } = useGetDeadUserPermission({
    variables: {
      deadUserID,
    },
  });

  const { setLoading } = useLoading();

  useEffect(() => {
    setLoading(isLoading);
  }, [isLoading, setLoading]);

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(shareLove)/passAwayInfo',
          //   });
          // }}
          title={translate('shareLove.pass_away_info.header')}
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router]);

  return (
    <View style={styles.bg_p}>
      <ScrollView className="p-[16px] mb-[140px]">
        <View className=" pt-[16px]">
          <HighLightTitle
            caption={translate('shareLove.pass_away_info.caption')}
          />
        </View>

        <RNView className=" pt-[20px]  flex-1">
          <DeadUserItemList
            deadUserID={deadUserID}
            deadUserPermission={deadUserPermission || DEFAULT_PERMISSION}
          />
        </RNView>

        <RNView className="pt-[20px] pb-[120px] flex-1">
          <LifeMonitor
            existSubTitle={false}
            deadUserID={deadUserID}
            deadUserPermission={deadUserPermission || DEFAULT_PERMISSION}
          />
          <PersonalExploration
            uiType={'list'}
            // deadUserPermission={deadUserPermission || DEFAULT_PERMISSION}
          />
        </RNView>
      </ScrollView>
    </View>
  );
};
export default DeadUserMainView;
