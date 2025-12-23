import React, { useState, useRef, useCallback, useEffect } from 'react';
import { View, Text, Alert, Animated, AppState, Keyboard } from 'react-native';
import { Control, Controller, FieldErrors, FieldValues } from 'react-hook-form';
import { ComponentProps, MediaFile } from '@/viewModels/createpost/type';
import { Ionicons, FontAwesome5, FontAwesome } from '@expo/vector-icons';
import {
  Waveform,
  type IWaveformRef,
  RecorderState,
} from '@simform_solutions/react-native-audio-waveform';
import {
  Button,
  colors,
  TouchableOpacity_,
  uriToFile,
  useModal,
} from '@/components/ui';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';
import VoiceMessagePlayer from '@/components/VoiceMessagePlayer';
import { Audio } from 'expo-av';
import {
  getRecordingFile,
  requestAudioPermissions,
  startRecording,
  stopRecording,
} from '@/lib/audioRecorder';
import { translate } from '@/lib';
import { EDIT_LIFE_MOMENT_IDS } from '@/constants/buttonId/editLifeMoment';
import { log } from '@/analysis/analytics';

interface VoiceRecorderFieldProps extends ComponentProps {
  control: Control<FieldValues> | undefined;
  errors: FieldErrors<FieldValues> | undefined;
  name?: string;
  label?: string;
  required?: boolean;
  maxDurationSeconds?: number;
}

