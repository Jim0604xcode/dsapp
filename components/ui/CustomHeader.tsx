import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { colors, Text, TouchableOpacity_ } from '@/components/ui';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackgroundLinear } from './BackgroundLinear';
import DeviceInfo from 'react-native-device-info';
// import "../../app/(shareLove)/userTestamentEditForm"
interface HeaderProps {
  title: string;
  subtitle?: string;
  titleAlignment?: 'left' | 'center';
  titleIcon?: {
    name: string;
    color?: string;
    size?: number;
    position?: 'left' | 'right'; // Position of icon relative to title
  };
  leftComponents?: React.ReactNode[]; // Array of components for left side
  showBackButton?: boolean; // Kept for backward compatibility
  showRightButtonPressAble?: boolean; // Kept for backward compatibility
  onBackPress?: () => void; // Kept for backward compatibility
  onRightPress?: () => void; // Kept for backward compatibility
  rightComponents?: React.ReactNode[]; // Array of components for right side
  backgroundColor?: string;
  textColor?: string;
}

/*Usage Examples:
1. Basic Header with Back Button:
            <CustomHeader
              title="Update Profile"
              showBackButton={true}
            />
            
2. Basic Header with Custom Left Button:
            <CustomHeader
              title="Update Profile"
              leftComponents={[
                <TouchableOpacity onPress={() => router.back()}>
                  <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
              ]}
            />
            
3. Centered Title:
        <CustomHeader
              title="Profile"
              titleAlignment="center"
              leftComponents={[
                <TouchableOpacity onPress={() => openDrawer()}>
                  <Ionicons name="menu" size={24} color="#fff" />
                </TouchableOpacity>
              ]}
              backgroundColor="#2196F3"
            />
            
4. Multiple Left Buttons:
        <CustomHeader
              title="Profile"
              leftComponents={[
                <TouchableOpacity onPress={() => router.back()}>
                  <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>,
                <TouchableOpacity onPress={() => {}}>
                  <Ionicons name="home" size={24} color="#000" />
                </TouchableOpacity>
              ]}
            />
            
5. Multiple Right Buttons:
<CustomHeader 
  title="Messages" 
  leftComponents={[
    <TouchableOpacity onPress={() => router.back()}>
      <Ionicons name="arrow-back" size={24} color="#fff" />
    </TouchableOpacity>
  ]}
  rightComponents={[
    <TouchableOpacity onPress={() => {}}>
      <Ionicons name="search-outline" size={24} color="#fff" />
    </TouchableOpacity>,
    <TouchableOpacity onPress={() => {}}>
      <Ionicons name="ellipsis-vertical" size={24} color="#fff" />
    </TouchableOpacity>
  ]}
  backgroundColor="#2196F3"
/>
*/

export const CustomHeader = ({
  title,
  subtitle,
  titleAlignment = 'left',
  leftComponents = [],
  showBackButton = false,
  showRightButtonPressAble = false,
  onBackPress,
  onRightPress,
  rightComponents = [],
  backgroundColor = colors.white,
  textColor = colors.textColors.primary,
}: HeaderProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [fontScale, setFontScale] = useState<number>(1);
  useEffect(() => {
    // 获取系统字体缩放比例
    DeviceInfo.getFontScale()
      .then(scale => {
        setFontScale(scale);
      })
      .catch(error => {
        console.error('获取字体缩放比例失败:', error);
      });
  }, []);
  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  // Create default back button if showBackButton is true and no leftComponents
  const leftComponentsToRender =
    leftComponents.length > 0
      ? leftComponents
      : showBackButton
        ? [
            <TouchableOpacity_
              key="back-button"
              onPress={handleBackPress}
              className="mx-[16px]">
              {/* <Ionicons name="chevron-left" size={24} color={textColor} /> */}
              <Feather
                name="chevron-left"
                size={24}
                color={colors.primary[500]}
              />
            </TouchableOpacity_>,
          ]
        : [];

  const renderTitle = () => {
    if (title && subtitle) {
      return (
        <View
          style={{
            marginLeft: 8,
            paddingBottom: 16,
          }}>
          <Text
            className="text-lg font-bold mb-[4px]"
            style={{ color: textColor }}>
            {title}
          </Text>
          <BackgroundLinear
            theme="HIGHLIGHT"
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={{
              borderRadius: 6,
              paddingHorizontal: 6,
            }}>
            <Text className="text-xs " style={{ color: textColor }}>
              {subtitle}
            </Text>
          </BackgroundLinear>
        </View>
      );
    }

    return (
      <Text className="text-lg font-bold" style={{ color: textColor }}>
        {title}
      </Text>
    );
  };

  // Determine if we need left padding for the title when aligned left
  const hasLeftComponents = leftComponentsToRender.length > 0;
  const titleLeftPadding =
    !hasLeftComponents && titleAlignment === 'left' ? 'pl-4' : '';

  const getIconMargin = (index: number) => {
    if (index === 0) {
      return 'px-[16px]';
    } else {
      return 'pr-[8px]';
    }
  };

  return (
    <View
      className="w-full"
      style={{
        backgroundColor,
        paddingTop: insets.top,
        paddingBottom: subtitle && fontScale > 1 ? 20 : 0,
      }}>
      <View
        className="h-14 flex-row items-center shadow-md z-10"
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 2,
        }}>
        {/* Left container */}
        <View className="flex-row items-center z-10">
          {leftComponentsToRender.map((component, index) => (
            <View
              key={`left-container-${index}`}
              // className={getIconMargin(index)}
            >
              {component}
            </View>
          ))}
        </View>

        {/* Title container */}
        {titleAlignment === 'center' && (
          <View className="absolute left-0 right-0 top-0 bottom-0 flex-row items-center justify-center">
            {renderTitle()}
          </View>
        )}

        {/* Left-aligned title (only shown when not centered) */}
        {titleAlignment !== 'center' && (
          <View className={`flex-1 items-start ${titleLeftPadding}`}>
            {renderTitle()}
          </View>
        )}

        {/* Right container */}
        <View className="flex-row items-center ml-auto z-10">
          {rightComponents.map((component, index) =>
            showRightButtonPressAble ? (
              <TouchableOpacity_
                key={`right-container-${index}`}
                onPress={onRightPress}
                className="me-[4px]">
                <View className={getIconMargin(index)}>{component}</View>
              </TouchableOpacity_>
            ) : (
              <View
                key={`right-container-${index}`}
                className={getIconMargin(index)}>
                {component}
              </View>
            ),
          )}
        </View>
      </View>
    </View>
  );
};
