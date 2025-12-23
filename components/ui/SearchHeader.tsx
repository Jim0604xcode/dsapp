import React, { useRef } from 'react';
import { TextInput, TouchableOpacity, View } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { TouchableOpacity_ } from '@/components/ui/TouchableOpacity';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/components/ui';
import { translate } from '@/lib';

interface SearchHeaderProps {
  onSearchChange: (text: string) => void;
  onSearchSubmit: () => void;
  onClearSearch: () => void;
  searchText: string;
  placeholder?: string;
  showBackButton?: boolean;
  inputRef?: React.RefObject<TextInput>;
  isFocused: boolean;
  setIsFocused: (isFocused: boolean) => void;
  customBackFunction?: () => void;
}

const SearchHeader: React.FC<SearchHeaderProps> = ({
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  searchText,
  placeholder = translate('common.input.placeholderSearch'),
  showBackButton = true,
  inputRef,
  isFocused = false,
  setIsFocused,
  customBackFunction,
}) => {
  //   const [isSearchFocused, setIsSearchFocused] = useState(false);
  const defaultInputRef = useRef<TextInput>(null);
  const searchInputRef = inputRef || defaultInputRef;
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-row items-center px-4 py-2 border-b border-gray-200 bg-white"
      style={{ paddingTop: insets.top + 8 }}>
      {showBackButton && (
        <TouchableOpacity
          className="mr-2 p-1"
          onPress={() => {
            if (customBackFunction) {
              customBackFunction();
            } else {
              router.back();
            }
          }}>
          <Feather name="chevron-left" size={28} color={colors.primary[500]} />
        </TouchableOpacity>
      )}
      <View className="flex-1">
        <View
          className={`flex-row items-center bg-gray-100 rounded-lg px-3 py-3 gap-2 `}
          style={{
            borderWidth: 1,
            borderColor: isFocused ? colors.primary[400] : 'transparent',
          }}>
          <Ionicons name="search-outline" size={20} color={colors.grey[500]} />
          <TextInput
            ref={searchInputRef}
            className="flex-1 text-base text-gray-900 p-0"
            value={searchText}
            onChangeText={onSearchChange}
            placeholder={placeholder}
            placeholderTextColor={colors.grey[500]}
            returnKeyType="search"
            onSubmitEditing={onSearchSubmit}
            onFocus={() => setIsFocused(true)}
            // onBlur={() => setIsFocused(false)}
          />
          {searchText.length > 0 && (
            <TouchableOpacity_ onPress={onClearSearch}>
              <Ionicons
                name="close-circle"
                size={20}
                color={colors.grey[500]}
              />
            </TouchableOpacity_>
          )}
        </View>
      </View>
    </View>
  );
};

export default React.memo(SearchHeader);
