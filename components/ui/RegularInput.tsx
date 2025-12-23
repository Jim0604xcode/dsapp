/* eslint-disable */
import React from 'react';
import { View } from '@/components/ui';
import { ControlledInput } from '@/components/ui';
const RegularInput: React.FC<{
  control: any;
  name: string;
  label: string;
  placeHolder: string;
  className: string;
  multiline: boolean;
  keyboardType?:
    | 'default'
    | 'numeric'
    | 'email-address'
    | 'phone-pad'
    | 'ascii-capable'
    | 'numbers-and-punctuation'
    | 'url'
    | 'name-phone-pad';
  inputStyle?: any;
  maxLength?: number;
  required?: boolean;
}> = ({
  control,
  name,
  label,
  placeHolder,
  className,
  multiline,
  keyboardType = 'default',
  inputStyle,
  maxLength,
  required,
}) => {
  return (
    <>
      <View className={className}>
        <ControlledInput
          multiline={multiline}
          control={control}
          name={name}
          label={label}
          placeholder={placeHolder}
          keyboardType={keyboardType}
          style={inputStyle}
          maxLength={maxLength}
          required={required}
        />
      </View>
    </>
  );
};

export default React.memo(RegularInput);
