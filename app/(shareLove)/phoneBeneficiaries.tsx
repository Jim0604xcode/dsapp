/* eslint-disable */
import React, { useCallback, useEffect, useMemo, useState } from 'react';

import { Linking, ScrollView, TouchableOpacity } from 'react-native';
import { Button, Text, useModal, View } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useRouter } from 'expo-router';
import i18next from 'i18next';
import { ResData } from '@/api/shareLove/userBeneficiaries/userBeneficiariesTypes';

import { usePhoneBeneficiariesViewModels } from '@/viewModels/phoneBeneficiaries/phoneBeneficiariesViewModels';
import { SelectOptionListBottomSheetOption } from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import SelectOptionListBottomSheet from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { SvgImages } from '@/assets/images';
import PhoneBeneficiariesItem from '@/components/ShareLove/PhoneBeneficiariesItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
import { log } from '@/analysis/analytics';
import { onOpenInAppBrowser } from '@/utils/webViewUtil';
import FadeAnimatedText from '@/components/FadeAnimatedText';
import { useLanguage } from '@/lib/i18n/LanguageContext';
interface FAQItem {
  question: string;
  answer: string;
}
interface REFItem {
  t: string;
  a: string;
  href: string;
}

const PhoneBeneficiaries: React.FC = () => {
  const { language } = useLanguage();
  useEffect(() => {
    setGrayData(grayData);
    setRefData1(refData1Init);
    setRefData2(refData2Init);
  }, [language]);
  const grayDataInit: FAQItem[] = i18next.t(
    'shareLove.phone_beneficiaries.faq_data',
    { returnObjects: true },
  ) as FAQItem[];
  const refData1Init: REFItem[] = i18next.t(
    'shareLove.phone_beneficiaries.ref_data1',
    { returnObjects: true },
  ) as REFItem[];
  const refData2Init: REFItem[] = i18next.t(
    'shareLove.phone_beneficiaries.ref_data2',
    { returnObjects: true },
  ) as REFItem[];
  const [grayData, setGrayData] = useState<FAQItem[]>(grayDataInit);
  const [refData1, setRefData1] = useState<REFItem[]>(refData1Init);
  const [refData2, setRefData2] = useState<REFItem[]>(refData2Init);

  const router = useRouter();
  const navigation = useNavigation();
  const { data, isLoading, handleDeleteBeneficiaries } =
    usePhoneBeneficiariesViewModels(false);

  const [wd, setwd] = useState<ResData[]>([]);
  const [pid, setPid] = useState(0);
  const handleAddNew = () => {
    router.push({
      pathname: '/(shareLove)/phoneBeneficiariesEditForm/[id]', // 动态路由
      params: { id: '0' }, // 明确传递 id 参数
    });
  };

  const isEmpty = useMemo(() => {
    return !isLoading && wd.length === 0;
  }, [isLoading, wd]);

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(shareLove)/shareLove', // 动态路由
          //   });
          // }}
          onRightPress={handleAddNew}
          title={translate('shareLove.phone_beneficiaries.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
          rightComponents={
            isEmpty
              ? []
              : [
                  <Text key={1}>
                    {translate('shareLove.phone_beneficiaries.header_r')}
                  </Text>,
                ]
          }
        />
      ),
    });
  }, [navigation, router, pid, handleAddNew, isEmpty]);

  useEffect(() => {
    if (data && data.length > 0) {
      setwd(data);
    } else {
      setwd([]);
    }
  }, [data]);
  function EditIcon() {
    return SvgImages.EditIcon({
      fill: colors.grey[500],
      width: 20,
      height: 20,
    });
  }
  function DeleteIcon() {
    return SvgImages.DeleteIcon({
      fill: colors.error,
      width: 20,
      height: 20,
    });
  }
  const optionsBottomSheetRef = useModal();
  const openOptionsBottomSheet = () => optionsBottomSheetRef.present();

  const getOptions = useCallback((): SelectOptionListBottomSheetOption[] => {
    return [
      {
        id: 'edit',
        label: translate('common.moreoptions.edit'),
        leftIcon: EditIcon,
        onPress: () => {
          optionsBottomSheetRef.dismiss();
          // Navigate to edit post
          router.push({
            pathname: '/(shareLove)/phoneBeneficiariesEditForm/[id]', // 动态路由
            params: { id: pid }, // 明确传递 id 参数
          });
        },
      },
      {
        id: 'delete',
        label: translate('common.moreoptions.delete'),
        leftIcon: DeleteIcon,
        textColor: colors.error,
        onPress: () => {
          optionsBottomSheetRef.dismiss();
          handleDeleteBeneficiaries(pid, 'PHONE');
        },
      },
    ];
  }, [optionsBottomSheetRef, router, pid, handleDeleteBeneficiaries]);
  const cbSetPid = useCallback((id: number) => {
    setPid(id);
  }, []);
  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="p-[16px] mb-[120px]">
          {/* 灰色底色數據 */}

          {grayData.map((item, index) => (
            <View key={index} style={styles.bg_p} className="px-[6px] py-[2px]">
              <Text className="font-base_500 text-sm" style={styles.tx_s}>
                {item.question}
              </Text>
              <View>
                <Text className="font-base_500 text-sm" style={styles.tx_s}>
                  {item.answer}
                </Text>
              </View>
            </View>
          ))}

          <View style={styles.bg_p} className="px-[6px]">
            <View>
              <View
                className="py-[3px]"
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  width: '100%',
                }}>
                {refData1.map((obj, index) => {
                  if (obj.t === 'span') {
                    return (
                      <Text
                        key={index}
                        className="font-base_500 text-sm"
                        style={styles.tx_s}>
                        {obj.a}
                      </Text>
                    );
                  } else if (obj.t === 'a') {
                    return (
                      <TouchableOpacity
                        key={index}
                        className="items-center justify-center"
                        onPress={() => {
                          log(
                            LEGACY_IDS.MOBILE_BENEFICIARIES.APPLE_ID_KNOW_MORE,
                          );
                          onOpenInAppBrowser(obj.href);
                        }}>
                        <FadeAnimatedText
                          content={
                            <Text
                              key={index}
                              className="font-base_500 text-lg"
                              style={styles.tx_error}>
                              {obj.a}
                            </Text>
                          }
                        />
                      </TouchableOpacity>
                    );
                  }
                  return null; // 处理其他情况
                })}
              </View>

              <View
                className="py-[3px]"
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  width: '100%',
                }}>
                {refData2.map((obj, index) => {
                  if (obj.t === 'span') {
                    return (
                      <Text
                        key={index}
                        className="font-base_500 text-sm"
                        style={styles.tx_s}>
                        {obj.a}
                      </Text>
                    );
                  } else if (obj.t === 'a') {
                    return (
                      <TouchableOpacity
                        key={index}
                        onPress={() => {
                          log(
                            LEGACY_IDS.MOBILE_BENEFICIARIES.GOOGLE_ID_KNOW_MORE,
                          );
                          onOpenInAppBrowser(obj.href);
                        }}>
                        <FadeAnimatedText
                          content={
                            <Text
                              key={index}
                              className="font-base_500 text-lg"
                              style={styles.tx_error}>
                              {obj.a}
                            </Text>
                          }
                        />
                      </TouchableOpacity>
                    );
                  }
                  return null; // 处理其他情况
                })}
              </View>
            </View>
          </View>

          {isLoading && (
            <View>
              {[1, 2, 3].map(i => (
                <SkeletonLoading key={i} isPostCard />
              ))}
            </View>
          )}

          {isEmpty && (
            <View className="flex-1 justify-center items-center mt-[50%]">
              <Empty
                readonly={false}
                handleAddNew={handleAddNew}
                isHighLigthTitle={false}
                emptyTitle={translate(
                  'personalLifeOverviewChart.main.emptyTitle',
                )}
                isEmptySubtitle={true}
                emptySubtitle={''}
              />
              <Button
                key="addButton"
                label={translate('common.button.add')}
                onPress={handleAddNew}
                size="contentOnly"
                className="m-[16px] px-[16px] py-[8px]"
              />
            </View>
          )}
          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <PhoneBeneficiariesItem
                key={i}
                i={i}
                obj={obj}
                readOnly={false}
                openOptionsBottomSheet={openOptionsBottomSheet}
                cbSetPid={cbSetPid}
              />
            ))}
        </ScrollView>
      </View>

      {/* Modal 组件 */}
      <SelectOptionListBottomSheet
        bottomSheetModalRef={optionsBottomSheetRef.ref}
        options={getOptions()}
      />
    </>
  );
};

export default PhoneBeneficiaries;
