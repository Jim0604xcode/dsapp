/*eslint-disable*/
import { useState, useCallback, useMemo, useEffect } from 'react';
import { useStoreState } from 'easy-peasy';
import moment from 'moment';
import {
  DateRangeOptionType,
  DateRangeFilter,
  TabType,
  PostSearchText,
  DateRangeOption,
} from './types';
import { SvgImages } from '@/assets/images';
import { colors } from '@/components/ui';
import { FilterButtonProps } from '@/components/ui/HorizontalFilterBar';
import { CommonPostRequestParams } from '@/api';
import { translate } from '@/lib';
import type { StoreModel } from '@/store';
import {
  getLifeTrackDetailByTypeId,
  getMomentPostTypeDetailByTypeId,
} from '@/utils/postUtil';
import { FilterLifePostTypeItem } from '@/store/user-model';
import { formatLifePostTypesForUI } from '@/store/utils';

// Convert date to API format (DD-MM-YYYY)
const formatDateForApi = (dateString: string) => {
  const date = new Date(dateString);
  return moment(date).format('DD-MM-YYYY');
};

function CalendarIcon() {
  return SvgImages.Calendar({
    fill: colors.grey[500],
    width: 16,
    height: 16,
  });
}

function HeartIcon() {
  return SvgImages.Heart({
    fill: colors.grey[500],
    width: 16,
    height: 16,
  });
}

function ListIcon() {
  return SvgImages.Filter({
    fill: colors.grey[500],
    width: 16,
    height: 16,
  });
}

function ArrowDownIcon() {
  return SvgImages.SortDown({
    fill: colors.textColors.primary,
    width: 12,
    height: 12,
  });
}

interface UserIsSelectedFilterBefore {
  isSelectedDate: boolean;
  isSelectedMoodRate: boolean;
  isSelectedPostType: boolean;
}

export interface FilterState {
  dateFilter: DateRangeOptionType;
  momentFilter: string;
  selectedMoments: string[];
  selectedLifeTrack: string[];
  minMotionRate: number;
  maxMotionRate: number;
  selectedDateRang: DateRangeFilter;
}

