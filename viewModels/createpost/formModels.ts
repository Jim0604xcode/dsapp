/*eslint-disable*/
import { SelectionOption } from '@/components/ui/SelectionBottomSheet';
import {
  FormModel,
  PostType,
  LifeMomentSubType,
  LifeTrajectorySubType,
  ComponentType,
  MediaFile,
  FormValues,
  SayToYouSubType,
} from './type';
import { translate } from '@/lib';
import mime from 'react-native-mime-types';

export const WEATHER_OPTIONS: SelectionOption[] = [
  {
    id: 'sunny',
    nameZh: translate('post.createPost.weatherOptions.sunny'),
    nameEn: 'Sunny',
    icon: '☀️',
  },
  {
    id: 'cloudy',
    nameZh: translate('post.createPost.weatherOptions.cloudy'),
    nameEn: 'Cloudy',
    icon: '☁️',
  },
  {
    id: 'overcast',
    nameZh: translate('post.createPost.weatherOptions.overcast'),
    nameEn: 'Overcast',
    icon: '⛅',
  },
  {
    id: 'rainy',
    nameZh: translate('post.createPost.weatherOptions.rainy'),
    nameEn: 'Rainy',
    icon: '🌦️',
  },
  {
    id: 'snow',
    nameZh: translate('post.createPost.weatherOptions.snow'),
    nameEn: 'Snowy',
    icon: '⛄',
  },
  {
    id: 'thunderStorm',
    nameZh: translate('post.createPost.weatherOptions.thunderStorm'),
    nameEn: 'Thunder Storm',
    icon: '⛈️',
  },
  {
    id: 'foggy',
    nameZh: translate('post.createPost.weatherOptions.foggy'),
    nameEn: 'Foggy',
    icon: '🌫️',
  },
  {
    id: 'hail',
    nameZh: translate('post.createPost.weatherOptions.hail'),
    nameEn: 'Hail',
    icon: '❄️',
  },
  {
    id: 'windy',
    nameZh: translate('post.createPost.weatherOptions.windy'),
    nameEn: 'Windy',
    icon: '🌬️',
  },
  {
    id: 'blizzard',
    nameZh: translate('post.createPost.weatherOptions.blizzard'),
    nameEn: 'Blizzard',
    icon: '🌨️',
  },
  {
    id: 'typhoon',
    nameZh: translate('post.createPost.weatherOptions.typhoon'),
    nameEn: 'Typhoon',
    icon: '🌀',
  },
];

// === 共用區塊：動態生成 sections ===
const createCommonMomentSections = () => [
  {
    sectionTitle: () => translate('post.createPost.from.section.background'),
    components: [
      ComponentType.START_DATE_WITH_END_DATE,
      ComponentType.WEATHER,
      ComponentType.PARTICIPANTS_INPUT,
      ComponentType.LOCATION,
    ],
  },
  {
    sectionTitle: () => '',
    components: [ComponentType.SLIDER_MOTION_RATE],
  },
  {
    sectionTitle: () => translate('post.createPost.from.section.info'),
    components: [
      ComponentType.TITLE,
      ComponentType.CONTENT,
      ComponentType.VIDEOS_AND_IMAGES,
      ComponentType.VOICE,
    ],
  },
];

const createCommonLifeTrackSections = () => [
  {
    sectionTitle: () => translate('post.createPost.from.section.background'),
    components: [
      ComponentType.DATE_PICKER_WITH_MIN_MAX_WITH_AGE,
      ComponentType.AGE_INPUT_REQUIRED,
    ],
  },
  {
    sectionTitle: () => '',
    components: [ComponentType.SLIDER_MOTION_RATE],
  },
  {
    sectionTitle: () => translate('post.createPost.from.section.info'),
    components: [
      ComponentType.TITLE,
      ComponentType.CONTENT,
      ComponentType.VIDEOS_AND_IMAGES,
      ComponentType.VOICE,
    ],
  },
];

