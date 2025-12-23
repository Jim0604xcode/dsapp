import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  View,
  StyleSheet,
  TouchableWithoutFeedback,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import LoadingOverlay from './LoadingOverlay';
import { TouchableOpacity_ } from './ui';
import { VideoView, useVideoPlayer } from 'expo-video';
import { createVideoThumbnail } from 'react-native-compressor';
import { ImageBackground } from 'expo-image';

// global video manager
class VideoManager {
  private static instance: VideoManager;
  private activeVideoId: string | null = null;
  private registeredVideos: Map<string, () => void> = new Map();

  static getInstance(): VideoManager {
    if (!VideoManager.instance) {
      VideoManager.instance = new VideoManager();
    }
    return VideoManager.instance;
  }

  registerVideo(videoId: string, onActivate: () => void) {
    this.registeredVideos.set(videoId, onActivate);
  }

  unregisterVideo(videoId: string) {
    this.registeredVideos.delete(videoId);
    if (this.activeVideoId === videoId) {
      this.activeVideoId = null;
    }
  }

  activateVideo(videoId: string) {
    if (this.activeVideoId === videoId) {
      return;
    }

    // disable previous video
    if (this.activeVideoId) {
      const prevCallback = this.registeredVideos.get(this.activeVideoId);
      if (prevCallback) prevCallback();
    }

    this.activeVideoId = videoId;

    // activate new video
    const callback = this.registeredVideos.get(videoId);
    if (callback) callback();
  }

  isVideoActive(videoId: string): boolean {
    return this.activeVideoId === videoId;
  }
}

