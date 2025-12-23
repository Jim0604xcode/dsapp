import React from 'react';
import { Button, colors, SafeAreaView, Text, View } from '@/components/ui';
import { SvgImages } from '@/assets/images';
import { BackgroundLinear } from '../ui/BackgroundLinear';
import { translate } from '@/lib';
import { useLanguageSelector } from '@/hooks/useLanguageSelector';
import Video from 'react-native-video';
import { log } from '@/analysis/analytics';
import { INDEX_IDS } from '@/constants/buttonId';

interface SplashProps {
  isLoading?: boolean;
  login?: () => void | Promise<void>;
  onPressStartToUse?: () => void | Promise<void>;
}

function EarthIcon() {
  return <SvgImages.Earth fill={colors.white} width={12} height={12} />;
}

function ArrowDownIcon() {
  return <SvgImages.ArrowDown fill={colors.white} width={12} height={12} />;
}

export default function Splash({
  isLoading = false,
  login,
  onPressStartToUse,
}: SplashProps) {
  const { language, showLanguageSelector } = useLanguageSelector();

  const handlePressStartToUse = () => {
    log(INDEX_IDS.START_TO_USE);
    if (onPressStartToUse) {
      void onPressStartToUse();
    } else if (login) {
      void login();
    }
  };

  const _showLanguageSelector = () => {
    log(INDEX_IDS.CHANGE_LANGUAGE);
    showLanguageSelector();
  };

  return (
    <BackgroundLinear>
      <View className="flex-1 items-center justify-between">
        <View className="flex-1 items-center justify-center mt-[170px]">
          <View className="rounded-full size-[241px] justify-center items-center overflow-hidden bg-[#DF2F24]">
            <Video
              // eslint-disable-next-line
              source={require('@/assets/video/splashIcon.mp4')}
              style={{
                width: 190,
                height: 190,
                opacity: 0.9,
              }}
              resizeMode="contain"
              paused={false}
              repeat={true}
              muted={true}
            />
          </View>
        </View>

        <View className="items-center">
          <Text
            className={`font-bold_700 text-center text-white px-4 ${
              language === 'en' ? 'text-xl' : 'text-2xl'
            }`}
            tx="splash.message"
            style={{
              textShadowColor: 'rgba(0, 0, 0, 0.25)',
              textShadowOffset: { width: 0, height: 4 },
              textShadowRadius: 4,
            }}
          />
        </View>
        <SafeAreaView className="w-full pb-6">
          <Button
            loading={isLoading}
            className="mx-[16px] mb-[25px]"
            label={translate('splash.start_button')}
            onPress={handlePressStartToUse}
            disabled={isLoading}
            size="lg"
            variant="secondary"
          />
          <Button
            leftIcon={EarthIcon()}
            rightIcon={ArrowDownIcon()}
            className=""
            size="contentOnly"
            label={translate(`common.language.${language || 'zh_hk'}`)}
            onPress={_showLanguageSelector}
            variant="outline"
            fullWidth={false} // Add this line
          />
        </SafeAreaView>
      </View>
    </BackgroundLinear>
  );
}
