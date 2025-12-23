import React from 'react';
import { ControlledInput, RuleType } from '@/components/ui/Input';
import { Control, FieldValues } from 'react-hook-form';
import { translate } from '@/lib';

interface TextInputFieldProps {
  name?: string;
  label?: string;
  placeholder?: string;
  maxLength?: number;
  required?: boolean;
  control: Control<FieldValues>;
  rules?: RuleType<FieldValues>;
}

const TextInputField: React.FC<TextInputFieldProps> = ({
  control,
  name = 'title',
  label = translate('post.textInputField.label'),
  placeholder = translate('post.textInputField.placeholder'),
  maxLength = 100,
  required = false,
  rules,
}) => {
  return (
    <ControlledInput
      name={name}
      control={control}
      label={label}
      placeholder={placeholder}
      maxLength={maxLength}
      style={{
        minHeight: 20,
      }}
      rules={{
        required: required ? translate('post.textInputField.required') : false,
        maxLength: {
          value: maxLength,
          message: translate('post.textInputField.maxLength', {
            max: maxLength,
          }),
        },
        ...rules,
      }}
    />
  );
};

export default TextInputField;
