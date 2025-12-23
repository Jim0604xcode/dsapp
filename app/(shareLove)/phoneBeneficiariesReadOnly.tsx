import React, { useEffect, useState } from 'react';

import { ScrollView, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/ui';

import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useRouter } from 'expo-router';
import i18next from 'i18next';
import { ResData } from '@/api/shareLove/userBeneficiaries/userBeneficiariesTypes';
import styles from '@/constants/cssBase';
import { usePhoneBeneficiariesViewModels } from '@/viewModels/phoneBeneficiaries/phoneBeneficiariesViewModels';
import PhoneBeneficiariesItem from '@/components/ShareLove/PhoneBeneficiariesItem';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import Empty from '@/components/Empty';
import { log } from '@/analysis/analytics';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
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
  const { language } = useLanguage();
  useEffect(() => {
    setGrayData(grayData);
    setRefData1(refData1Init);
    setRefData2(refData2Init);
  }, [language, grayData, refData1Init, refData2Init]);

  const router = useRouter();
  const navigation = useNavigation();
  const { data, isLoading } = usePhoneBeneficiariesViewModels(true);
  const [wd, setwd] = useState<ResData[]>([]);

  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(shareLove)/shareLoveReadOnly', // 动态路由
          //   });
          // }}
          title={translate('shareLove.phone_beneficiaries.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router]);
  useEffect(() => {
    if (data && data.length > 0) {
      setwd(data);
    } else {
      setwd([]);
    }
  }, [data]);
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

          {!isLoading && wd.length === 0 && (
            <Empty
              readonly={true}
              isHighLigthTitle={false}
              emptyTitle={translate('secretBase.main.emptyTitle')}
              isEmptySubtitle={true}
              emptySubtitle={''}
            />
          )}
          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <PhoneBeneficiariesItem key={i} i={i} obj={obj} readOnly={true} />
            ))}
        </ScrollView>
      </View>
    </>
  );
};

export default PhoneBeneficiaries;
