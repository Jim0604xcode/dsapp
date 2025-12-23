import { Route } from 'react-native-tab-view';
import { translate } from '@/lib';

// Define all types used in the life flow feature
export type DateRangeOptionType = 'all' | 'week' | 'month' | 'custom';
export interface PostTypeFilterItemType {
  id: string;
  label: string;
  description: string;
}

export interface PostTypeFilterList {
  items: PostTypeFilterItemType[];
}

export interface DateRangeOption {
  value: DateRangeOptionType;
  label: string;
}

export interface DateFilterOptions {
  allDates: string;
  pastWeek: string;
  pastMonth: string;
  custom: string;
}

export interface DateRangeFilter {
  startDate: string;
  endDate: string;
}

export interface FilterOption {
  id: string;
  label: string;
}

export enum FilterType {
  DATE = 'date',
  MOMENT = 'moment',
  LIFE_TYPE = 'lifeType',
  LIFE_TRACK = 'lifeTrack',
}

export enum TabType {
  LIFE_MOMENT = 'life_moment',
  LIFE_TRACK = 'life_trajectory',
}

export enum MoreOptionsMode {
  VIEW_ONLY = 'view_only',
  EDIT = 'edit',
  DRAFT = 'draft',
}
export enum PostMode {
  NORMAL = 'normal',
  DRAFT = 'draft',
}

export const filterDefaults = {
  dateRangeOptions: [
    {
      value: 'all' as DateRangeOptionType,
      label: translate('post.lifeFlow.filter.allDates'),
    },
    {
      value: 'week' as DateRangeOptionType,
      label: translate('post.lifeFlow.filter.lastWeek'),
    },
    {
      value: 'month' as DateRangeOptionType,
      label: translate('post.lifeFlow.filter.lastMonth'),
    },
    {
      value: 'custom' as DateRangeOptionType,
      label: translate('post.lifeFlow.filter.customRange'),
    },
  ] as DateRangeOption[],
  motionRateOptions: Array.from({ length: 21 }, (_, i) => ({
    id: String(i),
    label: String(i),
  })),
  tabs: [
    {
      key: TabType.LIFE_MOMENT,
      title: translate('post.lifeFlow.filter.lifeMomentTab'),
    },
    {
      key: TabType.LIFE_TRACK,
      title: translate('post.lifeFlow.filter.lifeTrackTab'),
    },
  ],
};
export type TabRoute = Route & {
  key: string;
  title: string;
};

export type PostSearchText = string | null;
