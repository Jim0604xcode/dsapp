import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Control, Controller, FieldErrors, FieldValues } from 'react-hook-form';
import Slider from '@react-native-community/slider';
import { ComponentProps, PostType } from '@/viewModels/createpost/type';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, Text } from '@/components/ui';
import { getMoodIcon } from '@/utils/postUtil';
import { translate } from '@/lib';

interface SliderMotionRateFieldProps extends ComponentProps {
  name?: string;
  // label?: string;
  minValue?: number;
  maxValue?: number;
  step?: number;
  required?: boolean;
  postType?: PostType;
  control: Control<FieldValues> | undefined;
  errors: FieldErrors<FieldValues> | undefined;
}

const SliderMotionRateField: React.FC<SliderMotionRateFieldProps> = ({
  control,
  errors,
  name = 'motionRate',
  // label = translate('post.sliderMotionRateField.label'),
  minValue = -10,
  maxValue = 10,
  step = 1,
  required = true,
  // postType,
}) => {
  const MoodIconComponent: React.FC<{ motionRate: number }> = ({
    motionRate,
  }) => {
    const Icon = getMoodIcon(motionRate);
    return <Icon />;
  };

  const getSliderGradient = (): [string, string] => {
    return ['#FFC9C9', '#C1D9FF'];
  };

  const [motionRate, setMotionRate] = useState(0);

  useEffect(() => {
    if (control) {
      const initialValue = control?._formValues?.[name] as number;
      setMotionRate(initialValue);
    }
  }, [control, name]);

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.titleRow}>
          <Text className="text-lg font-bold_700 text-textColors-primary text-left">
            {translate('post.sliderMotionRateField.mood')}
            {required && <Text style={{ color: colors.primary[500] }}>*</Text>}
          </Text>
          <View style={styles.scoreContainer}>
            <MoodIconComponent motionRate={motionRate} />
            <Text className="text-base font-bold_700 text-textColors-primary text-center">
              {motionRate}
            </Text>
          </View>
        </View>
        <Text className="text-sm font-base_500 text-textColors-secondary text-left">
          {translate('post.sliderMotionRateField.desc')}
        </Text>
      </View>

      <Controller
        control={control}
        name={name}
        defaultValue={0}
        render={({
          field: { onChange, value },
        }: {
          field: { onChange: (value: number) => void; value: number };
        }) => (
          <View>
            <View style={styles.sliderContainer}>
              <LinearGradient
                colors={getSliderGradient()}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.sliderTrack}
              />
              <Slider
                style={[styles.slider, { position: 'absolute' }]}
                minimumValue={minValue}
                maximumValue={maxValue}
                step={step}
                value={value || 0}
                onValueChange={setMotionRate}
                onSlidingComplete={onChange}
                minimumTrackTintColor="transparent"
                maximumTrackTintColor="transparent"
                thumbTintColor="#FFFFFF"
              />
            </View>

            <View style={styles.emotionLabelsContainer}>
              <Text className="text-xs font-base_500 text-textColors-secondary text-left">
                {translate('post.sliderMotionRateField.veryUnhappy')}
              </Text>
              <Text className="text-xs font-base_500 text-textColors-secondary text-center">
                {translate('post.sliderMotionRateField.calm')}
              </Text>
              <Text className="text-xs font-base_500 text-textColors-secondary text-right">
                {translate('post.sliderMotionRateField.veryHappy')}
              </Text>
            </View>

            {errors?.[name] && (
              <Text style={styles.errorText}>
                {errors[name]?.message?.toString()}
              </Text>
            )}
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // marginBottom: 20,
    // backgroundColor: '#FFFFFF',
    // borderRadius: 8,
    // shadowColor: 'rgba(0, 0, 0, 0.08)',
    // shadowOffset: { width: 0, height: 4 },
    // shadowOpacity: 1,
    // shadowRadius: 8,
    // elevation: 4,
    // paddingHorizontal: 16,
    // paddingVertical: 16,
  },
  headerContainer: {
    gap: 4,
    marginBottom: 20,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  sliderContainer: {
    position: 'relative',
    height: 40,
    justifyContent: 'center',
    marginBottom: 12,
  },
  sliderTrack: {
    height: 32,
    borderRadius: 20,
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.12)',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  emotionLabelsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },

  errorText: {
    color: colors.error,
    fontSize: 14,
    marginTop: 4,
  },
});

export default SliderMotionRateField;

// import React, { useCallback } from 'react';
// import { StyleSheet, View } from 'react-native';
// import { Control, Controller, FieldErrors, FieldValues } from 'react-hook-form';
// import Slider from '@react-native-community/slider';
// import { ComponentProps, PostType } from '@/viewModels/createpost/type';
// import { LinearGradient } from 'expo-linear-gradient';
// import { colors, Text } from '@/components/ui';
// import { getMoodIcon } from '@/utils/postUtil';
// import { translate } from '@/lib';

// interface SliderMotionRateFieldProps extends ComponentProps {
//   name?: string;
//   label?: string;
//   minValue?: number;
//   maxValue?: number;
//   step?: number;
//   required?: boolean;
//   postType?: PostType;
//   control: Control<FieldValues> | undefined;
//   errors: FieldErrors<FieldValues> | undefined;
// }

