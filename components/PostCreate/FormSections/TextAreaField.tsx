import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { Control, Controller, FieldErrors, FieldValues } from 'react-hook-form';
import { ComponentProps } from '@/viewModels/createpost/type';
import { colors, Text } from '@/components/ui';
import { translate } from '@/lib';

interface TextAreaFieldProps extends ComponentProps {
  name?: string;
  label?: string;
  placeholder?: string;
  maxLength?: number;
  height?: number;
  required?: boolean;
  control: Control<FieldValues> | undefined;
  errors: FieldErrors<FieldValues> | undefined;
}

const TextAreaField: React.FC<TextAreaFieldProps> = ({
  control,
  errors,
  name = 'content',
  label = translate('post.textAreaField.label'),
  placeholder = translate('post.textAreaField.placeholder'),
  maxLength = 5000,
  height = 120,
  required = true,
}) => {
  return (
    <View style={styles.container}>
      <Text className="text-base font-base_500 text-textColors-primary">
        {label}
        {required && (
          <Text style={{ color: colors.primary[500] }}>
            {translate('common.input.requiredSymbol')}
          </Text>
        )}
      </Text>
      <Controller
        control={control}
        name={name}
        rules={{
          required: required ? translate('post.textAreaField.required') : false,
          maxLength: {
            value: maxLength,
            message: translate('post.textAreaField.maxLength', {
              max: maxLength,
            }),
          },
        }}
        render={({
          field: { onChange, onBlur, value },
        }: {
          field: {
            onChange: (value: string) => void;
            onBlur: () => void;
            value: string;
          };
        }) => (
          <View style={styles.textAreaContainer}>
            <TextInput
              style={[styles.textArea, { height }]}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              placeholder={placeholder}
              placeholderTextColor="#9CA3AF"
              multiline
              textAlignVertical="top"
              numberOfLines={5}
              maxLength={maxLength}
              key={name}
              scrollEnabled={true}
            />
            {maxLength > 0 && (
              <Text style={styles.charCount}>
                {value ? value.length : 0}/{maxLength}
              </Text>
            )}
          </View>
        )}
      />
      {errors?.[name] && (
        <Text style={styles.errorText}>
          {errors[name]?.message?.toString()}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },

  textAreaContainer: {
    position: 'relative',
    marginTop: 8,
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: '#FFFFFF',
    paddingBottom: 40,
  },
  charCount: {
    position: 'absolute',
    bottom: 4,
    right: 12,
    fontSize: 12,
    color: '#6B7280',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginTop: 4,
  },
});

export default TextAreaField;
