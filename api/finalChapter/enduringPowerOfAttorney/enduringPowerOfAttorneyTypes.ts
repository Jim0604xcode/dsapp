import { EPOADidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { FormState } from '@/viewModels/enduringPowerOfAttorney/enduringPowerOfAttorneyEditFormModel';
export type ResData = {
  did_arrange: EPOADidArrangeType;
  notes: string;
  updated_at: string;
};

export type ReqParams = {
  reqBody: FormState;
};
