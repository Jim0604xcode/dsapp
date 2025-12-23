/* eslint-disable */
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { Stack } from 'expo-router';
import React from 'react';

const Layout = () => {
  return (
    <Stack>
      {/* Final Chapter */}
      <Stack.Screen name="finalChapter" />
      <Stack.Screen name="finalChapterReadOnly" />

      <Stack.Screen name="palliativeCare" />
      <Stack.Screen name="medicalPreference" />
      <Stack.Screen name="enduringPowerOfAttorney" />
      <Stack.Screen name="ceremonyPreference" />
      <Stack.Screen name="coffin" />
      <Stack.Screen name="funeral" />
      <Stack.Screen name="ashes" />
    </Stack>
  );
};
export default Layout;
