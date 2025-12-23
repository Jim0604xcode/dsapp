import React, { useMemo } from 'react';
import { Text, View } from '@/components/ui';
import { colors } from '@/components/ui';
import Entypo from '@expo/vector-icons/Entypo';
import { TouchableOpacity } from 'react-native';
import styles from '@/constants/cssBase';
import HyperLinkDetect from '@/components/HyperLinkDetect';
import { PLOType } from '@/viewModels/createpost/type';
import SelectOptionListBottomSheet from '@/components/SelectOptionListBottomSheet/SelectOptionListBottomSheet';
import { useValueOfLifeViewModel } from '@/viewModels/valueOfLife/valueOfLifeViewModels';
import { useLifeInsightsViewModel } from '@/viewModels/lifeInsights/lifeInsightsViewModels';
import { useEpitaphViewModel } from '@/viewModels/epitaph/epitaphViewModels';
const ListItem: React.FC<{
  i: number;
  content: string;
  pid: number;
  readOnly: boolean;
  openOptionsBottomSheetFromParent?: () => void;
  cbSetPidFromParent?: (id: number) => void;
  postTypeArr?: Array<PLOType>;
}> = ({
  i,
  content,
  pid,
  readOnly,
  openOptionsBottomSheetFromParent,
  cbSetPidFromParent,
  postTypeArr,
}) => {
  // 在頂層調用所有 ViewModel Hooks
  const valueOfLifeViewModel = useValueOfLifeViewModel(false, true);
  const lifeInsightsViewModel = useLifeInsightsViewModel(false, true);
  const epitaphViewModel = useEpitaphViewModel(false, true);

  const useSelectedViewModel = useMemo(() => {
    if (postTypeArr) {
      if (postTypeArr[0] === PLOType.VALUE_OF_LIFE) {
        return valueOfLifeViewModel;
      } else if (postTypeArr[0] === PLOType.LIFE_INSIGHTS) {
        return lifeInsightsViewModel;
      } else {
        return epitaphViewModel;
      }
    } else {
      return epitaphViewModel;
    }
  }, [
    postTypeArr,
    valueOfLifeViewModel,
    lifeInsightsViewModel,
    epitaphViewModel,
  ]);

  const {
    openOptionsBottomSheet,
    cbSetPid,
    getOptions,
    OptionsBottomSheetRef,
  } = useSelectedViewModel;

  return (
    <>
      <View className="my-4" key={i}>
        <View
          className="p-[12px] gap-[12px] rounded-[12px]"
          style={styles.bg_s}>
          <View className="flex-row">
            <View className="w-10/12">
              <Text className="font-base_500 text-lg" style={styles.tx_p}>
                {i + 1}
              </Text>
            </View>
            <View className="w-2/12 flex-row justify-end">
              {!readOnly && (
                <TouchableOpacity
                  onPress={() => {
                    if (postTypeArr) {
                      openOptionsBottomSheet();
                      cbSetPid(pid);
                    } else {
                      openOptionsBottomSheetFromParent!();
                      cbSetPidFromParent!(pid);
                    }
                  }}>
                  <Entypo
                    name="dots-three-horizontal"
                    size={24}
                    color={colors.textColors.secondary}
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View className="flex-row">
            <View className="w-12/12">
              <HyperLinkDetect
                content={content}
                contentClassName={'font-base_500 text-lg'}
                contentStyle={styles.tx_p}
              />
            </View>
          </View>
        </View>
      </View>

      {postTypeArr &&
        (postTypeArr[0] === PLOType.VALUE_OF_LIFE ||
          postTypeArr[0] === PLOType.EPITAPH ||
          postTypeArr[0] === PLOType.LIFE_INSIGHTS) && (
          <SelectOptionListBottomSheet
            bottomSheetModalRef={OptionsBottomSheetRef.ref}
            options={getOptions()}
          />
        )}
    </>
  );
};

export default React.memo(ListItem);
