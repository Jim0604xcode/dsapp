import { MMKV } from 'react-native-mmkv';
import { DraftPost } from '../viewModels/createpost/type';
import { Language } from '@/lib/i18n/resources';
const storage = new MMKV();

function getItem<T>(key: string): T | null {
  const value = storage.getString(key);
  return value != null ? (JSON.parse(value) as T) : null;
}

function setItem<T>(key: string, value: T) {
  try {
    storage.set(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error in setItem:', error);
  }
}

const SEARCH_HISTORY_KEY = 'lifeflow_search_history';
const VIEWED_TUTORIAL = 'viewed_Tutorial';
const IS_STORE_CMT_TOKEN_TO_DB_KEY = 'is_store_cmt_token_to_db';
const IS_FIRST_OPEN_APP = 'is_first_open_app';
const MOOD_SUPPORT_NEGATIVE_RECORDS = '@mood_support:negative_records';
const HAS_SHOWN_BIOMETRIC_POPUP_KEY = 'has_shown_biometric_popup';
const IS_CLICKED_LOGOUT_BUTTON_LAST_TIME_KEY =
  'is_clicked_logout_button_last_time';

const IS_SHOWN_NATIVE_PUSH_NOTIFICATION_PERMISSION_POPUP =
  'is_shown_native_push_notification_permission_popup';

export const LANGUAGE_KEY = 'local';

export type SearchItem = { id: string; text: string; timestamp: number };

export interface NegativeMoodRecord {
  timestamp: number;
  rate: number;
}

export function setStorageSearchHistory(history: SearchItem[]) {
  setItem(SEARCH_HISTORY_KEY, history);
}

export function getStorageSearchHistory(): SearchItem[] {
  return getItem<SearchItem[]>(SEARCH_HISTORY_KEY) || [];
}

export function setStorageViewedTutorial(viewed: boolean) {
  setItem(VIEWED_TUTORIAL, viewed);
}

export function getStorageViewedTutorial(): boolean {
  return getItem<boolean>(VIEWED_TUTORIAL) || false;
}

export function setStorageIsStoreCMTTokenToDB(isStore: boolean) {
  setItem(IS_STORE_CMT_TOKEN_TO_DB_KEY, isStore);
}

export function getStorageIsStoreCMTTokenToDB(): boolean {
  return getItem<boolean>(IS_STORE_CMT_TOKEN_TO_DB_KEY) || false;
}

// --- Mood Support Functions ---
export function getMoodSupportRecords(): NegativeMoodRecord[] {
  return getItem<NegativeMoodRecord[]>(MOOD_SUPPORT_NEGATIVE_RECORDS) || [];
}

export function setMoodSupportRecords(records: NegativeMoodRecord[]) {
  setItem(MOOD_SUPPORT_NEGATIVE_RECORDS, records);
}

export function resetMoodSupportRecords() {
  setItem(MOOD_SUPPORT_NEGATIVE_RECORDS, []);
}

// --- Draft helpers ---
const DRAFT_STORAGE_KEY_PREFIX = 'draft_post_';

function getDraftKey(draftId: number | string) {
  return `${DRAFT_STORAGE_KEY_PREFIX}${draftId}`;
}

export function setDraft(draftId: number | string, draft: DraftPost) {
  setItem(getDraftKey(draftId), draft);
}

export function getDraft(draftId: number | string): DraftPost | null {
  return getItem<DraftPost>(getDraftKey(draftId));
}

export function removeDraft(draftId: number | string) {
  storage.delete(getDraftKey(draftId));
}

function getAllDraftKeys(): string[] {
  return storage
    .getAllKeys()
    .filter(key => key.startsWith(DRAFT_STORAGE_KEY_PREFIX));
}

export function getAllDrafts(): DraftPost[] {
  const keys = getAllDraftKeys();
  return keys
    .map(key => getItem<DraftPost>(key))
    .filter(Boolean) as DraftPost[];
}

export function setStorageLanguage(language: Language) {
  setItem(LANGUAGE_KEY, language);
}

export function getStorageLanguage(): Language | null {
  return getItem<Language>(LANGUAGE_KEY);
}

export function setStorageIsFirstOpenApp(isFirstOpenApp: boolean) {
  setItem(IS_FIRST_OPEN_APP, isFirstOpenApp);
}

export function getStorageIsFirstOpenApp(): boolean {
  return getItem<boolean>(IS_FIRST_OPEN_APP) ?? true;
}

export function setStorageHasShownBiometricPopup(hasShown: boolean) {
  setItem(HAS_SHOWN_BIOMETRIC_POPUP_KEY, hasShown);
}

export function getStorageHasShownBiometricPopup(): boolean {
  return getItem<boolean>(HAS_SHOWN_BIOMETRIC_POPUP_KEY) || false;
}

export function setStorageIsClickedLogoutButtonLastTime(isClicked: boolean) {
  setItem(IS_CLICKED_LOGOUT_BUTTON_LAST_TIME_KEY, isClicked);
}

export function getStorageIsClickedLogoutButtonLastTime(): boolean {
  return getItem<boolean>(IS_CLICKED_LOGOUT_BUTTON_LAST_TIME_KEY) || false;
}

export function setStorageIsShownNativePushNotificationPermissionPopup(
  isShown: boolean,
) {
  setItem(IS_SHOWN_NATIVE_PUSH_NOTIFICATION_PERMISSION_POPUP, isShown);
}

export function getStorageIsShownNativePushNotificationPermissionPopup(): boolean {
  return (
    getItem<boolean>(IS_SHOWN_NATIVE_PUSH_NOTIFICATION_PERMISSION_POPUP) ?? true
  );
}
