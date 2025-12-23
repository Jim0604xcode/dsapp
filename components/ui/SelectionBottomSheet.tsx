import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { Text, Button, colors, TouchableOpacity_ } from '@/components/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import { getSelectionBottomSheetOptionName } from '@/utils/postUtil';
import { translate } from '@/lib';

export interface SelectionOption {
  id: string;
  nameZh: string;
  nameEn: string;
  icon?: string;
}

interface SelectionBottomSheetProps {
  language: 'zh_hk' | 'en' | 'zh_hans';
  bottomSheetModalRef: React.RefObject<BottomSheetModal>;
  selectedIds: string | string[] | null;
  onConfirm: (ids: string | string[]) => void;
  options: SelectionOption[];
  title?: string;
  multiSelect?: boolean;
  showIcons?: boolean;
  confirmLabel?: string;
}

const SelectionBottomSheet: React.FC<SelectionBottomSheetProps> = ({
  language,
  bottomSheetModalRef,
  selectedIds,
  onConfirm,
  options,
  title = translate('common.button.select'),
  multiSelect = false,
  showIcons = true,
  confirmLabel = translate('common.button.confirm'),
}) => {
  const insets = useSafeAreaInsets();

  const initialSelected = React.useMemo(() => {
    if (selectedIds === null) return [];
    return Array.isArray(selectedIds) ? selectedIds : [selectedIds];
  }, [selectedIds]);

  const [localSelectedIds, setLocalSelectedIds] =
    React.useState<string[]>(initialSelected);

  const handleSelect = (id: string) => {
    if (multiSelect) {
      setLocalSelectedIds(prev =>
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id],
      );
    } else {
      setLocalSelectedIds([id]);
    }
  };

  const handleConfirm = useCallback(() => {
    if (multiSelect) {
      onConfirm(localSelectedIds);
    } else {
      onConfirm(localSelectedIds[0] || '');
    }
    bottomSheetModalRef.current?.dismiss();
  }, [onConfirm, localSelectedIds, bottomSheetModalRef, multiSelect]);

  const renderBackdrop = useCallback(
    (
      props: React.JSX.IntrinsicAttributes & BottomSheetDefaultBackdropProps,
    ) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior="close"
      />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      index={0}
      enablePanDownToClose={true}
      backdropComponent={renderBackdrop}
      enableContentPanningGesture={true}
      keyboardBehavior="extend"
      enableDynamicSizing={true}
      animationConfigs={{
        duration: 300,
      }}
      keyboardBlurBehavior="restore">
      <BottomSheetScrollView
        style={[styles.container, { marginBottom: insets.bottom }]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{title}</Text>
        </View>

        {options.map(option => (
          <TouchableOption
            language={language}
            key={option.id}
            option={option}
            isSelected={localSelectedIds.includes(option.id)}
            onSelect={() => handleSelect(option.id)}
            showIcon={showIcons}
            multiSelect={multiSelect}
          />
        ))}
        <Button
          className="mt-[16px] mx-[16px]"
          style={{ marginBottom: insets.bottom }}
          label={confirmLabel}
          size="lg"
          onPress={handleConfirm}
        />
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
};

interface TouchableOptionProps {
  language: 'zh_hk' | 'en' | 'zh_hans';
  option: SelectionOption;
  isSelected: boolean;
  onSelect: () => void;
  showIcon: boolean;
  multiSelect: boolean;
}

const TouchableOption: React.FC<TouchableOptionProps> = ({
  language,
  option,
  isSelected,
  onSelect,
  showIcon,
  multiSelect,
}) => {
  // const { language } = useLanguage();

  const optionName = useMemo(() => {
    // console.log('language', language);
    return getSelectionBottomSheetOptionName(option, language);
  }, [option, language]);

  return (
    <TouchableOpacity_ style={styles.optionItem} onPress={onSelect}>
      <View style={styles.optionContent}>
        <Text style={styles.optionText}>
          {showIcon && option.icon ? `${option.icon} ` : ''}
          {optionName}
        </Text>
      </View>
      <View
        style={[
          multiSelect ? styles.checkboxButton : styles.radioButton,
          isSelected &&
            (multiSelect
              ? styles.checkboxButtonSelected
              : styles.radioButtonSelected),
        ]}>
        {isSelected &&
          (multiSelect ? (
            <Text style={styles.checkboxInner}>✓</Text>
          ) : (
            <View style={styles.radioButtonInner} />
          ))}
      </View>
    </TouchableOpacity_>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
  },
  grabber: {
    width: 36,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(60, 60, 67, 0.3)',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(0, 0, 0, 0.84)',
  },
  optionsContainer: {
    paddingTop: 8,
    flexGrow: 1,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.12)',
  },
  optionContent: {
    flex: 1,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(0, 0, 0, 0.84)',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#B8B1AF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: '#FF4049',
    backgroundColor: '#FF4049',
  },
  radioButtonInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'white',
  },
  checkboxButton: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#B8B1AF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxButtonSelected: {
    borderColor: '#FF4049',
    backgroundColor: '#FF4049',
  },
  checkboxInner: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default SelectionBottomSheet;
