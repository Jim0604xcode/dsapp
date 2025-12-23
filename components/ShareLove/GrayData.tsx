import React from 'react';
import { Text, View } from '@/components/ui';
import { TouchableOpacity } from 'react-native';
import styles from '@/constants/cssBase';
import { LEGACY_IDS } from '@/constants/buttonId/lifePlanning/legacy';
import { log } from '@/analysis/analytics';
import { onOpenInAppBrowser } from '@/utils/webViewUtil';
import FadeAnimatedText from '../FadeAnimatedText';

interface FAQItem {
  k?: string;
  question: string;
  answer: string | boolean | { description: string }[];
}
const GrayData: React.FC<{
  grayData: FAQItem[];
  faq_question: string;
  faq_href: string;
  faq_answer: string;
}> = ({ grayData, faq_question, faq_href, faq_answer }) => {
  return (
    <>
      {/* 灰色底色數據 */}
      {grayData.map((item, index) => (
        <View key={index} style={styles.bg_p}>
          <View className="mt-[10px]">
            {index === 0 ? (
              <Text className="font-base_500 text-lg" style={styles.tx_p}>
                {item.question}
              </Text>
            ) : (
              <Text className="font-base_500 text-sm" style={styles.tx_s}>
                {item.question}
              </Text>
            )}

            {typeof item.answer === 'string' ? (
              <Text className="font-base_500 text-sm" style={styles.tx_s}>
                {item.answer}
              </Text>
            ) : (
              Array.isArray(item.answer) &&
              item.answer.map((subItem, subIndex) => (
                <Text key={subIndex}>
                  <Text className="font-base_500 text-sm" style={styles.tx_s}>
                    {subIndex + 1 + '.  '}
                  </Text>

                  <Text className="font-base_500 text-sm" style={styles.tx_s}>
                    {subItem.description}
                  </Text>
                </Text>
              ))
            )}
          </View>
        </View>
      ))}

      <View className="mt-[10px]">
        <View className="flex-row items-center flex-wrap w-100">
          <Text className="text-sm font-base_500 text-textColors-secondary">
            {faq_question}
          </Text>
          <TouchableOpacity
            onPress={() => {
              log(LEGACY_IDS.ENACT_TESTAMENT.KNOW_MORE);
              onOpenInAppBrowser(faq_href);
            }}>
            <FadeAnimatedText
              content={
                <Text style={styles.tx_error} className="text-lg">
                  {faq_answer}
                </Text>
              }
            />

            {/* <Text style={styles.tx_error} className='text-lg'>{faq_answer}</Text> */}
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
};

export default React.memo(GrayData);