const VideoPlayer = ({ uri }: { uri: string }) => {
  const videoRef = useRef<VideoView>(null);
  const player = useVideoPlayer({ uri });
  const [paused, setPaused] = useState(true);
  const [loading, setLoading] = useState(true);
  const [hasEnded, setHasEnded] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [shouldVideoReload, setShouldVideoReload] = React.useState(false);
  const isVideoReadyRef = useRef<boolean>(false);
  const [thumbnailPath, setThumbnailPath] = useState<string | null>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [pendingFullscreen, setPendingFullscreen] = useState(false);

  // generate unique video ID
  const videoId = useMemo(() => `video_${Date.now()}_${Math.random()}`, []);
  const videoManager = VideoManager.getInstance();
  const [isActive, setIsActive] = useState(false);

  // register video to manager
  useEffect(() => {
    videoManager.registerVideo(videoId, () => {
      setIsActive(false);
    });

    return () => {
      videoManager.unregisterVideo(videoId);
    };
  }, [videoId, videoManager]);

  // generate thumbnail
  useEffect(() => {
    const generateThumbnail = async () => {
      try {
        const thumbnail = await createVideoThumbnail(uri);
        setThumbnailPath(thumbnail.path);
      } catch (error) {
        console.error('Failed to generate thumbnail:', error);
        setThumbnailPath(null);
      }
    };

    void generateThumbnail();
  }, [uri]);

  const potentiallyReloadVideo = useCallback(() => {
    setTimeout(() => {
      if (!isVideoReadyRef.current) {
        setShouldVideoReload(true);
      }
    }, 300);
  }, []);

  useEffect(() => {
    if (shouldVideoReload) {
      setShouldVideoReload(false);
    }
  }, [shouldVideoReload]);

  // 监听播放结束
  useEffect(() => {
    const endSub = player.addListener('playToEnd', () => {
      setHasEnded(true);
      setPaused(true);
    });
    const statusSub = player.addListener('statusChange', ({ status }) => {
      if (status === 'readyToPlay') {
        setLoading(false);
      }
    });
    return () => {
      endSub.remove();
      statusSub.remove();
    };
  }, [player]);

  const handleActivateVideo = useCallback(() => {
    videoManager.activateVideo(videoId);
    setIsActive(true);
  }, [videoId, videoManager]);

  const handlePlayButtonClick = async () => {
    if (!isActive) {
      handleActivateVideo();
      setTimeout(() => {
        if (videoRef.current) {
          setIsFullScreen(true);

          if (hasEnded) {
            try {
              player.replay();
            } catch (error) {
              console.error('Failed to replay:', error);
            }
            setHasEnded(false);
          }
          setPaused(false);
          if (isVideoReady) {
            videoRef.current?.enterFullscreen().catch(error => {
              console.error('Failed to present fullscreen player:', error);
            });
          } else {
            setPendingFullscreen(true);
          }
        }
      }, 100);
      return;
    }

    if (videoRef.current) {
      if (hasEnded) {
        try {
          player.replay();
        } catch (error) {
          console.error('Failed to replay:', error);
        }
        setHasEnded(false);
      }
      setPaused(false);
      if (isVideoReady) {
        await videoRef.current.enterFullscreen();
      } else {
        setPendingFullscreen(true);
      }
    }
  };

  const toggleFullScreen = async () => {
    if (!isActive) {
      handleActivateVideo();
      setTimeout(() => {
        const activateVideo = async () => {
          if (videoRef.current) {
            if (hasEnded) {
              try {
                player.replay();
              } catch (error) {
                console.error('Failed to replay:', error);
              }
              setHasEnded(false);
            }
            setPaused(false);
            await videoRef.current.enterFullscreen().catch(error => {
              console.error('Failed to present fullscreen player:', error);
            });
          }
        };
        void activateVideo();
      }, 100);
      return;
    }

    if (videoRef.current) {
      if (isFullScreen) {
        await videoRef.current.exitFullscreen();
      } else {
        if (hasEnded) {
          try {
            player.replay();
          } catch (error) {
            console.error('Failed to replay:', error);
          }
          setHasEnded(false);
        }
        setPaused(false);
        await videoRef.current.enterFullscreen();
      }
    }
  };

  useEffect(() => {
    console.log('isFullScreen', isFullScreen);
  }, [isFullScreen]);

  const handleFullscreenEnter = useCallback(() => {
    console.log('handleFullscreenEnter');
    setIsFullScreen(true);
    try {
      player.play();
    } catch (e) {
      console.error('Failed to play in fullscreen:', e);
    }
  }, [player]);

  const handleFullscreenExit = useCallback(() => {
    console.log('handleFullscreenExit');
    try {
      player.pause();
    } catch (e) {
      console.error('Failed to pause on exit fullscreen:', e);
    }
    setPaused(true);
    setIsFullScreen(false);
  }, [player]);

  const containerStyle = useMemo(
    () => (isFullScreen ? styles.fullScreenContainer : styles.container),
    [isFullScreen],
  );

  const videoStyle = useMemo(
    () => (isFullScreen ? styles.fullScreenVideo : styles.video),
    [isFullScreen],
  );

  useEffect(() => {
    if (pendingFullscreen && isVideoReady && videoRef.current) {
      videoRef.current.enterFullscreen().catch(error => {
        console.error('Failed to present fullscreen player:', error);
      });
      setPendingFullscreen(false);
    }
  }, [pendingFullscreen, isVideoReady]);

  const fixDifferentPlatformNativeControls = useMemo(() => {
    const videoViewProps = {
      nativeControls: true,
      displayPlayBtnWhenPreview: true,
    };
    switch (Platform.OS) {
      case 'ios':
        videoViewProps.nativeControls = true;
        videoViewProps.displayPlayBtnWhenPreview = true;
        break;
      case 'android':
        videoViewProps.nativeControls = true;
        videoViewProps.displayPlayBtnWhenPreview = false;
        break;

      default:
        break;
    }
    return videoViewProps;
  }, []);

  const renderPlayButton = () => (
    <Ionicons name="play-circle" size={70} color="rgba(255, 255, 255, 0.8)" />
  );

  if (!isActive) {
    if (thumbnailPath) {
      return (
        <TouchableWithoutFeedback onPress={() => void handlePlayButtonClick()}>
          <View style={containerStyle}>
            <ImageBackground
              source={{ uri: thumbnailPath }}
              style={[
                videoStyle,
                { justifyContent: 'center', alignItems: 'center' },
              ]}
              imageStyle={{ borderRadius: 8 }}>
              {renderPlayButton()}
            </ImageBackground>
          </View>
        </TouchableWithoutFeedback>
      );
    }

    return (
      <TouchableWithoutFeedback onPress={() => void handlePlayButtonClick()}>
        <View style={containerStyle}>
          <View style={[styles.placeholderContainer, videoStyle]}>
            {renderPlayButton()}
            <LoadingOverlay visible={loading} />
          </View>
        </View>
      </TouchableWithoutFeedback>
    );
  }

  return (
    <View style={containerStyle}>
      <TouchableWithoutFeedback onPress={() => void toggleFullScreen()}>
        <View style={{ flex: 1 }}>
          {!shouldVideoReload && (
            <VideoView
              ref={videoRef}
              player={player}
              style={videoStyle}
              nativeControls={true}
              contentFit="contain"
              onFirstFrameRender={() => {
                potentiallyReloadVideo();
                isVideoReadyRef.current = true;
                setIsVideoReady(true);
              }}
              onFullscreenEnter={handleFullscreenEnter}
              onFullscreenExit={handleFullscreenExit}
            />
          )}

          <LoadingOverlay visible={loading} />

          {!isFullScreen && paused && !loading && (
            <TouchableOpacity_
              style={styles.playButtonOverlay}
              onPress={() => void handlePlayButtonClick()}>
              {fixDifferentPlatformNativeControls.displayPlayBtnWhenPreview &&
                renderPlayButton()}
            </TouchableOpacity_>
          )}
        </View>
      </TouchableWithoutFeedback>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
    height: '100%',
    marginBottom: 10,
  },
  fullScreenContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'black',
    zIndex: 999,
    elevation: 999,
  },
  video: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    backgroundColor: 'black',
    overflow: 'hidden',
  },
  fullScreenVideo: {
    width: '100%',
    height: '100%',
  },
  playButtonOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  placeholderText: {
    color: 'white',
    fontSize: 14,
    marginTop: 8,
  },
});

export default React.memo(VideoPlayer);
