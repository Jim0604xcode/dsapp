import { AppConfigResponse } from './appConfigTypes';

// match the config structure of appConfig.json
// this is the JSON format directly downloaded from OSS, no API response wrapping

// normal case - current version meets the minimum requirement, no force upgrade
export const normalOSSConfig: AppConfigResponse = {
  force_upgrade: {
    min_version: '1.0.0', // minimum version requirement
    latest_version: '1.2.0',
    upgrade_message: {
      zh_hk: '發現新版本，建議您更新以獲得更好的體驗',
      zh_hans: '发现新版本，建议您更新以获得更好的体验',
      en: 'New version available. We recommend updating for a better experience',
    },
  },
  maintenance: {
    is_under_maintenance: false,
    maintenance_message: {
      zh_hk: '系統維護中，請稍後再試',
      zh_hans: '系统维护中，请稍后再试',
      en: 'System under maintenance, please try again later',
    },
  },
  app_store_links: {
    ios: {
      store_url: 'https://apps.apple.com/app/deepsoul/id6746429773',
      app_id: '6746429773',
    },
    android: {
      store_url:
        'https://play.google.com/store/apps/details?id=com.deepsoul.app',
      package_name: 'com.deepsoul.app',
    },
  },
  features: {},
  updated_at: '2024-01-15T10:30:00.000Z',
};

// force upgrade case - increase minimum version requirement
export const forceUpgradeOSSConfig: AppConfigResponse = {
  force_upgrade: {
    min_version: '1.1.0', // increase minimum version requirement, below this version will force upgrade
    latest_version: '1.2.0',
    upgrade_message: {
      zh_hk: '為了您的賬戶安全和更好的使用體驗，請立即更新到最新版本',
      zh_hans: '为了您的账户安全和更好的使用体验，请立即更新到最新版本',
      en: 'For your account security and better experience, please update to the latest version immediately',
    },
  },
  maintenance: {
    is_under_maintenance: false,
    maintenance_message: {
      zh_hk: '系統維護中，請稍後再試',
      zh_hans: '系统维护中，请稍后再试',
      en: 'System under maintenance, please try again later',
    },
  },
  app_store_links: {
    ios: {
      store_url: 'https://apps.apple.com/app/deepsoul/id6746429773',
      app_id: '6746429773',
    },
    android: {
      store_url:
        'https://play.google.com/store/apps/details?id=com.deepsoul.app',
      package_name: 'com.deepsoul.app',
    },
  },
  features: {
    enable_emergency_notice: true,
  },
  updated_at: '2024-01-15T14:45:00.000Z',
};

// maintenance case
export const maintenanceOSSConfig: AppConfigResponse = {
  force_upgrade: {
    min_version: '1.0.0',
    latest_version: '1.2.0',
    upgrade_message: {
      zh_hk: '發現新版本，建議您更新以獲得更好的體驗',
      zh_hans: '发现新版本，建议您更新以获得更好的体验',
      en: 'New version available. We recommend updating for a better experience',
    },
  },
  maintenance: {
    is_under_maintenance: true,
    start_time: '2024-01-15T02:00:00.000Z',
    end_time: '2024-01-15T06:00:00.000Z',
    maintenance_message: {
      zh_hk:
        '系統正在進行定期維護，預計於早上6點完成。維護期間部分功能可能無法使用，感謝您的耐心等待',
      zh_hans:
        '系统正在进行定期维护，预计于早上6点完成。维护期间部分功能可能无法使用，感谢您的耐心等待',
      en: 'System is under scheduled maintenance, expected to complete at 6:00 AM. Some features may be unavailable during maintenance. Thank you for your patience',
    },
  },
  app_store_links: {
    ios: {
      store_url: 'https://apps.apple.com/app/deepsoul/id6746429773',
      app_id: '6746429773',
    },
    android: {
      store_url:
        'https://play.google.com/store/apps/details?id=com.deepsoul.app',
      package_name: 'com.deepsoul.app',
    },
  },
  features: {
    enable_maintenance_mode: true,
  },
  updated_at: '2024-01-15T02:00:00.000Z',
};
