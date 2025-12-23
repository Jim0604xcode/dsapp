/* eslint-disable */

import { View as RNView } from 'react-native';

import { View, Text, TouchableOpacity_ } from '@/components/ui';
import React, { useEffect, useState } from 'react';
import { translate } from '@/lib';
import styles from '@/constants/cssBase';

import { PERSONAL_INFORMATION_IDS } from '@/constants/buttonId/personalInformation';
import { SvgImages } from '@/assets/images';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface PersonalExplorationData {
  title: string;
  icon: React.JSX.Element;
  routerIcon: React.JSX.Element;
  isReady: boolean;
  eventId: string;
}
interface PersonalExplorationProps {
  uiType: 'wrap' | 'list' | 'comingSoon';
}

const PersonalExploration: React.FC<PersonalExplorationProps> = ({
  uiType,
}) => {
  function PersonIcon() {
    return (
      <SvgImages.PersonIcon
        width={uiType === 'list' ? 25 : 30}
        height={uiType === 'list' ? 25 : 30}
        key="PersonIcon"
      />
    );
  }
  function HobbieIcon() {
    return (
      <SvgImages.HobbieIcon
        width={uiType === 'list' ? 25 : 30}
        height={uiType === 'list' ? 25 : 30}
        key="HobbieIcon"
      />
    );
  }
  function FormIcon() {
    return (
      <SvgImages.FormIcon
        width={uiType === 'list' ? 25 : 30}
        height={uiType === 'list' ? 25 : 30}
        key="FormIcon"
      />
    );
  }
  function WishIcon() {
    return (
      <SvgImages.WishIcon
        width={uiType === 'list' ? 25 : 30}
        height={uiType === 'list' ? 25 : 30}
        key="WishIcon"
      />
    );
  }
  function DreamIcon() {
    return (
      <SvgImages.DreamIcon
        width={uiType === 'list' ? 25 : 30}
        height={uiType === 'list' ? 25 : 30}
        key="DreamIcon"
      />
    );
  }
  function NatureIcon() {
    return (
      <SvgImages.NatureIcon
        width={uiType === 'list' ? 25 : 30}
        height={uiType === 'list' ? 25 : 30}
        key="NatureIcon"
      />
    );
  }
  function BeliefIcon() {
    return (
      <SvgImages.BeliefIcon
        width={uiType === 'list' ? 25 : 30}
        height={uiType === 'list' ? 25 : 30}
        key="BeliefIcon"
      />
    );
  }
  function ArrowRightIcon() {
    return (
      <SvgImages.ArrowRightIcon width={25} height={25} key="ArrowRightIcon" />
    );
  }
  const { language } = useLanguage();
  useEffect(() => {
    setPersonalExplorationData([
      {
        title: translate('setting.profile.personalExplorationTitle1'),
        icon: PersonIcon(),
        routerIcon: ArrowRightIcon(),
        isReady: false,
        eventId:
          PERSONAL_INFORMATION_IDS.SELF_EXPLORATION.NAV_CONSCIOUS_TEMPERAMENT,
      },
      {
        title: translate('setting.profile.personalExplorationTitle2'),
        icon: HobbieIcon(),
        routerIcon: ArrowRightIcon(),
        isReady: false,
        eventId: PERSONAL_INFORMATION_IDS.SELF_EXPLORATION.NAV_HOBBIES,
      },
      {
        title: translate('setting.profile.personalExplorationTitle3'),
        icon: FormIcon(),
        routerIcon: ArrowRightIcon(),
        isReady: false,
        eventId:
          PERSONAL_INFORMATION_IDS.SELF_EXPLORATION
            .NAV_STRENGTHS_AND_WEAKNESSES,
      },
      {
        title: translate('setting.profile.personalExplorationTitle4'),
        icon: WishIcon(),
        routerIcon: ArrowRightIcon(),
        isReady: false,
        eventId: PERSONAL_INFORMATION_IDS.SELF_EXPLORATION.NAV_WISHES,
      },
      {
        title: translate('setting.profile.personalExplorationTitle5'),
        icon: DreamIcon(),
        routerIcon: ArrowRightIcon(),
        isReady: false,
        eventId: PERSONAL_INFORMATION_IDS.SELF_EXPLORATION.NAV_IDEAL_AND_DREAM,
      },
      {
        title: translate('setting.profile.personalExplorationTitle6'),
        icon: NatureIcon(),
        routerIcon: ArrowRightIcon(),
        isReady: false,
        eventId:
          PERSONAL_INFORMATION_IDS.SELF_EXPLORATION.NAV_INNATE_PERSONALITY,
      },
      {
        title: translate('setting.profile.personalExplorationTitle7'),
        icon: BeliefIcon(),
        routerIcon: ArrowRightIcon(),
        isReady: false,
        eventId: PERSONAL_INFORMATION_IDS.SELF_EXPLORATION.NAV_ACQUIRED_BELIEFS,
      },
    ]);
  }, [language]);
  const [personalExplorationData, setPersonalExplorationData] = useState<
    PersonalExplorationData[]
  >([]);
  return (
    <>
      <Text
        className="mt-[30px] mb-[20px] font-bold_700 text-lg"
        style={styles.tx_p}>
        {translate('setting.profile.caption3')}
      </Text>

      {uiType === 'comingSoon' && (
        <View
          className="flex-row h-[120px] rounded-[10px] justify-center items-center"
          style={styles.bg_s}>
          <Text className="font-base_500 text-sm" style={styles.tx_p}>
            {translate('common.ui.notReady')}
          </Text>
        </View>
      )}

      {uiType === 'wrap' && (
        <View
          className="flex-row flex-wrap pt-[20px] rounded-[10px]"
          style={styles.bg_s}>
          {personalExplorationData.map((item, index) => (
            <TouchableOpacity_
              eventId={item.eventId}
              key={index}
              className="w-3/12 items-center"
              onPress={() => {
                // router.replace({
                //   pathname: item.path as DynamicPath
                // });
              }}>
              {item.icon}
              {/* <Image
                source={item.icon}
                style={{ width: 30, height: 30 }}
                resizeMode="contain"
              /> */}
              <Text
                className="mt-[5px] font-base_500 text-sm"
                style={styles.tx_p}>
                {item.title}
              </Text>
              {!item.isReady && (
                <Text
                  className="mb-[20px] font-base_500 text-sm"
                  style={styles.tx_s}>
                  {translate('common.ui.notReady')}
                </Text>
              )}
            </TouchableOpacity_>
          ))}
        </View>
      )}

      {uiType === 'list' && (
        <View className="rounded-[10px]" style={styles.bg_s}>
          {personalExplorationData.map((item, i) => (
            <RNView key={i}>
              <TouchableOpacity_
                eventId={item.eventId}
                onPress={() => {
                  if (item.isReady) {
                    // router.replace({
                    //   pathname: item.path as DynamicPath
                    // });
                  }
                }}
                className="flex-row justify-between items-center p-[15px] border-b-[1px] border-textColors-border">
                <View className="flex-row items-center justify-between w-full">
                  <View className="flex-row items-center">
                    {item.icon}
                    {/* <Image
                      source={item.icon as ImageSourcePropType}
                      style={{ width: 25, height: 25 }}
                      resizeMode="contain"
                    /> */}

                    <View className="ms-[15px]">
                      <Text
                        className="font-base_500 text-base"
                        style={styles.tx_p}>
                        {item.title}
                      </Text>
                    </View>
                  </View>
                  {item.isReady ? (
                    item.routerIcon
                  ) : (
                    <Text className="font-base_500 text-sm" style={styles.tx_s}>
                      {translate('common.ui.notReady')}
                    </Text>
                  )}
                </View>
              </TouchableOpacity_>
            </RNView>
          ))}
        </View>
      )}
    </>
  );
};

export default React.memo(PersonalExploration);
