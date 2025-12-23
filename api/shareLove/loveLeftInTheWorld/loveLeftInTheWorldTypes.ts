import { FormState } from '@/viewModels/loveLeftInTheWorldEditForm/loveLeftInTheWorldEditFormModel';
export type ReqParams = {
  id?: number;
  reqBody: FormState;
};
export type ResData = {
  love_left_in_the_world_id: number;
  title: string;
  content: string;
  updated_at: string;
};
