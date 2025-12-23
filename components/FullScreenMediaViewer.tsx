// TODO: Remove this file after MVP finish 80&
/* eslint-disable */
import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import VideoPlayer from '@/components/VideoPlayer';

const FullScreenMediaViewer = ({ uri, type, onClose }) => (
  <View style={styles.container}>
    {type === 'image' ? (
      <Image source={{ uri }} style={styles.media} resizeMode="contain" />
    ) : (
      <VideoPlayer uri={uri} style={styles.media} />
    )}
    <TouchableOpacity style={styles.closeButton} onPress={onClose}>
      <Ionicons name="close" size={30} color="#fff" />
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  media: {
    width: '100%',
    height: '80%',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
  },
});

export default FullScreenMediaViewer;
