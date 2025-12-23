import { ADidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { FormState } from '@/viewModels/ashes/ashesEditFormModel';
export type ResData = {
  did_arrange: ADidArrangeType;
  notes: string;
  updated_at: string;
  custom: string;
};

export type ReqParams = {
  reqBody: FormState;
};