const createCommonSayToYouSections = () => [
  {
    sectionTitle: () => '',
    components: [
      ComponentType.TITLE,
      ComponentType.CONTENT,
      ComponentType.VIDEOS_AND_IMAGES,
      ComponentType.VOICE,
    ],
  },
];

// === Life Moment 各子類型 ===
export const smallHappinessForm = (): FormModel => ({
  postType: PostType.LIFE_MOMENT,
  subType: LifeMomentSubType.SMALL_HAPPINESS,
  sections: createCommonMomentSections(),
});

export const gratitudeForm = (): FormModel => ({
  postType: PostType.LIFE_MOMENT,
  subType: LifeMomentSubType.GRATITUDE,
  sections: createCommonMomentSections(),
});

export const savingHappinessForm = (): FormModel => ({
  postType: PostType.LIFE_MOMENT,
  subType: LifeMomentSubType.SAVING_HAPPINESS,
  sections: createCommonMomentSections(),
});

export const proudMomentsForm = (): FormModel => ({
  postType: PostType.LIFE_MOMENT,
  subType: LifeMomentSubType.PROUD_MOMENTS,
  sections: [
    {
      sectionTitle: () => translate('post.createPost.from.section.background'),
      components: [
        ComponentType.START_DATE_WITH_END_DATE,
        ComponentType.WEATHER,
        ComponentType.ACADEMIC_WORK_INTEREST_INPUT_REQUIRED,
        ComponentType.SCHOOL_SCORE_INPUT_REQUIRED,
      ],
    },
    {
      sectionTitle: () => '',
      components: [ComponentType.SLIDER_MOTION_RATE],
    },
    {
      sectionTitle: () => translate('post.createPost.from.section.info'),
      components: [
        ComponentType.TITLE,
        ComponentType.CONTENT,
        ComponentType.VIDEOS_AND_IMAGES,
        ComponentType.VOICE,
      ],
    },
  ],
});

export const healingSadnessForm = (): FormModel => ({
  postType: PostType.LIFE_MOMENT,
  subType: LifeMomentSubType.HEALING_SADNESS,
  sections: [
    {
      sectionTitle: () => translate('post.createPost.from.section.background'),
      components: [
        ComponentType.START_DATE_WITH_END_DATE,
        ComponentType.WHO_SADNESS_INPUT,
      ],
    },
    {
      sectionTitle: () => '',
      components: [ComponentType.SLIDER_MOTION_RATE],
    },
    {
      sectionTitle: () => translate('post.createPost.from.section.info'),
      components: [
        ComponentType.TITLE,
        ComponentType.CONTENT,
        ComponentType.VIDEOS_AND_IMAGES,
        ComponentType.VOICE,
      ],
    },
  ],
});

export const regretsForm = (): FormModel => ({
  postType: PostType.LIFE_MOMENT,
  subType: LifeMomentSubType.REGRETS,
  sections: createCommonMomentSections(),
});

export const iWantToRantForm = (): FormModel => ({
  postType: PostType.LIFE_MOMENT,
  subType: LifeMomentSubType.I_WANT_TO_RANT,
  sections: [
    {
      sectionTitle: () => translate('post.createPost.from.section.background'),
      components: [
        ComponentType.START_DATE_WITH_END_DATE,
        ComponentType.PARTICIPANTS_INPUT,
      ],
    },
    {
      sectionTitle: () => '',
      components: [ComponentType.SLIDER_MOTION_RATE],
    },
    {
      sectionTitle: () => translate('post.createPost.from.section.info'),
      components: [
        ComponentType.TITLE,
        ComponentType.CONTENT,
        ComponentType.VIDEOS_AND_IMAGES,
        ComponentType.VOICE,
      ],
    },
  ],
});

export const randomNotesForm = (): FormModel => ({
  postType: PostType.LIFE_MOMENT,
  subType: LifeMomentSubType.RANDOM_NOTES,
  sections: createCommonMomentSections(),
});

