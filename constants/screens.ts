import { Href } from 'expo-router';

interface ScreenType {
  ROOT_CUSTOMER: string;
  UPDATE_PROFILE: Href;
  LIFE_FLOW: Href;
  USER_PERMISSION: Href;
  MANAGE_USER: Href;
  LIFE_CHART: Href;
  LIFE_FLOW_SEARCH: Href;
  MY_DRAF_LIST: Href;
  CUSTOM_LIFE_POST_TYPE_LISTING: Href;
  CUSTOM_LIFE_TRACK_TYPE_LISTING: Href;
  SAY_TO_YOU: Href;
  LOGIN: Href;
  HOME: Href;
  POST_CARD_LISTING_PAGE: Href;
}

const SCREENS: ScreenType = {
  ROOT_CUSTOMER: 'customer',
  UPDATE_PROFILE: '/customer/updateProfile',
  LIFE_FLOW: '/(tabs)/lifeFlow',
  USER_PERMISSION: '/users-permission',
  MANAGE_USER: '/manage-user',
  LIFE_CHART: '/mylifechart',
  LIFE_FLOW_SEARCH: '/(post)/lifeFlowSearch',
  MY_DRAF_LIST: '/(post)/myDrafList',
  CUSTOM_LIFE_POST_TYPE_LISTING: '/(post)/customLifePostTypeListing' as Href,
  CUSTOM_LIFE_TRACK_TYPE_LISTING: '/(post)/customLifePostTypeListing' as Href,
  SAY_TO_YOU: '/(post)/sayToYou',
  LOGIN: '/' as Href,
  HOME: '/(tabs)/home' as Href,
  POST_CARD_LISTING_PAGE: '/(modal)/postCardListingPage' as Href,
};

export default SCREENS;
