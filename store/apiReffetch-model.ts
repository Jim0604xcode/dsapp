// store/lifeMomentRefetch-model.ts
import { action, Action } from 'easy-peasy';

export interface ApiRefetchModel {
  //Tab Life Flow
  shouldTriggerLifeMomentRefetch: boolean;
  triggerLifeMomentRefetch: Action<ApiRefetchModel>;
  resetLifeMomentRefetch: Action<ApiRefetchModel>;

  //Tab Life Track
  shouldTriggerLifeTrackRefetch: boolean;
  triggerLifeTrackRefetch: Action<ApiRefetchModel>;
  resetLifeTrackRefetch: Action<ApiRefetchModel>;
  //Tab Say To You
  shouldTriggerSayToYouRefetch: boolean;
  triggerSayToYouRefetch: Action<ApiRefetchModel>;
  resetSayToYouRefetch: Action<ApiRefetchModel>;
  //Tab Mood Analytics
  shouldTriggerMoodAnalyticsRefetch: boolean;
  triggerMoodAnalyticsRefetch: Action<ApiRefetchModel>;
  resetMoodAnalyticsRefetch: Action<ApiRefetchModel>;
}

export const apiRefetchModel: ApiRefetchModel = {
  shouldTriggerLifeMomentRefetch: false,
  shouldTriggerLifeTrackRefetch: false,
  shouldTriggerSayToYouRefetch: false,
  shouldTriggerMoodAnalyticsRefetch: false,

  triggerLifeMomentRefetch: action(state => {
    state.shouldTriggerLifeMomentRefetch = true;
  }),
  triggerLifeTrackRefetch: action(state => {
    state.shouldTriggerLifeTrackRefetch = true;
  }),
  triggerSayToYouRefetch: action(state => {
    state.shouldTriggerSayToYouRefetch = true;
  }),
  triggerMoodAnalyticsRefetch: action(state => {
    state.shouldTriggerMoodAnalyticsRefetch = true;
  }),
  resetLifeMomentRefetch: action(state => {
    state.shouldTriggerLifeMomentRefetch = false;
  }),
  resetLifeTrackRefetch: action(state => {
    state.shouldTriggerLifeTrackRefetch = false;
  }),
  resetSayToYouRefetch: action(state => {
    state.shouldTriggerSayToYouRefetch = false;
  }),
  resetMoodAnalyticsRefetch: action(state => {
    state.shouldTriggerMoodAnalyticsRefetch = false;
  }),
};
