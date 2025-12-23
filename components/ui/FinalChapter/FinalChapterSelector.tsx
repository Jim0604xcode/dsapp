/* eslint-disable */
import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  TextInput,
  Linking,
  Keyboard,
} from 'react-native';
import { Button, Text } from '@/components/ui';
import { SvgImages } from '@/assets/images'; // Import your SVG images
import { translate } from '@/lib';
import {
  ADidArrangeType,
  CDidArrangeType,
  CPDidArrangeType,
  EPOADidArrangeType,
  FDidArrangeType,
  MPDidArrangeType,
  PCDidArrangeType,
} from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { CPTYPE } from '@/viewModels/ceremonyPreference/ceremonyPreferenceEditFormModel';
import MaterialIcons from '@expo/vector-icons/Entypo';
import { CTYPE } from '@/viewModels/coffin/coffinEditFormModel';
import { FTYPE } from '@/viewModels/funeral/funeralEditFormModel';
import { ATYPE } from '@/viewModels/ashes/ashesEditFormModel';
import { EPOATYPE } from '@/viewModels/enduringPowerOfAttorney/enduringPowerOfAttorneyEditFormModel';
import { MPTYPE } from '@/viewModels/medicalPreference/medicalPreferenceEditFormModel';
import { PCTYPE } from '@/viewModels/palliativeCare/palliativeCareEditFormModel';
import styles from '@/constants/cssBase';
import { log } from '@/analysis/analytics';
import { useRouter } from 'expo-router';
import { onOpenInAppBrowser } from '@/utils/webViewUtil';
import FadeAnimatedText from '@/components/FadeAnimatedText';
interface SelectorProps {
  customValue?: string;
  handleEditCustom?: (s: string) => void;
  handleSetArrangeType: (
    v:
      | PCDidArrangeType
      | MPDidArrangeType
      | EPOADidArrangeType
      | CPDidArrangeType
      | CDidArrangeType
      | FDidArrangeType
      | ADidArrangeType,
  ) => void;
  handleCloseBottomSheet: () => void;
  value:
    | `BUDDHISM`
    | `TAOISM`
    | `CHRISTIANITY`
    | `NOT_YET`
    | `CUSTOM`
    | `CHINESE`
    | `WEST`
    | `EF`
    | `CREMATION`
    | `BURIAL`
    | `CB`
    | `SAITGOR`
    | `SAOTS`
    | `CR`
    | `DID`
    | `NOT_DID`
    | `AGREE`
    | `NOT_AGREE`;
  onChange: (value: string) => void;
  options: Array<PCTYPE | MPTYPE | EPOATYPE | CPTYPE | CTYPE | FTYPE | ATYPE>;
  label?: string;
}

export const FinalChapterSelector = ({
  customValue,
  handleEditCustom,
  handleSetArrangeType,
  handleCloseBottomSheet,
  value,
  onChange,
  options,
  label,
}: SelectorProps) => {
  const router = useRouter();
  const customInputRef = useRef<TextInput>(null);
  const [inputValue, setInputValue] = useState(customValue);

  useEffect(() => {
    Keyboard.dismiss();
  }, []);
  return (
    <View style={styles.bg_s} className="pb-[20px] items-center">
      <Text className="px-3 font-base_500 text-base mb-2" style={styles.tx_p}>
        {label + '?'}
      </Text>

      {options.map((option, k) => (
        <>
          <View
            key={k}
            className="w-[100%] flex-row justify-between px-3 py-4 border-t-2 border-textColors-border">
            {/* Option label */}
            <View>
              <View className="flex-row items-center">
                {option.value !== 'CUSTOM' && (
                  <Text className="me-[12px] text-base font-base_500 text-textColors-primary">
                    {option.label}
                  </Text>
                )}

                {option.value === 'CUSTOM' && (
                  <>
                    <View className="flex-row items-center justify-between">
                      <TextInput
                        ref={customInputRef}
                        className="me-[12px] text-base font-base_500 text-textColors-primary w-80"
                        onChangeText={setInputValue}
                        value={inputValue}
                        multiline={false}
                        numberOfLines={1}
                      />

                      <TouchableOpacity
                        onPress={() => {
                          if (customInputRef.current) {
                            customInputRef.current.focus();
                          }
                        }}>
                        <MaterialIcons name="edit" size={16} color="grey" />
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>

              {option.isMore && (
                <View>
                  <TouchableOpacity
                    onPress={async () => {
                      if (option.eventId) {
                        log(option.eventId);
                      }
                      onOpenInAppBrowser(option.moreLink as string);
                    }}>
                    <FadeAnimatedText
                      content={
                        <Text
                          style={styles.tx_error}
                          className="text-lg font-base_500">
                          {translate('finalChapter.main.caption_href_n')}
                        </Text>
                      }
                    />
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <TouchableOpacity
              onPress={() => {
                onChange(option.value);
                handleSetArrangeType(
                  option.value as CPDidArrangeType | CDidArrangeType,
                );
              }}>
              {/* Radio icon using SVG */}
              <View className="w-[24px] h-[24px] items-center justify-center">
                {value === option.value ? (
                  <SvgImages.RadioInputSelected width={20} height={20} />
                ) : (
                  <SvgImages.RadioInput width={20} height={20} />
                )}
              </View>
            </TouchableOpacity>
          </View>
        </>
      ))}

      <View className="w-[100%] border-t-2 border-textColors-border" />

      <View className="w-[100%] items-center py-3">
        <Button
          className="w-[90%]"
          onPress={() => {
            handleEditCustom && handleEditCustom(inputValue || '');
            handleCloseBottomSheet();
          }}
          label={translate('common.button.confirm')}
          size="lg"
        />
      </View>
    </View>
  );
};

export default FinalChapterSelector;
