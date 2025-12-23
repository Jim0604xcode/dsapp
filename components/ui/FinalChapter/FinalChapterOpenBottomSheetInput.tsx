/* eslint-disable */
import React from 'react';
import { colors, Text, TouchableOpacity, View } from '@/components/ui';
import { ControlledInput } from '@/components/ui';
import AntDesign from '@expo/vector-icons/AntDesign';
import styles from '@/constants/cssBase';
import { StyleSheet } from 'react-native';
import { translate } from '@/lib';
const FinalChapterOpenBottomSheetInput: React.FC<{
  label: string;
  placeHolder: string;
  required?: boolean;
  handleOpenBottomSheet: () => void;
}> = ({ label, placeHolder, required, handleOpenBottomSheet }) => {
  return (
    <>
      <View className="w-[100%]">
        <Text style={styles.tx_p} className="font-base_500 text-lg">
          {label}
          {required && (
            <Text style={{ color: colors.primary[500] }}>
              {translate('common.input.requiredSymbol')}
            </Text>
          )}
        </Text>
        <TouchableOpacity
          style={formStyle.dropdownContainer}
          onPress={() => {
            handleOpenBottomSheet();
          }}>
          <Text className="font-base_400 text-base" style={styles.tx_p}>
            {placeHolder}
          </Text>
          <AntDesign name="caretdown" size={12} color="black" />
        </TouchableOpacity>
      </View>
    </>
  );
};
const formStyle = StyleSheet.create({
  dropdownContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
});
export default React.memo(FinalChapterOpenBottomSheetInput);
