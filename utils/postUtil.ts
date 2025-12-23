import { SvgImages } from '@/assets/images';
import store from '@/store';
import { LifePostTypeItem } from '@/store/user-model';
import { SvgProps } from 'react-native-svg';
import { Language } from '@/lib/i18n/resources';
import { SelectionOption } from '@/components/ui/SelectionBottomSheet';
import _ from 'lodash';
import { PostType, PLOType } from '@/viewModels/createpost/type';
import { formatLifePostTypesForUI } from '@/store/utils';
import { translate } from '@/lib/i18n';

// Define fallback icons for categories that don't have dedicated SVGs yet
type IconKey = keyof typeof SvgImages;
// Map category IDs to SvgImages keys
export const getCategoryIcon = (
  categoryId: string,
): React.FC<SvgProps> | null => {
  const iconMapping: Record<string, IconKey> = {
    SMALL_HAPPINESS: 'SmallHappiness',
    SAVING_HAPPINESS: 'SavingHappiness',
    GRATITUDE: 'Gratitude',
    PROUD_MOMENTS: 'ProudMoments',
    HEALING_SADNESS: 'HealingSadness',
    REGRETS: 'Regrets',
    I_WANT_TO_RANT: 'IWantToRant',
    RANDOM_NOTES: 'RandomNotes',
    SPECIAL_JOURNAL: 'SpecialJournal',
    CHERISHED_ANNIVERSARIES: 'CherishedAnniversaries',
    TRAVEL_SNAPSHOTS: 'TravelSnapshots',
    GOURMET_LIFE: 'GourmetLife',
    PETS_AND_ME: 'PetIcon',
    AddMore: 'AddMore',
  };
  // Get the mapped icon key or use a default
  if (!iconMapping[categoryId]) {
    return SvgImages['LifeMomentCustomFilterType'];
  }

  const icon = SvgImages[iconMapping[categoryId]];
  if (typeof icon === 'object') {
    return null; // or handle the case where icon is an object
  }
  return icon;
};

export const getLifeTrackIcon = (
  trackId: string,
): React.FC<SvgProps> | null => {
  const iconMapping: Record<string, IconKey> = {
    RETIREMENT: 'Retirement',
    CHILDREN: 'Children',
    MARRIAGE: 'Marriage',
    WORK: 'Work',
    UNIVERSITY: 'University',
    SECONDARY_SCHOOL: 'SecondarySchool',
    PRIMARY_SCHOOL: 'PrimarySchool',
    INFANCY: 'Infancy',
    AddMore: 'AddMore',
  };

  // Get the mapped icon key or use a default
  if (!iconMapping[trackId]) {
    return SvgImages['LifeMomentCustomFilterType']; // Fallback icon
  }

  const icon = SvgImages[iconMapping[trackId]];
  if (typeof icon === 'object') {
    return null; // or handle the case where icon is an object
  }
  return icon;
};

export const getMomentPostTypeDetailByTypeId = (
  postTypeId: string,
  language?: 'zh_hk' | 'en' | 'zh_hans',
): LifePostTypeItem | undefined => {
  if (language) {
    const lifeMomentData =
      store.getState().user.lifeMomentTypesObjFilterOptions;
    if (lifeMomentData) {
      const lifeMomentTypeObj = formatLifePostTypesForUI(
        lifeMomentData,
        language,
      );
      const momentFilterOptions = lifeMomentTypeObj.find(
        option => option.id === postTypeId,
      );
      return momentFilterOptions;
    } else {
      return undefined;
    }
  } else {
    const momentFilterOptions =
      store.getState().user.lifeMomentTypesFilterOptions;
    return momentFilterOptions?.items?.find(option => option.id === postTypeId);
  }
};

export const getLifeTrackDetailByTypeId = (
  lifeTrackTypeId: string,
  language?: 'zh_hk' | 'en' | 'zh_hans',
): LifePostTypeItem | undefined => {
  if (language) {
    const lifeTrackData = store.getState().user.lifeTrackObjFilterOptions;
    if (lifeTrackData) {
      const lifeTrackTypeObj = formatLifePostTypesForUI(
        lifeTrackData,
        language,
      );
      const lifeTrackFilterOptions = lifeTrackTypeObj.find(
        option => option.id === lifeTrackTypeId,
      );
      return lifeTrackFilterOptions;
    } else {
      return undefined;
    }
  } else {
    const lifeTrackFilterOptions = store.getState().user.lifeTrackFilterOptions;
    return lifeTrackFilterOptions?.items?.find(
      option => option.id === lifeTrackTypeId,
    );
  }
};

export const getMoodIcon = (motion_rate: number): React.FC<SvgProps> => {
  if (motion_rate > 3) {
    return SvgImages.MoodHappy;
  } else if (motion_rate >= -4) {
    return SvgImages.MoodCalm;
  } else {
    return SvgImages.MoodUnhappy;
  }
};

export const isCustomType = (
  postTypeId: string | undefined,
  postType: PostType,
): boolean => {
  if (!postTypeId || postType === PostType.SAY_TO_YOU) {
    return false;
  }

  if (postType === PostType.LIFE_MOMENT) {
    return (
      getMomentPostTypeDetailByTypeId(postTypeId)?.isCustomItemsType ?? false
    );
  }

  if (postType === PostType.LIFE_TRACK) {
    return getLifeTrackDetailByTypeId(postTypeId)?.isCustomItemsType ?? false;
  }

  return false;
};

export const getSelectionBottomSheetOptionName = (
  data: SelectionOption,
  language: Language = 'zh_hk',
): string => {
  if (!data) return '';
  const nameField = language === 'en' ? 'nameEn' : 'nameZh';
  return _.get(data, nameField, '');
};

export const getSelectionOptionById = (
  id: string,
  data: SelectionOption[],
): SelectionOption | null => {
  if (!id || !data?.length) return null;
  return _.find(data, { id }) || null;
};

export const getPostTypeLabel = (postType: PostType | PLOType): string => {
  let postTypeLabel = translate('post.myDraftList.lifeMoment');
  switch (postType) {
    case PostType.LIFE_MOMENT:
      postTypeLabel = translate('post.myDraftList.lifeMoment');
      break;
    case PostType.LIFE_TRACK:
      postTypeLabel = translate('post.myDraftList.lifeTrack');
      break;
    case PostType.SAY_TO_YOU:
      postTypeLabel = translate('post.myDraftList.messageToYou');
      break;
  }
  return postTypeLabel;
};
