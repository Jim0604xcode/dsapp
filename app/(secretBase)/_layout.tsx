import { Stack } from 'expo-router';
import React from 'react';

const Layout = () => {
  return (
    <Stack>
      <Stack.Screen name="auth" />
      <Stack.Screen name="secretBase" />
      <Stack.Screen name="secretBaseReadOnly" />

      {/* 銀行戶口 子頁面 */}
      <Stack.Screen name="bankAccount" />
      <Stack.Screen name="bankAccountReadOnly" />
      <Stack.Screen name="bankAccountEditForm/[id]" />

      {/* 物業 子頁面 */}
      <Stack.Screen name="property" />
      <Stack.Screen name="propertyReadOnly" />
      <Stack.Screen name="propertyEditForm/[id]" />

      {/* 保險箱 子頁面*/}
      <Stack.Screen name="safetyDepositBox" />
      <Stack.Screen name="safetyDepositBoxReadOnly" />
      <Stack.Screen name="safetyDepositBoxEditForm/[id]" />

      {/* 絕密事件 子頁面*/}
      <Stack.Screen name="confidentialEvent" />
      <Stack.Screen name="confidentialEventReadOnly" />
      <Stack.Screen name="confidentialEventEditForm/[id]" />
    </Stack>
  );
};
export default Layout;
