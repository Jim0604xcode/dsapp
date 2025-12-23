import { Stack } from 'expo-router';
import React from 'react';
const Layout = () => {
  return (
    <Stack>
      <Stack.Screen name="createPost" />
      <Stack.Screen name="replyPost" />
      <Stack.Screen name="sayToYou" />
      <Stack.Screen name="sayToYouList" />
      <Stack.Screen name="privacySettings" />
      <Stack.Screen name="lifeFlowSearch" />
      <Stack.Screen name="myDrafList" />
      <Stack.Screen name="customLifePostTypeListing" />
    </Stack>
  );
};
export default Layout;