export const specialJournalForm = (): FormModel => ({
  postType: PostType.LIFE_MOMENT,
  subType: LifeMomentSubType.SPECIAL_JOURNAL,
  sections: createCommonMomentSections(),
});

export const cherishedAnniversariesForm = (): FormModel => ({
  postType: PostType.LIFE_MOMENT,
  subType: LifeMomentSubType.CHERISHED_ANNIVERSARIES,
  sections: createCommonMomentSections(),
});

export const travelSnapshotsForm = (): FormModel => ({
  postType: PostType.LIFE_MOMENT,
  subType: LifeMomentSubType.TRAVEL_SNAPSHOTS,
  sections: createCommonMomentSections(),
});

export const gourmetLifeForm = (): FormModel => ({
  postType: PostType.LIFE_MOMENT,
  subType: LifeMomentSubType.GOURMET_LIFE,
  sections: [
    {
      sectionTitle: () => translate('post.createPost.from.section.background'),
      components: [
        ComponentType.START_DATE_WITH_END_DATE,
        ComponentType.WEATHER,
        ComponentType.LOCATION,
        ComponentType.RESTAURANT_NAME_INPUT,
        ComponentType.FOOD_NAME_INPUT,
      ],
    },
    {
      sectionTitle: () => '',
      components: [ComponentType.SLIDER_MOTION_RATE],
    },
    {
      sectionTitle: () => translate('post.createPost.from.section.info'),
      components: [
        ComponentType.TITLE,
        ComponentType.CONTENT,
        ComponentType.VIDEOS_AND_IMAGES,
        ComponentType.VOICE,
      ],
    },
  ],
});

// === Life Track 各階段 ===
export const infancyForm = (): FormModel => ({
  postType: PostType.LIFE_TRACK,
  subType: LifeTrajectorySubType.INFANCY,
  sections: createCommonLifeTrackSections(),
});

export const primarySchoolForm = (): FormModel => ({
  postType: PostType.LIFE_TRACK,
  subType: LifeTrajectorySubType.PRIMARY_SCHOOL,
  sections: createCommonLifeTrackSections(),
});

export const secondarySchoolForm = (): FormModel => ({
  postType: PostType.LIFE_TRACK,
  subType: LifeTrajectorySubType.SECONDARY_SCHOOL,
  sections: createCommonLifeTrackSections(),
});

export const universityForm = (): FormModel => ({
  postType: PostType.LIFE_TRACK,
  subType: LifeTrajectorySubType.UNIVERSITY,
  sections: createCommonLifeTrackSections(),
});

export const workForm = (): FormModel => ({
  postType: PostType.LIFE_TRACK,
  subType: LifeTrajectorySubType.WORK,
  sections: createCommonLifeTrackSections(),
});

export const marriageForm = (): FormModel => ({
  postType: PostType.LIFE_TRACK,
  subType: LifeTrajectorySubType.MARRIAGE,
  sections: createCommonLifeTrackSections(),
});

export const childrenForm = (): FormModel => ({
  postType: PostType.LIFE_TRACK,
  subType: LifeTrajectorySubType.CHILDREN,
  sections: createCommonLifeTrackSections(),
});

export const retirementForm = (): FormModel => ({
  postType: PostType.LIFE_TRACK,
  subType: LifeTrajectorySubType.RETIREMENT,
  sections: createCommonLifeTrackSections(),
});

// === Say To You ===
const sayToYouForm = (): FormModel => ({
  postType: PostType.SAY_TO_YOU,
  subType: SayToYouSubType.THANKS_TO_YOU,
  sections: createCommonSayToYouSections(),
});

const sorryForm = (): FormModel => ({
  postType: PostType.SAY_TO_YOU,
  subType: SayToYouSubType.SORRY,
  sections: createCommonSayToYouSections(),
});

