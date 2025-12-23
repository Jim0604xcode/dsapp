import { useState, useEffect } from 'react';
import { Keyboard, Platform } from 'react-native';
export const useKeyboardListenerViewModel = () => {
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  // 監聽鍵盤事件
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      event => {
        const height = event.endCoordinates.height;
        setKeyboardHeight(height);
      },
    );
    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
        // 恢復原位
      },
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);
  return {
    keyboardHeight,
  };
};
