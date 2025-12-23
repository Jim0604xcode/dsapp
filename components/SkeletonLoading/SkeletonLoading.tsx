import React from 'react';
import { View } from 'react-native';
import PostCardSkeletonLoading from './PostCardSkeletonLoading';
import { colors } from '../ui';
interface SkeletonLoadingProps {
  isPostCard?: boolean;
  isOnlyText?: boolean;
}

const TextSkeleton = () => (
  <View
    style={{
      backgroundColor: colors.white,
      borderRadius: 12,
      width: '100%',
    }}></View>
);

const SkeletonLoading: React.FC<SkeletonLoadingProps> = ({
  isPostCard,
  isOnlyText,
}) => {
  if (isPostCard) {
    return <PostCardSkeletonLoading />;
  }
  if (isOnlyText) {
    return <TextSkeleton />;
  }
  return null;
};

export default SkeletonLoading;
