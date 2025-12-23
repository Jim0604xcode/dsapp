import React from 'react';
import { Text, View } from '@/components/ui';
import styles from '@/constants/cssBase';
import SkeletonLoading from '@/components/SkeletonLoading/SkeletonLoading';
import HyperLinkDetect from '../HyperLinkDetect';
interface FAQItem {
  k?: string;
  question: string;
  answer: string | boolean | { description: string }[];
}
const WhiteData: React.FC<{
  isLoading: boolean;
  wd: FAQItem[];
}> = ({ isLoading, wd }) => {
  return (
    <>
      {/* 白色底色數據 */}
      {isLoading && (
        <View className="rounded-[8px] mt-[12px]">
          {[1, 2, 3].map(i => (
            <SkeletonLoading key={i} isPostCard />
          ))}
        </View>
      )}

      {!isLoading && (
        <View
          className="rounded-[8px] mt-[12px]"
          style={[styles.bg_s, { marginBottom: 30 }]}>
          {wd.map((item, index) => (
            <View key={index} className="border-b-2 border-textColors-border">
              <View className="px-[16px] py-[12px]">
                {index === 0 || index === wd.length - 1 ? (
                  <>
                    {/* 顯示在右邊 */}
                    <View className="flex-row justify-between items-center">
                      <Text
                        className="font-base_500 text-base"
                        style={styles.tx_p}>
                        {item.question}
                      </Text>
                      <HyperLinkDetect
                        content={
                          <Text
                            className="font-base_400 text-base"
                            style={styles.tx_p}>
                            {item.answer as string}
                          </Text>
                        }
                        selectable={true}
                      />
                    </View>
                  </>
                ) : (
                  <>
                    {/* 否則顯示在下方 */}
                    <Text
                      className="font-base_500 text-base"
                      style={styles.tx_p}>
                      {item.question}
                    </Text>
                    <View>
                      <HyperLinkDetect
                        content={
                          <Text
                            className="font-base_400 text-base"
                            style={styles.tx_p}>
                            {item.answer as string}
                          </Text>
                        }
                        selectable={true}
                      />
                    </View>
                  </>
                )}
              </View>
            </View>
          ))}
        </View>
      )}
    </>
  );
};

export default React.memo(WhiteData);
