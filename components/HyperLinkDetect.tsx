import React from 'react';
import Hyperlink from 'react-native-hyperlink';
import { Text } from '@/components/ui';
import {
  NativeSyntheticEvent,
  StyleProp,
  TextLayoutEventData,
  TextStyle,
} from 'react-native';
import { onOpenInAppBrowser } from '@/utils/webViewUtil';
import Clipboard from '@react-native-clipboard/clipboard';
import { translate } from '@/lib';
import { useMessage } from '@/constants/messageContext';

const HyperLinkDetect: React.FC<{
  content: React.ReactNode; // 改為 React.ReactNode 以支援嵌套組件
  contentClassName?: string; // 選擇性，因為嵌套時不一定需要
  contentStyle?: StyleProp<TextStyle>;
  onTextLayout?: (event: NativeSyntheticEvent<TextLayoutEventData>) => void;
  selectable?: boolean;
}> = ({
  content,
  contentClassName,
  contentStyle,
  onTextLayout,
  selectable = false,
}) => {
  const { showMessage } = useMessage();
  // 長按鏈接時複製 URL 到剪貼板
  const handleLongPressLink = (url: string) => {
    Clipboard.setString(url);
    showMessage('info', translate('common.link'));
  };
  return (
    <Hyperlink
      linkDefault={false}
      linkStyle={{ color: 'blue', textDecorationLine: 'underline' }}
      onPress={url => onOpenInAppBrowser(url)}
      onLongPress={url => handleLongPressLink(url)} // 長按複製鏈接
    >
      {typeof content === 'string' ? (
        // 如果 content 是字符串，保持原有的邏輯
        <Text
          className={contentClassName}
          style={contentStyle}
          onTextLayout={onTextLayout}
          selectable={selectable}>
          {content}
        </Text>
      ) : (
        // 如果 content 是 React 節點，直接渲染（包裹在 Fragment 以保證是單一元素）
        <>{content}</>
      )}
    </Hyperlink>
  );
};

export default HyperLinkDetect;
