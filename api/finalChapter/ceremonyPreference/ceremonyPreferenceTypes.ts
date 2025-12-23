import { CPDidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { FormState } from '@/viewModels/ceremonyPreference/ceremonyPreferenceEditFormModel';
export type ResData = {
  did_arrange: CPDidArrangeType;
  notes: string;
  updated_at: string;
  custom: string;
};
export type ReqParams = {
  reqBody: FormState;
};
