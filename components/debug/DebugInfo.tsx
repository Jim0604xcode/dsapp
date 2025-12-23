import React from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';

export function DebugInfo() {
  const { userInfo } = useAuth();
  const userId = useStoreState((state: StoreModel) => state.auth.userId);
  const isProd = process.env.EXPO_PUBLIC_APP_ENV === 'production';
  const pushNotiToken = useStoreState(
    (state: StoreModel) => state.pushNotiToken.pushNotiToken,
  );

  if (isProd) {
    return null;
  }
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Debug Info</Text>
      <View style={styles.infoRow}>
        <Text style={styles.label}>Current Environment:</Text>
        <Text style={styles.value}>{process.env.EXPO_PUBLIC_APP_ENV}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.label}>User ID:</Text>
        <Text style={styles.value}>{userId || 'Not Logged In'}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.label}>Authgear ID:</Text>
        <Text style={styles.value}>{userInfo?.sub || 'Not Logged In'}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.label}>Push Notification Token:</Text>
        <Text style={styles.value}>{pushNotiToken || 'null'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#dc3545',
  },
  header: {
    fontWeight: 'bold',
    marginBottom: 8,
    fontSize: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  label: {
    fontWeight: '600',
    marginRight: 8,
  },
  value: {
    flex: 1,
  },
});
