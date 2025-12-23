import { MORE_OPTIONS_IDS } from './singleSpecifiedObject/moreOptions';

export const MAIN_IDS = {
  CREATE_POST: 'main_header',
  EDIT_TOOLS: 'main_edit_tools_btn',
  NAV_MY_LIFE_CHART: 'main_nav_my_life_chart_btn',
  REPORT_WRONG_CONDITION: 'main_report_wrong_condition_btn',

  VIEW_MORE: {
    HAPPY_MOMENTS: 'main_happy_moments_view_more_btn',
    RELATIVES: 'main_relatives_view_more_btn',
    MSG_TO_ME: 'main_msg_to_me_view_more_btn',
  },

  LIFE_MOMENT_SHOW_OPTIONS: 'main_moment_show_options_btn',
  LIFE_MOMENT_OPTIONS: {
    CHECK_INFO: `main_moment_${MORE_OPTIONS_IDS.CHECK_INFO}`,
    SHOW_BROWSABLE_USERS: `main_moment_${MORE_OPTIONS_IDS.SHOW_BROWSABLE_USERS}`,
  },

  SAY_TO_YOU_SHOW_OPTIONS: 'main_say_to_you_show_options_btn',
  SAY_TO_YOU_OPTIONS: {
    CHECK_INFO: `main_say_to_you_${MORE_OPTIONS_IDS.CHECK_INFO}`,
    SHOW_BROWSABLE_USERS: `main_say_to_you_${MORE_OPTIONS_IDS.SHOW_BROWSABLE_USERS}`,
  },
};
