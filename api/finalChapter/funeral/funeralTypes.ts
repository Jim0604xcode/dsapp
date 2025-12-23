import { FDidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { FormState } from '@/viewModels/funeral/funeralEditFormModel';
export type ResData = {
  did_arrange: FDidArrangeType;
  notes: string;
  updated_at: string;
  custom: string;
};

export type ReqParams = {
  reqBody: FormState;
};
