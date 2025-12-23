import React from 'react';
import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
const FadeAnimatedText: React.FC<{
  content: React.ReactNode; // 改為 React.ReactNode 以支援嵌套組件
}> = ({ content }) => {
  // 設置 Animated 值用於控制閃爍
  const fadeAnim = useRef(new Animated.Value(1)).current;
  // 啟動閃爍動畫
  useEffect(() => {
    const blink = Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0, // 透明度變為 0
          duration: 500, // 淡出 500ms
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1, // 透明度變回 1
          duration: 500, // 淡入 500ms
          useNativeDriver: true,
        }),
      ]),
    );

    blink.start(); // 開始動畫

    return () => blink.stop(); // 清除動畫
  }, [fadeAnim]);
  return (
    <>
      <Animated.Text style={[{ opacity: fadeAnim }]}>{content}</Animated.Text>
    </>
  );
};

export default FadeAnimatedText;
