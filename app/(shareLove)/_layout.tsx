import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { Stack } from 'expo-router';
import React from 'react';

const Layout = () => {
  return (
    <Stack>
      {/* 我傳承的帳號 */}
      <Stack.Screen name="passAwayInfo" />
      <Stack.Screen name="passAwayInfoReadOnly" />

      <Stack.Screen
        name="deadUserMainView"
        options={{
          headerShown: true,
          header: () => (
            <CustomHeader
              title={translate('shareLove.pass_away_info.header')}
              titleAlignment="left"
              showBackButton={true}
            />
          ), // 只自定義標題部分
          headerBackVisible: true,
        }}
      />

      {/* main */}
      <Stack.Screen name="shareLove" />
      <Stack.Screen name="shareLoveReadOnly" />

      {/* 我的紀念賬號傳承人 */}
      <Stack.Screen name="userInheritor" />
      <Stack.Screen name="userInheritorReadOnly" />
      <Stack.Screen name="userInheritorEditForm/[id]" />

      <Stack.Screen name="inheritorWaitingForm" />

      {/* 家族辦公室 */}
      <Stack.Screen name="familyOffice" />
      <Stack.Screen name="familyOfficeEditForm" />

      {/* 信託 */}
      <Stack.Screen name="trust" />
      <Stack.Screen name="trustEditForm" />

      {/* 訂立遺囑 */}
      <Stack.Screen name="userTestament" />
      <Stack.Screen name="userTestamentEditForm" />

      {/* 手機受益人 子頁面 */}
      <Stack.Screen name="phoneBeneficiaries" />
      <Stack.Screen name="phoneBeneficiariesReadOnly" />
      <Stack.Screen name="phoneBeneficiariesEditForm/[id]" />

      {/* 保單受益人 子頁面 */}
      <Stack.Screen name="insuranceBeneficiaries" />
      <Stack.Screen name="insuranceBeneficiariesReadOnly" />
      <Stack.Screen name="insuranceBeneficiariesEditForm/[id]" />

      {/* 捐贈機構 */}
      <Stack.Screen name="goodsDonor" />
      <Stack.Screen name="goodsDonorReadOnly" />
      <Stack.Screen name="goodsDonorEditForm/[id]" />

      {/* 器官捐贈 */}
      <Stack.Screen name="organsDonor" />
      <Stack.Screen name="organsDonorReadOnly" />
      <Stack.Screen name="organsDonorEditForm" />

      {/* 遺愛人間記事 */}
      <Stack.Screen name="loveLeftInTheWorld" />
      <Stack.Screen name="loveLeftInTheWorldReadOnly" />
      <Stack.Screen name="loveLeftInTheWorldEditForm/[id]" />
    </Stack>
  );
};
export default Layout;
