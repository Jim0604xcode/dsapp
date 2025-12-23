import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  Dimensions,
} from 'react-native';
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { translate } from '@/lib';
import { Images } from '@/assets/images';
import { Ionicons } from '@expo/vector-icons';
import { colors, Image } from './ui';
import { log } from '@/analysis/analytics';
import { MOTION_SUPPORT_IDS } from '@/constants/buttonId/motionSupport';

import { onOpenInAppBrowser } from '@/utils/webViewUtil';
import { useLanguage } from '@/lib/i18n/LanguageContext';

interface HotlineItem {
  id: string;
  title_zh_hk: string;
  title_zh_hans: string;
  title_en: string;
  phone: string;
  eventId: string;
}

interface ResourceItem {
  id: string;
  title_zh_hk: string;
  title_zh_hans: string;
  title_en: string;
  url: string;
  eventId: string;
}

interface MotionSupportHotlineBottomSheetProps {
  bottomSheetModalRef: React.RefObject<BottomSheetModal | null>;
  onClose: () => void;
  isVisibleHotlines?: boolean;
}

const MotionSupportHotlineBottomSheet: React.FC<
  MotionSupportHotlineBottomSheetProps
> = ({ bottomSheetModalRef, onClose, isVisibleHotlines = true }) => {
  const [expandedSections, setExpandedSections] = useState<{
    [key: string]: boolean;
  }>({
    hotlines: false,
    resources: false,
  });
  const insets = useSafeAreaInsets();
  const { language } = useLanguage();

  const _close = useCallback(() => {
    setExpandedSections({
      hotlines: false,
      resources: false,
    });
    onClose();
  }, [onClose]);

  const hotlines: HotlineItem[] = [
    {
      id: '1',
      title_zh_hk: '24小時「情緒通」支援熱線',
      title_zh_hans: '24小时「情绪通」支援热线',
      title_en: 'Emotional Connection" Support Hotline',
      phone: '18111',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_1,
    },
    {
      id: '2',
      title_zh_hk: '香港撒瑪利亞防止自殺會',
      title_zh_hans: '香港撒玛利亚防止自杀会',
      title_en: 'Hong Kong Samaritan Befrienders',
      phone: '2389 2222',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_2,
    },
    {
      id: '3',
      title_zh_hk: '撒瑪利亞會24小時多語服務',
      title_zh_hans: '撒玛利亚会24小时多语服务',
      title_en: 'Samaritan Befrienders 24-hour Multilingual Service',
      phone: '2896 0000',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_3,
    },
    {
      id: '4',
      title_zh_hk: '生命熱線',
      title_zh_hans: '生命热线',
      title_en: 'Life Line',
      phone: '2382 0000',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_4,
    },
    {
      id: '5',
      title_zh_hk: '生命熱線「青少年生命專線 Youth Link」',
      title_zh_hans: '生命热线「青少年生命专线 Youth Link」',
      title_en: 'Lifeline "Youth Link"',
      phone: '2382 0777',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_5,
    },
    {
      id: '6',
      title_zh_hk: '明愛向晴軒',
      title_zh_hans: '明爱向晴轩',
      title_en: 'MCC Salvation Army',
      phone: '18288',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_6,
    },
    {
      id: '7',
      title_zh_hk: '社會福利署熱線',
      title_zh_hans: '社会福利署热线',
      title_en: 'Social Welfare Department Hotline',
      phone: '2343 2255',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_7,
    },
    {
      id: '8',
      title_zh_hk: '東華三院芷若園',
      title_zh_hans: '东华三院芷若园',
      title_en: 'Tung Wah Group of Hospitals',
      phone: '18281',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_8,
    },
    {
      id: '9',
      title_zh_hk: '醫管局精神健康專線',
      title_zh_hans: '医管局精神健康专线',
      title_en: 'Hospital Authority Mental Health Hotline',
      phone: '2466 7350',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_9,
    },
    {
      id: '10',
      title_zh_hk: '利民會',
      title_zh_hans: '利民会',
      title_en: 'LIFE',
      phone: '3512 2626',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_10,
    },
    {
      id: '11',
      title_zh_hk: '協青社青少年服務熱線',
      title_zh_hans: '协青社青少年服务热线',
      title_en: 'Youth Services Hotline',
      phone: '9088 1023',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_11,
    },
    {
      id: '12',
      title_zh_hk: '浸信會愛羣社會服務處',
      title_zh_hans: '浸信会爱群社会服务处',
      title_en: 'Baptist Oi Kwan Social Service',
      phone: '2535 4135',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_12,
    },
    {
      id: '13',
      title_zh_hk: '香港青年協會「關心一線」',
      title_zh_hans: '香港青年协会「关心一线」',
      title_en: 'HKFYG "Caring for the Frontline"',
      phone: '2777 8899',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_13,
    },
    {
      id: '14',
      title_zh_hk: '母親的抉擇',
      title_zh_hans: '母亲的抉择',
      title_en: "mother's choice",
      phone: '2313 5678',
      eventId: MOTION_SUPPORT_IDS.HOTLINES.HOTLINE_14,
    },
  ];

  const resources: ResourceItem[] = [
    {
      id: '1',
      title_zh_hk: 'Mind Matters Academy',
      title_zh_hans: 'Mind Matters Academy',
      title_en: 'Mind Matters Academy',
      url: 'https://www.mindmatters.academy/blog',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_1,
    },
    {
      id: '2',
      title_zh_hk: 'CHILL LAB 超正常研究室',
      title_zh_hans: 'CHILL LAB 超正常研究室',
      title_en: 'CHILL LAB',
      url: 'https://www.chilllab.org.hk/%E8%B3%87%E6%96%99%E5%BA%AB/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_2,
    },
    // Remove below because the url will redirect to other page
    // {
    //   id: '3',
    //   title_zh_hk: '學而思',
    //   title_zh_hans: '学而思',
    //   title_en: '學而思',
    //   url: 'https://www.xeseducation.com.hk/',
    // },
    {
      id: '4',
      title_zh_hk: 'PressPlay Academy 官方頻道',
      title_zh_hans: 'PressPlay Academy 官方频道',
      title_en: 'PressPlay Academy Official Channel',
      url: 'https://www.pressplay.cc/project/2667A183130728C4AE30928EF3CFF4DD/about',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_4,
    },
    {
      id: '37',
      title_zh_hk: '余德淳訓練機構 Youtube',
      title_zh_hans: '余德淳训练机构 Youtube',
      title_en: 'Charles Yu Training Company Ltd. Youtube',
      url: 'https://m.youtube.com/@YuTakShun',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_37,
    },
    {
      id: '5',
      title_zh_hk: 'dayday330',
      title_zh_hans: 'dayday330',
      title_en: 'dayday330',
      url: 'https://dayday330.newlife330.hk/5-ways-to-well-being/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_5,
    },
    //     Paint Beautiful HK	畫美麗香港	画美丽香港	https://www.beautifulhk.org/
    {
      id: '6',
      title_zh_hk: '畫美麗香港',
      title_zh_hans: '画美丽香港',
      title_en: 'Paint Beautiful HK',
      url: 'https://www.beautifulhk.org/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_6,
    },

    // Plum Village, Hong Kong	香港梅村禪修中心	香港梅村禅修中心	https://www.pvfhk.org/zh/news/cat/general
    {
      id: '7',
      title_zh_hk: '香港梅村禪修中心',
      title_zh_hans: '香港梅村禅修中心',
      title_en: '香港梅村禪修中心',
      url: 'https://www.pvfhk.org/zh/news/cat/general',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_7,
    },
    {
      id: '40',
      title_zh_hk: '香港基督教輔導學院',
      title_zh_hans: '香港基督教辅导学院',
      title_en: 'Hong Kong Institute of Christian Counselors',
      url: 'https://hkicc2.edu.hk/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_40,
    },
    // Well-bChannel	活好身心靈	活好身心灵	https://www.youtube.com/@Well-bChannel/videos
    {
      id: '8',
      title_zh_hk: '活好身心靈',
      title_zh_hans: '活好身心灵',
      title_en: '活好身心靈',
      url: 'https://www.lifeichiban.org/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_8,
    },
    // Hong Kong Mindful Yoga Association	香港正念瑜伽學會	香港正念瑜伽学会	http://www.hkmindfulyoga.org/aboutmindfulyoga.htm
    {
      id: '9',
      title_zh_hk: '香港正念瑜伽學會',
      title_zh_hans: '香港正念瑜伽学会',
      title_en: 'Hong Kong Mindful Yoga Association',
      url: 'http://www.hkmindfulyoga.org/aboutmindfulyoga.htm',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_9,
    },
    // MurMuringMoon			https://murmuringmoon.com/
    {
      id: '10',
      title_zh_hk: 'MurMuringMoon',
      title_zh_hans: 'MurMuringMoon',
      title_en: 'MurMuringMoon',
      url: 'https://murmuringmoon.com/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_10,
    },
    // Limitless Reiki Academy	靈氣學院	灵气学院	https://limitlessreikiacademy.com/about
    {
      id: '11',
      title_zh_hk: '靈氣學院',
      title_zh_hans: '灵气学院',
      title_en: 'Limitless Reiki Academy',
      url: 'https://limitlessreikiacademy.com/about',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_11,
    },
    {
      id: '39',
      title_zh_hk: 'EQ在線 心靈伴讀 | 余德淳訓練機構',
      title_zh_hans: 'EQ在线 心灵伴读 | 余德淳训练机构',
      title_en: 'EQ在線 心靈伴讀 | Charles Yu Training Company Ltd.',
      url: 'https://www.cytc.com.hk/diary',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_39,
    },
    // Art Of Hopes	星之望心靈藝術中心	星之望心灵艺术中心	https://www.artofhopeshk.com/
    {
      id: '12',
      title_zh_hk: '星之望心靈藝術中心',
      title_zh_hans: '星之望心灵艺术中心',
      title_en: 'Art Of Hopes',
      url: 'https://www.artofhopeshk.com/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_12,
    },
    // Lectures on Reiki	靈氣教室	灵气教室	https://reiki.hk/zhong-xin-jian-jie
    {
      id: '13',
      title_zh_hk: '靈氣教室',
      title_zh_hans: '灵气教室',
      title_en: 'Lectures on Reiki',
      url: 'https://reiki.hk/zhong-xin-jian-jie',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_13,
    },
    // lifeoriginhk	生命原點	生命原点	https://www.lifeoriginhk.com/v_menu/v4.html
    {
      id: '14',
      title_zh_hk: '生命原點',
      title_zh_hans: '生命原点',
      title_en: 'Life Origin H.K.',
      url: 'https://www.lifeoriginhk.com/v_menu/v4.html',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_14,
    },
    {
      id: '38',
      title_zh_hk: '余德淳訓練機構',
      title_zh_hans: '余德淳训练机构',
      title_en: 'Charles Yu Training Company Ltd.',
      url: 'https://www.cytc.com.hk/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_38,
    },
    // hkastrologyclub	星舍	星舍	https://www.hkastrologyclub.hk/
    {
      id: '15',
      title_zh_hk: '星舍',
      title_zh_hans: '星舍',
      title_en: 'Hong Kong Astrology Club',
      url: 'https://www.hkastrologyclub.hk/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_15,
    },
    // newlife330	newlife330	newlife330	https://newlife330.hk/
    {
      id: '16',
      title_zh_hk: 'newlife330',
      title_zh_hans: 'newlife330',
      title_en: 'newlife330',
      url: 'https://newlife330.hk/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_16,
    },
    {
      id: '17',
      title_zh_hk: '香港醫學會',
      title_zh_hans: '香港医学会',
      title_en: 'The Hong Kong Medical Association',
      url: 'https://health.thkma.org/mentalhealth/resources',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_17,
    },
    // Hong Kong Physiotherapy Association	香港物理治療學會	香港物理治疗学会	https://www.facebook.com/HKPhysioAssoc/?locale=zh_HK
    {
      id: '18',
      title_zh_hk: '香港物理治療學會',
      title_zh_hans: '香港物理治疗学会',
      title_en: 'Hong Kong Physiotherapy Association',
      url: 'https://www.facebook.com/HKPhysioAssoc/?locale=zh_HK',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_18,
    },
    // Chinese Medicine Council of Hong Kong	香港中醫藥管理委員會	香港中医药管理委员会	https://www.cmchk.org.hk/cmp/chi/index.html#../../chi/main_index.htm
    {
      id: '19',
      title_zh_hk: '香港中醫藥管理委員會',
      title_zh_hans: '香港中医药管理委员会',
      title_en: 'Chinese Medicine Council of Hong Kong',
      url: 'https://www.cmchk.org.hk/cmp/chi/index.html#../../chi/main_index.htm',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_19,
    },
    // Hong Kong Pain and Sports Physiotherapy Centre	香港痛症骨傷物理治療中心	香港痛症骨伤物理治疗中心	https://www.hkpstherapy.com/?page_no=1&lang=0
    {
      id: '20',
      title_zh_hk: '香港痛症骨傷物理治療中心',
      title_zh_hans: '香港痛症骨伤物理治疗中心',
      title_en: 'Hong Kong Pain and Sports Physiotherapy Centre',
      url: 'https://www.hkpstherapy.com/?page_no=1&lang=0',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_20,
    },
    // Hong Kong Yoga Association	香港瑜伽協會	香港瑜伽协会	https://www.hkyogaassn.com/tc/about-us/yoga_fitness.html
    {
      id: '21',
      title_zh_hk: '香港瑜伽協會',
      title_zh_hans: '香港瑜伽协会',
      title_en: 'Hong Kong Yoga Association',
      url: 'https://www.hkyogaassn.com/tc/about-us/yoga_fitness.html',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_21,
    },
    {
      id: '23',
      title_zh_hk: '香港精神健康基金會',
      title_zh_hans: '香港精神健康基金会',
      title_en: 'Hong Kong Mental Health Foundation',
      url: 'https://hkmhf.org/%e9%97%9c%e6%96%bc%e6%88%91%e5%80%91/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_23,
    },
    // Mental Health Association of Hong Kong	香港心理衛生會	香港心理卫生会	https://www.mhahk.org.hk/
    {
      id: '24',
      title_zh_hk: '香港心理衛生會',
      title_zh_hans: '香港心理卫生会',
      title_en: 'Mental Health Association of Hong Kong',
      url: 'https://www.mhahk.org.hk/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_24,
    },
    // smilecentre	香港精神健康促進會	香港精神健康促进会	http://www.smilecentre.com.hk/
    {
      id: '25',
      title_zh_hk: '香港精神健康促進會',
      title_zh_hans: '香港精神健康促进会',
      title_en: 'Hong Kong Association for the Promotion of Mental Health',
      url: 'http://www.smilecentre.com.hk/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_25,
    },
    // Community Mental Health Association	社區精神健康促進會	社区精神健康促进会	https://hkcmha.org/
    {
      id: '26',
      title_zh_hk: '社區精神健康促進會',
      title_zh_hans: '社区精神健康促进会',
      title_en: 'Community Mental Health Association',
      url: 'https://hkcmha.org/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_26,
    },
    // New Life Psychiatric Rehabilitation Association	新生精神康復會	新生精神康复会	https://www.nlpra.org.hk/default.aspx
    {
      id: '28',
      title_zh_hk: '新生精神康復會',
      title_zh_hans: '新生精神康复会',
      title_en: 'New Life Psychiatric Rehabilitation Association',
      url: 'https://www.nlpra.org.hk/default.aspx',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_28,
    },
    // Cancer Fund	癌症基金會	癌症基金会	https://www.cancer-fund.org/
    {
      id: '29',
      title_zh_hk: '癌症基金會',
      title_zh_hans: '癌症基金会',
      title_en: 'Cancer Fund',
      url: 'https://www.cancer-fund.org/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_29,
    },
    // Mind HK	香港心聆	香港心聆	https://www.mind.org.hk/zh-hant/about-us/vision-and-mission/
    {
      id: '30',
      title_zh_hk: '香港心聆',
      title_zh_hans: '香港心聆',
      title_en: 'Mind HK',
      url: 'https://www.mind.org.hk/zh-hant/about-us/vision-and-mission/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_30,
    },
    // hk-psychotherapy.net	香港心理輔導網絡	香港心理辅导网络	https://hk-psychotherapy.net/narrative-therapy/
    {
      id: '32',
      title_zh_hk: '香港心理輔導網絡',
      title_zh_hans: '香港心理辅导网络',
      title_en: 'HK-PSYCHOTHERAPY.NET',
      url: 'https://hk-psychotherapy.net/narrative-therapy/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_32,
    },
    // Leisure and Cultural Services Department	康樂及文化事務署	康乐及文化事务署	https://www.lcsd.gov.hk/tc/
    {
      id: '33',
      title_zh_hk: '康樂及文化事務署',
      title_zh_hans: '康乐及文化事务署',
      title_en: 'Leisure and Cultural Services Department',
      url: 'https://www.lcsd.gov.hk/tc/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_33,
    },
    {
      id: '34',
      title_zh_hk: '平安五寶',
      title_zh_hans: '平安五宝',
      title_en: '平安五寶',
      url: 'https://www.fiveblessings.hk/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_34,
    },
    {
      id: '35',
      title_zh_hk: '遺善最樂',
      title_zh_hans: '遗善最乐',
      title_en: 'ForeverGift',
      url: 'https://www.forevergift.hk/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_35,
    },
    {
      id: '36',
      title_zh_hk: '一切從簡',
      title_zh_hans: '一切从简',
      title_en: '一切從簡',
      url: 'https://rip88.com/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_36,
    },
    {
      id: '37',
      title_zh_hk: '金星殯儀服務',
      title_zh_hans: '金星殡仪服务',
      title_en: 'Venus Funeral Service',
      url: 'https://venusfuneralservice.com/',
      eventId: MOTION_SUPPORT_IDS.RESOURCES.RESOURCE_41,
    },
  ];

  // handle phone call
  const handleCallPhone = (phone: string, eventId: string) => {
    const phoneUrl = `tel:${phone.replace(/\s/g, '')}`;
    Linking.canOpenURL(phoneUrl)
      .then(supported => {
        if (supported) {
          log(eventId);
          _close();
          void Linking.openURL(phoneUrl);
        } else {
          console.error('cannot open phone url');
        }
      })
      .catch(err => console.error('cannot open phone url:', err));
  };

  // handle url open
  const handleOpenUrl = (url: string, eventId: string) => {
    // const openExternalBrowser = () => {
    void Linking.canOpenURL(url)
      .then(supported => {
        if (supported) {
          log(eventId);
          _close();
          onOpenInAppBrowser(url);
        } else {
          console.error('cannot open url');
        }
      })
      .catch(err => console.error('cannot open url:', err));
    // };

    // Alert.alert('', translate('moodSupport.disclaimer'), [
    //   { text: translate('common.button.cancel'), style: 'cancel' },
    //   { text: translate('common.button.open'), onPress: openExternalBrowser },
    // ]);
  };

  // toggle expand/collapse state
  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // get visible hotlines
  const getVisibleHotlines = () => {
    return expandedSections.hotlines ? hotlines : hotlines.slice(0, 3);
  };

  // get visible resources
  const getVisibleResources = () => {
    return expandedSections.resources ? resources : resources.slice(0, 3);
  };

  // custom backdrop
  const renderBackdrop = (props: BottomSheetBackdropProps) => (
    <BottomSheetBackdrop
      {...props}
      disappearsOnIndex={-1}
      appearsOnIndex={0}
      opacity={0.5}
    />
  );

  const getTitle = useCallback(
    (item: HotlineItem | ResourceItem) => {
      switch (language) {
        case 'zh_hk':
          return item.title_zh_hk;
        case 'zh_hans':
          return item.title_zh_hans;
        case 'en':
          return item.title_en;
      }
    },
    [language],
  );

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={0}
      enableDynamicSizing={true}
      backdropComponent={renderBackdrop}
      enablePanDownToClose={true}
      onDismiss={_close}
      animationConfigs={{
        duration: 300,
      }}
      maxDynamicContentSize={Dimensions.get('window').height * 0.9}
      handleIndicatorStyle={{
        backgroundColor: 'rgba(60, 60, 67, 0.3)',
        width: 36,
        height: 4,
      }}>
      <BottomSheetScrollView>
        <View className="bg-[#F2F1F0]">
          {/* title bar */}
          {isVisibleHotlines && (
            <View className="flex-row justify-center items-center py-3 border-b border-gray-200 bg-white">
              <Text className="text-base font-base_500 text-textColors-primary">
                {translate('moodSupport.hotlineTitle')}
              </Text>
            </View>
          )}

          <View className="px-4 py-4 gap-6">
            {/* free hotline part */}
            {isVisibleHotlines && (
              <View className="gap-3">
                <Text className="text-lg font-base_500 text-textColors-primary">
                  {translate('moodSupport.freeHotline')}
                </Text>

                <View className="rounded-lg overflow-hidden shadow-md">
                  {/* hotline list */}
                  {getVisibleHotlines().map(item => (
                    <TouchableOpacity
                      key={item.id}
                      className="flex-row items-center justify-between bg-white px-4 py-3 border-b border-gray-200"
                      onPress={() => handleCallPhone(item.phone, item.eventId)}>
                      <View className="flex-1">
                        <Text className="text-base font-base_500 text-textColors-primary">
                          {getTitle(item)}
                        </Text>
                        <Text className="text-sm font-base_400 text-textColors-secondary">
                          {item.phone}
                        </Text>
                      </View>
                      <View className="w-10 h-10 rounded-full bg-[#FFE8E9] justify-center items-center">
                        <Ionicons
                          name="call"
                          size={14}
                          color={colors.primary[500]}
                        />
                      </View>
                    </TouchableOpacity>
                  ))}

                  {/* show more button */}
                  {hotlines.length > 3 && !expandedSections.hotlines && (
                    <TouchableOpacity
                      className="flex-row justify-center items-center bg-white px-4 py-3"
                      onPress={() => toggleSection('hotlines')}>
                      <Text className="text-base font-medium text-[#FF4049]">
                        {translate('moodSupport.showMore')}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
                {expandedSections.hotlines && (
                  <Image
                    source={Images.MotionSupportHotline}
                    className="h-[280px] w-[340px] my-[24px] mx-[24px]"
                  />
                )}
              </View>
            )}
            {/* body, mind, soul database part */}
            <View className="gap-3">
              <Text className="text-lg font-base_500 text-textColors-primary">
                {translate('moodSupport.resourceDatabase')}
              </Text>

              <View className="rounded-lg overflow-hidden shadow-md">
                {/* resource list */}
                {getVisibleResources().map(item => (
                  <TouchableOpacity
                    key={item.id}
                    className="flex-row items-center justify-between bg-white px-4 py-3 border-b border-gray-200"
                    onPress={() => handleOpenUrl(item.url, item.eventId)}>
                    <View className="flex-1">
                      <Text className="text-base font-base_500 text-textColors-primary">
                        {getTitle(item)}
                      </Text>
                    </View>
                    <View className="w-10 h-10 rounded-full bg-[#FFE8E9] justify-center items-center">
                      {/* <Text className="text-base text-[#FF4049]">􀉉</Text> */}

                      <Ionicons
                        name="open-outline"
                        size={18}
                        weight="light"
                        color={colors.primary[500]}
                      />
                    </View>
                  </TouchableOpacity>
                ))}

                {/* show more button */}
                {resources.length > 3 && !expandedSections.resources && (
                  <TouchableOpacity
                    className="flex-row justify-center items-center bg-white px-4 py-3"
                    onPress={() => toggleSection('resources')}>
                    <Text className="text-base font-medium text-[#FF4049]">
                      {translate('moodSupport.showMore')}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>

          {/* bottom safe area */}
          <View style={{ height: insets.bottom }} className="bg-[#F2F1F0]" />
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
};

export default MotionSupportHotlineBottomSheet;
