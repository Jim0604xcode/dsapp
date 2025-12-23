export enum TimeRange {
  YEAR = 'YEAR',
  MONTH = 'MONTH',
  WEEK = 'WEEK',
}

export type ChartDisplayData = {
  label: string;
  average: number;
  dataPoints: {
    motionRate: number;
    postIds: (number | string)[];
  }[];
}[];

export type ScatterData = {
  value: [number, number];
  postIds: (number | string)[];
  mood: number;
};
