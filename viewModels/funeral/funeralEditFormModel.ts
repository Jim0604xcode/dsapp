import * as yup from 'yup';
import { FDidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { translate } from '@/lib';

export const fFormSchema = yup
  .object({
    did_arrange: yup
      .mixed<FDidArrangeType>()
      .oneOf(Object.values(FDidArrangeType))
      .required(''),
    notes: yup
      .string()
      .max(1000, translate('post.textAreaField.maxLength', { max: 1000 }))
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

export type fFormState = yup.InferType<typeof fFormSchema>;

export type FormState = {
  did_arrange: FDidArrangeType; // Use the enum directly
  notes?: string;
  custom?: string;
  updated_at: string;
};
export type FTYPE = {
  value: `CREMATION` | `BURIAL` | `NOT_YET` | `CUSTOM`;
  label: string;
  isMore: boolean;
  moreLink?: string;
  eventId?: string;
};
