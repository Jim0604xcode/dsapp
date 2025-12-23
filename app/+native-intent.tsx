/* eslint-disable */
import React from 'react';
import { StatusBar, View, Text, StyleSheet } from 'react-native';

import * as Linking from 'expo-linking';

import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * redirect system path function
 * allow custom handle Universal Link without trigger dynamic route
 */
export function redirectSystemPath({
  path,
  initial,
}: {
  path: string;
  initial: boolean;
}) {
  // parse URL
  const url = `app://${path}`;
  const { hostname, path: parsedPath, queryParams } = Linking.parse(url);
  return;
  // special handle Quco link, prevent auto redirect
  // if (path && path.includes('Quco')) {
  //   // AppsFlyer deep link
  //   return;
  //   // return 'https://deepsoulai.onelink.me/Quco?af_xp=custom&pid=inheritor_accept&c=DC&af_dp=deepsoul:///?deep_link_value=eyJ0eXAiOiAiSldUIiwgImFsZyI6ICJIUzM4NCJ9.eyJ1c2VySWQiOiAiYTU0Mjg0N2ItZmIwYy00ODBjLWI1MjMtNjk2MjIzNGUwMjNkIiwgInBob25lIjogIis4NTI1MTgyMzAwNyIsICIxMCI6IDEwLCAiZXhwIjogMTc1MTUxNTg1Mn0.EMKWwqPDuAzDhTsBTsOyw5sew6jDtsKEV3bCncObwq7Du8Ogwrx0w5VZLMOGCMKGw5HCucKhdkvDsmDChsKJOnHDokzDtnwGb24&af_force_deeplink=true';
  //   // return path;
  // }

  // // 如果不需要重写，返回原路径
  // return path;
}

/**
 * 处理原生意图和深度链接跳转的组件
 * 在应用接收到深度链接时显示，负责解析链接并进行路由跳转
 */
export default function NativeIntent() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        {/* <Text style={styles.loadingText}>{translate('posts.loading')}</Text> */}
        <Text style={styles.redirectText}>正在跳转...</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 8,
  },
  redirectText: {
    fontSize: 14,
    color: '#777777',
  },
});