const VoiceRecorderField: React.FC<VoiceRecorderFieldProps> = ({
  control,
  errors,
  name = 'voice',
  label = translate('post.voiceRecorderField.label'),
  required = false,
  maxDurationSeconds = 300, // 5 minutes
}) => {
  const insets = useSafeAreaInsets();
  // Recording states
  const [recordingState, setRecordingState] = useState<RecorderState>(
    RecorderState.stopped,
  );
  const [recordingDuration, setRecordingDuration] = useState(0);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [recordingPath, setRecordingPath] = useState<string | null>(null);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);

  // Waveform ref
  const waveformRef = useRef<IWaveformRef>(null);

  // Bottom sheet ref
  const bottomSheetModalRef = useModal();

  // Animation values
  const breathingAnim = useRef(new Animated.Value(1)).current;
  const timerOpacity = useRef(new Animated.Value(1)).current;
  const recordingDotAnim = useRef(new Animated.Value(1)).current;

  // 用來保存 Controller 的 onChange
  const onChangeRef = useRef<((value: MediaFile | null) => void) | null>(null);

  // Format duration as mm:ss
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Close recording bottom sheet
  const closeRecordingBottomSheet = useCallback(() => {
    bottomSheetModalRef.dismiss();
  }, [bottomSheetModalRef]);

  // Setup breathing animation when recording
  useEffect(() => {
    let breathingAnimation: Animated.CompositeAnimation;
    let timerAnimation: Animated.CompositeAnimation;
    let recordingDotAnimation: Animated.CompositeAnimation;

    if (recordingState === RecorderState.recording) {
      breathingAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(breathingAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(breathingAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      );

      timerAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(timerOpacity, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(timerOpacity, {
            toValue: 0.6,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      );

      recordingDotAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(recordingDotAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(recordingDotAnim, {
            toValue: 0.3,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
      );

      breathingAnimation.start();
      timerAnimation.start();
      recordingDotAnimation.start();
    }

    return () => {
      if (breathingAnimation) {
        breathingAnimation.stop();
      }
      if (timerAnimation) {
        timerAnimation.stop();
      }
      if (recordingDotAnimation) {
        recordingDotAnimation.stop();
      }
    };
  }, [recordingState, breathingAnim, timerOpacity, recordingDotAnim]);

  // 监听 recording 和 timerRef 的变化，保持 ref 最新
  useEffect(() => {
    recordingRef.current = recording;
  }, [recording]);
  // Stop recording
  const _stopRecording = useCallback(
    async (onChange: (value: MediaFile | null) => void) => {
      try {
        // 清除计时器
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }

        // 停止录音
        if (recordingRef.current) {
          // await recording.stopAndUnloadAsync();
          const uri = await stopRecording(recordingRef.current);
          setRecordingPath(uri || '');

          if (uri) {
            const fileInfo = await getRecordingFile(uri);
            if (fileInfo) {
              const { uri, fileName, mimeType } = fileInfo;
              const file = await uriToFile(uri, fileName, mimeType);
              const recordingResult: MediaFile = {
                id: Date.now().toString() + Math.random().toString(),
                uri: uri,
                type: 'audio',
                name: fileName,
                file: file,
                mimeType: mimeType,
              };

              onChange(recordingResult);
            }
          }
        }

        setRecordingState(RecorderState.stopped);
      } catch (error) {
        console.error('Error stopping recording:', error);
        Alert.alert(
          translate('post.voiceRecorderField.recordFail'),
          translate('post.voiceRecorderField.stopFailMsg'),
        );
        setRecordingState(RecorderState.stopped);
      }
    },
    [recordingRef, timerRef, setRecordingState, setRecordingPath],
  );

  useEffect(() => {
    if (recordingState === RecorderState.recording) {
      const handleAppStateChange = (nextAppState: string) => {
        if (nextAppState === 'inactive') {
          if (onChangeRef.current) {
            void _stopRecording(onChangeRef.current);
          }
        }
      };
      const subscription = AppState.addEventListener(
        'change',
        handleAppStateChange,
      );
      return () => {
        subscription.remove();
      };
    }
  }, [recordingState, _stopRecording]);

  // Open recording bottom sheet
  const openRecordingBottomSheet = async () => {
    // Request permissions first
    Keyboard.dismiss();
    const hasPermissions = await requestAudioPermissions();
    if (!hasPermissions) return;

    // Open bottom sheet
    bottomSheetModalRef.present();
  };
  const _closeRecordingBottomSheet = useCallback(() => {
    log(EDIT_LIFE_MOMENT_IDS.SUBMIT_VOICE_RECORDING);
    closeRecordingBottomSheet();
  }, [closeRecordingBottomSheet]);

  // Start recording
  const _startRecording = async (
    onChange: (value: MediaFile | null) => void,
  ) => {
    try {
      const hasPermissions = await requestAudioPermissions();
      if (!hasPermissions) return;

      // Configure audio mode before starting recording
      // await configureAudioMode();

      setRecordingDuration(0);
      setRecordingState(RecorderState.recording);

      const timer = setInterval(() => {
        setRecordingDuration(prev => {
          const newDuration = prev + 1;

          // if reach max duration, stop recording
          if (newDuration >= maxDurationSeconds) {
            void _stopRecording(onChange);
          }

          return newDuration;
        });
      }, 1000);
      timerRef.current = timer;

      // Start recording with expo-av
      const recording = await startRecording();
      setRecording(recording);
      recordingRef.current = recording;
    } catch (error) {
      console.error('Error starting recording:', error);
      Alert.alert(
        translate('post.voiceRecorderField.recordFail'),
        translate('post.voiceRecorderField.recordFailMsg'),
      );
      setRecordingState(RecorderState.stopped);
    }
  };

  // Delete recording
  const deleteRecording = useCallback(
    (onChange: (value: MediaFile | null) => void) => {
      const handleDelete = () => {
        if (waveformRef.current && waveformRef.current.stopPlayer) {
          waveformRef.current.stopPlayer().catch(error => {
            console.error('Error stopping playback:', error);
          });
        }

        onChange(null);
        setRecordingDuration(0);
        setRecordingPath(null);
        _closeRecordingBottomSheet();
      };
      Alert.alert('', translate('post.voiceRecorderField.discardConfirm'), [
        { text: translate('post.voiceRecorderField.cancel'), style: 'cancel' },
        {
          text: translate('post.voiceRecorderField.discard'),
          style: 'destructive',
          onPress: () => handleDelete(),
        },
      ]);
    },
    [_closeRecordingBottomSheet],
  );

  // Render backdrop for bottom sheet
  const renderBackdrop = useCallback(
    (
      props: React.JSX.IntrinsicAttributes & BottomSheetDefaultBackdropProps,
    ) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior="close"
      />
    ),
    [],
  );

  const renderVoiceMessagePlayer = useCallback(
    (uri: string, onChange: (value: MediaFile | null) => void) => {
      return (
        <View className="flex flex-row items-center justify-between">
          <View className="flex-1">
            <VoiceMessagePlayer uri={uri} />
          </View>

          <TouchableOpacity_
            className="pl-2"
            onPress={() => deleteRecording(onChange)}
            eventId={EDIT_LIFE_MOMENT_IDS.DELETE_VOICE_RECORDING}>
            <Ionicons name="close" size={24} color={colors.grey[500]} />
          </TouchableOpacity_>
        </View>
      );
    },
    [deleteRecording],
  );

  const handleOnDismiss = useCallback(
    (onChange: (value: MediaFile | null) => void) => {
      if (recordingState === RecorderState.recording) {
        void _stopRecording(onChange);
      }
    },
    [recordingState, _stopRecording],
  );

  return (
    <View className="mb-4">
      <Text className="text-base font-base_500 text-textColors-primary">
        {label}
        {required && <Text className="text-primary-500">*</Text>}
      </Text>

      <Controller
        control={control}
        name={name}
        render={({
          field: { onChange, value },
        }: {
          field: {
            onChange: (value: MediaFile | null) => void;
            value: MediaFile | null;
          };
        }) => {
          // 保存 onChange 給 AppState 用
          onChangeRef.current = onChange;
          return (
            <View className="border border-textColors-border rounded-lg px-4 mt-[8px]">
              {/* Voice recording UI */}
              {value && recordingState === RecorderState.stopped ? (
                renderVoiceMessagePlayer(value.uri, onChange)
              ) : (
                <TouchableOpacity_
                  className="py-3 items-start"
                  onPress={() => void openRecordingBottomSheet()}
                  eventId={EDIT_LIFE_MOMENT_IDS.OPEN_VOICE_RECORDING}>
                  <Ionicons
                    name="mic-outline"
                    size={24}
                    color={colors.primary[500]}
                  />
                </TouchableOpacity_>
              )}

              {errors && errors[name] && (
                <Text className="text-error text-sm mt-1">
                  {errors[name]?.message?.toString()}
                </Text>
              )}

              {/* Voice Recorder Bottom Sheet */}
              <BottomSheetModal
                ref={bottomSheetModalRef.ref}
                index={0}
                enableDynamicSizing={true}
                enablePanDownToClose={false}
                onDismiss={() => void handleOnDismiss(onChange)}
                backdropComponent={renderBackdrop}
                handleIndicatorStyle={{
                  width: 36,
                  height: 5,
                  borderRadius: 2.5,
                  backgroundColor: 'rgba(60, 60, 67, 0.3)',
                  alignSelf: 'center',
                  marginTop: 8,
                }}>
                <BottomSheetView className="flex-1 bg-white rounded-t-lg">
                  {/* Header */}
                  <View className="flex-row items-center justify-center py-3 px-4 border-b border-textColors-border relative">
                    <Text className="text-base font-medium text-textColors-primary">
                      {translate('post.voiceRecorderField.audio')}
                    </Text>
                    {recordingState !== RecorderState.recording && (
                      <TouchableOpacity_
                        className="absolute left-5 top-3"
                        onPress={() => deleteRecording(onChange)}
                        eventId={EDIT_LIFE_MOMENT_IDS.DELETE_VOICE_RECORDING}>
                        <Text className="text-base font-medium text-primary-500">
                          {translate('post.voiceRecorderField.cancel')}
                        </Text>
                      </TouchableOpacity_>
                    )}
                  </View>

                  {/* Recording Content - 根据状态渲染不同的 UI */}
                  {recordingState === RecorderState.recording ? (
                    // 录音进行中UI
                    <>
                      <View className="flex-1 justify-center items-center gap-5 py-[70px] px-5">
                        <View className="flex-row items-center h-0 w-0 rounded-xl">
                          <Waveform ref={waveformRef} mode="live" />
                        </View>

                        <Animated.Text
                          className="text-base font-base_500 text-primary-500 mb-2"
                          style={{ opacity: timerOpacity }}>
                          {formatDuration(recordingDuration)}
                        </Animated.Text>

                        <Text className="text-sm font-base_500 text-textColors-primary text-center">
                          {translate('post.voiceRecorderField.tapToStop')}
                        </Text>

                        <View className="relative w-[60px] h-[60px] items-center justify-center">
                          <TouchableOpacity_
                            className="w-[50px] h-[50px] rounded-[30px] bg-textColors-border justify-center items-center z-10"
                            onPress={() => void _stopRecording(onChange)}
                            eventId={EDIT_LIFE_MOMENT_IDS.STOP_VOICE_RECORDING}>
                            <View className="w-5 h-5 bg-primary-500 rounded-[2px]" />
                          </TouchableOpacity_>
                          <Animated.View
                            className="absolute w-[70px] h-[70px] rounded-[35px] border-2 border-primary-500 z-[1]"
                            style={{
                              transform: [{ scale: breathingAnim }],
                            }}
                          />
                        </View>
                      </View>
                    </>
                  ) : recordingPath ? (
                    // 录音完成UI
                    <>
                      <View className="flex-1 justify-center items-center gap-5 py-[70px] px-5">
                        <VoiceMessagePlayer
                          uri={value?.uri || recordingPath || ''}
                          enableContainerBorder={false}
                        />
                      </View>
                      <View
                        className={`flex-row items-center pt-4 px-4 border-t border-textColors-border`}
                        style={{ marginBottom: insets.bottom + 16 }}>
                        <TouchableOpacity_
                          className="mr-3 rounded-full border border-textColors-border w-12 h-12 justify-center items-center"
                          onPress={() => deleteRecording(onChange)}
                          eventId={EDIT_LIFE_MOMENT_IDS.DELETE_VOICE_RECORDING}>
                          <FontAwesome
                            name="trash-o"
                            size={24}
                            color={colors.primary[500]}
                          />
                        </TouchableOpacity_>
                        <Button
                          className="flex-1"
                          textClassName="font-base_500 text-base"
                          onPress={() => _closeRecordingBottomSheet()}
                          label={translate('post.voiceRecorderField.done')}
                          size="lg"
                        />
                      </View>
                    </>
                  ) : (
                    // 未开始录音UI
                    <View className="flex-1 justify-center items-center gap-5 py-[70px] px-5">
                      <Text className="text-sm font-base_500 text-textColors-primary text-center">
                        {translate('post.voiceRecorderField.tapToRecord')}
                      </Text>

                      <View className="relative w-[60px] h-[60px] items-center justify-center">
                        <TouchableOpacity_
                          className="w-[50px] h-[50px] rounded-[30px] bg-primary-500 justify-center items-center z-10"
                          onPress={() => void _startRecording(onChange)}
                          eventId={EDIT_LIFE_MOMENT_IDS.START_VOICE_RECORDING}>
                          <FontAwesome5
                            name="microphone"
                            size={20}
                            color={colors.white}
                          />
                        </TouchableOpacity_>
                        <View className="absolute w-[60px] h-[60px] rounded-[40px] border-2 border-primary-500 z-0"></View>
                      </View>
                    </View>
                  )}
                </BottomSheetView>
              </BottomSheetModal>
            </View>
          );
        }}
      />
    </View>
  );
};

export default VoiceRecorderField;
