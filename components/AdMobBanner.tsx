/* eslint-disable */
import React from 'react';
import { ADMOB_CONFIG } from '@/lib/advertisement/admob';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { BannerAdProps } from 'react-native-google-mobile-ads';
import { View } from 'react-native';
import {
  adService,
  ConditionalBannerAdProps,
} from '@/lib/advertisement/adService';

export const AdMobBannerView = function (
  props: Omit<BannerAdProps, 'unitId' | 'size'>,
) {
  return (
    <BannerAd
      unitId={ADMOB_CONFIG.bannerId}
      size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
      onAdFailedToLoad={error =>
        console.error('[Error] AdMobBannerView :', error)
      }
      {...props}
    />
  );
};

export const ConditionalAdMobBannerView = function (
  props: ConditionalBannerAdProps,
) {
  const { forceShow, ...restProps } = props;

  const shouldShow = forceShow || adService.shouldShowBannerAd();

  if (!shouldShow) {
    return <View style={{ height: 0 }} />;
  }
  return (
    <BannerAd
      unitId={ADMOB_CONFIG.bannerId}
      size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
      onAdFailedToLoad={error => console.error('Error Banner:', error)}
      {...restProps}
    />
  );
};
