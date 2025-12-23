/* eslint-disable */
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { Stack } from 'expo-router';
import React from 'react';

const Layout = () => {
  return (
    <Stack>
      {/* personalLifeOverviewChart */}
      <Stack.Screen name="personalLifeOverviewChart" />
      <Stack.Screen name="personalLifeOverviewChartReadOnly" />

      <Stack.Screen name="describeYourselfTenSentences" />
      <Stack.Screen name="describeYourselfTenSentencesReadOnly" />
      <Stack.Screen name="describeYourselfTenSentencesEditForm/[id]" />

      <Stack.Screen name="valueOfLife" />
      <Stack.Screen name="valueOfLifeReadOnly" />
      <Stack.Screen name="valueOfLife/[id]" />

      <Stack.Screen name="lifeInsights" />
      <Stack.Screen name="lifeInsightsReadOnly" />
      <Stack.Screen name="lifeInsights/[id]" />

      <Stack.Screen name="epitaph" />
      <Stack.Screen name="epitaphReadOnly" />
      <Stack.Screen name="epitaph/[id]" />

      <Stack.Screen name="favoriteHeadshot" />
      <Stack.Screen name="favoriteHeadshotReadOnly" />
      {/* <Stack.Screen name="epitaphEditForm/[id]" /> */}
    </Stack>
  );
};
export default Layout;
