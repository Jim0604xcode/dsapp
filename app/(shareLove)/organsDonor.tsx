/* eslint-disable */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, ScrollView, TouchableOpacity } from 'react-native';
import { Button, Text, useModal, View } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { useRouter } from 'expo-router';
import { ResData } from '@/api/shareLove/organsDonor/organsDonorTypes';
import { useOrgansDonorViewModel } from '@/viewModels/organDonor/organDonorViewModels';
import { SelectOptionListBottomSheetOption } from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import SelectOptionListBottomSheet from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { SvgImages } from '@/assets/images';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import styles from '@/constants/cssBase';
import Empty from '@/components/Empty';
import i18next from 'i18next';
import { log } from '@/analysis/analytics';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  const { height } = Dimensions.get('window');
  const inset = useSafeAreaInsets();
  const viewRef = useRef<View>(null); // 创建 useRef 引用 View
  const viewRef2 = useRef<View>(null); // 创建 useRef 引用 View
  const [viewWidth, setViewWidth] = useState<number>(0); // 存储 View 的宽度
  const [viewHeight, setViewHeight] = useState<number>(0); // 存储 View 的宽度

  const { language } = useLanguage();
  useEffect(() => {
    setGrayData(grayData);
  }, [language]);
  const grayDataInit: FAQItem[] = (i18next.t(
    'shareLove.organs_donor.faq_data',
    {
      returnObjects: true,
      defaultValue: [],
    },
  ) || []) as FAQItem[];

  const [grayData, setGrayData] = useState<FAQItem[]>(grayDataInit);
  // 安全地获取翻译数据，如果不存在则使用空数组

  // 使用 onLayout 获取 View 的宽度
  const handleLayout = (event: any) => {
    const { width } = event.nativeEvent.layout;
    setViewWidth(width);
  };
  const handleViewLayout = (event: any) => {
    const view = event.nativeEvent.layout;
    const h = (height - inset.top - 56 - inset.bottom - view.height - 200) / 2;
    setViewHeight(h);
  };
  const router = useRouter();
  const navigation = useNavigation();
  const { data, isLoading } = useOrgansDonorViewModel(false);

  const [wd, setwd] = useState<ResData[]>([]);
  const [pid, setPid] = useState(0);

  const handleAddNew = () => {
    router.push('/(shareLove)/organsDonorEditForm');
  };

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={true}
          title={translate('shareLove.organs_donor.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router, handleAddNew, wd]);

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
          router.push('/(shareLove)/organsDonorEditForm');
        },
      },
    ];
  }, [optionsBottomSheetRef, router]);

  const cbSetPid = useCallback((id: number) => {
    setPid(id);
  }, []);

  return (
    <>
      <View style={styles.bg_p} className="flex-1">
        <ScrollView className="p-[16px]">
          <View
            ref={viewRef2}
            onLayout={handleViewLayout} // 在 View 布局时触发
          >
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
                      className="mt-[4px]"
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
          </View>

          {isLoading && (
            <View>
              {[1, 2, 3].map(i => (
                <SkeletonLoading key={i} isPostCard />
              ))}
            </View>
          )}

          {!isLoading && wd.length === 0 && (
            <View className="mt-[12px]">
              <View
                className="flex-1 justify-center items-center"
                style={{ marginTop: viewHeight }}>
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
            </View>
          )}

          {!isLoading &&
            wd.length > 0 &&
            wd.map((obj, i) => (
              <OrgansDonarItem
                key={i}
                i={i}
                obj={obj}
                readOnly={false}
                openOptionsBottomSheet={openOptionsBottomSheet}
                cbSetPid={cbSetPid}
                viewRef={viewRef}
                handleLayout={handleLayout}
                viewWidth={viewWidth}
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

export default OrgansDonor;
