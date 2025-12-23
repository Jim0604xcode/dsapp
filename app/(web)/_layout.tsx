import { Stack } from 'expo-router';
import React from 'react';

const Layout = () => {
  return (
    <Stack>
      {/* 子頁面*/}
      <Stack.Screen name="webView" />
    </Stack>
  );
};
export default Layout;
