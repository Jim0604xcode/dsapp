import * as yup from 'yup';
import { translate } from '@/lib';
import { yupResolver } from '@hookform/resolvers/yup';
import { isSameDateOrBefore } from '@/utils/moment';
export const getUtFormDefaultValues = () => {
  return {
    did_testament: false,
    did_testament_date: '',
    testament_store_in: '',
    comment: '',
  };
};
export const getUtFormYupResolver = () => yupResolver(utFormSchema);

export const utFormSchema = yup
  .object({
    id: yup.number().notRequired(),
    did_testament: yup.boolean().required(''),
    did_testament_date: yup.string().when('did_testament', {
      is: (value: boolean) => value === true,
      then: schema =>
        schema
          .required(translate('errors.required.title'))
          .matches(/^\d{2}\/\d{2}\/\d{4}$/, translate('errors.date_format'))
          .test(
            'is-before-now',
            translate('errors.date_before_now'),
            function (value) {
              return isSameDateOrBefore(value);
            },
          ),
      otherwise: schema => schema.optional().nonNullable(),
    }),
    testament_store_in: yup
      .string()
      .max(255, translate('errors.max_length', { max: 255 }))
      .when('did_testament', {
        is: (value: boolean) => value === true,
        then: schema => schema.required(translate('errors.required.title')),
        otherwise: schema => schema.optional().nullable(),
      }),
    comment: yup
      .string()
      .max(1000, translate('errors.max_length', { max: 1000 }))
      .optional()
      .nullable(),
  })
  .required();

export type utFormState = yup.InferType<typeof utFormSchema>;
