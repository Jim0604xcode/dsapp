import React, { useEffect } from 'react';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import LifeFlowScreen from './(tabs)/lifeFlow';
import { Alert } from 'react-native';
import { translate } from '@/lib';

const TabPageReadonly = () => {
  const { deaduserID } = useLocalSearchParams();
  const navigation = useNavigation();
  useEffect(() => {
    if (!deaduserID) {
      navigation.goBack();
      Alert.alert(translate('errors.unknownError.title'));
      console.error('deaduserID is required');
    }
    navigation.setOptions({
      headerShown: false,
    });
  }, [deaduserID, navigation]);

  if (deaduserID) {
    return <LifeFlowScreen deaduserID={deaduserID as string | null} />;
  }
};

export default TabPageReadonly;
