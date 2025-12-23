import { createMutation, createQuery } from 'react-query-kit';
import { client, getImageMimeType } from '../../common';
import type { ReqParams, ResData } from './goodsDonorTypes';
export const useGetGoodsDonor = (is_dead: boolean, deadUserID: string) =>
  createQuery({
    queryKey: ['goods', 'is_dead', is_dead, deadUserID],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/llitw/get/goods_donor${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });
export const useGetGoodsDonorById = (
  id: string,
  is_dead: boolean,
  deadUserID: string,
  rand: string,
) =>
  createQuery({
    queryKey: ['goods', 'byId', id, 'is_dead', is_dead, deadUserID, rand],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/llitw/get/goods_donor_by_id/${id}${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
    enabled: id !== '0', // Disable query if id is '0'
  });

export const useCreateGoodsDonor = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const formData = new FormData();
    // Append image file if it exists
    if (req.reqBody.image_url_1) {
      formData.append('files', {
        uri: req.reqBody.image_url_1,
        type: getImageMimeType(req.reqBody.image_url_1),
        name: 'image_url_1' + '.' + req.reqBody.image_url_1.split('.').pop(),
      } as unknown as string | Blob);
    }
    if (req.reqBody.image_url_2) {
      formData.append('files', {
        uri: req.reqBody.image_url_2,
        type: getImageMimeType(req.reqBody.image_url_2),
        name: 'image_url_2' + '.' + req.reqBody.image_url_2.split('.').pop(),
      } as unknown as string | Blob);
    }
    if (req.reqBody.image_url_3) {
      formData.append('files', {
        uri: req.reqBody.image_url_3,
        type: getImageMimeType(req.reqBody.image_url_3),
        name: 'image_url_3' + '.' + req.reqBody.image_url_3.split('.').pop(),
      } as unknown as string | Blob);
    }
    // Append oss_data
    formData.append(
      'oss_data',
      JSON.stringify({
        image_url_1: '',
        image_url_2: '',
        image_url_3: '',
      }),
    );

    // Append req_data with other form fields
    formData.append(
      'req_data',
      JSON.stringify({
        goods_info: req.reqBody.goods_info,
        donor_organization: req.reqBody.donor_organization,
      }),
    );

    const res = await client.post<{ id: number }>(
      `/llitw/create/goods_donor`,
      formData,
      // {
      //   headers: {
      //     'Content-Type': 'multipart/form-data',
      //   },
      // },
    );
    return res.data;
  },
});

export const useEditGoodsDonor = createMutation({
  mutationFn: async (req: ReqParams): Promise<ResData> => {
    delete req.reqBody.id;

    const formData = new FormData();
    // Append image file if it exists
    if (req.reqBody.image_url_1) {
      formData.append('files', {
        uri: req.reqBody.image_url_1,
        type: getImageMimeType(req.reqBody.image_url_1),
        name: 'image_url_1' + '.' + req.reqBody.image_url_1.split('.').pop(),
      } as unknown as string | Blob);
    }
    if (req.reqBody.image_url_2) {
      formData.append('files', {
        uri: req.reqBody.image_url_2,
        type: getImageMimeType(req.reqBody.image_url_2),
        name: 'image_url_2' + '.' + req.reqBody.image_url_2.split('.').pop(),
      } as unknown as string | Blob);
    }
    if (req.reqBody.image_url_3) {
      formData.append('files', {
        uri: req.reqBody.image_url_3,
        type: getImageMimeType(req.reqBody.image_url_3),
        name: 'image_url_3' + '.' + req.reqBody.image_url_3.split('.').pop(),
      } as unknown as string | Blob);
    }
    // Append oss_data
    formData.append(
      'oss_data',
      JSON.stringify({
        image_url_1: '',
        image_url_2: '',
        image_url_3: '',
      }),
    );

    // Append req_data with other form fields
    formData.append(
      'req_data',
      JSON.stringify({
        goods_info: req.reqBody.goods_info,
        donor_organization: req.reqBody.donor_organization,
      }),
    );

    const res = await client.put<ResData>(
      `/llitw/edit/goods_donor/${req.id}`,
      formData,
      // {
      //   headers: {
      //     'Content-Type': 'multipart/form-data',
      //   },
      // },
    );
    return res.data;
  },
});

export const useDelGoodsDonor = createMutation({
  mutationFn: async (req: { id: number }) => {
    const res = await client.delete<ResData>(
      `/llitw/del/goods_donor/${req.id}`,
    );
    return res.data;
  },
});
