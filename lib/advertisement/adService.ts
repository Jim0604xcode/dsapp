import { BannerAdProps } from 'react-native-google-mobile-ads';

export enum AdDisplayType {
  ALWAYS_SHOW = 'always_show',
  RANDOM_SHOW = 'random_show',
}

export interface AdControlConfig {
  enabled: boolean;
  bannerAdType: AdDisplayType;
  interstitialAdType: AdDisplayType;
  randomShowProbability: number;
  interstitialMinInterval: number;
}

const DEFAULT_AD_CONFIG: AdControlConfig = {
  enabled: true,
  bannerAdType: AdDisplayType.ALWAYS_SHOW,
  interstitialAdType: AdDisplayType.RANDOM_SHOW,
  randomShowProbability: 0.5, // 50%
  interstitialMinInterval: 300000, // 5 minutes
};

class AdService {
  private config: AdControlConfig = DEFAULT_AD_CONFIG;

  setConfig(config: Partial<AdControlConfig>) {
    this.config = { ...this.config, ...config };
  }

  getConfig(): AdControlConfig {
    return { ...this.config };
  }

  private shouldShowAd(type: AdDisplayType): boolean {
    if (!this.config.enabled) return false;

    switch (type) {
      case AdDisplayType.ALWAYS_SHOW:
        return true;
      case AdDisplayType.RANDOM_SHOW:
        return Math.random() < this.config.randomShowProbability;
      default:
        return false;
    }
  }

  shouldShowBannerAd(): boolean {
    return this.shouldShowAd(this.config.bannerAdType);
  }
}

export const adService = new AdService();

export interface ConditionalBannerAdProps
  extends Omit<BannerAdProps, 'unitId' | 'size'> {
  forceShow?: boolean;
}
