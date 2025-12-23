module.exports = ({ config }) => {
  const IS_PROD = process.env.EXPO_PUBLIC_APP_ENV === 'production';

  const getUniqueIdentifier = () => {
    if (IS_PROD) {
      return 'com.deepsoul.app.ai';
    }
    return `com.deepsoul.app.${process.env.EXPO_PUBLIC_APP_ENV}`;
  };
  const getAppName = () => {
    if (IS_PROD) {
      return 'Deep Soul';
    }
    return 'Deep Soul-' + process.env.EXPO_PUBLIC_APP_ENV;
  };

  const getVersionNumber = () => {
    return '1.11.0';
  };

  const getBuildNumber = () => {
    return 1765174623;
  };

  return {
    ...config,
    version: getVersionNumber(),
    name: getAppName(),
    scheme: 'deepsoul',
    slug: 'deepsoul',
    owner: 'deepsoul',
    orientation: 'portrait',
    newArchEnabled: true,
    userInterfaceStyle: 'light',

    ios: {
      icon: './assets/images/icon-ios.png',
      ...config.ios,
      bundleIdentifier: getUniqueIdentifier(),
      buildNumber: getBuildNumber().toString(),
      version: getVersionNumber(),
      supportsTablet: true,
      associatedDomains: ['applinks:deepsoulai.onelink.me'],
      googleServicesFile: `./firebase/${process.env.EXPO_PUBLIC_APP_ENV}/GoogleService-Info.plist`,
      supportsTablet: true,
      infoPlist: {
        LSRequiresIPhoneOS: true,
        CFBundleAllowMixedLocalizations: true,
        ITSAppUsesNonExemptEncryption: false,
        LSApplicationQueriesSchemes: ['tel', 'telprompt', 'https', 'http'],
      },
    },
    locales: {
      en: './languages/en.json',
      'zh-Hans': './languages/zh-Hans.json',
      'zh-Hant': './languages/zh-Hant.json',
    },
    android: {
      icon: './assets/images/icon-android.png',
      ...config.android,
      allowBackup: false,
      package: getUniqueIdentifier(),
      version: getVersionNumber(),
      versionCode: parseInt(getBuildNumber()),
      adaptiveIcon: {
        ...config.android?.adaptiveIcon,
        backgroundColor: '#E0383F',
      },
      permissions: [
        'android.permission.RECORD_AUDIO',
        'android.permission.RECORD_AUDIO',
        'android.permission.USE_BIOMETRIC',
        'android.permission.USE_FINGERPRINT',
        'android.permission.CAMERA',
        'android.permission.CALL_PHONE',
        // 'android.permission.READ_PHONE_STATE',
      ],
      googleServicesFile: `./firebase/${process.env.EXPO_PUBLIC_APP_ENV}/google-services.json`,
    },

    plugins: [
      [
        'expo-splash-screen',
        {
          enableFullScreenImage_legacy: true,
          backgroundColor: '#E0383F',
          android: {
            image: './assets/images/icon-ios.png',
          },
          ios: {
            image: './assets/images/native-splash-bg.png',
          },
          resizeMode: 'contain',
          imageWidth: 200,
        },
      ],
      [
        'expo-video',
        {
          supportsPictureInPicture: false,
        },
      ],
      [
        'expo-image-picker',
        {
          photosPermission:
            'The app accesses your photos to let you share them with your friends.',
        },
      ],
      './plugins/withAppFlyerFixManifest.js',
      [
        'react-native-appsflyer',
        {
          shouldUseStrictMode: true,
        },
      ],
      [
        'expo-contacts',
        {
          contactsPermission: 'Allow $(PRODUCT_NAME) to access your contacts.',
        },
      ],
      ['./plugins/withAuthgearManifest'],
      [
        'react-native-google-mobile-ads',
        {
          androidAppId: process.env.EXPO_PUBLIC_ADMOB_APP_ID_AOS,
          iosAppId: process.env.EXPO_PUBLIC_ADMOB_APP_ID_IOS,
          userTrackingUsageDescription:
            'This identifier will be used to deliver personalized ads to you.',
        },
      ],
      '@react-native-firebase/app',
      '@react-native-firebase/crashlytics',
      [
        'expo-build-properties',
        {
          ios: {
            useFrameworks: 'static',
          },
          android: {
            enableProguardInReleaseBuilds: true,
            useLegacyPackaging: true,
            packagingOptions: {
              exclude: ['lib/x86_64/libandroidlame.so'],
            },
          },
        },
      ],
      'react-native-compressor',
      [
        'react-native-permissions',
        {
          iosPermissions: ['AppTrackingTransparency'],
        },
      ],
      [
        'react-native-fbsdk-next',
        {
          appID: '1464669924877561',
          clientToken: '76be645d6917342c1bc00bdc91aefd6b',
          displayName: 'DeepSoulAI',
          scheme: `fb1464669924877561`,
          advertiserIDCollectionEnabled: true,
          autoLogAppEventsEnabled: true,
          isAutoInitEnabled: true,
          iosUserTrackingPermission:
            'This identifier will be used to deliver personalized ads to you.',
        },
      ],
    ],

    extra: {
      router: {
        origin: false,
      },
      eas: {
        projectId: 'f6059a77-b653-4600-9170-e0fb4b3a8c8f',
      },
    },
  };
};
