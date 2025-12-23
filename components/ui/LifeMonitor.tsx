/* eslint-disable */
import { FlatList, LayoutChangeEvent } from 'react-native';
import { View as RNView } from 'react-native';

import { colors, View, Text, TouchableOpacity_ } from '@/components/ui';
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';

import { translate } from '@/lib';
import { LinearGradient } from 'expo-linear-gradient';
import styles from '@/constants/cssBase';

import { DeadUserPermission } from '@/api/deadUser/deadUserServices';
import { getStorageLanguage } from '@/lib/storage';
import { PERSONAL_INFORMATION_IDS } from '@/constants/buttonId/personalInformation';
import { SvgImages } from '@/assets/images';
import { useLanguage } from '@/lib/i18n/LanguageContext';
// 定義清單項目的數據類型
type DynamicPath =
  | '/(secretBase)/secretBase'
  | '/(post)/sayToYou'
  | '/(shareLove)/shareLove'
  | '/(finalChapter)/finalChapter'
  | '/(personalLifeOverviewChart)/personalLifeOverviewChart';

type DynamicPath2 =
  | 'USE_ONPRESS'
  | '/(secretBase)/secretBaseReadOnly'
  | '/(shareLove)/shareLoveReadOnly'
  | '/(finalChapter)/finalChapterReadOnly'
  | '/(personalLifeOverviewChart)/personalLifeOverviewChartReadOnly';

interface LifePlanData {
  id: string;
  title: string;
  subtitle: string;
  icon: React.JSX.Element;
  routerIcon: React.JSX.Element;
  isLock: boolean;
  isReady?: boolean;
  path: DynamicPath | DynamicPath2;
  onPress?: () => void;
  isNotReadyReason?: keyof DeadUserPermission;
  isDeadUserSection: boolean;
  eventId?: string;
}

