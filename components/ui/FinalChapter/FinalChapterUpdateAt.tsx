import React from 'react';
import { Text, View } from '@/components/ui';
import styles from '@/constants/cssBase';
const FinalChapterUpdateAt: React.FC<{ placeHolder: string }> = ({
  placeHolder,
}) => {
  return (
    <>
      <View className="w-[100%] mt-[12px]">
        <Text className="font-base_500 text-sm" style={styles.tx_s}>
          {placeHolder}
        </Text>
      </View>
    </>
  );
};

export default React.memo(FinalChapterUpdateAt);
