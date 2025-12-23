import { MORE_OPTIONS_IDS } from '../../singleSpecifiedObject/moreOptions';

export const BROWSABLE_USERS_IDS = {
  ADD_BROWSABLE_USER: 'browsableUsers_add_browsable_user_btn',
  ADD_FROM_CONTACTS: 'browsableUsers_add_from_contacts_btn',
  SAVE_FROM_CONTACTS: 'browsableUsers_save_contacts_btn',
  SUBMIT_CONTACTS: 'browsableUsers_submit_contacts_btn',
  CREATE_CATEGORY: 'browsableUsers_create_category_btn',
  SEND_INVITATION: 'browsableUsers_send_invitation_btn',
  SAVE_CATEGORY: 'browsableUsers_save_category_btn',
  SELECT_COUNTRY_CODE: 'browsableUsers_select_country_code_btn',

  SHOW_USER_OPTIONS: 'browsableUsers_user_show_options_btn',
  SHOW_CATEGORY_OPTIONS: 'browsableUsers_cate_show_options_btn',

  USER_OPTIONS: {
    EDIT: `browsableUsers_user_${MORE_OPTIONS_IDS.EDIT}`,
    DELETE: `browsableUsers_user_${MORE_OPTIONS_IDS.DELETE}`,
  },
  CATEGORY_OPTIONS: {
    USER_MANAGEMENT: `browsableUsers_cate_${MORE_OPTIONS_IDS.USER_MANAGEMENT}`,
    EDIT: `browsableUsers_cate_${MORE_OPTIONS_IDS.EDIT}`,
    DELETE: `browsableUsers_cate_${MORE_OPTIONS_IDS.DELETE}`,
  },
};
