import { translate } from '@/lib';
import * as yup from 'yup';

export enum PaymentServiceProviderType {
  APPLE = 'APPLE',
  GOOGLE = 'GOOGLE',
}
export enum PaymentType {
  CONSUMPTION = 'CONSUMPTION',
  SUBSCRIPTION = 'SUBSCRIPTION',
}
export const paFormSchema = yup
  .object({
    u_id: yup.number().notRequired(),
    death_time: yup.string().required(translate('errors.required.title')),
    death_certificate: yup
      .string()
      .required(translate('errors.required.title')),
    id_card_copy: yup.string().required(translate('errors.required.title')),
    relationship_proof: yup
      .string()
      .required(translate('errors.required.title')),
    inheritor_id_proof: yup
      .string()
      .required(translate('errors.required.title')),
    payment_service_provider: yup
      .mixed()
      .oneOf(Object.values(PaymentServiceProviderType))
      .required(translate('errors.required.title')),
    payment_type: yup
      .mixed()
      .oneOf(Object.values(PaymentType))
      .required(translate('errors.required.title')),
    product_id: yup.string().required(translate('errors.required.title')),
  })
  .required();

export type paFormState = yup.InferType<typeof paFormSchema>;

export type FormState = {
  u_id?: number | null;
  death_time: string;
  death_certificate: string;
  id_card_copy: string;
  relationship_proof: string;
  inheritor_id_proof: string;
  payment_service_provider: PaymentServiceProviderType;
  payment_type: PaymentType;
  product_id: string;
};
