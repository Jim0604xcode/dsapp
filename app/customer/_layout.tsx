import { Stack } from 'expo-router';
import React from 'react';

const Layout = () => {
  return (
    <Stack>
      <Stack.Screen name="updateProfile" />
    </Stack>
  );
};

export default Layout;