export function useLifeFlowFilterLogic(
  activeTabId: TabType.LIFE_MOMENT | TabType.LIFE_TRACK,
  page: number,
  searchText: PostSearchText = null,
  language: 'zh_hk' | 'en' | 'zh_hans', // 新增可選參數
) {
  const [dateRangeOptions, setDateRangeOptions] = useState<DateRangeOption[]>(
    [],
  );

  useEffect(() => {
    setDateRangeOptions([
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
    ]);
  }, [language, setDateRangeOptions]);
  const [momentFilterOptions, setMomentFilterOption] =
    useState<FilterLifePostTypeItem>();
  const [lifeTrackFilterOptions, setLifeTrackFilterOptions] =
    useState<FilterLifePostTypeItem>();
  // const { language } = useLanguage();
  const lifeMomentData = useStoreState(
    (state: StoreModel) => state.user.lifeMomentTypesObjFilterOptions,
  );
  const lifeTrackData = useStoreState(
    (state: StoreModel) => state.user.lifeTrackObjFilterOptions,
  );

  useEffect(() => {
    if (lifeMomentData) {
      const lifeMomentTypeObj = formatLifePostTypesForUI(
        lifeMomentData,
        language as 'zh_hk' | 'en' | 'zh_hans',
      );
      // console.log('momentFilterOptions',lifeMomentTypeObj[0])
      setMomentFilterOption({
        categoryName: translate('common.initializationService.lifeMoment'),
        items: lifeMomentTypeObj,
      });
    }
    if (lifeTrackData) {
      const lifeTrackTypeObj = formatLifePostTypesForUI(
        lifeTrackData,
        language as 'zh_hk' | 'en' | 'zh_hans',
      );
      // console.log('momentFilterOptions',lifeTrackTypeObj[0])
      setLifeTrackFilterOptions({
        categoryName: translate('common.initializationService.lifeMoment'),
        items: lifeTrackTypeObj,
      });
    }
  }, [
    language,
    setMomentFilterOption,
    setLifeTrackFilterOptions,
    lifeMomentData,
    lifeTrackData,
  ]);

  const defaultAllDateEndDate = moment().format('YYYY-MM-DD'); // Today's date
  const defaultAllDateStartDate = moment()
    .subtract(100, 'year')
    .format('YYYY-MM-DD'); // One hundred years ago

  const defaultUserIsSelectedFilter: UserIsSelectedFilterBefore = {
    isSelectedDate: false,
    isSelectedMoodRate: false,
    isSelectedPostType: false,
  };

  const defaultFilterState: FilterState = {
    dateFilter: 'all' as DateRangeOptionType,
    momentFilter: 'all',
    selectedMoments: momentFilterOptions?.items.map(item => item.id) ?? [],
    selectedLifeTrack: lifeTrackFilterOptions?.items.map(item => item.id) ?? [],
    minMotionRate: -10,
    maxMotionRate: 10,
    selectedDateRang: {
      startDate: defaultAllDateStartDate,
      endDate: defaultAllDateEndDate,
    } as DateRangeFilter,
  };

  // Separate filter states for each tab
  const [lifeMomentFilters, setLifeMomentFilters] = useState<FilterState>({
    ...defaultFilterState,
  });
  const [lifeTrackFilters, setLifeTrackFilters] = useState<FilterState>({
    ...defaultFilterState,
  });

  // userIsSelectedFilter
  const [lifeMomentSelectFilterBefore, setLifeMomentSelectFilterBefore] =
    useState<UserIsSelectedFilterBefore>({
      ...defaultUserIsSelectedFilter,
    });

  const [lifeTrackSelectFilterBefore, setLifeTrackSelectFilterBefore] =
    useState<UserIsSelectedFilterBefore>({
      ...defaultUserIsSelectedFilter,
    });

  // Get the current filters based on active tab
  const currentFilters =
    activeTabId === TabType.LIFE_MOMENT ? lifeMomentFilters : lifeTrackFilters;

  const currentSelectFilterBefore =
    activeTabId === TabType.LIFE_MOMENT
      ? lifeMomentSelectFilterBefore
      : lifeTrackSelectFilterBefore;

  // Get the setter function for the current tab
  const setCurrentFilters =
    activeTabId === TabType.LIFE_MOMENT
      ? setLifeMomentFilters
      : setLifeTrackFilters;

  const setCurrentSelectFilterBefore =
    activeTabId === TabType.LIFE_MOMENT
      ? setLifeMomentSelectFilterBefore
      : setLifeTrackSelectFilterBefore;

  const getSelectedEndDate = useCallback(() => {
    switch (currentFilters.dateFilter) {
      case 'all':
        return moment().format('YYYY-MM-DD');
      case 'week':
        return moment().subtract(7, 'days').format('YYYY-MM-DD');
      case 'month':
        return moment().subtract(1, 'month').format('YYYY-MM-DD');
      case 'custom':
        return currentFilters.selectedDateRang.endDate;
    }
  }, [currentFilters.dateFilter, currentFilters.selectedDateRang.endDate]);

  // Build API parameters based on filter states
  const buildAPIParams = useCallback(
    (deaduserID?: string | null): CommonPostRequestParams => {
      const PAGE_SIZE = 10;
      const params: CommonPostRequestParams = {
        page,
        page_size: PAGE_SIZE,
      };

      if (deaduserID) {
        params.deaduserID = deaduserID;
      }

      // Date filter - use stored start date; for 'all' dynamically use today's date as end date
      const selectedStartDate = currentFilters.selectedDateRang.startDate;
      const selectedEndDate = getSelectedEndDate();
      params.create_from = formatDateForApi(selectedStartDate);
      params.create_to = formatDateForApi(selectedEndDate);

      // Motion rate filter
      params.min_motion_rate = currentFilters.minMotionRate;
      params.max_motion_rate = currentFilters.maxMotionRate;

      // Search text
      params.search_text = searchText;

      // Post type based on tab
      if (activeTabId === TabType.LIFE_TRACK) {
        // separate system preset types and custom types
        const selectedTypes = currentFilters.selectedLifeTrack ?? [];
        const [defaultTypes, customTypes] = selectedTypes.reduce(
          ([def, custom], id) => {
            // assume custom type id is a string of numbers
            if (/^\d+$/.test(id)) {
              return [def, [...custom, id]];
            }
            return [[...def, id], custom];
          },
          [[] as string[], [] as string[]],
        );
        params.post_type_code = defaultTypes.length > 0 ? defaultTypes : null;
        params.custom_post_type_id = customTypes;
      }

      if (activeTabId === TabType.LIFE_MOMENT) {
        const selectedTypes = currentFilters.selectedMoments ?? [];
        const [defaultTypes, customTypes] = selectedTypes.reduce(
          ([def, custom], id) => {
            if (/^\d+$/.test(id)) {
              return [def, [...custom, id]];
            }
            return [[...def, id], custom];
          },
          [[] as string[], [] as string[]],
        );

        params.post_type_code = defaultTypes.length > 0 ? defaultTypes : null;
        params.custom_post_type_id = customTypes;
      }
      return params;
    },
    [activeTabId, currentFilters, page, searchText, language],
  );

  const getDateFilerLabel = useCallback(
    (filter: DateRangeOptionType, isSelectedBefore: boolean) => {
      if (!isSelectedBefore) {
        return translate('post.lifeFlow.filter.selectDate');
      }
      switch (filter) {
        case 'all':
          return translate('post.lifeFlow.filter.allDates');
        case 'week':
          return translate('post.lifeFlow.filter.lastWeek');
        case 'month':
          return translate('post.lifeFlow.filter.lastMonth');
        case 'custom':
          return translate('post.lifeFlow.filter.customRange');
        default:
          return translate('post.lifeFlow.filter.unknown');
      }
    },
    [language],
  );

  const getMoodFilterLabel = useCallback(
    (min: number, max: number, isSelectedBefore: boolean) => {
      if (!isSelectedBefore) {
        return translate('post.lifeFlow.filter.allMoods');
      }
      return `${min} ~ ${max}`;
    },
    [language],
  );

  const getMomentPostTypeFilterLabel = useCallback(
    (selectedMoments: string[], isSelectedBefore: boolean): string => {
      // let defaultLabel = translate('post.lifeFlow.filter.momentTags');
      let defaultLabel = 'getMomentPostTypeFilterLabel';
      if (!isSelectedBefore || selectedMoments.length === 0) {
        return defaultLabel;
      }

      defaultLabel =
        getMomentPostTypeDetailByTypeId(selectedMoments[0], language)?.label ??
        '';

      return defaultLabel + (selectedMoments.length > 1 ? '...' : '');
    },
    [language],
  );

  const getLifeTrackPostTypeFilterLabel = useCallback(
    (selectedLifeTracks: string[], isSelectedBefore: boolean): string => {
      let defaultLabel = translate('post.lifeFlow.filter.trackTags');

      if (!isSelectedBefore || selectedLifeTracks.length === 0) {
        return defaultLabel;
      }

      defaultLabel =
        getLifeTrackDetailByTypeId(selectedLifeTracks[0], language)?.label ??
        '';

      return defaultLabel + (selectedLifeTracks.length > 1 ? '...' : '');
    },
    [language],
  );

  const horizontalFilterOptions = useMemo((): FilterButtonProps[] => {
    const options: FilterButtonProps[] = [
      {
        leftIcon: CalendarIcon(),
        rightIcon: ArrowDownIcon(),
        label: getDateFilerLabel(
          currentFilters.dateFilter,
          currentSelectFilterBefore.isSelectedDate,
        ),
        onPress: () => null, // This will be set by the parent component
        isActive: true, // Apply to the active filter
      },
      {
        leftIcon: HeartIcon(),
        rightIcon: ArrowDownIcon(),
        label: getMoodFilterLabel(
          currentFilters.minMotionRate,
          currentFilters.maxMotionRate,
          currentSelectFilterBefore.isSelectedMoodRate,
        ),
        onPress: () => null,
      },
    ];

    if (activeTabId === TabType.LIFE_MOMENT) {
      options.push({
        leftIcon: ListIcon(),
        rightIcon: ArrowDownIcon(),
        label: getMomentPostTypeFilterLabel(
          currentFilters.selectedMoments,
          currentSelectFilterBefore.isSelectedPostType,
        ),
        onPress: () => null,
      });
    }

    if (activeTabId === TabType.LIFE_TRACK) {
      options.push({
        leftIcon: ListIcon(),
        rightIcon: ArrowDownIcon(),
        label: getLifeTrackPostTypeFilterLabel(
          currentFilters.selectedLifeTrack,
          currentSelectFilterBefore.isSelectedPostType,
        ),
        onPress: () => null,
      });
    }
    return options;
  }, [
    currentFilters.dateFilter,
    currentFilters.minMotionRate,
    currentFilters.maxMotionRate,
    currentFilters.selectedMoments,
    currentFilters.selectedLifeTrack,
    currentSelectFilterBefore.isSelectedMoodRate,
    currentSelectFilterBefore.isSelectedDate,
    currentSelectFilterBefore.isSelectedPostType,
    activeTabId,
    getDateFilerLabel,
    getMomentPostTypeFilterLabel,
    getLifeTrackPostTypeFilterLabel,
    getMoodFilterLabel,
    language,
  ]);

  // Handle date range changes
  const handleDateRangeChange = useCallback(
    ({ startDate, endDate }: { startDate: string; endDate: string }) => {
      setCurrentSelectFilterBefore(prev => ({
        ...prev,
        isSelectedDate: true,
      }));

      setCurrentFilters(prev => ({
        ...prev,
        selectedDateRang: { startDate, endDate },
      }));
    },
    [setCurrentFilters, setCurrentSelectFilterBefore],
  );

  // Handle motion rate changes
  const handleMotionRateChange = useCallback(
    (min: number, max: number) => {
      setCurrentSelectFilterBefore(prev => ({
        ...prev,
        isSelectedMoodRate: true,
      }));

      setCurrentFilters(prev => ({
        ...prev,
        minMotionRate: min,
        maxMotionRate: max,
      }));
    },
    [setCurrentFilters, setCurrentSelectFilterBefore],
  );

  // Handle moment selection
  const handleMomentSelection = useCallback(
    (momentId: string[]) => {
      if (activeTabId === TabType.LIFE_MOMENT) {
        setLifeMomentSelectFilterBefore(prev => ({
          ...prev,
          isSelectedPostType: true,
        }));

        setLifeMomentFilters(prev => ({
          ...prev,
          selectedMoments: momentId,
        }));
      }
    },
    [activeTabId],
  );

  // Handle life track selection
  const handleLifeTrackSelection = useCallback(
    (trackId: string[]) => {
      if (activeTabId === TabType.LIFE_TRACK) {
        setLifeTrackSelectFilterBefore(prev => ({
          ...prev,
          isSelectedPostType: true,
        }));

        setLifeTrackFilters(prev => ({
          ...prev,
          selectedLifeTrack: trackId,
        }));
      }
    },
    [activeTabId],
  );

  // Auto-append if Moment type has new options, append to selectedMoments
  useEffect(() => {
    const optionIds = momentFilterOptions?.items?.map(item => item.id) ?? [];
    if (optionIds.length === 0) return;
    handleMomentSelection(optionIds);
  }, [momentFilterOptions, handleMomentSelection, language]);

  // Auto-append if Life Track type has new options, append to selectedLifeTrack
  useEffect(() => {
    const optionIds = lifeTrackFilterOptions?.items?.map(item => item.id) ?? [];
    if (optionIds.length === 0) return;
    handleLifeTrackSelection(optionIds);
  }, [lifeTrackFilterOptions, handleLifeTrackSelection]);

  return {
    // Filter states
    currentFilters,
    lifeMomentFilters,
    lifeTrackFilters,

    // Filter setters
    setCurrentFilters,
    setDateFilter: (value: DateRangeOptionType) => {
      setCurrentFilters(prev => ({
        ...prev,
        dateFilter: value,
      }));
    },
    setMomentFilter: (value: string) =>
      setCurrentFilters(prev => ({
        ...prev,
        momentFilter: value,
      })),
    setSelectedMoments: (value: string[]) =>
      setCurrentFilters(prev => ({
        ...prev,
        selectedMoments: value,
      })),

    // Handler functions
    handleDateRangeChange,
    handleMotionRateChange,
    handleMomentSelection,
    handleLifeTrackSelection,

    // API params
    buildAPIParams,

    // Filter options
    momentFilterOptions,
    lifeTrackFilterOptions,
    horizontalFilterOptions,
    dateRangeOptions: dateRangeOptions,
  };
}
