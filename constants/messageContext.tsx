import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  LayoutChangeEvent,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/components/ui'; // 假設您有顏色定義
import FontAwesome from '@expo/vector-icons/FontAwesome';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import styles from '@/constants/cssBase';
// 定義訊息類型
type MessageType = 'success' | 'error' | 'info' | 'extra_success';

// 定義訊息物件
interface Message {
  type: MessageType;
  text: string;
  title?: string;
}

// Context 的類型
interface MessageContextType {
  showMessage: (type: MessageType, text: string, title?: string) => void;
  clearMessage: () => void;
}

// 創建 Context
const MessageContext = createContext<MessageContextType>({
  showMessage: () => {},
  clearMessage: () => {},
});

// MessageProvider 組件
export const MessageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [message, setMessage] = useState<Message | null>(null);
  const router = useRouter();
  // 顯示訊息
  const showMessage = useCallback(
    (type: MessageType, text: string, title?: string) => {
      setMessage({ type, text, title });
      // 可選：自動清除訊息（例如 5 秒後）
      setTimeout(() => {
        setMessage(null);
      }, 30000);
    },
    [],
  );

  // 清除訊息
  const clearMessage = useCallback(
    (path?: string) => {
      setMessage(null);
      if (path) {
        router.push({
          pathname: path,
        });
      }
    },
    [router],
  );
  const viewRef = useRef<View>(null); // 创建 useRef 引用 View
  const [viewWidth, setViewWidth] = useState<number>(0); // 存储 View 的宽度
  const [buttonWidth, setButtonWidth] = useState<number>(0); // Store closeButton width
  const buttonRef = useRef<Text>(null); // Ref for closeButton
  // If you need to type the ref, use React.RefObject<TouchableOpacity>
  // const buttonRef = useRef<React.RefObject<TouchableOpacity>>(null);
  // 使用 onLayout 获取 View 的宽度
  const handleLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setViewWidth(width);
  };
  const handleCloseTextLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setButtonWidth(width);
  };
  return (
    <MessageContext.Provider value={{ showMessage, clearMessage }}>
      {children}
      {message && message.type === 'extra_success' && (
        <>
          <View
            ref={viewRef}
            style={[
              customStyles.messageContainerExtra,
              customStyles[message.type],
            ]}
            onLayout={handleLayout} // 在 View 布局时触发
          >
            <View
              className="flex-row items-center justify-center"
              style={[{ width: (viewWidth / 12) * 2 }]}>
              <FontAwesome
                name="check-circle"
                size={24}
                color="rgba(255, 64, 73, 1)"
              />
            </View>

            <View style={[{ width: (viewWidth / 12) * 8 }]}>
              <View>
                <Text className="font-base_500 text-base" style={styles.tx_p}>
                  {message.title}
                </Text>
              </View>
              <View>
                <Text className="font-base_500 text-sm" style={styles.tx_s}>
                  {message.text}
                </Text>
              </View>
            </View>

            <View
              className="flex-row items-center justify-center"
              style={[{ width: (viewWidth / 12) * 2 }]}>
              <TouchableOpacity
                onPress={() => clearMessage('/(shareLove)/passAwayInfo')}>
                <MaterialIcons
                  name="keyboard-arrow-right"
                  size={24}
                  color="rgba(184, 177, 175, 1)"
                />
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}

      {message && message.type !== 'extra_success' && (
        <View
          ref={viewRef}
          style={[customStyles.messageContainer, customStyles[message.type]]}
          onLayout={handleLayout} // 在 View 布局时触发
        >
          <Text
            style={[
              customStyles.messageText,
              { width: viewWidth - 24 - 10 - buttonWidth },
            ]}>
            {message.text}
          </Text>

          <TouchableOpacity onPress={() => clearMessage()}>
            <Text
              style={customStyles.closeButton}
              ref={buttonRef}
              onLayout={handleCloseTextLayout}>
              ×
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </MessageContext.Provider>
  );
};

// 自定義 Hook 用於訪問 MessageContext
export const useMessage = () => useContext(MessageContext);

// 樣式
const customStyles = StyleSheet.create({
  messageContainerExtra: {
    position: 'absolute',
    top: 80,
    left: 20,
    right: 20,
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1000,
  },
  messageContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 1000,
  },
  success: {
    backgroundColor: colors.mood.happy, // 假設您有綠色定義
  },
  error: {
    backgroundColor: colors.error, // 假設您有紅色定義
  },
  info: {
    backgroundColor: colors.mood.calm, // 假設您有藍色定義
  },
  extra_success: {
    backgroundColor: colors.white, // 假設您有藍色定義
  },

  messageText: {
    color: colors.white,
    fontSize: 16,
  },
  closeButton: {
    color: colors.white,
    fontSize: 20,
    marginLeft: 10,
  },
});
