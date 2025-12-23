import { PermissionsUser } from '@/api/posts/types';
export enum PostType {
  LIFE_MOMENT = 'life_moment',
  LIFE_TRACK = 'life_trajectory',
  SAY_TO_YOU = 'message_to_you',
}

export enum SectionPostType {
  LIFE_MOMENT_AND_LIFE_TRACK = 'LIFE_MOMENT_AND_LIFE_TRACK',
  LIFE_MOMENT = PostType.LIFE_MOMENT,
  SAY_TO_YOU = PostType.SAY_TO_YOU,
}

export enum HomeSectionKey {
  MY_LIFE_MOMENTS = 'myLifeMoments',
  SHARED_LIFE_MOMENTS = 'sharedLifeExperiencesData',
  MSG_TO_ME = 'msgToMe',
}
export enum PLOType {
  VALUE_OF_LIFE = 'value_of_life',
  LIFE_INSIGHTS = 'life_insights',
  EPITAPH = 'epitaph',
}

export enum LifeMomentSubType {
  SMALL_HAPPINESS = 'SMALL_HAPPINESS',
  GRATITUDE = 'GRATITUDE',
  SAVING_HAPPINESS = 'SAVING_HAPPINESS',
  PROUD_MOMENTS = 'PROUD_MOMENTS',
  HEALING_SADNESS = 'HEALING_SADNESS',
  REGRETS = 'REGRETS',
  I_WANT_TO_RANT = 'I_WANT_TO_RANT',
  RANDOM_NOTES = 'RANDOM_NOTES',
  SPECIAL_JOURNAL = 'SPECIAL_JOURNAL',
  CHERISHED_ANNIVERSARIES = 'CHERISHED_ANNIVERSARIES',
  TRAVEL_SNAPSHOTS = 'TRAVEL_SNAPSHOTS',
  GOURMET_LIFE = 'GOURMET_LIFE',
  PETS_AND_ME = 'PETS_AND_ME',
}

export enum LifeTrajectorySubType {
  INFANCY = 'INFANCY',
  PRIMARY_SCHOOL = 'PRIMARY_SCHOOL',
  SECONDARY_SCHOOL = 'SECONDARY_SCHOOL',
  UNIVERSITY = 'UNIVERSITY',
  WORK = 'WORK',
  MARRIAGE = 'MARRIAGE',
  CHILDREN = 'CHILDREN',
  RETIREMENT = 'RETIREMENT',
}

export enum SayToYouSubType {
  THANKS_TO_YOU = 'THANKS_TO_YOU',
  SORRY = 'SORRY',
  HAVE_SOMETHING_TO_TELL_YOU = 'HAVE_SOMETHING_TO_TELL_YOU',
  GRATEFUL_FOR_YOU = 'GRATEFUL_FOR_YOU',
}

export interface PostSubType {
  typeCode: string;
  name: string;
  description: string;
}

export interface FormSection {
  sectionTitle: string;
  components: string[];
}

export enum ComponentType {
  DATE_PICKER = 'DATE_PICKER',
  DATE_PICKER_WITH_MIN_MAX_WITH_AGE = 'DATE_PICKER_WITH_MIN_MAX_WITH_AGE',
  WHO_SADNESS_INPUT = 'WHO_SADNESS_INPUT',
  START_DATE_WITH_END_DATE = 'START_DATE_WITH_END_DATE',
  LOCATION = 'LOCATION',
  WEATHER = 'WEATHER',
  SLIDER_MOTION_RATE = 'SLIDER_MOTION_RATE',
  VIDEOS_AND_IMAGES = 'VIDEOS_AND_IMAGES',
  VOICE = 'VOICE',
  TITLE = 'TITLE',
  CONTENT = 'CONTENT',
  PARTICIPANTS_INPUT = 'PARTICIPANTS_INPUT',
  RESTAURANT_NAME_INPUT = 'RESTAURANT_NAME_INPUT',
  FOOD_NAME_INPUT = 'FOOD_NAME_INPUT',
  ACADEMIC_WORK_INTEREST_INPUT_REQUIRED = 'ACADEMIC_WORK_INTEREST_INPUT_REQUIRED',
  SCHOOL_SCORE_INPUT_REQUIRED = 'SCHOOL_SCORE_INPUT_REQUIRED',
  AGE_INPUT = 'AGE_INPUT',
  AGE_INPUT_REQUIRED = 'AGE_INPUT_REQUIRED',
}
export interface FormModel {
  postType: PostType;
  subType?: LifeMomentSubType | LifeTrajectorySubType | SayToYouSubType;
  fromHeaderName?: string;
  fromHeaderDescription?: string;
  sections: {
    sectionTitle: () => string;
    components: ComponentType[];
  }[];
}
export interface ComponentProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  register: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  errors: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  watch: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setValue: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getValues: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

export interface ComponentMapping {
  [key: string]: React.ComponentType<ComponentProps>;
}

export enum FormStatus {
  CREATING = 'creating',
  EDITING = 'editing',
  DRAFT = 'draft',
}

export interface FormValues {
  postType?: PostType;
  subType?: string;
  title?: string;
  content?: string;
  startDate?: string;
  endDate?: string;
  motionRate?: number;
  weather?: string;
  participants?: string;
  restaurantName?: string;
  foodName?: string;
  academicWorkInterest?: string;
  schoolScore?: string;
  age?: string;
  location?: string | null;
  photos?: MediaFile[];
  videos?: MediaFile[];
  voice?: MediaFile;
  existingImageNames?: string[];
  existingVideoNames?: string[];
  existingVoiceNames?: string[];
  id?: number | null;
  updated_at?: string;
  status?: 'draft' | 'published';
}

export type FileType = 'image' | 'video' | 'audio';

export interface MediaFile {
  id: string;
  uri: string;
  type: FileType;
  name?: string;
  duration?: number;
  file?: File; // Store actual File object
  mimeType?: string;
}

export interface DraftPost {
  id: number;
  postType: PostType | PLOType;
  subType?: LifeMomentSubType | LifeTrajectorySubType | string;
  formValues: FormValues;
  lastUpdated: string;
  sharedToList?: PermissionsUser[];
}

// Haven't use
export const Add_MORE_POST_TYPES = 'add_more_post_types';
export type PrivacyOption = 'private' | 'specificUsers';

export const postTypeMapping = (postType: PostType) => {
  switch (postType) {
    case PostType.LIFE_MOMENT:
      return HomeSectionKey.MY_LIFE_MOMENTS;
    case PostType.LIFE_TRACK:
      return HomeSectionKey.SHARED_LIFE_MOMENTS;
    case PostType.SAY_TO_YOU:
      return HomeSectionKey.MSG_TO_ME;
  }
};
