import { LifeTrajectoryItem, MessageToYouItem } from '../posts/types';
import { LifeMomentItem } from '../posts/types';

export type LifeFeedbackData = {
  average_mood_of_month: number;
  total_posts: number;
};

export type SharedLifeExperiencesDataLifeTrajectory = LifeTrajectoryItem & {
  is_life_trajectory: boolean;
  is_life_moment: boolean;
};

export type SharedLifeExperiencesDataLifeMoment = LifeMomentItem & {
  is_life_trajectory: boolean;
  is_life_moment: boolean;
};

export type HomepageDataResponse = {
  myLifeFeedback: LifeFeedbackData;
  mylifemome: LifeMomentItem[];
  msgToMe: MessageToYouItem[];
  sharedLifeExperiences:
    | SharedLifeExperiencesDataLifeTrajectory[]
    | SharedLifeExperiencesDataLifeMoment[];
};
