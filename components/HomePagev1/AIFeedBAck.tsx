import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Text } from '@/components/ui';
import { Images, SvgImages } from '@/assets/images';
import { BackgroundLinear } from '../ui/BackgroundLinear';
import { router } from 'expo-router';
import SCREENS from '@/constants/screens';
import { TouchableOpacity_ } from '../ui';
import { LifeFeedbackData } from '@/api/home/types';
import { getFeedbackMessage } from '@/utils/feedback';
import { useTranslation } from 'react-i18next';
import { Language } from '@/lib/i18n/resources';
import SkeletonLoading from '../SkeletonLoading/SkeletonLoading';
import { translate } from '@/lib';
import { log } from '@/analysis/analytics';
import { MAIN_IDS } from '@/constants/buttonId/main';

interface AIFeedBAckProps {
  lifeFeedbackData?: LifeFeedbackData | null;
  isLoading?: boolean;
  isSupportTheme?: boolean;
  supportThemeText?: string;
}
const AIFeedBAck: React.FC<AIFeedBAckProps> = ({
  lifeFeedbackData,
  isLoading,
  isSupportTheme,
  supportThemeText,
}) => {
  const { i18n } = useTranslation();
  const lang = i18n.language as Language;
  const aiFeedBackText = getFeedbackMessage(
    lifeFeedbackData?.average_mood_of_month ?? 0,
    lang,
  );

  const onPress = () => {
    log(MAIN_IDS.NAV_MY_LIFE_CHART);
    router.navigate(SCREENS.LIFE_CHART);
  };

  if (isSupportTheme && supportThemeText) {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'center',
          backgroundColor: 'white',
          borderRadius: 12,
          paddingHorizontal: 12,
          paddingVertical: 6,
        }}>
        <Image
          source={Images.AppLogo}
          style={[styles.logo, { marginRight: 6 }]}
          resizeMode="cover"
        />
        <Text style={{ fontSize: 14, color: '#888' }}>{supportThemeText}</Text>
      </View>
    );
  }
  const renderFeedbackText = () => {
    return (
      <View className="flex-row mr-10">
        {isLoading ? (
          <SkeletonLoading isOnlyText />
        ) : (
          <Text className="text-sm font-base_500  text-textColors-secondary">
            {aiFeedBackText}
          </Text>
        )}
      </View>
    );
  };
  return (
    <TouchableOpacity_ onPress={onPress} style={styles.container}>
      <View style={styles.header}>
        <Text className="text-base font-base_500 text-textColors-primary">
          {translate('home.aiFeedback.header')}
        </Text>
        <SvgImages.LifeChartDemo width={60} height={25.4} />
      </View>
      <BackgroundLinear
        style={styles.personalCommentContainer}
        theme="SOFT_PINK_BLUE"
        end={{ x: 1, y: 0 }}>
        <Image source={Images.AppLogo} style={styles.logo} resizeMode="cover" />
        {renderFeedbackText()}
      </BackgroundLinear>
    </TouchableOpacity_>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
    marginBottom: 12,
    marginHorizontal: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: 'rgba(0,0,0,0.04)',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    shadowOpacity: 1,
    elevation: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  personalCommentContainer: {
    marginTop: 16,
    borderRadius: 8,
    paddingHorizontal: 8,
    gap: 8,
    paddingVertical: 4,
    flexDirection: 'row',
  },
  logo: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 4,
  },
});

export default AIFeedBAck;
