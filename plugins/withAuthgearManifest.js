/* eslint-disable */
// @ts-check
const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withAuthgearManifest(config) {
  return withAndroidManifest(config, async config => {
    const manifestRoot = config.modResults.manifest;
    const mainApplication = manifestRoot.application[0];

    // 添加 <queries> custom tabs intent
    const queries = manifestRoot.queries || [];
    const hasCustomTabs = queries.some(
      q =>
        q.intent &&
        q.intent.some(
          i =>
            i.action &&
            i.action.some(
              a =>
                a.$['android:name'] ===
                'android.support.customtabs.action.CustomTabsService',
            ),
        ),
    );
    if (!hasCustomTabs) {
      manifestRoot.queries = [
        ...queries,
        {
          intent: [
            {
              action: [
                {
                  $: {
                    'android:name':
                      'android.support.customtabs.action.CustomTabsService',
                  },
                },
              ],
            },
          ],
        },
      ];
    }

    // 添加 activity
    const exists = (mainApplication.activity || []).some(
      act =>
        act.$['android:name'] ===
        'com.authgear.reactnative.OAuthRedirectActivity',
    );
    if (!exists) {
      mainApplication.activity = [
        ...(mainApplication.activity || []),
        {
          $: {
            'android:name': 'com.authgear.reactnative.OAuthRedirectActivity',
            'android:exported': 'true',
            'android:launchMode': 'singleTask',
          },
          'intent-filter': [
            {
              action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
              category: [
                { $: { 'android:name': 'android.intent.category.DEFAULT' } },
                { $: { 'android:name': 'android.intent.category.BROWSABLE' } },
              ],
              data: [
                {
                  $: {
                    'android:scheme':
                      'authgear.' + process.env.EXPO_PUBLIC_BUNDLE_ID,
                    'android:host': 'authgear',
                    'android:pathPrefix': '/verify',
                  },
                },
              ],
            },
          ],
        },
      ];
    }
    return config;
  });
};
