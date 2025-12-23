import React, { useEffect, useRef } from 'react';
import {
  View,
  TextInput,
  Animated,
  Keyboard,
  TouchableOpacity,
  Platform,
  Text,
  ImageSourcePropType,
} from 'react-native';
import { useKeyboardHandler } from 'react-native-keyboard-controller';
import { runOnJS } from 'react-native-reanimated';
import { cssInterop } from 'nativewind';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { AntDesign } from '@expo/vector-icons';
import colors from '@/components/ui/colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { translate } from '@/lib';

cssInterop(Animated.View, {
  className: {
    target: 'style',
  },
});

export type ReplyInputMode = 'reply' | 'edit';

type Props = {
  iconUri?: ImageSourcePropType | undefined;
  value: string;
  onChangeText: (text: string) => void;
  onSend?: (text: string) => Promise<void>;
  onEdit?: (text: string) => Promise<void>;
  onCancelEdit?: () => void;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
  mode?: ReplyInputMode;
  originalText?: string;
};

const ChatReplyInput = ({
  value,
  onChangeText,
  onSend,
  onEdit,
  onCancelEdit,
  placeholder = translate('post.postCard.typeMessage'),
  maxLength = 1000,
  disabled,
  mode = 'reply',
  originalText,
}: Props) => {
  const LINE_HEIGHT = 22;
  const MAX_LINES = 5;
  const MAX_HEIGHT = LINE_HEIGHT * MAX_LINES;

  const keyboardOffset = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  const animateKeyboard = (height: number) => {
    Animated.spring(keyboardOffset, {
      toValue: height - insets.bottom,
      friction: 8,
      useNativeDriver: false,
    }).start();
  };

  useKeyboardHandler({
    onMove: e => {
      'worklet';
      if (Platform.OS === 'android') {
        runOnJS(animateKeyboard)(e.height);
      }
    },
  });

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showEventHandler = (event: {
      endCoordinates: { height: number };
    }) => {
      Animated.spring(keyboardOffset, {
        toValue:
          Platform.OS === 'ios'
            ? event.endCoordinates.height - insets.bottom
            : event.endCoordinates.height,
        friction: 8,
        useNativeDriver: false,
      }).start();
    };
    const hideEventHandler = () => {
      Animated.spring(keyboardOffset, {
        toValue: 0,
        friction: 8,
        useNativeDriver: false,
      }).start();
    };
    const keyboardShowSub = Keyboard.addListener(showEvent, showEventHandler);
    const keyboardHideSub = Keyboard.addListener(hideEvent, hideEventHandler);

    return () => {
      keyboardShowSub.remove();
      keyboardHideSub.remove();
    };
  }, [insets.bottom, keyboardOffset]);

  // 当模式变化时，添加淡入动画效果
  useEffect(() => {
    if (mode === 'edit' && originalText) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      fadeAnim.setValue(0);
    }
  }, [mode, originalText, fadeAnim]);

  const handleSend = async () => {
    if (!value.trim()) return;

    if (mode === 'reply') {
      if (onSend) {
        await onSend(value.trim());
      }
    } else {
      if (onEdit) {
        await onEdit(value.trim());
      }
    }
  };

  const handleCancelEdit = () => {
    if (onCancelEdit) onCancelEdit();
  };

  const validateButton = () => {
    return !value.trim() || disabled;
  };

  const getButtonColor = () => {
    if (validateButton()) {
      return colors.textColors.placeholder;
    }
    return mode === 'reply' ? colors.primary[500] : '#FF9800';
  };

  const getInputBackgroundColor = () => {
    return mode === 'reply' ? '#fff' : 'rgba(255, 250, 230, 1)';
  };

  const getButtonIcon = () => {
    return mode === 'reply' ? 'send' : 'pencil';
  };

  const getPlaceholder = () => {
    return mode === 'reply'
      ? placeholder
      : translate('post.postCard.editMessage');
  };

  const getOriginalText = () => {
    if (mode === 'edit' && originalText) {
      return originalText;
    }
    return null;
  };

  const displayOriginalText = getOriginalText();

  const borderWidth = 0.5;

  return (
    <Animated.View
      style={{ marginBottom: keyboardOffset }}
      className="absolute left-0 right-0 bottom-0 z-[100]">
      {mode === 'edit' && displayOriginalText && (
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [
              {
                translateY: fadeAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [5, 0],
                }),
              },
            ],
          }}
          className="absolute -top-[40px] left-3 right-3 items-center z-[101]">
          <View className="flex-row items-center bg-[#FFF8E1] rounded-xl px-3 py-1.5 border border-[#FFE082] shadow-sm max-w-full">
            <AntDesign
              name="edit"
              size={14}
              color="#FF9800"
              style={{ marginRight: 6 }}
            />
            <Text
              className="text-base flex-1 text-textColors-primary"
              numberOfLines={1}
              ellipsizeMode="tail">
              {displayOriginalText}
            </Text>
          </View>
        </Animated.View>
      )}

      <View
        style={{ backgroundColor: 'rgba(250,250,250,0.95)' }}
        className={`flex-row px-2.5 py-2 border-t ${
          mode === 'edit'
            ? 'border-t border-[#FFE082]'
            : 'border-t border-textColors-border'
        } items-end`}>
        <TouchableOpacity
          onPress={handleCancelEdit}
          className="w-8 h-8 rounded-full mr-2 self-end mb-1.5 justify-center items-center">
          {value.trim() !== '' && (
            <AntDesign name="close" size={24} color={colors.primary[500]} />
          )}
        </TouchableOpacity>

        <View className="flex-1 mr-2 justify-center">
          <TextInput
            editable={!disabled}
            multiline
            value={value}
            onChangeText={text => onChangeText(text.slice(0, maxLength))}
            placeholder={getPlaceholder()}
            placeholderTextColor={colors.textColors.placeholder}
            underlineColorAndroid="transparent"
            scrollEnabled={true}
            autoFocus={true}
            style={{
              maxHeight: MAX_HEIGHT,
              backgroundColor: getInputBackgroundColor(),
              color: colors.textColors.primary,
              borderColor:
                mode === 'edit' ? '#FF9800' : colors.textColors.border,
              borderStyle: mode === 'edit' ? 'dashed' : 'solid',
              overflow: 'hidden',
              justifyContent: 'center',
              fontSize: 16,
              alignItems: 'center',
              flexWrap: 'wrap',
              paddingHorizontal: 12,
              paddingTop: 8,
              paddingBottom: 8,
              textAlign: 'left',
              borderRadius: 18,
              borderWidth: borderWidth,
            }}
          />
        </View>
        <TouchableOpacity
          disabled={validateButton()}
          onPress={() => void handleSend()}
          className="justify-end mb-1">
          <View
            style={{ backgroundColor: getButtonColor() }}
            className="w-9 h-9 rounded-full justify-center items-center">
            <FontAwesome name={getButtonIcon()} size={18} color="#fff" />
          </View>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default ChatReplyInput;
