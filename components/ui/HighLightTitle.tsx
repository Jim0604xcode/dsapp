import React from 'react';
import { Text, View } from '@/components/ui';
import styles from '@/constants/cssBase';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/components/ui';
import { log } from '@/analysis/analytics';
import { onOpenInAppBrowser } from '@/utils/webViewUtil';
import FadeAnimatedText from '../FadeAnimatedText';
const HighLightTitle: React.FC<{
  caption: string;
  learnMore?: string;
  href?: string;
  hrefName?: string;
  eventId?: string;
}> = ({ caption, learnMore, href, hrefName, eventId }) => {
  return (
    <>
      <LinearGradient
        colors={[colors.bgLGLeft, colors.bgLGRight]}
        style={{
          borderRadius: 6,
          marginTop: 5,
          paddingTop: 2,
          paddingBottom: 2,
          paddingStart: 6,
          paddingEnd: 6,
        }}>
        <Text className="font-base_500 text-sm" style={styles.tx_s}>
          {caption + ' '}
        </Text>
        {href && hrefName && (
          <View className="flex-row items-baseline">
            <Text className="font-base_500 text-sm" style={styles.tx_s}>
              {learnMore}
            </Text>

            <FadeAnimatedText
              content={
                <Text
                  onPress={() => {
                    if (eventId) {
                      log(eventId);
                    }
                    if (href) {
                      onOpenInAppBrowser(href);
                    }
                  }}
                  style={styles.tx_error}
                  className="font-base_500 text-lg">
                  {hrefName}
                </Text>
              }
            />
          </View>
        )}
      </LinearGradient>
    </>
  );
};

export default React.memo(HighLightTitle);