const haveSomethingToTellYouForm = (): FormModel => ({
  postType: PostType.SAY_TO_YOU,
  subType: SayToYouSubType.HAVE_SOMETHING_TO_TELL_YOU,
  sections: createCommonSayToYouSections(),
});

const gratefulForYouForm = (): FormModel => ({
  postType: PostType.SAY_TO_YOU,
  subType: SayToYouSubType.GRATEFUL_FOR_YOU,
  sections: createCommonSayToYouSections(),
});

// === Base Forms ===
export const lifeMomentBaseForm = (): FormModel => ({
  postType: PostType.LIFE_MOMENT,
  sections: createCommonMomentSections(),
});

export const lifeTrackBaseForm = (): FormModel => ({
  postType: PostType.LIFE_TRACK,
  sections: [
    {
      sectionTitle: () => translate('post.createPost.from.section.background'),
      components: [
        ComponentType.DATE_PICKER_WITH_MIN_MAX_WITH_AGE,
        ComponentType.AGE_INPUT,
      ],
    },
    {
      sectionTitle: () => '',
      components: [ComponentType.SLIDER_MOTION_RATE],
    },
    {
      sectionTitle: () => translate('post.createPost.from.section.info'),
      components: [
        ComponentType.TITLE,
        ComponentType.CONTENT,
        ComponentType.VIDEOS_AND_IMAGES,
        ComponentType.VOICE,
      ],
    },
  ],
});

// === Mapping ===
const subTypeFormMapping: Record<string, Record<string, () => FormModel>> = {
  [PostType.LIFE_MOMENT]: {
    [LifeMomentSubType.SMALL_HAPPINESS]: smallHappinessForm,
    [LifeMomentSubType.GRATITUDE]: gratitudeForm,
    [LifeMomentSubType.SAVING_HAPPINESS]: savingHappinessForm,
    [LifeMomentSubType.PROUD_MOMENTS]: proudMomentsForm,
    [LifeMomentSubType.HEALING_SADNESS]: healingSadnessForm,
    [LifeMomentSubType.REGRETS]: regretsForm,
    [LifeMomentSubType.I_WANT_TO_RANT]: iWantToRantForm,
    [LifeMomentSubType.RANDOM_NOTES]: randomNotesForm,
    [LifeMomentSubType.SPECIAL_JOURNAL]: specialJournalForm,
    [LifeMomentSubType.CHERISHED_ANNIVERSARIES]: cherishedAnniversariesForm,
    [LifeMomentSubType.TRAVEL_SNAPSHOTS]: travelSnapshotsForm,
    [LifeMomentSubType.GOURMET_LIFE]: gourmetLifeForm,
  },
  [PostType.LIFE_TRACK]: {
    [LifeTrajectorySubType.INFANCY]: infancyForm,
    [LifeTrajectorySubType.PRIMARY_SCHOOL]: primarySchoolForm,
    [LifeTrajectorySubType.SECONDARY_SCHOOL]: secondarySchoolForm,
    [LifeTrajectorySubType.UNIVERSITY]: universityForm,
    [LifeTrajectorySubType.WORK]: workForm,
    [LifeTrajectorySubType.MARRIAGE]: marriageForm,
    [LifeTrajectorySubType.CHILDREN]: childrenForm,
    [LifeTrajectorySubType.RETIREMENT]: retirementForm,
  },
  [PostType.SAY_TO_YOU]: {
    [SayToYouSubType.THANKS_TO_YOU]: sayToYouForm,
    [SayToYouSubType.SORRY]: sorryForm,
    [SayToYouSubType.HAVE_SOMETHING_TO_TELL_YOU]: haveSomethingToTellYouForm,
    [SayToYouSubType.GRATEFUL_FOR_YOU]: gratefulForYouForm,
  },
};

