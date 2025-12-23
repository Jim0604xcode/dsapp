import { MPDidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { FormState } from '@/viewModels/medicalPreference/medicalPreferenceEditFormModel';
export type ResData = {
  did_arrange: MPDidArrangeType;
  notes: string;
  updated_at: string;
};

export type ReqParams = {
  reqBody: FormState;
};
