import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Modal } from 'react-native';
import VideoPlayer from './VideoPlayer';

interface VideoFullscreenContextType {
  showVideoFullscreen: (uri: string) => void;
  hideVideoFullscreen: () => void;
}

const VideoFullscreenContext = createContext<
  VideoFullscreenContextType | undefined
>(undefined);

export const useVideoFullscreen = () => {
  const ctx = useContext(VideoFullscreenContext);
  if (!ctx)
    throw new Error(
      'useVideoFullscreen must be used within VideoFullscreenProvider',
    );
  return ctx;
};

export const VideoFullscreenProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [visible, setVisible] = useState(false);
  const [uri, setUri] = useState<string | null>(null);

  const showVideoFullscreen = (videoUri: string) => {
    setUri(videoUri);
    setVisible(true);
  };

  const hideVideoFullscreen = () => {
    setVisible(false);
    setUri(null);
  };

  return (
    <VideoFullscreenContext.Provider
      value={{ showVideoFullscreen, hideVideoFullscreen }}>
      {children}
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={hideVideoFullscreen}>
        {uri && (
          <VideoPlayer
            uri={uri}
            autoplay
            muted={false}
            showControls
            onClose={hideVideoFullscreen}
            style={{ flex: 1, backgroundColor: 'black' }}
          />
        )}
      </Modal>
    </VideoFullscreenContext.Provider>
  );
};
