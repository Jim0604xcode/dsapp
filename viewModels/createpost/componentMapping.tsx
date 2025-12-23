import React from 'react';
import { ComponentMapping, ComponentType } from './type';
import WeatherSelector from '@/components/PostCreate/FormSections/WeatherSelector';
import TextInputField from '@/components/PostCreate/FormSections/TextInputField';
import TextAreaField from '@/components/PostCreate/FormSections/TextAreaField';
import DateRangePicker from '@/components/PostCreate/FormSections/DateRangePicker';
import SliderMotionRateField from '@/components/PostCreate/FormSections/SliderMotionRateField';
import VoiceRecorderField from '@/components/PostCreate/FormSections/VoiceRecorderField';
import VideoAndImagesField from '@/components/PostCreate/ContentFields/VideoAndImagesField';
import { translate } from '@/lib';
import { useAuth } from '@/hooks/useAuth';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const AgeRangeField = (props: any) => {
  const { getAge } = useAuth();
  const age = getAge();
  return (
    <TextInputField
      {...props}
      name="age"
      keyboardType="numeric"
      maxLength={3}
      rules={{
        pattern: {
          value: /^[0-9]*$/,
          message: translate('post.createPost.from.age.placeholder'),
        },
        max: {
          value: age,
          message: translate('errors.form.age'),
        },
        min: {
          value: 0,
          message: translate('errors.form.age'),
        },
      }}
      label={translate('post.createPost.from.age.label')}
      placeholder={translate('post.createPost.from.age.placeholder')}
    />
  );
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ParticipantsInputField = (props: any) => (
  <TextInputField
    {...props}
    name="participants"
    label={translate('post.createPost.from.participants.label')}
    placeholder={translate('post.createPost.from.participants.placeholder')}
  />
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const LocationInputField = (props: any) => (
  <TextInputField
    {...props}
    name="location"
    label={translate('post.createPost.from.location.label')}
    placeholder={translate('post.createPost.from.location.placeholder')}
  />
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const RestaurantNameInputField = (props: any) => (
  <TextInputField
    {...props}
    name="restaurantName"
    label={translate('post.createPost.from.restaurantName.label')}
    placeholder={translate('post.createPost.from.restaurantName.placeholder')}
  />
);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const FoodNameInputField = (props: any) => (
  <TextInputField
    {...props}
    name="foodName"
    label={translate('post.createPost.from.foodName.label')}
    placeholder={translate('post.createPost.from.foodName.placeholder')}
  />
);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const AcademicWorkInterestInputField = (props: any) => (
  <TextInputField
    {...props}
    name="academicWorkInterest"
    label={translate('post.createPost.from.academicWorkInterest.label')}
    placeholder={translate(
      'post.createPost.from.academicWorkInterest.placeholder',
    )}
    required={true}
  />
);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SchoolScoreInputField = (props: any) => (
  <TextInputField
    {...props}
    name="schoolScore"
    label={translate('post.createPost.from.schoolScore.label')}
    placeholder={translate('post.createPost.from.schoolScore.placeholder')}
    required={true}
  />
);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const WhoSadnessInputField = (props: any) => (
  <TextInputField
    {...props}
    name="participants"
    label={translate('post.createPost.from.whoSadness.label')}
    placeholder={translate('post.createPost.from.whoSadness.placeholder')}
  />
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const DatePickerWithMinMaxWithAge = (props: any) => {
  const { userInfo } = useAuth();
  const hundredYearsAgo = (() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 100);
    return d;
  })();
  const minDate = userInfo?.birthdate
    ? new Date(userInfo?.birthdate)
    : hundredYearsAgo;

  const today = new Date();
  return (
    <DateRangePicker {...props} minimumDate={minDate} maximumDate={today} />
  );
};

export const componentMap: ComponentMapping = {
  [ComponentType.START_DATE_WITH_END_DATE]: DateRangePicker,
  [ComponentType.DATE_PICKER_WITH_MIN_MAX_WITH_AGE]:
    DatePickerWithMinMaxWithAge,
  [ComponentType.LOCATION]: LocationInputField,
  [ComponentType.WEATHER]: WeatherSelector,
  [ComponentType.SLIDER_MOTION_RATE]: SliderMotionRateField,
  [ComponentType.TITLE]: TextInputField,
  [ComponentType.CONTENT]: TextAreaField,
  [ComponentType.VIDEOS_AND_IMAGES]: VideoAndImagesField,
  [ComponentType.VOICE]: VoiceRecorderField,

  [ComponentType.WHO_SADNESS_INPUT]: WhoSadnessInputField,
  [ComponentType.PARTICIPANTS_INPUT]: ParticipantsInputField,
  [ComponentType.RESTAURANT_NAME_INPUT]: RestaurantNameInputField,
  [ComponentType.FOOD_NAME_INPUT]: FoodNameInputField,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [ComponentType.ACADEMIC_WORK_INTEREST_INPUT_REQUIRED]: (props: any) => (
    <AcademicWorkInterestInputField {...props} required={true} />
  ),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [ComponentType.SCHOOL_SCORE_INPUT_REQUIRED]: (props: any) => (
    <SchoolScoreInputField {...props} required={true} />
  ),
  [ComponentType.AGE_INPUT]: AgeRangeField,
  [ComponentType.AGE_INPUT_REQUIRED]: props => (
    <AgeRangeField {...props} required={true} />
  ),
};

// Get component
export const getComponentByKey = (componentKey: string) => {
  const Component = componentMap[componentKey];

  if (!Component) {
    console.warn(`Component not found: ${componentKey}`);
    return null;
  }

  return Component;
};
