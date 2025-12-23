import React, { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, ScrollView, TouchableOpacity } from 'react-native';
import styles from '@/constants/cssBase';
import { Text, View } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useRouter } from 'expo-router';
import { ResData } from '@/api/shareLove/organsDonor/organsDonorTypes';
import { useOrgansDonorViewModel } from '@/viewModels/organDonor/organDonorViewModels';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import i18next from 'i18next';
import Empty from '@/components/Empty';
import { log } from '@/analysis/analytics';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
import OrgansDonarItem from '@/components/ShareLove/OrgansDonorItem';
import { onOpenInAppBrowser } from '@/utils/webViewUtil';
import FadeAnimatedText from '@/components/FadeAnimatedText';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface FAQItem {
  question: string;
  answer: string;
  t?: string;
  a?: string;
  href?: string;
}

const OrgansDonor: React.FC = () => {
  const viewRef = useRef<View>(null); // 创建 useRef 引用 View
  const [viewWidth, setViewWidth] = useState<number>(0); // 存储 View 的宽度
  // 安全地获取翻译数据，如果不存在则使用空数组
  const grayDataInit: FAQItem[] = (i18next.t(
    'shareLove.organs_donor.faq_data',
    {
      returnObjects: true,
      defaultValue: [],
    },
  ) || []) as FAQItem[];
  const [grayData, setGrayData] = useState<FAQItem[]>(grayDataInit);
  const { language } = useLanguage();
  useEffect(() => {
    setGrayData(grayData);
  }, [language, grayData, setGrayData]);

  // 使用 onLayout 获取 View 的宽度
  const handleLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setViewWidth(width);
  };
  const router = useRouter();
  const navigation = useNavigation();
  const { data, isLoading } = useOrgansDonorViewModel(true);

  const [wd, setwd] = useState<ResData[]>([]);
  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          title={translate('shareLove.organs_donor.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router]);
  useEffect(() => {
    // const data = initData()
    if (data && data.length > 0) {
      setwd(data);
    } else {
      setwd([
        {
          organs_donor_id: 0,
          did_arrange_organ_donor: 'NOT_YET',
          contact_organization: '',
          comment: '',
          updated_at: '',
        },
      ]);
    }
  }, [data]);

  return (
    <>
      <View style={styles.bg_p} className="flex-1">
        <ScrollView className="p-[16px]">
          {grayData.map((item, index) => (
            <View
              key={index}
              style={styles.bg_p}
              className="rounded-[6px] px-[6px] py-[6px]">
              <View className="flex-row items-baseline">
                <Text className="font-base_500 text-sm" style={styles.tx_s}>
                  {item.question}
                </Text>

                {item.t === 'a' && (
                  <TouchableOpacity
                    key={index}
                    onPress={() => {
                      log(LEGACY_IDS.ORGAN_DONATION.KNOW_MORE);
                      onOpenInAppBrowser(item.href as string);
                    }}>
                    <FadeAnimatedText
                      content={
                        <Text
                          key={index}
                          className="font-base_500 text-lg"
                          style={styles.tx_error}>
                          {' ' + item.a}
                        </Text>
                      }
                    />
                  </TouchableOpacity>
                )}
              </View>
              <View>
                <Text className="font-base_500 text-sm" style={styles.tx_s}>
                  {item.answer}
                </Text>
              </View>
            </View>
          ))}

          {isLoading && (
            <View>
              {[1, 2, 3].map(i => (
                <SkeletonLoading key={i} isPostCard />
              ))}
            </View>
          )}

          {!isLoading && wd.length === 0 && (
            <View className="mt-[12px]">
              <View className="flex-1 justify-center items-center mt-[50%]">
                <Empty
                  readonly={false}
                  isHighLigthTitle={false}
                  emptyTitle={translate(
                    'finalChapter.readonly.organsDonorEmptyTitle',
                  )}
                  isEmptySubtitle={true}
                  emptySubtitle={''}
                />
              </View>
            </View>
          )}

          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <OrgansDonarItem
                key={i}
                i={i}
                obj={obj}
                readOnly={true}
                viewRef={viewRef}
                handleLayout={handleLayout}
                viewWidth={viewWidth} // 這裡需要根據實際情況設置
              />
            ))}
        </ScrollView>
      </View>
    </>
  );
};

export default OrgansDonor;
