import React, { useCallback, useEffect, useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { colors, Text, TouchableOpacity_ } from '@/components/ui';
import { AntDesign, FontAwesome6 } from '@expo/vector-icons';
import { SvgImages } from '@/assets/images';
import { sayToYouTypeMapping } from '@/viewModels/saytoyou/types';
// import { ConditionalAdMobBannerView } from '@/components/AdMobBanner';
import { translate, TxKeyPath } from '@/lib';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { PostType } from '@/viewModels/createpost/type';
import DraftNotificationBar from '@/components/PostCreate/Draf/DraftNotificationBar';
import { log } from '@/analysis/analytics';

interface OptionItem {
  id: string;
  label: string;
  eventId: string;
}

const SayToYou: React.FC = () => {
  const { deaduserID } = useLocalSearchParams();
  const { language } = useLanguage();

  const navigation = useNavigation();
  const router = useRouter();
  const [options, setOptions] = useState<OptionItem[]>([]);

  const getLabel = useCallback((id: string): string => {
    return translate(`sayToYou.type.${id}.label` as TxKeyPath);
  }, []);
  useEffect(() => {
    setOptions(
      Object.entries(sayToYouTypeMapping).map(([id, value]) => ({
        id,
        label: getLabel(id),
        eventId: value.eventId,
      })),
    );
  }, [setOptions, language, getLabel]);

  const setNavigationOption = useCallback(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          title={translate('sayToYou.header')}
          subtitle={translate('sayToYou.subtitle')}
          titleAlignment="left"
          showBackButton={false}
          leftComponents={[
            <TouchableOpacity_
              key="backButton"
              onPress={() => router.back()}
              className="mx-[16px]">
              <AntDesign name="close" size={30} color={colors.primary[500]} />
            </TouchableOpacity_>,
            <SvgImages.MessageIcon key="messageIcon" />,
          ]}
        />
      ),
    });
  }, [navigation, router]);

  useEffect(() => {
    setNavigationOption();
  }, [setNavigationOption]);

  const handleOptionSelect = (option: OptionItem) => {
    router.push({
      pathname: '/sayToYouList',
      params: { type: option.id, deaduserID },
    });
  };

  const _handleOptionPress = (option: OptionItem) => {
    log(option.eventId);
    handleOptionSelect(option);
  };

  return (
    <View className="flex-1 bg-[#F2F1F0]">
      {!deaduserID && <DraftNotificationBar postType={[PostType.SAY_TO_YOU]} />}
      <View className="m-[16px]">
        <View className="bg-white rounded-lg overflow-hidden shadow-[0px_4px_8px_rgba(0,0,0,0.08)]">
          {options.map((option, index) => (
            <TouchableOpacity
              key={option.id}
              className={`flex-row items-center justify-between py-3 px-4 ${
                index < options.length - 1
                  ? 'border-b border-[rgba(0,0,0,0.12)]'
                  : ''
              }`}
              onPress={() => _handleOptionPress(option)}>
              <Text className="text-base font-medium text-[rgba(0,0,0,0.84)]">
                {option.label}
              </Text>
              <FontAwesome6 name="chevron-right" size={16} color="#B8B1AF" />
            </TouchableOpacity>
          ))}
        </View>
      </View>
      {/* <View className="absolute left-0 right-0 bottom-0">
        <ConditionalAdMobBannerView />
      </View> */}
    </View>
  );
};

export default SayToYou;
