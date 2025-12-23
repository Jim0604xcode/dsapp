import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import moment from 'moment';
import { ChartDisplayData, TimeRange } from './types';
import { useGetMoodAnalytics } from '@/api/myLifeChart/myLifeChartServices';
import { formatChartData } from './lifeChartHelper';
import { useModal } from '@/components/ui/Modal';
import { getDateRangeByType } from '@/utils/moment';
import { useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { AppState, AppStateStatus } from 'react-native';
import { StoreModel } from '@/store';
import { useStoreState } from 'easy-peasy';
import { useStoreActions } from 'easy-peasy';
import { Actions } from 'easy-peasy';
import { MY_LIFE_CHART_IDS } from '@/constants/buttonId/myLifeChart';
import { log } from '@/analysis/analytics';
export const useMyLifeChartViewModel = () => {
  const { deaduserID } = useLocalSearchParams();
  const [isAppFromBackground, setIsAppFromBackground] = useState(false);
  const lastAppState = useRef(AppState.currentState);
  const isInitialFocus = useRef(true);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (nextAppState: AppStateStatus) => {
        // 只有当应用真正从后台切换到前台时才设置标志
        if (
          lastAppState.current.match(/inactive|background/) &&
          nextAppState === 'active'
        ) {
          setIsAppFromBackground(true);
        }
        lastAppState.current = nextAppState;
      },
    );

    return () => {
      subscription.remove();
    };
  }, []);

  const [timeRange, setTimeRange] = useState<TimeRange>(TimeRange.WEEK);
  const [selectedDateByRange, setSelectedDateByRange] = useState({
    WEEK: new Date(),
    MONTH: new Date(),
    YEAR: new Date(),
  });

  // get selected date by time range
  const selectedDate = selectedDateByRange[timeRange];

  // calculate API parameters
  const buildQueryParams = useCallback(() => {
    return {
      ...getDateRangeByType(selectedDate, timeRange),
      deaduserID: deaduserID as string | null,
    };
  }, [selectedDate, timeRange, deaduserID]);

  const [isRefetching, setIsRefetching] = useState(false);
  const refetchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const shouldRefetch = useStoreState(
    (state: StoreModel) => state.apiRefetch.shouldTriggerMoodAnalyticsRefetch,
  );
  const resetRefetch = useStoreActions(
    (actions: Actions<StoreModel>) =>
      actions.apiRefetch.resetMoodAnalyticsRefetch,
  );
  // get chart data
  const {
    data: moodAnalyticsData,
    isLoading,
    refetch,
  } = useGetMoodAnalytics({
    variables: buildQueryParams(),
  });

  useEffect(() => {
    if (shouldRefetch) {
      void refetch();
      resetRefetch();
    }
  }, [shouldRefetch, refetch, resetRefetch]);

  const performRefetch = useCallback(async () => {
    if (isRefetching) return; // 防止重复执行

    setIsRefetching(true);
    try {
      await refetch();
    } catch (error) {
      console.error('Refetch error:', error);
    } finally {
      // 确保 isRefetching 状态能正确重置
      if (refetchTimeoutRef.current) {
        clearTimeout(refetchTimeoutRef.current);
      }
      refetchTimeoutRef.current = setTimeout(() => {
        setIsRefetching(false);
      }, 100);
    }
  }, [refetch, isRefetching]);

  useFocusEffect(
    useCallback(() => {
      // 如果是初次聚焦，直接返回，避免不必要的刷新
      if (isInitialFocus.current) {
        isInitialFocus.current = false;
        return;
      }

      // 只有当应用从后台回来时才刷新数据
      if (isAppFromBackground) {
        setIsAppFromBackground(false);
        void performRefetch();
      }

      return () => {
        if (refetchTimeoutRef.current) {
          clearTimeout(refetchTimeoutRef.current);
        }
      };
    }, [isAppFromBackground, performRefetch]),
  );
  // switch week/month/year
  const handleTimeRangeChange = useCallback((newTimeRange: TimeRange) => {
    setTimeRange(newTimeRange);
  }, []);

  // switch date
  const handleDateChange = useCallback(
    (direction: 'prev' | 'next') => {
      if (direction === 'prev') {
        log(MY_LIFE_CHART_IDS.PREVIOUS_PERIOD);
      } else {
        log(MY_LIFE_CHART_IDS.NEXT_PERIOD);
      }
      setSelectedDateByRange(prev => {
        const current = moment(prev[timeRange]);
        let newDate: Date;
        if (timeRange === TimeRange.MONTH) {
          newDate =
            direction === 'prev'
              ? current.subtract(1, 'month').startOf('month').toDate()
              : current.add(1, 'month').startOf('month').toDate();
        } else if (timeRange === TimeRange.YEAR) {
          newDate =
            direction === 'prev'
              ? current.subtract(1, 'year').startOf('year').toDate()
              : current.add(1, 'year').startOf('year').toDate();
        } else {
          // default week
          newDate =
            direction === 'prev'
              ? current.subtract(7, 'days').toDate()
              : current.add(7, 'days').toDate();
        }
        return {
          ...prev,
          [timeRange]: newDate,
        };
      });
    },
    [timeRange],
  );

  const chartData: ChartDisplayData = useMemo(() => {
    return formatChartData(
      moodAnalyticsData?.timeline || [],
      timeRange,
      selectedDate,
    );
  }, [moodAnalyticsData?.timeline, timeRange, selectedDate]);

  // Bottom sheet related states and methods
  const [selectedPostIds, setSelectedPostIds] = useState<(number | string)[]>(
    [],
  );
  const bottomSheetRef = useModal();
  const snapPoints = useMemo(() => ['10%', '50%', '90%'], []);
  useEffect(() => {
    bottomSheetRef.present();
  }, [bottomSheetRef]);
  // when click chart point
  const handleDataPointClick = useCallback(
    (postIds: (number | string)[]) => {
      setSelectedPostIds(postIds);
      setTimeout(() => {
        bottomSheetRef.present();
        setTimeout(() => {
          bottomSheetRef.snapToIndex(snapPoints.length - 1);
        }, 100);
      }, 0);
    },
    [snapPoints.length, bottomSheetRef],
  );

  const _isLoading = useMemo(() => {
    return isLoading || isRefetching;
  }, [isLoading, isRefetching]);

  // 清理函数，在组件卸载时清理定时器
  useEffect(() => {
    return () => {
      if (refetchTimeoutRef.current) {
        clearTimeout(refetchTimeoutRef.current);
      }
    };
  }, []);

  return {
    timeRange,
    selectedDate,
    chartData,
    isLoading: _isLoading,
    handleTimeRangeChange,
    handleDateChange,
    // add bottom sheet related states and methods
    selectedPostIds,
    bottomSheetRef,
    snapPoints,
    handleDataPointClick,
    refetch: performRefetch, // 使用包装后的 refetch 函数
  };
};
