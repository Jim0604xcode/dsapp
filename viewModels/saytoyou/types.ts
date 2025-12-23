import { SAY_TO_YOU_IDS } from '@/constants/buttonId/lifePlanning/sayToYou';
import { SayToYouSubType } from '../createpost/type';
import { translate, TxKeyPath } from '@/lib';

export type PageStatus = 'empty' | 'content' | 'loading';

export interface SayToYouTypeMapping {
  [key: string]: {
    label: string;
    emptyMessage: string;
    eventId: string;
  };
}

export const getSayToYouTypeMapping = (type: SayToYouSubType) => {
  switch (type) {
    case SayToYouSubType.THANKS_TO_YOU:
      return {
        label_key: 'sayToYou.type.THANKS_TO_YOU.label' as TxKeyPath,
        emptyMessage_key:
          'sayToYou.type.THANKS_TO_YOU.emptyMessage' as TxKeyPath,
        eventId: SAY_TO_YOU_IDS.NAV_THANK_YOU,
      };
    case SayToYouSubType.SORRY:
      return {
        label_key: 'sayToYou.type.SORRY.label' as TxKeyPath,
        emptyMessage_key: 'sayToYou.type.SORRY.emptyMessage' as TxKeyPath,
        eventId: SAY_TO_YOU_IDS.NAV_SORRY_MESSAGES,
      };
    case SayToYouSubType.HAVE_SOMETHING_TO_TELL_YOU:
      return {
        label_key:
          'sayToYou.type.HAVE_SOMETHING_TO_TELL_YOU.label' as TxKeyPath,
        emptyMessage_key:
          'sayToYou.type.HAVE_SOMETHING_TO_TELL_YOU.emptyMessage' as TxKeyPath,
        eventId: SAY_TO_YOU_IDS.NAV_MESSAGES_TO_YOU,
      };
    case SayToYouSubType.GRATEFUL_FOR_YOU:
      return {
        label_key: 'sayToYou.type.GRATEFUL_FOR_YOU.label' as TxKeyPath,
        emptyMessage_key:
          'sayToYou.type.GRATEFUL_FOR_YOU.emptyMessage' as TxKeyPath,
        eventId: SAY_TO_YOU_IDS.NAV_GOOD_TO_HAVE_YOU,
      };
    default:
      return {
        label_key: '' as TxKeyPath,
        emptyMessage_key: '' as TxKeyPath,
        eventId: '',
      };
  }
};

export const sayToYouTypeMapping: SayToYouTypeMapping = {
  [SayToYouSubType.THANKS_TO_YOU]: {
    label: translate('sayToYou.type.THANKS_TO_YOU.label'),
    emptyMessage: translate('sayToYou.type.THANKS_TO_YOU.emptyMessage'),
    eventId: SAY_TO_YOU_IDS.NAV_THANK_YOU,
  },
  [SayToYouSubType.SORRY]: {
    label: translate('sayToYou.type.SORRY.label'),
    emptyMessage: translate('sayToYou.type.SORRY.emptyMessage'),
    eventId: SAY_TO_YOU_IDS.NAV_SORRY_MESSAGES,
  },
  [SayToYouSubType.HAVE_SOMETHING_TO_TELL_YOU]: {
    label: translate('sayToYou.type.HAVE_SOMETHING_TO_TELL_YOU.label'),
    emptyMessage: translate(
      'sayToYou.type.HAVE_SOMETHING_TO_TELL_YOU.emptyMessage',
    ),
    eventId: SAY_TO_YOU_IDS.NAV_MESSAGES_TO_YOU,
  },
  [SayToYouSubType.GRATEFUL_FOR_YOU]: {
    label: translate('sayToYou.type.GRATEFUL_FOR_YOU.label'),
    emptyMessage: translate('sayToYou.type.GRATEFUL_FOR_YOU.emptyMessage'),
    eventId: SAY_TO_YOU_IDS.NAV_GOOD_TO_HAVE_YOU,
  },
};
