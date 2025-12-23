import React from 'react';
import { View } from 'react-native';
import { colors } from '../ui';

const PostCardSkeletonLoading = () => {
  return (
    <View
      style={{
        backgroundColor: colors.white,
        borderRadius: 12,
        marginBottom: 12,
        padding: 16,
      }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 12,
        }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: '#E5E7EB',
            marginRight: 10,
          }}
        />
        <View style={{ flex: 1 }}>
          <View
            style={{
              width: 80,
              height: 12,
              backgroundColor: '#E5E7EB',
              borderRadius: 6,
              marginBottom: 6,
            }}
          />
          <View
            style={{
              width: 120,
              height: 10,
              backgroundColor: '#E5E7EB',
              borderRadius: 5,
            }}
          />
        </View>
      </View>
      <View
        style={{
          width: '100%',
          height: 16,
          backgroundColor: '#E5E7EB',
          borderRadius: 8,
          marginBottom: 8,
        }}
      />
      <View
        style={{
          width: '80%',
          height: 16,
          backgroundColor: '#E5E7EB',
          borderRadius: 8,
        }}
      />
    </View>
  );
};

export default PostCardSkeletonLoading;
