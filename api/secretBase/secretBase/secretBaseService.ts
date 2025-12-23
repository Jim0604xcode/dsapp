/* eslint-disable */
import { createMutation } from 'react-query-kit';
import { client } from '../../common';
import type {
  AppleReqParams,
  GoogleReqParams,
  PreTransactionReqParams,
} from './secretBaseTypes';

export const useCheckSubscriptionIsExpire = createMutation({
  mutationFn: async (req: string) => {
    const res = await client.get<boolean>(
      `/payment/query_subscription_still_valid`,
    );

    return res.data;
  },
});

export const useCreatePreTransaction = createMutation({
  mutationFn: async (req: PreTransactionReqParams) => {
    const res = await client.post<{ id: number }>(
      `/payment/create_pre_transaction`,
      req.reqBody,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );

    return res.data;
  },
});

export const useCreateApplePaymentSubscription = createMutation({
  mutationFn: async (req: AppleReqParams) => {
    const res = await client.post<{ id: number }>(
      `/payment/create_payment_for_apple_subscription`,
      req.reqBody,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );

    return res.data;
  },
});
export const useCreateGooglePaymentSubscription = createMutation({
  mutationFn: async (req: GoogleReqParams) => {
    const res = await client.post<{ id: number }>(
      `/payment/create_payment_for_google_subscription`,
      req.reqBody,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );

    return res.data;
  },
});
