import { createMutation } from 'react-query-kit';
import { client, getImageMimeType } from '../../common';
import type {
  ReqParams,
  AppleReqParams,
  GoogleReqParams,
} from './passAwayTypes';
// import type { ResData } from './types';

export const useCreatePassAway2 = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.u_id;

    const formData = new FormData();
    // Append image file if it exists
    if (req.reqBody.death_certificate) {
      formData.append('files', {
        uri: req.reqBody.death_certificate,
        type: getImageMimeType(req.reqBody.death_certificate),
        name:
          'death_certificate' +
          '.' +
          req.reqBody.death_certificate.split('.').pop(),
      } as unknown as string | Blob);
    }
    if (req.reqBody.id_card_copy) {
      formData.append('files', {
        uri: req.reqBody.id_card_copy,
        type: getImageMimeType(req.reqBody.id_card_copy),
        name: 'id_card_copy' + '.' + req.reqBody.id_card_copy.split('.').pop(),
      } as unknown as string | Blob);
    }
    if (req.reqBody.relationship_proof) {
      formData.append('files', {
        uri: req.reqBody.relationship_proof,
        type: getImageMimeType(req.reqBody.relationship_proof),
        name:
          'relationship_proof' +
          '.' +
          req.reqBody.relationship_proof.split('.').pop(),
      } as unknown as string | Blob);
    }
    if (req.reqBody.inheritor_id_proof) {
      formData.append('files', {
        uri: req.reqBody.inheritor_id_proof,
        type: getImageMimeType(req.reqBody.inheritor_id_proof),
        name:
          'inheritor_id_proof' +
          '.' +
          req.reqBody.inheritor_id_proof.split('.').pop(),
      } as unknown as string | Blob);
    }
    // Append oss_data
    formData.append(
      'oss_data',
      JSON.stringify({
        death_certificate: '',
        id_card_copy: '',
        relationship_proof: '',
        inheritor_id_proof: '',
      }),
    );

    // Append req_data with other form fields
    formData.append(
      'req_data',
      JSON.stringify({
        death_time: req.reqBody.death_time,
      }),
    );

    formData.append(
      'payment_data',
      JSON.stringify({
        payment_service_provider: req.reqBody.payment_service_provider,
        payment_type: req.reqBody.payment_type,
        product_id: req.reqBody.product_id,
      }),
    );

    const res = await client.post<{ pai_id: number }>(
      `/pa/create_pass_away/${req.u_id}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return res.data;
  },
});

const upload = async (req: ReqParams, pai_id: number) => {
  const formData = new FormData();
  // Append image file if it exists
  if (req.reqBody.death_certificate) {
    formData.append('files', {
      uri: req.reqBody.death_certificate,
      type: getImageMimeType(req.reqBody.death_certificate),
      name:
        'death_certificate' +
        '.' +
        req.reqBody.death_certificate.split('.').pop(),
    } as unknown as string | Blob);
  }
  // Append oss_data
  formData.append(
    'oss_data',
    JSON.stringify({
      death_certificate: '',
    }),
  );
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const res = await client.post(`/pa/bind_passaway_file/${pai_id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  const formData2 = new FormData();
  if (req.reqBody.id_card_copy) {
    formData2.append('files', {
      uri: req.reqBody.id_card_copy,
      type: getImageMimeType(req.reqBody.id_card_copy),
      name: 'id_card_copy' + '.' + req.reqBody.id_card_copy.split('.').pop(),
    } as unknown as string | Blob);
  }
  // Append oss_data
  formData2.append(
    'oss_data',
    JSON.stringify({
      id_card_copy: '',
    }),
  );

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const res2 = await client.post(
    `/pa/bind_passaway_file/${pai_id}`,
    formData2,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );

  const formData3 = new FormData();
  if (req.reqBody.relationship_proof) {
    formData3.append('files', {
      uri: req.reqBody.relationship_proof,
      type: getImageMimeType(req.reqBody.relationship_proof),
      name:
        'relationship_proof' +
        '.' +
        req.reqBody.relationship_proof.split('.').pop(),
    } as unknown as string | Blob);
  }
  // Append oss_data
  formData3.append(
    'oss_data',
    JSON.stringify({
      relationship_proof: '',
    }),
  );

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const res3 = await client.post(
    `/pa/bind_passaway_file/${pai_id}`,
    formData3,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );

  const formData4 = new FormData();
  if (req.reqBody.inheritor_id_proof) {
    formData4.append('files', {
      uri: req.reqBody.inheritor_id_proof,
      type: getImageMimeType(req.reqBody.inheritor_id_proof),
      name:
        'inheritor_id_proof' +
        '.' +
        req.reqBody.inheritor_id_proof.split('.').pop(),
    } as unknown as string | Blob);
  }

  // Append oss_data
  formData4.append(
    'oss_data',
    JSON.stringify({
      inheritor_id_proof: '',
    }),
  );

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const res4 = await client.post(
    `/pa/bind_passaway_file/${pai_id}`,
    formData4,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );
  return;
};

export const useCreatePassAway = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.u_id;
    // step 1 create pass away record
    const reqData = {
      death_time: req.reqBody.death_time,
    };

    const paymentData = {
      payment_service_provider: req.reqBody.payment_service_provider,
      payment_type: req.reqBody.payment_type,
      product_id: req.reqBody.product_id,
    };

    // step 2 upload files
    const formData = new FormData();
    formData.append('req_data', JSON.stringify(reqData));
    formData.append('payment_data', JSON.stringify(paymentData));

    const createRes = await client.post<{ pai_id: number }>(
      `/pa/create_pass_away/${req.u_id}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    await upload(req, createRes.data.pai_id);
    // step 3 upload files
    // const fileKeys: FileType[] = [
    //   'death_certificate',
    //   'id_card_copy',
    //   'relationship_proof',
    //   'inheritor_id_proof',
    // ];

    // const fileUploads = fileKeys
    //   .filter(key => req.reqBody[key as keyof typeof req.reqBody])
    //   .map(async key => {
    //     const fileUri = req.reqBody[key as keyof typeof req.reqBody] as string;
    //     const file = new File([fileUri], `${key}.${fileUri.split('.').pop()}`, {
    //       type: getImageMimeType(fileUri),
    //     });
    //     const formData = new FormData();
    //     formData.append('files', file);

    //     const ossData: Record<FileType, string> = {
    //       death_certificate: '',
    //       id_card_copy: '',
    //       relationship_proof: '',
    //       inheritor_id_proof: '',
    //     };
    //     // ossData[key] = '';

    //     formData.append('oss_data', JSON.stringify(ossData));
    //     // formData.append('req_data', JSON.stringify({}));

    //     const res = await client.post(`/pa/bind_passaway_file/${createRes.data.pai_id}`, formData, {
    //       headers: {
    //         'Content-Type': 'multipart/form-data',
    //       },
    //     });
    //     return
    // });

    // // step 4 upload files
    // if (fileUploads.length > 0) {
    //   await Promise.all(fileUploads);
    // }

    return createRes.data;
  },
});

export const useCreateApplePayment = createMutation({
  mutationFn: async (req: AppleReqParams) => {
    const res = await client.post<{ id: number }>(
      `/payment/create_payment_for_apple/${req.pid}`,
      req.reqBody,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );

    return res;
  },
  // onSuccess: (res,req) => {

  // }
});

export const useCreateGooglePayment = createMutation({
  mutationFn: async (req: GoogleReqParams) => {
    const res = await client.post<{ id: number }>(
      `/payment/create_payment_for_google/${req.pid}`,
      req.reqBody,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );

    return res;
  },
  // onSuccess: (res,req) => {

  // }
});
