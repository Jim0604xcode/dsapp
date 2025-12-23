import { TimeRange } from './types';
import type { MoodAnalyticsResponse } from '@/api/myLifeChart/types';
import type { ChartDisplayData } from './types';
import moment from 'moment';
import { translate } from '@/lib';

export function formatChartData(
  timeline: MoodAnalyticsResponse['timeline'],
  timeRange: TimeRange,
  selectedDate: Date,
): ChartDisplayData {
  if (!timeline) return [];
  if (timeRange === TimeRange.WEEK) {
    // 週日~週六
    const weekLabels = [
      translate('myLifeChart.weekdays.0'),
      translate('myLifeChart.weekdays.1'),
      translate('myLifeChart.weekdays.2'),
      translate('myLifeChart.weekdays.3'),
      translate('myLifeChart.weekdays.4'),
      translate('myLifeChart.weekdays.5'),
      translate('myLifeChart.weekdays.6'),
    ];
    return weekLabels.map((label, idx) => {
      const day = timeline.find(d => d.time_index === idx);
      return {
        label,
        average: day ? day.average_mood : 0,
        dataPoints: day
          ? day.data_points.map(dp => ({
              motionRate: dp.mood_value,
              postIds: dp.post_ids,
            }))
          : [],
      };
    });
  } else if (timeRange === TimeRange.MONTH) {
    // every month 1, 8, 15, 22 day as label
    const start = moment(selectedDate).startOf('month');
    const monthLabels = [0, 7, 14, 21].map(offset =>
      start.clone().add(offset, 'days').format('D'),
    );

    // assign timeline to 4 weeks
    const weeks: MoodAnalyticsResponse['timeline'][] = [[], [], [], []];
    timeline.forEach(day => {
      const dayOfMonth = moment(day.time_point).date();
      let weekIdx = 0;
      if (dayOfMonth >= 1 && dayOfMonth <= 7) weekIdx = 0;
      else if (dayOfMonth >= 8 && dayOfMonth <= 14) weekIdx = 1;
      else if (dayOfMonth >= 15 && dayOfMonth <= 21) weekIdx = 2;
      else weekIdx = 3;
      weeks[weekIdx].push(day);
    });

    return monthLabels.map((label, idx) => {
      const weekDays = weeks[idx];
      const allPoints = weekDays.flatMap(d => d.data_points);

      const moodMap = new Map<number, number[]>();
      allPoints.forEach(dp => {
        if (!moodMap.has(dp.mood_value)) {
          moodMap.set(dp.mood_value, []);
        }
        const ids = dp.post_ids.filter(id => typeof id === 'number');
        moodMap.set(dp.mood_value, moodMap.get(dp.mood_value)!.concat(ids));
      });

      const mergedDataPoints = Array.from(moodMap.entries()).map(
        ([mood_value, postIds]) => ({
          motionRate: mood_value,
          postIds,
        }),
      );

      const avg =
        weekDays.length > 0
          ? parseFloat(
              (
                weekDays.reduce((sum, d) => sum + d.average_mood, 0) /
                weekDays.length
              ).toFixed(2),
            )
          : 0;

      return {
        label,
        average: avg,
        dataPoints: mergedDataPoints,
      };
    });
  } else if (timeRange === TimeRange.YEAR) {
    // 1~12 month
    const yearLabels = Array.from({ length: 12 }, (_, i) => `${i + 1}`);
    const months: MoodAnalyticsResponse['timeline'][] = Array.from(
      { length: 12 },
      () => [],
    );
    timeline.forEach(day => {
      const monthIdx = moment(day.time_point).month(); // 0~11
      months[monthIdx].push(day);
    });
    return yearLabels.map((label, idx) => {
      const monthDays = months[idx];
      const allPoints = monthDays.flatMap(d => d.data_points);
      const avg =
        monthDays.length > 0
          ? parseFloat(
              (
                monthDays.reduce((sum, d) => sum + d.average_mood, 0) /
                monthDays.length
              ).toFixed(2),
            )
          : 0;
      return {
        label,
        average: avg,
        dataPoints: allPoints.map(dp => ({
          motionRate: dp.mood_value,
          postIds: dp.post_ids,
        })),
      };
    });
  }
  return [];
}
