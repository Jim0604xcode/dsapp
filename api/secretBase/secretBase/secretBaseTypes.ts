export type FormState = {
  payment_service_provider: 'GOOGLE' | 'APPLE';
  payment_type: 'CONSUMPTION' | 'SUBSCRIPTION';
  product_id: string;
  payment_status: 'PENDING';
};
export type PreTransactionReqParams = {
  reqBody: FormState;
};

export type AppleReqParams = {
  reqBody: {
    receipt: string;
    product_id: string;
    transaction_id: string;
  };
};

export type GoogleReqParams = {
  reqBody: {
    purchase_token: string;
    product_id: string;
  };
};
