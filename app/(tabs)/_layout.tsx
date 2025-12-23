import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import { HapticTab } from '@/components/HapticTab';
import TabBarBackground from '@/components/ui/TabBarBackground';
import { SvgImages } from '@/assets/images';
import { translate } from '@/lib';
import { colors } from '@/components/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
function HomeTabIcon({ color }: { color: string }) {
  return <SvgImages.TabBar.Home fill={color} width={28} height={28} />;
}

function FlowTabIcon({ color }: { color: string }) {
  return <SvgImages.TabBar.Flow fill={color} width={28} height={28} />;
}

function ProfileTabIcon({ color }: { color: string }) {
  return <SvgImages.TabBar.Profile fill={color} width={28} height={28} />;
}
export default function TabLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary[500],
        tabBarInactiveTintColor: colors.grey[500],
        tabBarIconStyle: {
          marginBottom: 6.07,
        },
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: 'absolute',
          },
          android: {
            position: 'absolute',
            //  https://m2.material.io/components/bottom-navigation
            // 56 is the height of the tab bar standard height
            height: 56 + (insets.bottom > 0 ? insets.bottom : 0),
            paddingBottom: insets.bottom > 0 ? insets.bottom : 0,
          },
          default: {},
        }),
      }}>
      <Tabs.Screen
        name="home"
        options={{
          headerShown: false,
          title: translate('tabbar.home'),
          tabBarIcon: HomeTabIcon,
        }}
      />
      <Tabs.Screen
        name="lifeFlow"
        options={{
          title: translate('tabbar.life_flow'),
          tabBarIcon: FlowTabIcon,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: translate('tabbar.profile'),
          tabBarIcon: ProfileTabIcon,
        }}
      />
    </Tabs>
  );
}
