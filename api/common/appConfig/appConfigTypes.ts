export interface AppConfigResponse {
  // force upgrade version
  force_upgrade: {
    // minimum supported version (below this version will force upgrade)
    min_version: string;
    // current latest version
    latest_version: string;
    // upgrade message
    upgrade_message: {
      zh_hk: string;
      zh_hans: string;
      en: string;
    };
  };

  // maintenance status
  maintenance: {
    // whether in maintenance
    is_under_maintenance: boolean;
    // maintenance start time
    start_time?: string;
    // maintenance end time (expected)
    end_time?: string;
    // maintenance message
    maintenance_message: {
      zh_hk: string;
      zh_hans: string;
      en: string;
    };
  };

  // app store links
  app_store_links: {
    ios: {
      // App Store link
      store_url: string;
      // app id
      app_id: string;
    };
    android: {
      // Google Play link
      store_url: string;
      // package name
      package_name: string;
    };
  };

  // other configs
  features: {
    // feature switch
    [key: string]: boolean;
  };

  // config updated time
  updated_at: string;
}
