import { CDidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { FormState } from '@/viewModels/coffin/coffinEditFormModel';
export type ResData = {
  did_arrange: CDidArrangeType;
  notes: string;
  updated_at: string;
  custom: string;
};

export type ReqParams = {
  reqBody: FormState;
};
