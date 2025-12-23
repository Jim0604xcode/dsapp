import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Control, Controller, FieldErrors, FieldValues } from 'react-hook-form';
import { ComponentProps } from '@/viewModels/createpost/type';
import SelectionBottomSheet from '@/components/ui/SelectionBottomSheet';
import { WEATHER_OPTIONS } from '@/viewModels/createpost/formModels';
import { SvgImages } from '@/assets/images';
import { colors, useModal } from '@/components/ui';

import { useLanguageSelector } from '@/hooks/useLanguageSelector';
import { getSelectionBottomSheetOptionName } from '@/utils/postUtil';
import { translate } from '@/lib';
import { log } from '@/analysis/analytics';
import { EDIT_LIFE_MOMENT_IDS } from '@/constants/buttonId/editLifeMoment';

interface WeatherSelectorProps extends ComponentProps {
  name?: string;
  label?: string;
  required?: boolean;
  control: Control<FieldValues> | undefined;
  errors: FieldErrors<FieldValues> | undefined;
}

const WeatherSelector: React.FC<WeatherSelectorProps> = ({
  control,
  errors,
  name = 'weather',
  label = translate('post.weatherSelector.label'),
  required = false,
}) => {
  const bottomSheetModalRef = useModal();
  const { language } = useLanguageSelector();

  const handleOpenBottomSheet = () => {
    bottomSheetModalRef.present();
  };

  const _handleOpenBottomSheet = () => {
    log(EDIT_LIFE_MOMENT_IDS.SELECT_WEATHER);
    handleOpenBottomSheet();
  };

  return (
    <View style={styles.container}>
      <Text className="text-base font-base_500 text-textColors-primary mb-[8px]">
        {label}
        {required && <Text style={{ color: colors.primary[500] }}>*</Text>}
      </Text>

      <Controller
        control={control}
        name={name}
        rules={{
          required: required
            ? translate('post.weatherSelector.required')
            : false,
        }}
        render={({
          field: { onChange, value },
        }: {
          field: { onChange: (value: string) => void; value: string };
        }) => {
          const handleWeatherSelect = (weatherId: string | string[]) => {
            const id = typeof weatherId === 'string' ? weatherId : '';
            const selectedWeather = WEATHER_OPTIONS.find(
              option => option.id === id,
            );
            if (selectedWeather) {
              onChange(selectedWeather.id);
            }
            bottomSheetModalRef.dismiss();
          };

          const _handleWeatherSelect = (weatherId: string | string[]) => {
            log(EDIT_LIFE_MOMENT_IDS.APPLY_WEATHER);
            handleWeatherSelect(weatherId);
          };

          const getSelectedWeatherDisplay = () => {
            if (!value) return null;
            const weatherOption = WEATHER_OPTIONS.find(
              option => option.id === value,
            );
            return weatherOption
              ? `${weatherOption.icon} ${getSelectionBottomSheetOptionName(weatherOption, language)}`
              : null;
          };

          return (
            <View>
              <TouchableOpacity
                style={styles.selectField}
                onPress={_handleOpenBottomSheet}>
                {value ? (
                  <Text style={styles.selectedText}>
                    {getSelectedWeatherDisplay()}
                  </Text>
                ) : (
                  <Text style={styles.placeholderText}>
                    {translate('post.weatherSelector.placeholder')}
                  </Text>
                )}
                <SvgImages.Caretdown
                  width={12}
                  height={12}
                  fill={colors.grey[400]}
                />
              </TouchableOpacity>

              {errors?.[name] && (
                <Text style={styles.errorText}>
                  {errors[name]?.message?.toString()}
                </Text>
              )}

              <SelectionBottomSheet
                language={language}
                bottomSheetModalRef={bottomSheetModalRef.ref}
                selectedIds={value ?? null}
                onConfirm={_handleWeatherSelect}
                options={WEATHER_OPTIONS}
                title={translate('post.weatherSelector.label')}
                multiSelect={false}
                showIcons={true}
              />
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#1F2937',
  },

  selectField: {
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.12)',
    borderRadius: 6,
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  placeholderText: {
    fontSize: 16,
    color: 'rgba(0, 0, 0, 0.24)',
  },
  selectedText: {
    fontSize: 16,
    color: '#000000',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginTop: 4,
  },
});

export default WeatherSelector;
