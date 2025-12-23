import React, { useEffect, useState } from 'react';

import { ResData } from '@/api/shareLove/userInheritor/userInheritorTypes';
import {
  StyleSheet,
  ScrollView,
  Modal,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Text, View } from '@/components/ui';
import { colors } from '@/components/ui';
import Entypo from '@expo/vector-icons/Entypo';

import { useUserInheritorWaitingFormViewModel } from '@/viewModels/inheritorWaitingForm/inheritorWaitingFormViewModels';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import { formatterDDMMYYYY } from '@/utils/moment';
import { translate } from '@/lib';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { useNavigation } from '@react-navigation/native';
const InheritorWaitingForm: React.FC = () => {
  const [wd, setwd] = useState<ResData[]>([]);
  const deeplinkValue = useStoreState(
    (state: StoreModel) => state.deeplinkValue.deeplinkValue,
  );
  const { data, submitForm, isLoading } = useUserInheritorWaitingFormViewModel(
    deeplinkValue || '',
  );
  const [modalVisible, setModalVisible] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    if (data && data.length > 0) {
      setwd(data);
    } else {
      setwd([]);
    }
  }, [data]);

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={false}
          title={translate('inheritorWaitingForm.header')}
          showBackButton={true}
        />
      ),
    });
  }, [navigation]);

  return (
    <>
      <View style={styles.container}>
        <ScrollView className="px-4">
          {isLoading && (
            <View>
              {[1, 2, 3].map(i => (
                <SkeletonLoading key={i} isPostCard />
              ))}
            </View>
          )}

          {!isLoading &&
            wd.map((obj, i) => (
              <View className="my-4" key={i}>
                <View style={styles.whiteBackground}>
                  <View className="flex-row">
                    <View className="w-2/12 flex-row items-center justify-center">
                      <Text style={styles.questionText}>{obj.family_name}</Text>
                    </View>
                    <View className="w-7/12 flex-row justify-between">
                      <View>
                        <Text style={styles.questionText}>
                          {obj.family_name}
                          {obj.given_name}
                        </Text>
                        <Text style={styles.questionText}>
                          {obj.phone_number}
                        </Text>
                        <Text style={styles.questionText}>
                          {formatterDDMMYYYY(obj.updated_at)}
                        </Text>
                      </View>
                    </View>
                    <View className="w-2/12 flex-row items-center">
                      <Text style={styles.questionText}>
                        {obj.inviate_status}
                      </Text>
                    </View>
                    <View className="w-1/12 flex-row items-center">
                      <TouchableOpacity
                        onPress={() => {
                          setModalVisible(true);
                        }}>
                        <Entypo
                          name="dots-three-horizontal"
                          size={24}
                          color="black"
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            ))}
        </ScrollView>
      </View>

      {/* Modal 组件 */}
      <Modal
        animationType="slide" // 从下而上滑动动画
        transparent={true} // 透明背景
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)} // Android 按返回键关闭
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'flex-end', // 内容靠底部
            backgroundColor: 'rgba(0,0,0,0.5)', // 半透明背景
          }}>
          {/* Modal 内容 */}
          <View
            className="p-[20px]"
            style={{
              backgroundColor: colors.white,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
            }}>
            <TouchableOpacity
              onPress={() => {
                Alert.alert(
                  translate('common.button.reminder'), // Alert title
                  translate('passAwayInfo.submitAlert'), // Alert message
                  [
                    {
                      text: translate('common.button.cancel'),
                    },
                    {
                      text: translate('common.button.confirm'),
                      onPress: () => {
                        // Call handleSubmit with submitForm
                        setModalVisible(false);
                        submitForm({ inviate_status: 'ACCEPT' });
                      },
                    },
                  ],
                  { cancelable: true }, // Allows dismissing the alert by tapping outside (optional)
                );
              }}
              style={{ marginTop: 20 }}>
              <Text>{translate('shareLove.user_inheritor.accept')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setModalVisible(false);
                submitForm({ inviate_status: 'REJECT' });
              }}
              style={{ marginTop: 20 }}>
              <Text>{translate('shareLove.user_inheritor.reject')}</Text>
            </TouchableOpacity>
            {/* 关闭按钮 */}
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={{ marginTop: 20 }}>
              <Text>{translate('common.button.close')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.grey[50],
  },

  grayBackground: {
    backgroundColor: colors.grey[50], // 灰色底色
    borderRadius: 10,
    paddingVertical: 0,
    marginBottom: 5, // 灰色區塊與白色區塊之間有間距
  },
  whiteBackground: {
    backgroundColor: colors.white, // 白色底色
  },
  questionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questionText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textColors.primary,
  },
  answerContainer: {
    marginTop: 4,
  },
  answerText: {
    fontSize: 14,
    color: colors.textColors.secondary,
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: colors.grey[100],
  },
});

export default InheritorWaitingForm;
