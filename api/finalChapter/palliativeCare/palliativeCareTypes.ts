import { PCDidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { FormState } from '@/viewModels/palliativeCare/palliativeCareEditFormModel';
export type ResData = {
  did_arrange: PCDidArrangeType;
  contact_organization: string;
  notes: string;
  updated_at: string;
};

export type ReqParams = {
  reqBody: FormState;
};
