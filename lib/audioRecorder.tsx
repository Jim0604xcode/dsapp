import { Audio, InterruptionModeIOS, InterruptionModeAndroid } from 'expo-av';
import { Platform, Alert } from 'react-native';
import * as FileSystem from 'expo-file-system';
import {
  PlayerState,
  FinishMode,
  type IWaveformRef,
} from '@simform_solutions/react-native-audio-waveform';
import { translate } from '@/lib';

export const configureAudioMode = async () => {
  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      interruptionModeIOS: InterruptionModeIOS.DuckOthers,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
      playThroughEarpieceAndroid: false,
    });
  } catch (error) {
    console.error('Failed to set audio mode:', error);
  }
};

export const configurePlaybackMode = async () => {
  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      staysActiveInBackground: true,
      interruptionModeIOS: InterruptionModeIOS.DuckOthers,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
      playThroughEarpieceAndroid: false,
    });
  } catch (error) {
    console.error('Failed to set playback audio mode:', error);
  }
};

export const startRecording = async () => {
  try {
    await configureAudioMode();
    const { recording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY,
    );
    return recording;
  } catch (error) {
    console.error('Failed to start recording:', error);
    Alert.alert(
      translate('post.voiceRecorderField.recordFail'),
      translate('post.voiceRecorderField.recordFailMsg'),
    );
    return null;
  }
};

export const stopRecording = async (recording: Audio.Recording | null) => {
  try {
    if (recording) {
      await configurePlaybackMode();
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();

      return uri;
    }
  } catch (error) {
    console.error('Failed to stop recording:', error);
    Alert.alert(
      translate('post.voiceRecorderField.recordFail'),
      translate('post.voiceRecorderField.recordFailMsg'),
    );
    return null;
  }
};

export const getRecordingFile = async (uri: string | null) => {
  if (uri) {
    const info = await FileSystem.getInfoAsync(uri);
    const fileName = `voice-message-${Date.now()}.m4a`;
    const mimeType = Platform.OS === 'ios' ? 'm4a' : 'audio/mp4';
    return { uri: info.uri, fileName, mimeType };
  }
  return null;
};

export const requestAudioPermissions = async (): Promise<boolean> => {
  try {
    const { status } = await Audio.requestPermissionsAsync();
    if (status === Audio.PermissionStatus.GRANTED) {
      return true;
    } else if (status === Audio.PermissionStatus.UNDETERMINED) {
      const { status: newStatus } = await Audio.requestPermissionsAsync();
      if (newStatus === Audio.PermissionStatus.GRANTED) {
        return true;
      }
    }
    Alert.alert(
      translate('post.voiceRecorderField.recordPermission'),
      translate('post.voiceRecorderField.recordPermissionMsg'),
    );
    return false;
  } catch (error) {
    console.error('Error requesting audio permissions:', error);
    Alert.alert(
      translate('post.voiceRecorderField.recordPermission'),
      translate('post.voiceRecorderField.recordPermissionMsg'),
    );
    return false;
  }
};

export const playAudio = async (uri: string) => {
  try {
    const { sound } = await Audio.Sound.createAsync(
      { uri },
      { shouldPlay: true },
    );
    return sound;
  } catch (error) {
    console.error('Failed to play audio:', error);
    Alert.alert(
      translate('post.voiceMessagePlayer.playbackFail'),
      translate('post.voiceMessagePlayer.playbackFailMsg'),
    );
    return null;
  }
};

export const playAudioWithWaveform = async (
  waveformRef: React.RefObject<IWaveformRef>,
  uri: string,
  onPlayerStateChange?: (state: PlayerState) => void,
) => {
  try {
    if (!waveformRef.current) {
      console.error('Waveform reference not initialized');
      return null;
    }

    const startNewPlayer = async () => {
      if (waveformRef.current?.currentState === PlayerState.paused) {
        await waveformRef.current?.resumePlayer();
      } else {
        await waveformRef.current?.startPlayer({
          finishMode: FinishMode.stop,
        });
      }
    };

    if (
      waveformRef.current?.currentState === PlayerState.stopped ||
      waveformRef.current?.currentState === PlayerState.paused
    ) {
      await startNewPlayer();
    } else if (waveformRef.current?.currentState === PlayerState.playing) {
      await waveformRef.current?.pausePlayer();
    }

    if (onPlayerStateChange) {
      // Handle player state change externally
    }
  } catch (error) {
    console.error('Failed to play audio with waveform:', error);
    Alert.alert(
      translate('post.voiceMessagePlayer.playbackFail'),
      translate('post.voiceMessagePlayer.waveformFail'),
    );
    return null;
  }
};