// === 工具函數 ===
export const convertUrlsToMediaFiles = (
  urls: string[] | undefined,
  type: 'image' | 'video' | 'audio',
): MediaFile[] => {
  if (!urls || !Array.isArray(urls)) return [];
  return urls.map((url, index) => {
    const name = url.split('?')[0].split('/').pop() || `${type}-${index}`;
    const mimeType = mime.lookup(name) || 'application/octet-stream';
    return {
      id: `${type}-${index}`,
      uri: url,
      type: type,
      name,
      mimeType,
    };
  });
};

export const getBaseFormModelByPostType = (postType: PostType): FormModel => {
  switch (postType) {
    case PostType.LIFE_MOMENT:
      return lifeMomentBaseForm();
    case PostType.LIFE_TRACK:
      return lifeTrackBaseForm();
    case PostType.SAY_TO_YOU:
      return sayToYouForm();
    default:
      return lifeMomentBaseForm();
  }
};

export const getFormModelByPostTypeAndSubType = (
  postType: PostType,
  subType?: string,
): FormModel => {
  if (!subType) {
    return getBaseFormModelByPostType(postType);
  }

  const factory = subTypeFormMapping[postType]?.[subType];
  if (factory) {
    return factory();
  }

  return getBaseFormModelByPostType(postType);
};

const COMPONENT_FIELDS_MAP: Record<ComponentType, string[]> = {
  [ComponentType.START_DATE_WITH_END_DATE]: ['startDate', 'endDate'],
  [ComponentType.DATE_PICKER]: ['startDate', 'endDate'],
  [ComponentType.DATE_PICKER_WITH_MIN_MAX_WITH_AGE]: ['startDate', 'endDate'],
  [ComponentType.AGE_INPUT]: ['age'],
  [ComponentType.AGE_INPUT_REQUIRED]: ['age'],
  [ComponentType.SLIDER_MOTION_RATE]: ['motionRate'],
  [ComponentType.TITLE]: ['title'],
  [ComponentType.CONTENT]: ['content'],
  [ComponentType.VIDEOS_AND_IMAGES]: ['photos', 'videos'],
  [ComponentType.VOICE]: ['voice'],
  [ComponentType.WEATHER]: ['weather'],
  [ComponentType.PARTICIPANTS_INPUT]: ['participants'],
  [ComponentType.WHO_SADNESS_INPUT]: ['participants'],
  [ComponentType.LOCATION]: ['location'],
  [ComponentType.RESTAURANT_NAME_INPUT]: ['restaurantName'],
  [ComponentType.FOOD_NAME_INPUT]: ['foodName'],
  [ComponentType.ACADEMIC_WORK_INTEREST_INPUT_REQUIRED]: [
    'academicWorkInterest',
  ],
  [ComponentType.SCHOOL_SCORE_INPUT_REQUIRED]: ['schoolScore'],
};

export const getAllowedFieldsByFormModel = (
  postType: PostType,
  subType?: string,
): string[] => {
  const model = getFormModelByPostTypeAndSubType(postType, subType);
  const fields = new Set<string>(['postType', 'subType']);

  model.sections.forEach(section => {
    section.components.forEach(component => {
      const mapped = COMPONENT_FIELDS_MAP[component];
      if (mapped && mapped.length > 0) {
        mapped.forEach(f => fields.add(f));
      }
    });
  });

  return Array.from(fields);
};

export const filterFormValuesByFormModel = (
  values: FormValues,
  postType: PostType,
  subType?: string,
) => {
  const allowedKeys = getAllowedFieldsByFormModel(postType, subType);
  const result: {
    [key: string]:
      | string
      | number
      | string[]
      | MediaFile
      | MediaFile[]
      | null
      | undefined;
  } = {};

  allowedKeys.forEach(key => {
    const v = (values as { [k: string]: unknown })[key];
    result[key] = v as
      | string
      | number
      | string[]
      | MediaFile
      | MediaFile[]
      | null
      | undefined;
  });

  return result;
};

export const getFormModelByPostType = getBaseFormModelByPostType;
