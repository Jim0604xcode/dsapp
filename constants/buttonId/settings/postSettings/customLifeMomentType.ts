import { MORE_OPTIONS_IDS } from '../../singleSpecifiedObject/moreOptions';

// CustomLifeMomentType > CustomMomentType
export const CUSTOM_LIFE_MOMENT_TYPE_IDS = {
  ADD: 'customMomentType_add_type_btn',
  SAVE: 'customMomentType_save_type_btn',

  SHOW_OPTIONS: 'customMomentType_type_show_options_btn',
  OPTIONS: {
    EDIT: `customMomentType_type_${MORE_OPTIONS_IDS.EDIT}`,
    DELETE: `customMomentType_type_${MORE_OPTIONS_IDS.DELETE}`,
  },
};
