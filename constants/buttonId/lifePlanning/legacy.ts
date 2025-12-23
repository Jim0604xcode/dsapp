import { MORE_OPTIONS_IDS } from '../singleSpecifiedObject/moreOptions';

export const LEGACY_IDS = {
  NAV_ACCOUNT_HEIRS: 'legacy_nav_inheritor_btn',
  NAV_INHERITING_ACCOUNTS: 'legacy_nav_passAway_btn',
  NAV_FAMILY_OFFICE: 'legacy_nav_familyOffice_btn',
  NAV_TRUST: 'legacy_nav_trust_btn',
  NAV_ENACT_TESTAMENT: 'legacy_nav_testament_btn',
  NAV_MOBILE_BENEFICIARIES: 'legacy_nav_mobileBF_btn',
  NAV_INSURANCE_BENEFICIARIES: 'legacy_nav_insuranceBF_btn',
  NAV_DONOR_ORGANIZATIONS: 'legacy_nav_goodsDonor_btn',
  NAV_ORGAN_DONATION: 'legacy_nav_organsDonor_btn',
  NAV_LEGACY_NOTEPAD: 'legacy_nav_legacyNotepad_btn',
  NAV_FAMILY_OFFICE_R: 'legacy_nav_familyOffice_RD_btn',
  NAV_TRUST_R: 'legacy_nav_trust_RD_btn',
  NAV_ENACT_TESTAMENT_R: 'legacy_nav_testament_RD_btn',
  NAV_MOBILE_BENEFICIARIES_R: 'legacy_nav_mobileBF_RD_btn',
  NAV_INSURANCE_BENEFICIARIES_R: 'legacy_nav_insuranceBF_RD_btn',
  NAV_DONOR_ORGANIZATIONS_R: 'legacy_nav_goodsDonor_RD_btn',
  NAV_ORGAN_DONATION_R: 'legacy_nav_organsDonor_RD_btn',
  NAV_LEGACY_NOTEPAD_R: 'legacy_nav_legacyNotepad_RD_btn',

  ACCOUNT_HEIRS: {
    ADD_HEIR: 'inheritor_add_heir_btn',
    INVITE: 'inheritor_invite_btn',
    FROM_CONTACTS: 'inheritor_from_contacts_btn',
    SAVE_CREATE: 'inheritor_save_btn_create',
    SAVE_EDIT: 'inheritor_save_btn_edit',
    CANCEL: 'inheritor_cancel_btn',

    SHOW_OPTIONS: 'inheritor_show_options_btn',
    OPTIONS: {
      DELETE: `inheritor_${MORE_OPTIONS_IDS.DELETE}`,
      EDIT: `inheritor_${MORE_OPTIONS_IDS.EDIT}`,
    },
  },

  // InheritingAccounts > Inheriting
  INHERITING_ACCOUNTS: {
    REPORT_USER_DEAD: 'passAway_report_user_dead_btn',
    CANCEL: 'passAway_cancel_btn',
    UPLOAD_IMAGE: 'passAway_upload_image_btn',
    SET_DEATH_TIME: 'passAway_set_death_time_btn',
    SUBMIT_PRE_TRANSACTION: 'passAway_add_preTransaction_btn',
    SUBMIT_AND_FINISH_PAYMENT: 'passAway_add_payment_btn',
    VIEW: 'passAway_view_btn',
  },

  FAMILY_OFFICE: {
    TO_CREATE: 'familyOffice_toCreate_btn_create',
    TO_EDIT: 'familyOffice_toEdit_btn_edit',
    SAVE_CREATE: 'familyOffice_save_btn_create',
    SAVE_EDIT: 'familyOffice_save_btn_edit',
    KNOW_MORE: 'familyOffice_knowMore_btn',
  },
  TRUST: {
    TO_CREATE: 'trust_toCreate_btn_create',
    TO_EDIT: 'trust_toEdit_btn_edit',
    SAVE_CREATE: 'trust_save_btn_create',
    SAVE_EDIT: 'trust_save_btn_edit',
    KNOW_MORE: 'trust_knowMore_btn',
  },
  ENACT_TESTAMENT: {
    SAVE_CREATE: 'testament_add_btn',
    SAVE_EDIT: 'testament_edit_btn',
    KNOW_MORE: 'testament_know_more_btn',
  },

  // MobileBeneficiaries > Mobile
  MOBILE_BENEFICIARIES: {
    APPLE_ID_KNOW_MORE: 'mobileBF_apple_know_more_btn',
    GOOGLE_ID_KNOW_MORE: 'mobileBF_google_know_more_btn',
    SAVE_CREATE: 'mobileBF_save_btn_create',
    SAVE_EDIT: 'mobileBF_save_btn_edit',
  },

  // InsuranceBeneficiaries > Insurance
  INSURANCE_BENEFICIARIES: {
    SAVE_CREATE: 'insuranceBF_save_btn_create',
    SAVE_EDIT: 'insuranceBF_save_btn_edit',
  },

  // DonorOrganizations > Donor
  DONOR_ORGANIZATIONS: {
    SAVE_CREATE: 'goodsDonor_save_btn_create',
    SAVE_EDIT: 'goodsDonor_save_btn_edit',
  },

  ORGAN_DONATION: {
    SAVE_CREATE: 'organsDonor_save_btn_create',
    SAVE_EDIT: 'organsDonor_save_btn_edit',
    KNOW_MORE: 'organsDonor_know_more_btn',
  },

  LEGACY_NOTEPAD: {
    SAVE_CREATE: 'legacyNotepad_save_btn_create',
    SAVE_EDIT: 'legacyNotepad_save_btn_edit',
  },
};