const LifeMonitor: React.FC<{
  existSubTitle: boolean;
  deadUserID?: string | null;
  deadUserPermission?: DeadUserPermission;
}> = ({ existSubTitle, deadUserID, deadUserPermission }) => {
  const router = useRouter();
  // const language = getStorageLanguage();
  const { language } = useLanguage();
  function ArrowRightIcon() {
    return (
      <SvgImages.ArrowRightIcon width={25} height={25} key="ArrowRightIcon" />
    );
  }
  function LockIcon() {
    return <SvgImages.LockIcon width={25} height={25} key="LockIcon" />;
  }
  function KeyIcon() {
    return <SvgImages.KeyIcon width={25} height={25} key="KeyIcon" />;
  }
  function HealthMonitorIcon() {
    return (
      <SvgImages.HealthMonitorIcon
        width={25}
        height={25}
        key="HealthMonitorIcon"
      />
    );
  }
  function EnvIcon() {
    return <SvgImages.EnvIcon width={25} height={25} key="EnvIcon" />;
  }
  function LifeSummaryIcon() {
    return (
      <SvgImages.LifeSummaryIcon width={20} height={20} key="LifeSummaryIcon" />
    );
  }
  function ShareLoveIcon() {
    return (
      <SvgImages.ShareLoveIcon width={20} height={20} key="ShareLoveIcon" />
    );
  }
  function FinalChapterIcon() {
    return (
      <SvgImages.FinalChapterIcon
        width={20}
        height={20}
        key="FinalChapterIcon"
      />
    );
  }
  useEffect(() => {
    setLifePlanData(
      existSubTitle
        ? [
            {
              id: '1',
              path: '/(secretBase)/secretBase',
              title: translate('setting.profile.lifePlanTitle1'),
              subtitle: translate('setting.profile.lifePlanSubTitle1'),
              icon: KeyIcon(),
              routerIcon: ArrowRightIcon(),
              isLock: true,
              isReady: true,
              isDeadUserSection: false,
              eventId: PERSONAL_INFORMATION_IDS.LIFE_PLANNING.NAV_SECRET_BASE,
            },
            {
              id: '2',
              path: '/(secretBase)/secretBase',
              title: translate('setting.profile.lifePlanTitle2'),
              subtitle: translate('setting.profile.lifePlanSubTitle2'),
              icon: HealthMonitorIcon(),
              routerIcon: ArrowRightIcon(),
              isLock: false,
              isReady: false,
              isDeadUserSection: false,
              eventId:
                PERSONAL_INFORMATION_IDS.LIFE_PLANNING.NAV_HEALTH_MONITORING,
            },
            {
              id: '3',
              path: '/(post)/sayToYou',
              title: translate('setting.profile.lifePlanTitle3'),
              subtitle: translate('setting.profile.lifePlanSubTitle3'),
              icon: EnvIcon(),
              routerIcon: ArrowRightIcon(),
              isLock: false,
              isReady: true,
              isDeadUserSection: false,
              eventId: PERSONAL_INFORMATION_IDS.LIFE_PLANNING.NAV_SAY_TO_YOU,
            },
            {
              id: '4',
              path: '/(personalLifeOverviewChart)/personalLifeOverviewChart',
              title: translate('setting.profile.lifePlanTitle4'),
              subtitle: translate('setting.profile.lifePlanSubTitle4'),
              icon: LifeSummaryIcon(),
              routerIcon: ArrowRightIcon(),
              isLock: false,
              isReady: true,
              isDeadUserSection: false,
              // // LB(為愛人間)
              // // SB(秘密基地)
              // // HM(健康監察)
              // // MTS(有話同佢講)
              // // LS(人生總結)
              // // FC(最中章)
              // // PE(生命紀錄)
              eventId: PERSONAL_INFORMATION_IDS.LIFE_PLANNING.NAV_LIFE_SUMMARY,
            },
            {
              id: '5',
              path: '/(shareLove)/shareLove',
              title: translate('setting.profile.lifePlanTitle5'),
              subtitle: translate('setting.profile.lifePlanSubTitle5'),
              icon: ShareLoveIcon(),
              routerIcon: ArrowRightIcon(),
              isLock: false,
              isReady: true,
              isDeadUserSection: false,
              eventId: PERSONAL_INFORMATION_IDS.LIFE_PLANNING.NAV_LEGACY,
            },
            {
              id: '6',
              path: '/(finalChapter)/finalChapter',
              title: translate('setting.profile.lifePlanTitle6'),
              subtitle: translate('setting.profile.lifePlanSubTitle6'),
              icon: FinalChapterIcon(),
              routerIcon: ArrowRightIcon(),
              isLock: false,
              isReady: true,
              isDeadUserSection: false,
              eventId: PERSONAL_INFORMATION_IDS.LIFE_PLANNING.NAV_FINAL_CHAPTER,
            },
          ]
        : [
            {
              id: '1',
              path: '/(secretBase)/secretBaseReadOnly',
              title: translate('setting.profile.lifePlanTitle1'),
              subtitle: translate('setting.profile.lifePlanSubTitle1'),
              icon: KeyIcon(),
              routerIcon: ArrowRightIcon(),
              isLock: true,
              isReady: true,
              isNotReadyReason: 'SB',
              isDeadUserSection: true,
              eventId: PERSONAL_INFORMATION_IDS.LIFE_PLANNING.NAV_SECRET_BASE,
            },
            {
              id: '2',
              path: '/(secretBase)/secretBaseReadOnly',
              title: translate('setting.profile.lifePlanTitle2'),
              subtitle: translate('setting.profile.lifePlanSubTitle2'),
              icon: HealthMonitorIcon(),
              routerIcon: ArrowRightIcon(),
              isLock: false,
              isReady: false,
              isNotReadyReason: 'HM',
              isDeadUserSection: true,
              eventId:
                PERSONAL_INFORMATION_IDS.LIFE_PLANNING.NAV_HEALTH_MONITORING,
            },
            {
              id: '3',
              path: 'USE_ONPRESS',
              title: translate('setting.profile.lifePlanTitle3'),
              subtitle: translate('setting.profile.lifePlanSubTitle3'),
              icon: EnvIcon(),
              routerIcon: ArrowRightIcon(),
              isLock: false,
              isReady: true,
              isNotReadyReason: 'MTS',
              isDeadUserSection: true,
              eventId: PERSONAL_INFORMATION_IDS.LIFE_PLANNING.NAV_SAY_TO_YOU,
            },
            {
              id: '4',
              path: '/(personalLifeOverviewChart)/personalLifeOverviewChartReadOnly',
              title: translate('setting.profile.lifePlanTitle4'),
              subtitle: translate('setting.profile.lifePlanSubTitle4'),
              icon: LifeSummaryIcon(),
              routerIcon: ArrowRightIcon(),
              isLock: false,
              isReady: true,
              isNotReadyReason: 'LS',
              isDeadUserSection: true,
              eventId: PERSONAL_INFORMATION_IDS.LIFE_PLANNING.NAV_LIFE_SUMMARY,
            },
            {
              id: '5',
              path: '/(shareLove)/shareLoveReadOnly',
              title: translate('setting.profile.lifePlanTitle5'),
              subtitle: translate('setting.profile.lifePlanSubTitle5'),
              icon: ShareLoveIcon(),
              routerIcon: ArrowRightIcon(),
              isLock: false,
              isReady: true,
              isNotReadyReason: 'LB',
              isDeadUserSection: true,
              eventId: PERSONAL_INFORMATION_IDS.LIFE_PLANNING.NAV_LEGACY,
            },
            {
              id: '6',
              path: '/(finalChapter)/finalChapterReadOnly',
              title: translate('setting.profile.lifePlanTitle6'),
              subtitle: translate('setting.profile.lifePlanSubTitle6'),
              icon: FinalChapterIcon(),
              routerIcon: ArrowRightIcon(),
              isLock: false,
              isReady: true,
              isNotReadyReason: 'FC',
              isDeadUserSection: true,
              eventId: PERSONAL_INFORMATION_IDS.LIFE_PLANNING.NAV_FINAL_CHAPTER,
            },
          ],
    );
  }, [language, existSubTitle]);
  const [lifePlanData, setLifePlanData] = useState<LifePlanData[]>([]);
  const viewRef = useRef<View>(null); // 创建 useRef 引用 View
  const [viewWidth, setViewWidth] = useState<number>(0); // 存储 View 的宽度

  // 使用 onLayout 获取 View 的宽度
  const handleLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setViewWidth(width);
  };
  const renderItem = ({ item }: { item: LifePlanData }) => {
    let isHavePermission = true;
    if (item.isDeadUserSection) {
      isHavePermission =
        deadUserPermission?.[
          item.isNotReadyReason as keyof DeadUserPermission
        ] ?? false;
    }
    return (
      <RNView
        ref={viewRef}
        onLayout={handleLayout} // 在 View 布局时触发
      >
        <TouchableOpacity_
          eventId={item.eventId}
          disabled={!isHavePermission}
          onPress={() => {
            if (item.isReady) {
              if (item.path === 'USE_ONPRESS') {
                item.onPress?.();
              } else {
                router.push({
                  // pathname: item.path as "/(secretBase)/secretBase" | "/secretBase" | "/(shareLove)/shareLove" | "/shareLove" | "/(shareLove)/shareLoveReadOnly" | "/shareLoveReadOnly"
                  pathname: item.path as DynamicPath | DynamicPath2,
                  params: { deadUserID: deadUserID }, // 明确传递 id 参数
                });
              }
            }
          }}
          className="flex-row justify-between items-center p-[15px] border-b-[1px] border-textColors-border">
          <View className="flex-column justify-center">
            <View className="flex-row items-center">
              {item.icon}

              <View className="ms-[15px]" style={{ maxWidth: viewWidth - 120 }}>
                <Text className="text-base font-base_500" style={styles.tx_p}>
                  {item.title}
                </Text>
                {existSubTitle && (
                  <LinearGradient
                    colors={[colors.bgLGLeft, colors.bgLGRight]}
                    style={{
                      borderRadius: 6,
                      marginTop: 5,
                      paddingTop: 2,
                      paddingBottom: 2,
                      paddingStart: 6,
                      paddingEnd: 6,
                    }}>
                    <Text className="text-sm font-base_500" style={styles.tx_p}>
                      {item.subtitle}
                    </Text>
                  </LinearGradient>
                )}
              </View>
            </View>
            {!item.isReady && language === 'en' && (
              <View style={{ paddingLeft: 40 }}>
                <Text className="font-base_500 text-sm" style={styles.tx_s}>
                  {translate('common.ui.notReady')}
                </Text>
              </View>
            )}
          </View>
          {item.isLock && (
            <View className="ms-auto me-2">
              <LockIcon />
            </View>
          )}
          {item.isReady && item.routerIcon}
          {!item.isReady && language !== 'en' && (
            <Text className="font-base_500 text-sm" style={styles.tx_s}>
              {translate('common.ui.notReady')}
            </Text>
          )}
        </TouchableOpacity_>
      </RNView>
    );
  };

  return (
    <>
      {existSubTitle && (
        <View className="flex-row items-center mb-[12px]">
          <LinearGradient
            colors={[colors.bgLGLeft, colors.bgLGRight]}
            style={{
              borderRadius: 6,
              marginTop: 5,
              paddingTop: 2,
              paddingBottom: 2,
              paddingStart: 6,
              paddingEnd: 6,
            }}>
            <Text className="font-base_500 text-sm" style={styles.tx_s}>
              {translate('setting.profile.caption2')}
            </Text>
          </LinearGradient>
        </View>
      )}
      <FlatList
        data={lifePlanData}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        style={styles.bg_s}
        scrollEnabled={false}
        className="rounded-[10px]"
      />
    </>
  );
};

export default React.memo(LifeMonitor);
