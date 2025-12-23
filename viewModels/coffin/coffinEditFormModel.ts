import * as yup from 'yup';
import { CDidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { translate } from '@/lib';

export const cFormSchema = yup
  .object({
    did_arrange: yup
      .mixed<CDidArrangeType>()
      .oneOf(Object.values(CDidArrangeType))
      .required(''),

    notes: yup
      .string()
      .max(1000, translate('errors.max_length', { max: 1000 }))
      .when('did_arrange', {
        is: 'NOT_YET',
        then: schema => schema.optional(),
        otherwise: schema => schema.optional(),
      }),
    custom: yup
      .string()
      .max(100, translate('post.textAreaField.maxLength', { max: 100 }))
      .optional(),
    updated_at: yup.string().required(''),
  })
  .required();

export type cFormState = yup.InferType<typeof cFormSchema>;

export type FormState = {
  did_arrange: CDidArrangeType; // Use the enum directly
  notes?: string;
  custom?: string;
  updated_at: string;
};

export type CTYPE = {
  value: `CHINESE` | `WEST` | `EF` | `NOT_YET` | `CUSTOM`;
  label: string;
  isMore: boolean;
  moreLink?: string;
  eventId?: string;
};
