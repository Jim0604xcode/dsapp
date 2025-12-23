/* eslint-disable */
import * as yup from 'yup';
import { EPOADidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
import { translate } from '@/lib';

export const EPOAFormSchema = yup
  .object({
    did_arrange: yup
      .mixed<EPOADidArrangeType>()
      .oneOf(Object.values(EPOADidArrangeType))
      .required(''),
    notes: yup
      .string()
      .max(1000, translate('post.textAreaField.maxLength', { max: 1000 }))
      .when('did_arrange', {
        is: (value: EPOADidArrangeType) =>
          value !== 'NOT_DID' && value !== 'NOT_YET',
        then: schema => schema.optional(),
        otherwise: schema => schema.optional(),
      }),
    updated_at: yup.string().required(''),
  })
  .required();

export type EPOAFormState = yup.InferType<typeof EPOAFormSchema>;

export type FormState = {
  did_arrange: EPOADidArrangeType; // Use the enum directly
  notes?: string;
  updated_at: string;
};
export type EPOATYPE = {
  value: `DID` | `NOT_DID` | `NOT_YET`;
  label: string;
  isMore: boolean;
  moreLink?: string;
  eventId?: string;
};
