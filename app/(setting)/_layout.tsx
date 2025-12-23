/* eslint-disable */
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { Stack } from 'expo-router';
import React from 'react';

const Layout = () => {
  return (
    <Stack>
      {/* 設定 */}
      <Stack.Screen name="userSetting" />

      {/* 通知 */}
      <Stack.Screen name="pushNotificationSetting" />
    </Stack>
  );
};
export default Layout;