// const SliderMotionRateField: React.FC<SliderMotionRateFieldProps> = ({
//   control,
//   errors,
//   name = 'motionRate',
//   label = translate('post.sliderMotionRateField.label'),
//   minValue = -10,
//   maxValue = 10,
//   step = 1,
//   required = true,
//   postType,
// }) => {
//   const MoodIconComponent: React.FC<{ motionRate: number }> = ({
//     motionRate,
//   }) => {
//     const Icon = getMoodIcon(motionRate);
//     return <Icon />;
//   };

//   const getSliderGradient = (): [string, string] => {
//     return ['#C1D9FF', '#FFC9C9'];
//   };

//   return (
//     <View style={styles.container}>
//       <View style={styles.headerContainer}>
//         <View style={styles.titleRow}>
//           <Text className="text-lg font-bold_700 text-textColors-primary text-left">
//             {postType === PostType.LIFE_MOMENT
//               ? label
//               : translate('post.sliderMotionRateField.mood')}
//             {required && <Text style={{ color: colors.primary[500] }}>*</Text>}
//           </Text>
//           <Controller
//             control={control}
//             name={name}
//             defaultValue={0}
//             render={({ field: { value } }: { field: { value: number } }) => (
//               <View style={styles.scoreContainer}>
//                 <MoodIconComponent motionRate={value || 0} />
//                 <Text className="text-base font-bold_700 text-textColors-primary text-center">
//                   {value}
//                 </Text>
//               </View>
//             )}
//           />
//         </View>
//         <Text className="text-sm font-base_500 text-textColors-secondary text-left">
//           {translate('post.sliderMotionRateField.desc')}
//         </Text>
//       </View>

//       <Controller
//         control={control}
//         name={name}
//         defaultValue={0}
//         render={({
//           field: { onChange, value },
//         }: {
//           field: { onChange: (value: number) => void; value: number };
//         }) => {
//           const [localValue, setLocalValue] = React.useState(value || 0);
//           const slidingRef = React.useRef(false);

//           const handleValueChange = (val: number) => {
//             slidingRef.current = true;
//             setLocalValue(val);
//           };

//           const handleSlidingComplete = (val: number) => {
//             slidingRef.current = false;
//             onChange(val);
//           };

//           React.useEffect(() => {
//             if (!slidingRef.current) {
//               setLocalValue(value || 0);
//             }
//           }, [value]);

//           return (
//             <View>
//               <View style={styles.sliderContainer}>
//                 <LinearGradient
//                   colors={getSliderGradient()}
//                   start={{ x: 0, y: 0 }}
//                   end={{ x: 1, y: 0 }}
//                   style={styles.sliderTrack}
//                 />
//                 <Slider
//                   style={[styles.slider, { position: 'absolute' }]}
//                   minimumValue={minValue}
//                   maximumValue={maxValue}
//                   step={step}
//                   // value={localValue}
//                   onValueChange={handleValueChange}
//                   onSlidingComplete={handleSlidingComplete}
//                   minimumTrackTintColor="transparent"
//                   maximumTrackTintColor="transparent"
//                   thumbTintColor="#FFFFFF"
//                 />
//               </View>

//               <View style={styles.emotionLabelsContainer}>
//                 <Text className="text-xs font-base_500 text-textColors-secondary text-left">
//                   {translate('post.sliderMotionRateField.veryUnhappy')}
//                 </Text>
//                 <Text className="text-xs font-base_500 text-textColors-secondary text-center">
//                   {translate('post.sliderMotionRateField.calm')}
//                 </Text>
//                 <Text className="text-xs font-base_500 text-textColors-secondary text-right">
//                   {translate('post.sliderMotionRateField.veryHappy')}
//                 </Text>
//               </View>

//               {errors?.[name] && (
//                 <Text style={styles.errorText}>
//                   {errors[name]?.message?.toString()}
//                 </Text>
//               )}
//             </View>
//           );
//         }}
//       />
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     // marginBottom: 20,
//     // backgroundColor: '#FFFFFF',
//     // borderRadius: 8,
//     // shadowColor: 'rgba(0, 0, 0, 0.08)',
//     // shadowOffset: { width: 0, height: 4 },
//     // shadowOpacity: 1,
//     // shadowRadius: 8,
//     // elevation: 4,
//     // paddingHorizontal: 16,
//     // paddingVertical: 16,
//   },
//   headerContainer: {
//     gap: 4,
//     marginBottom: 20,
//   },
//   titleRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },

//   scoreContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },

//   sliderContainer: {
//     position: 'relative',
//     height: 40,
//     justifyContent: 'center',
//     marginBottom: 12,
//   },
//   sliderTrack: {
//     height: 32,
//     borderRadius: 20,
//     width: '100%',
//     borderWidth: 1,
//     borderColor: 'rgba(0, 0, 0, 0.12)',
//   },
//   slider: {
//     width: '100%',
//     height: 40,
//   },
//   emotionLabelsContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     width: '100%',
//   },

//   errorText: {
//     color: colors.error,
//     fontSize: 14,
//     marginTop: 4,
//   },
// });

// export default SliderMotionRateField;
