export type GetMyLifeMomentsByIdsParams = {
  post_ids: (number | string)[];
  page: number;
  page_size: number;
  deaduserID: string | null;
};

export type GetMoodAnalyticsParams = {
  start_date: string;
  end_date: string;
  deaduserID: string | null;
};

export type MoodAnalyticsResponse = {
  time_range: {
    start_date: string;
    end_date: string;
    dimension: string;
  };
  timeline: {
    time_index: number;
    time_point: string;
    average_mood: number;
    data_points: {
      mood_value: number;
      post_count: number;
      post_ids: (number | string)[];
    }[];
  }[];
  summary: {
    total_posts: number;
    average_mood: number;
  };
};
