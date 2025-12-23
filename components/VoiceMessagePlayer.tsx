/* eslint-disable */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Waveform,
  type IWaveformRef,
  PlayerState,
} from '@simform_solutions/react-native-audio-waveform';
import * as FileSystem from 'expo-file-system';
import { colors } from './ui';
import TouchableOpacity_ from './ui/TouchableOpacity';
import { playAudioWithWaveform } from '@/lib/audioRecorder';
import { translate } from '@/lib';
import { EDIT_LIFE_MOMENT_IDS } from '@/constants/buttonId/editLifeMoment';

interface VoiceMessagePlayerProps {
  uri: string;
  onPlayerStateChange?: (state: PlayerState) => void;
  enableContainerBorder?: boolean;
}

const VoiceMessagePlayer: React.FC<VoiceMessagePlayerProps> = ({
  uri,
  onPlayerStateChange,
  enableContainerBorder = true,
}) => {
  const [playerState, setPlayerState] = useState(PlayerState.stopped);
  const [isLoading, setIsLoading] = useState(true);
  const [localUri, setLocalUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const waveformRef = useRef<IWaveformRef>(null);

  const getAndroidLocalUri = (uri: string) => {
    const realPath = uri.replace('file:///', '');
    return realPath;
  };

  useEffect(() => {
    (async () => {
      try {
        // If it's a remote URL, download to local storage
        if (uri.startsWith('https://') || uri.startsWith('http://')) {
          const fileName = uri.split('/').pop() || `audio-${Date.now()}.m4a`;
          const fileUri = `${FileSystem.cacheDirectory}${fileName}`;

          const downloadResult = await FileSystem.downloadAsync(uri, fileUri);
          if (Platform.OS === 'android') {
            setLocalUri(getAndroidLocalUri(downloadResult.uri));
          } else {
            setLocalUri(fileUri);
          }
        } else {
          const fileInfo = await FileSystem.getInfoAsync(uri);
          if (fileInfo.exists) {
            if (Platform.OS === 'android') {
              setLocalUri(getAndroidLocalUri(uri));
            } else {
              setLocalUri(uri);
            }
            setIsLoading(false);
            return;
          }
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Error processing audio file:', error);
        setError(translate('post.voiceMessagePlayer.loadFail'));
        setIsLoading(false);
      }
    })().catch(e => {
      console.error('Exception occurred during audio loading:', e);
      setError(translate('post.voiceMessagePlayer.loadError'));
      setIsLoading(false);
    });
  }, [uri]);

  /**
   * Handle play/pause button press
   */
  const handlePlayPause = useCallback(async () => {
    try {
      if (!localUri) {
        console.error('No audio URI available');
        return;
      }

      if (!waveformRef.current) {
        console.error('Waveform reference not initialized');
        return;
      }

      await playAudioWithWaveform(waveformRef, localUri, onPlayerStateChange);
    } catch (err) {
      console.error('Play/pause operation failed:', err);
      setError(translate('post.voiceMessagePlayer.playbackFail'));
    }
  }, [localUri, playerState, onPlayerStateChange]);

  const handlePlaybackEnd = useCallback(() => {
    setPlayerState(PlayerState.stopped);
    if (onPlayerStateChange) {
      onPlayerStateChange(PlayerState.stopped);
    }
  }, [onPlayerStateChange]);

  const handlePlayerStateChange = useCallback(
    (state: PlayerState) => {
      setPlayerState(state);

      // Pass state change to parent component
      if (onPlayerStateChange) {
        onPlayerStateChange(state);
      }

      if (state === PlayerState.stopped) {
        handlePlaybackEnd();
      }
    },
    [handlePlaybackEnd, onPlayerStateChange],
  );

  return (
    <View
      style={[
        styles.container,
        enableContainerBorder === false && { borderWidth: 0 },
      ]}>
      <TouchableOpacity_
        eventId={EDIT_LIFE_MOMENT_IDS.PLAY_VOICE_RECORDING}
        onPress={() => {
          handlePlayPause().catch(console.error);
        }}
        disabled={isLoading || !localUri || !!error}
        style={styles.playButton}>
        {isLoading ? (
          <ActivityIndicator color={colors.primary[500]} />
        ) : error ? (
          <Ionicons name="alert-circle" size={20} color="red" />
        ) : (
          <Ionicons
            name={playerState !== PlayerState.playing ? 'play' : 'pause'}
            size={20}
            color={colors.primary[500]}
          />
        )}
      </TouchableOpacity_>
      <View style={styles.waveformContainer}>
        {localUri && (
          <Waveform
            ref={waveformRef}
            mode="static"
            path={localUri}
            candleSpace={1}
            candleWidth={4}
            candleHeightScale={10}
            waveColor={colors.textColors.border}
            scrubColor={colors.primary[500]}
            onPlayerStateChange={handlePlayerStateChange}
            onError={error => {
              console.error('Waveform error:', error);
              setError(translate('post.voiceMessagePlayer.waveformFail'));
            }}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 10,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  waveformContainer: {
    flex: 1,
    height: 50,
    justifyContent: 'center',
  },
});

export default React.memo(VoiceMessagePlayer);
