import { translate } from '@/lib';
import * as yup from 'yup';
import { PCDidArrangeType } from '@/api/finalChapter/finalChapter/finalChapterTypes';
export const pcFormSchema = yup
  .object({
    did_arrange: yup
      .mixed<PCDidArrangeType>()
      .oneOf(Object.values(PCDidArrangeType))
      .required(translate('errors.required.title')),

    contact_organization: yup
      .string()
      .max(255, translate('errors.max_length', { max: 255 }))
      .when('did_arrange', {
        is: (value: PCDidArrangeType) => value === PCDidArrangeType.AGREE,
        then: schema => schema.required(translate('errors.required.title')),
        otherwise: schema => schema.optional(),
      }),
    notes: yup
      .string()
      .max(1000, translate('errors.max_length', { max: 1000 })),
    updated_at: yup.string().required(translate('errors.required.title')),
  })
  .required();

export type pcFormState = yup.InferType<typeof pcFormSchema>;

export type FormState = {
  did_arrange: PCDidArrangeType; // Use the enum directly
  contact_organization?: string;
  notes?: string;
  updated_at: string;
};
export type PCTYPE = {
  value: `AGREE` | `NOT_AGREE` | `NOT_YET`;
  label: string;
  isMore: boolean;
  moreLink?: string;
  eventId?: string;
};
