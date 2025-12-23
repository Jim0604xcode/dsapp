import * as firebase from '@/lib/firebase';
import moment from 'moment';

const getInfo = () => {
  return {
    date: moment().format('YYYY-MM-DD'),
    time: moment().format('HH:mm:ss'),
  };
};

export const log = (eventName: string) => {
  const info = getInfo();
  if (eventName.length > 40) {
    const newName = eventName.slice(0, 40);
    console.warn(
      `>>> Event name is too long(${eventName.length}): ${eventName}
      >>> New event name: ${newName}
      `,
    );
    eventName = newName;
  }
  firebase.logToFirebase(eventName, info).catch(error => {
    console.error(`>>> Error logging event: ${eventName}`, error);
  });
};

export const logError = (errorMsg: string) => {
  const info = getInfo();
  firebase.errorToFirebase(errorMsg, info).catch(error => {
    console.error(`>>> Error logging error: ${errorMsg}`, error);
  });
};
