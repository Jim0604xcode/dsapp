import { FormState } from '@/viewModels/goodsDonorEditForm/goodsDonorEditFormModel';
export type ReqParams = {
  id?: number;
  reqBody: FormState;
};
export type ResData = {
  goods_donor_id: number;
  image_url_1: string;
  image_url_2: string;
  image_url_3: string;
  goods_info: string;
  donor_organization: string;
  updated_at: string;
};

export type ResImagesData = {
  image_url_1: string;
  image_url_2: string;
  image_url_3: string;
};
