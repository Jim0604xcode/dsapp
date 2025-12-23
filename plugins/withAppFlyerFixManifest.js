// withAppFlyerFixManifest.js
const { withAndroidManifest } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withAppFlyerFixManifest(config) {
  return withAndroidManifest(config, async config => {
    const androidManifest = config.modResults;
    const manifest = androidManifest.manifest;
    // Ensure xmlns:tools is present in the <manifest> tag
    if (!manifest.$['xmlns:tools']) {
      manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    }

    const application = manifest.application[0];

    // Add tools:replace attribute for dataExtractionRules and fullBackupContent
    const MMKV_FIX = 'android:allowBackup, '; // Add android:allowBackup (required for react-native-mmkv) to avoid manifest merger issues
    application['$']['tools:replace'] =
      MMKV_FIX+'android:dataExtractionRules, android:fullBackupContent';
      
    // Set dataExtractionRules and fullBackupContent as attributes within <application>
    application['$']['android:dataExtractionRules'] =
      '@xml/secure_store_data_extraction_rules';
    application['$']['android:fullBackupContent'] =
      '@xml/secure_store_backup_rules';

    // Create the XML files in the Android project during prebuild
    const androidProjectPath = config.modRequest.projectRoot;
    const xmlDir = path.join(
      androidProjectPath,
      'android',
      'app',
      'src',
      'main',
      'res',
      'xml',
    );

    // Ensure the xml directory exists
    if (!fs.existsSync(xmlDir)) {
      fs.mkdirSync(xmlDir, { recursive: true });
    }

    // Create secure_store_data_extraction_rules.xml
    const dataExtractionRules = `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
  <cloud-backup>
    <exclude domain="sharedpref" path="SecureStore"/>
    <exclude domain="database" path="SecureStore"/>
    <exclude domain="file" path=".SecureStore"/>
  </cloud-backup>
  <device-transfer>
    <exclude domain="sharedpref" path="SecureStore"/>
    <exclude domain="database" path="SecureStore"/>
    <exclude domain="file" path=".SecureStore"/>
  </device-transfer>
</data-extraction-rules>
`;
    const backupRules = `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
  <exclude domain="sharedpref" path="SecureStore"/>
  <exclude domain="database" path="SecureStore"/>
  <exclude domain="file" path=".SecureStore"/>
</full-backup-content>
`;
    // Write the XML files
    fs.writeFileSync(
      path.join(xmlDir, 'secure_store_data_extraction_rules.xml'),
      dataExtractionRules,
    );

    fs.writeFileSync(
      path.join(xmlDir, 'secure_store_backup_rules.xml'),
      backupRules,
    );

    return config;
  });
};
