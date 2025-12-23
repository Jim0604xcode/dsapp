// export type definitions
export type { AppConfigResponse } from './appConfigTypes';

// export services and hooks
export { useAppConfig, APP_CONFIG_QUERY_KEY } from './appConfigServices';

// export oss config example (direct JSON format)
export {
  normalOSSConfig,
  forceUpgradeOSSConfig,
  maintenanceOSSConfig,
} from './ossConfigExample';
