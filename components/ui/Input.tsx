import * as React from 'react';
import type {
  Control,
  FieldValues,
  Path,
  RegisterOptions,
} from 'react-hook-form';
import { useController } from 'react-hook-form';
import type { TextInputProps } from 'react-native';
import {
  I18nManager,
  StyleSheet,
  View,
  TextInput as NTextInput,
} from 'react-native';
import { tv } from 'tailwind-variants';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';

import colors from './colors';
import { Text } from './Text';
import { translate } from '@/lib';

const inputTv = tv({
  slots: {
    container: 'mb-2 text-lg',
    label: 'text-textColors-primary mb-[6px] font-base_500 text-lg',
    input: 'my-0 rounded-lg border-[0.5px] px-4 font-base_500 text-base',
    errorText: 'mt-1 text-sm font-base_400 text-error',
  },
  defaultVariants: {
    focused: false,
    error: false,
    disabled: false,
  },
});

export interface NInputProps extends TextInputProps {
  label?: string;
  disabled?: boolean;
  error?: string;
  required?: boolean;
}

type TRule<T extends FieldValues> =
  | Omit<
      RegisterOptions<T>,
      'disabled' | 'valueAsNumber' | 'valueAsDate' | 'setValueAs'
    >
  | undefined;

export type RuleType<T extends FieldValues> = { [name in keyof T]: TRule<T> };
export type InputControllerType<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  rules?: RuleType<T>;
};

interface ControlledInputProps<T extends FieldValues>
  extends NInputProps,
    InputControllerType<T> {
  isRenderBottomSheetTextInput?: boolean;
}
export const Input = React.forwardRef<NTextInput, NInputProps>((props, ref) => {
  const { label, error, testID, maxLength, required, ...inputProps } = props;
  const [isFocussed, setIsFocussed] = React.useState(false);
  const onBlur = React.useCallback(() => setIsFocussed(false), []);
  const onFocus = React.useCallback(() => setIsFocussed(true), []);

  const styles = React.useMemo(() => inputTv(), []);

  return (
    <View className={styles.container()}>
      {label && (
        <Text
          testID={testID ? `${testID}-label` : undefined}
          className={styles.label()}>
          {label}
          {required && (
            <Text style={{ color: colors.primary[500] }}>
              {translate('common.input.requiredSymbol')}
            </Text>
          )}
        </Text>
      )}
      <NTextInput
        {...(maxLength !== undefined ? { maxLength } : {})}
        testID={testID}
        ref={ref}
        placeholderTextColor={colors.textColors.placeholder}
        className={styles.input()}
        onBlur={onBlur}
        onFocus={onFocus}
        {...inputProps}
        style={[
          { writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr' },
          { textAlign: I18nManager.isRTL ? 'right' : 'left' },
          isFocussed && { borderColor: colors.textColors.primary },
          !isFocussed && { borderColor: colors.textColors.border },
          error && { borderColor: colors.error },
          inputProps.style,
          {
            height: 40,
            paddingVertical: 0,
            textAlignVertical: 'center',
          },
        ]}
      />
      {error && (
        <Text
          testID={testID ? `${testID}-error` : undefined}
          className={styles.errorText()}>
          {error}
        </Text>
      )}
    </View>
  );
});
Input.displayName = 'Input';
// only used with react-hook-form
export function ControlledInput<T extends FieldValues>(
  props: ControlledInputProps<T>,
) {
  const {
    name,
    control,
    rules,
    isRenderBottomSheetTextInput,
    label,
    error,
    testID,
    maxLength,
    required,
    ...inputProps
  } = props;

  const { field, fieldState } = useController({ control, name, rules });
  const [isFocussed, setIsFocussed] = React.useState(false);
  const onBlur = React.useCallback(() => setIsFocussed(false), []);
  const onFocus = React.useCallback(() => setIsFocussed(true), []);
  const styles = React.useMemo(() => inputTv(), []);
  if (isRenderBottomSheetTextInput) {
    return (
      <View className={styles.container()}>
        {label && (
          <Text
            testID={testID ? `${testID}-label` : undefined}
            className={styles.label()}>
            {label}
            {required && (
              <Text style={{ color: colors.primary[500] }}>
                {translate('common.input.requiredSymbol')}
              </Text>
            )}
          </Text>
        )}
        <BottomSheetTextInput
          {...(maxLength !== undefined ? { maxLength } : {})}
          testID={testID}
          ref={field.ref}
          placeholderTextColor={colors.textColors.placeholder}
          className={styles.input()}
          onBlur={event => {
            onBlur();
            inputProps.onBlur && inputProps.onBlur(event);
          }}
          onFocus={event => {
            onFocus();
            inputProps.onFocus && inputProps.onFocus(event);
          }}
          autoCapitalize="none"
          onChangeText={field.onChange}
          value={(field.value as string) || ''}
          {...inputProps}
          style={StyleSheet.flatten([
            { writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr' },
            { textAlign: I18nManager.isRTL ? 'right' : 'left' },
            isFocussed && { borderColor: colors.textColors.primary },
            !isFocussed && { borderColor: colors.textColors.border },
            (error || fieldState.error) && { borderColor: colors.error },
            inputProps.style,
            {
              height: 40,
              paddingVertical: 0,
              textAlignVertical: 'center',
            },
          ])}
        />
        {(error || fieldState.error?.message) && (
          <Text
            testID={testID ? `${testID}-error` : undefined}
            className={styles.errorText()}>
            {error || fieldState.error?.message}
          </Text>
        )}
      </View>
    );
  }

  return (
    <Input
      ref={field.ref}
      autoCapitalize="none"
      onChangeText={field.onChange}
      value={(field.value as string) || ''}
      {...inputProps}
      error={fieldState.error?.message}
      label={label}
      testID={testID}
      maxLength={maxLength}
      required={!!rules?.required || required}
    />
  );
}
ControlledInput.displayName = 'ControlledInput';
