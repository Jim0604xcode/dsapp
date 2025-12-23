import React from 'react';
import { TouchableOpacity_ } from '@/components/ui';
import { Switch } from 'react-native';
const SwitchButton: React.FC<{
  onToggle: (state: boolean) => void;
  isLoading: boolean;
  value: boolean;
}> = ({ onToggle, isLoading, value }) => {
  return (
    <TouchableOpacity_
      activeOpacity={0.7}
      onPress={() => onToggle(!value)}
      disabled={isLoading}
      className="ms-auto me-2">
      <Switch
        trackColor={{ false: '#767577', true: '#FF4D4F' }}
        thumbColor={value ? '#fff' : '#f4f3f4'}
        disabled={isLoading}
        onValueChange={onToggle}
        value={value}
      />
    </TouchableOpacity_>
  );
};

export default React.memo(SwitchButton);
