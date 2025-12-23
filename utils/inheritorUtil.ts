import { logError } from '@/analysis/analytics';
import { UserInheritorData } from '@/api/shareLove/userInheritor/userInheritorTypes';
import { translate } from '@/lib';
import { Alert, Share } from 'react-native';

const buildInheritorShareToFdMsg = (inheritor: UserInheritorData) => {
  return translate('common.inheritorShareToFdMsg', {
    receiver_name: getReceiverName(inheritor),
    sender_name: inheritor.sender_name,
  });
};

const getUniverseLink = (inheritor: UserInheritorData) => {
  return inheritor.ulink;
};

const getReceiverName = (inheritor: UserInheritorData) => {
  return inheritor.given_name + ' ' + inheritor.family_name;
};

export const shareInheritorToFd = (inheritor: UserInheritorData) => {
  const shareMsg =
    buildInheritorShareToFdMsg(inheritor) + getUniverseLink(inheritor);

  Share.share({
    title: translate('common.inheritorShareToFdTitle'),
    message: shareMsg,
  }).catch(error => {
    console.error('Error:', error);
    logError(`Error sharing inheritor to FD: ${JSON.stringify(error)}`);
  });
};

export const showInheritorShareToFdAlert = (inheritor: UserInheritorData) => {
  Alert.alert(
    translate('common.inheritorShareToFdAlert.title'),
    translate('common.inheritorShareToFdAlert.message', {
      receiver_name: getReceiverName(inheritor),
    }),
    [
      { text: translate('common.button.cancel'), style: 'cancel' },
      {
        text: translate('common.button.invite'),
        onPress: () => {
          shareInheritorToFd(inheritor);
        },
      },
    ],
  );
};
