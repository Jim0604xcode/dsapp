import { MORE_OPTIONS_IDS } from './singleSpecifiedObject/moreOptions';

export const MY_LIFE_MOMENTS_IDS = {
  NAV_SEARCH: 'myLifeMoments_nav_search_btn',
  EDIT_DRAFT: 'myLifeMoments_edit_draft_btn',
  CALL_FOR_HELP: 'myLifeMoments_call_for_help_btn',
  SHOW_MORE: 'myLifeMoments_show_more_btn',
  ADD_LIFE_MOMENT: 'myLifeMoments_add_life_moment_btn',
  NAV_DRAFT: 'myLifeMoments_nav_draft_btn',
  CREATE_CUSTOM_TYPE: 'myLifeMoments_create_custom_type_btn',
  CREATE_CUSTOM_TRACK: 'myLifeMoments_create_custom_track_btn',
  TAB_CHANGE_LIFE_MOMENT: 'myLifeMoments_tab_change',
  TAB_CHANGE_LIFE_TRACK: 'life_track_tab_change',

  // life_moment > moment
  LIFE_MOMENT_SHOW_OPTIONS: 'myLifeMoments_moment_show_options_btn',
  LIFE_MOMENT_OPTIONS: {
    CHECK_INFO: `myLifeMoments_moment_${MORE_OPTIONS_IDS.CHECK_INFO}`,
    EDIT: `myLifeMoments_moment_${MORE_OPTIONS_IDS.EDIT}`,
    DELETE: `myLifeMoments_moment_${MORE_OPTIONS_IDS.DELETE}`,
    SHOW_BROWSABLE_USERS: `myLifeMoments_moment_${MORE_OPTIONS_IDS.SHOW_BROWSABLE_USERS}`,
  },

  // life_track > track
  LIFE_TRACK_SHOW_OPTIONS: 'myLifeTrack_track_show_options_btn',
  LIFE_TRACK_OPTIONS: {
    CHECK_INFO: `myLifeTrack_track_${MORE_OPTIONS_IDS.CHECK_INFO}`,
    EDIT: `myLifeTrack_track_${MORE_OPTIONS_IDS.EDIT}`,
    DELETE: `myLifeTrack_track_${MORE_OPTIONS_IDS.DELETE}`,
    SHOW_BROWSABLE_USERS: `myLifeTrack_track_${MORE_OPTIONS_IDS.SHOW_BROWSABLE_USERS}`,
  },

  // CHOOSE TO USE FILTER
  MOMENT_FILTER: {
    SET_PERIOD_FILTER: 'myLifeMoments_set_period_filter_btn',
    SET_FEELING_FILTER: 'myLifeMoments_set_feeling_filter_btn',
    SET_TAG_FILTER: 'myLifeMoments_set_tag_filter_btn',
    //TAG FILTER
    CLEAR_ALL_TAGS: 'myLifeMoments_clear_all_tags_btn',
    SELECT_ALL_TAGS: 'myLifeMoments_select_all_tags_btn',
    APPLY_TAG_FILTER: 'myLifeMoments_apply_tag_filter_btn',
  },

  TRACK_FILTER: {
    SET_PERIOD_FILTER: 'myLifeTrack_set_period_filter_btn',
    SET_MOMENT_FILTER: 'myLifeTrack_set_moment_filter_btn',
    SET_TAG_FILTER: 'myLifeTrack_set_tag_filter_btn',
    //TAG FILTER
    CLEAR_ALL_TAGS: 'myLifeTrack_clear_all_tags_btn',
    SELECT_ALL_TAGS: 'myLifeTrack_select_all_tags_btn',
    APPLY_TAG_FILTER: 'myLifeTrack_apply_tag_filter_btn',
  },

  // DATE FILTER
  SET_CUSTOM_DATE_RANGE: 'myLifeMoments_set_custom_date_range_btn',
  SELECT_START_DATE: 'myLifeMoments_select_start_date_btn',
  SELECT_END_DATE: 'myLifeMoments_select_end_date_btn',
  APPLY_DATE_FILTER: 'myLifeMoments_apply_date_filter_btn',

  // FEELING FILTER
  APPLY_FEELING_FILTER: 'myLifeMoments_apply_feeling_filter_btn',
};
