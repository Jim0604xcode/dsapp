import React, { createContext, useContext, useCallback } from 'react';
import { Image, View, Text, StyleSheet } from 'react-native';
import { translate } from '@/lib';
import moment from 'moment';
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
  BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { Button, useModal } from '@/components/ui';
import { Images } from '@/assets/images';
import { ImageBackground } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AIFeedBAck from '@/components/HomePagev1/AIFeedBAck';
import MotionSupportHotlineBottomSheet from '@/components/MotionSupportHotlineBottomSheet';
import {
  getMoodSupportRecords,
  setMoodSupportRecords,
  resetMoodSupportRecords,
  NegativeMoodRecord,
} from '@/lib/storage';

interface MoodSupportContextType {
  trackMoodRate: (rate: number) => Promise<void>;
  showSupportModal: () => void;
}

const MoodSupportContext = createContext<MoodSupportContextType | undefined>(
  undefined,
);

const MoodSupportBottomSheet: React.FC<{
  bottomSheetModalRef: React.RefObject<BottomSheetModal>;
  onClose: () => void;
  onGetHelp: () => void;
}> = ({ bottomSheetModalRef, onClose, onGetHelp }) => {
  const insets = useSafeAreaInsets();

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={0}
      enableDynamicSizing={true}
      backdropComponent={renderBackdrop}
      enablePanDownToClose={true}
      handleIndicatorStyle={{
        backgroundColor: 'rgba(60, 60, 67, 0.3)',
      }}
      animationConfigs={{
        duration: 300,
      }}
      onDismiss={onClose}>
      <BottomSheetView>
        {/* <View style={styles.contentContainer}> */}
        <View className="border-t border-gray-200 mb-[16px]" />

        <View className="px-4">
          <Text className="text-xl font-base_500  ">
            {translate('moodSupport.title')}
          </Text>
          <Text className="text-base text-textColors-secondary">
            {translate('moodSupport.message')}
          </Text>
          <ImageBackground
            source={Images.MontionSupportBackground}
            className="w-full  resize-contain rounded-lg mt-[16px] pb-[16px] ">
            <View className="justify-center items-center my-4 px-[16px]">
              <Image
                source={Images.MotionSupportIcon}
                style={styles.supportIcon}
                className="w-[200px] h-[200px] mt-[16px] mb-[16px]"
              />
              <AIFeedBAck
                isSupportTheme
                supportThemeText={translate('moodSupport.feedback')}
              />
            </View>
          </ImageBackground>
        </View>
        <View className="border-t border-gray-200 mt-[16px]" />
        <View className="px-4 pt-2" style={{ paddingBottom: insets.bottom }}>
          <Button
            onPress={onGetHelp}
            label={translate('moodSupport.getHelp')}
            size="lg"
            textClassName="text-base font-base_500"
            className="w-full"
          />
        </View>
        {/* </View> */}
      </BottomSheetView>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  indicator: {
    width: 40,
    height: 4,
    backgroundColor: '#CCCCCC',
    alignSelf: 'center',
    marginTop: 8,
  },
  contentContainer: {
    flex: 1,
    alignItems: 'center',
    padding: 24,
  },
  supportIcon: {
    width: 200,
    height: 200,
    marginTop: 16,
    marginBottom: 16,
  },
  backgroundImage: {
    width: '100%',
    // minHeight: 228,
    resizeMode: 'contain',
    marginVertical: 16,
  },
  hotlineImage: {
    width: '100%',
    height: 60,
    resizeMode: 'contain',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 24,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 8,
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 8,
    flex: 1,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#333',
    fontSize: 16,
  },
  helpButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#3366FF',
    marginLeft: 8,
    flex: 1,
    alignItems: 'center',
  },
  helpButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
});

export const MoodSupportProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const THRESHOLD_RATE = -5;
  const THRESHOLD_COUNT = 5;
  const DAYS_TO_TRACK = 7;

  const bottomSheetModalRef = useModal();
  const hotlineBottomSheetModalRef = useModal();

  const showSupportModal = useCallback(() => {
    bottomSheetModalRef.present();
  }, [bottomSheetModalRef]);

  const showHotlineModal = useCallback(() => {
    hotlineBottomSheetModalRef.present();
  }, [hotlineBottomSheetModalRef]);

  const handleGetHelp = useCallback(() => {
    bottomSheetModalRef.dismiss();
    // delay to close the bottom sheet first
    setTimeout(() => {
      showHotlineModal();
    }, 300);
  }, [showHotlineModal, bottomSheetModalRef]);

  const handleCloseModal = useCallback(() => {
    bottomSheetModalRef.dismiss();
  }, [bottomSheetModalRef]);

  const handleCloseHotlineModal = useCallback(() => {
    hotlineBottomSheetModalRef.dismiss();
  }, [hotlineBottomSheetModalRef]);

  const resetRecords = () => {
    try {
      resetMoodSupportRecords();
    } catch (error) {
      console.error('Failed to reset mood records:', error);
    }
  };

  const trackMoodRate = (rate: number) => {
    if (THRESHOLD_RATE < rate) return;

    try {
      // read records from storage
      let records = getMoodSupportRecords();

      // filter records older than 7 days
      const oneWeekAgo = moment().subtract(DAYS_TO_TRACK, 'days').valueOf();
      records = records.filter(
        (record: NegativeMoodRecord) => record.timestamp >= oneWeekAgo,
      );

      // add new record
      records.push({
        timestamp: Date.now(),
        rate,
      });

      // save updated records
      setMoodSupportRecords(records);

      // check if threshold is reached
      if (records.length >= THRESHOLD_COUNT) {
        showSupportModal();
        resetRecords(); // reset count
      }
    } catch (error) {
      console.error('Error tracking mood rate:', error);
    }
  };

  return (
    <MoodSupportContext.Provider value={{ trackMoodRate, showSupportModal }}>
      {children}
      <MoodSupportBottomSheet
        bottomSheetModalRef={bottomSheetModalRef.ref}
        onClose={handleCloseModal}
        onGetHelp={handleGetHelp}
      />
      <MotionSupportHotlineBottomSheet
        bottomSheetModalRef={hotlineBottomSheetModalRef.ref}
        onClose={handleCloseHotlineModal}
      />
    </MoodSupportContext.Provider>
  );
};

export const useMoodSupport = () => {
  const context = useContext(MoodSupportContext);
  if (!context) {
    throw new Error('useMoodSupport must be used within a MoodSupportProvider');
  }
  return context;
};
