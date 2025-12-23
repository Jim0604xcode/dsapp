import React from 'react';
import { Text, View } from '@/components/ui';
import { colors } from '@/components/ui';
import Entypo from '@expo/vector-icons/Entypo';
import {
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from '@/components/ui/Image'; // 使用 expo-image 替代原生 Image
import { Item } from '@/utils/favoriteHeadShot';
import styles from '@/constants/cssBase';
import { translate } from '@/lib';
import { getStorageLanguage } from '@/lib/storage';
import { log } from '@/analysis/analytics';
import { LIFE_SUMMARY_IDS } from '@/constants/buttonId/lifePlanning/lifeSummary';
const { width } = Dimensions.get('window');
const imageSize = (width - 130) / 3; // 每行顯示 3 張圖片，減去邊距
const language = getStorageLanguage();

const FavoriteHeadshotListItem: React.FC<{
  item: Item[];
  index: number;
  range: string;
  pid: number;
  readOnly: boolean;
  isExpanded: boolean;
  isLocked: boolean;
  userAgo: number;
  openOptionsBottomSheet?: () => void;
  cbSetItemAndPID?: (item: Item, id: number) => void;
  handleOpenBottomSheet?: (ago: number, picture: string, id: number) => void;
  toggleExpand: (index: number) => void;
  openFullScreen: (imageUri: string) => void;
  handleSetMode?: (n: number) => void;
}> = ({
  item,
  index,
  range,
  pid,
  readOnly,
  isExpanded,
  isLocked,
  userAgo,
  openOptionsBottomSheet,
  cbSetItemAndPID,
  handleOpenBottomSheet,
  toggleExpand,
  openFullScreen,
  handleSetMode,
}) => {
  return (
    <View
      className="shadow-sm p-[12px] rounded-[12px] gap-[12px] mb-[24px]"
      style={{ backgroundColor: colors.white }}>
      {/* 年齡段標題 */}

      {isLocked ? (
        <TouchableOpacity
          className="flex-row justify-between items-center py-[10px]"
          onPress={() => {}}>
          <Text className="font-base_500 text-lg" style={styles.tx_p}>
            {range}
          </Text>
          <Ionicons name="lock-closed" size={24} color={colors.grey[500]} />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          className="flex-row justify-between items-center py-[10px]"
          onPress={() => toggleExpand(index)}>
          <Text className="font-base_500 text-lg" style={styles.tx_p}>
            {range}
          </Text>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={24}
            color={colors.grey[500]}
          />
        </TouchableOpacity>
      )}

      {/* 圖片列表，只有展開時顯示 */}
      {isExpanded && !isLocked && (
        <View
          className="flex-row flex-wrap justify-start rounded-[12px] gap-[12px] shadow-sm"
          style={{
            backgroundColor:
              Platform.OS === 'android' ? colors.white : 'transparent',
          }}>
          {item.map((item, k) => (
            <React.Fragment key={`image-${k}-${item.ago}`}>
              <View className="m-[5px]">
                <View className="flex-row items-center justify-between mb-[12px]">
                  <Text
                    className="text-[12px] font-base_500"
                    style={styles.tx_s}>
                    {language === 'en'
                      ? translate(
                          'personalLifeOverviewChart.favorite_headshot.age',
                        ) +
                        ' ' +
                        item.ago
                      : item.ago +
                        translate(
                          'personalLifeOverviewChart.favorite_headshot.age',
                        )}
                  </Text>

                  {!readOnly && item.ago <= userAgo && (
                    <TouchableOpacity
                      onPress={() => {
                        log(LIFE_SUMMARY_IDS.MY_FAVORITE_HEADSHOT.OPTIONS.MORE);
                        if (item.picture) {
                          openOptionsBottomSheet!();
                          cbSetItemAndPID!(item, item.favorite_headshot_id!);
                          // setPid(item.favorite_headshot_id!)
                        } else {
                          handleSetMode!(0);
                          handleOpenBottomSheet &&
                            handleOpenBottomSheet(item.ago, item.picture, pid);
                        }
                      }}>
                      <Entypo
                        name="dots-three-horizontal"
                        size={20}
                        color={colors.grey[500]}
                      />
                    </TouchableOpacity>
                  )}
                </View>

                {item.picture && userAgo >= item.ago && (
                  <TouchableOpacity
                    onPress={() => openFullScreen(item.picture)}>
                    <Image
                      key={k}
                      source={{
                        uri: item.picture.replace('http://', 'https://'),
                      }}
                      className="rounded-[8px] border-[1px] border-gray-100"
                      style={FHSLstyles.image}
                      contentFit="cover" // 確保圖片適配
                      cachePolicy="disk" // 啟用緩存
                    />
                  </TouchableOpacity>
                )}
                {item.picture && userAgo < item.ago && (
                  <TouchableOpacity
                    className="rounded-[8px] border-[1px] border-gray-100 flex-row justify-center items-center bg-[#F0F0F0]"
                    style={FHSLstyles.image}
                    onPress={() => {}}>
                    <Ionicons name="lock-closed" size={30} color="#FF4D4F" />
                  </TouchableOpacity>
                )}

                {!item.picture && userAgo >= item.ago && (
                  <TouchableOpacity
                    className="rounded-[8px] border-[1px] border-gray-100 flex-row justify-center items-center bg-[#F0F0F0]"
                    style={FHSLstyles.image}
                    onPress={() => {
                      if (readOnly) {
                        return;
                      }
                      handleSetMode!(0);
                      handleOpenBottomSheet &&
                        handleOpenBottomSheet(item.ago, item.picture, pid);
                    }}>
                    {!readOnly && (
                      <Ionicons name="add" size={30} color="#FF4D4F" />
                    )}
                  </TouchableOpacity>
                )}
                {!item.picture && userAgo < item.ago && (
                  <TouchableOpacity
                    className="rounded-[8px] border-[1px] border-gray-100 flex-row justify-center items-center bg-[#F0F0F0]"
                    style={FHSLstyles.image}
                    onPress={() => {}}>
                    <Ionicons name="lock-closed" size={30} color="#FF4D4F" />
                  </TouchableOpacity>
                )}
              </View>
            </React.Fragment>
          ))}
        </View>
      )}
    </View>
  );
};
const FHSLstyles = StyleSheet.create({
  image: {
    width: imageSize,
    height: imageSize,
  },
});
export default React.memo(FavoriteHeadshotListItem);
