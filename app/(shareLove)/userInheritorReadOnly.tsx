import React, { useEffect, useState } from 'react';

import { ScrollView } from 'react-native';
import { View } from '@/components/ui';

import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useRouter } from 'expo-router';
import { ResData } from '@/api/shareLove/userInheritor/userInheritorTypes';

import { useUserInheritorViewModel } from '@/viewModels/userInheritor/userInheritorViewModels';

import UserInheritorItem from '@/components/ShareLove/UserInheritorItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
const UserInheritor: React.FC = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const { data, isLoading } = useUserInheritorViewModel();
  const [wd, setwd] = useState<ResData[]>([]);

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(shareLove)/shareLoveReadOnly', // 动态路由
          //   });
          // }}
          title={translate('shareLove.user_inheritor.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router]);
  useEffect(() => {
    if (data?.result_list && data.result_list.length > 0) {
      setwd(data.result_list);
    } else {
      setwd([]);
    }
  }, [data]);

  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[140px]">
          {/* <HighLightTitle
            caption={translate('shareLove.user_inheritor.caption1')}
          /> */}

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
              isHighLigthTitle={true}
              emptyTitle={translate('shareLove.main.emptyTitle')}
              isEmptySubtitle={false}
              emptySubtitle={translate(
                'shareLove.user_inheritor.emptySubtitle',
              )}
            />
          )}
          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <UserInheritorItem key={i} i={i} obj={obj} readOnly={true} />
            ))}
        </ScrollView>
      </View>
    </>
  );
};

export default UserInheritor;
