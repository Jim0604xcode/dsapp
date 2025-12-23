import { createMutation, createQuery } from 'react-query-kit';
import { client, getImageMimeType } from '../../common';
import type { ReqParams, ResData } from './favoriteHeadshotTypes';
export const useGetFHS = (is_dead: boolean, deadUserID: string) =>
  createQuery({
    queryKey: ['FHS', 'is_dead', is_dead, deadUserID],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/ploc/get_favorite_headshot${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

export const useGetFHSById = (id: string) =>
  createQuery({
    queryKey: ['FHS', 'byId', id],

    fetcher: async () => {
      const res = await client.get<ResData>(
        `/ploc/get_single_favorite_headshot/${id}`,
      );
      return res.data;
    },
    enabled: id !== '0', // Disable query if id is '0'
  });

export const useCreateFHS = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const formData = new FormData();
    // Append image file if it exists
    if (req.reqBody.picture) {
      formData.append('files', {
        uri: req.reqBody.picture,
        type: getImageMimeType(req.reqBody.picture),
        name: 'picture' + '.' + req.reqBody.picture.split('.').pop(),
      } as unknown as string | Blob);
    }
    // Append oss_data
    formData.append(
      'oss_data',
      JSON.stringify({
        picture: '',
      }),
    );

    // Append req_data with other form fields
    formData.append(
      'req_data',
      JSON.stringify({
        ago: req.reqBody.ago,
        updated_at: req.reqBody.updated_at,
      }),
    );
    const res = await client.post<{ id: number }>(
      `/ploc/create_favorite_headshot`,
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

export const useEditFHS = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;

    const formData = new FormData();
    // Append image file if it exists
    if (req.reqBody.picture) {
      formData.append('files', {
        uri: req.reqBody.picture,
        type: getImageMimeType(req.reqBody.picture),
        name: 'picture' + '.' + req.reqBody.picture.split('.').pop(),
      } as unknown as string | Blob);
    }
    // Append oss_data
    formData.append(
      'oss_data',
      JSON.stringify({
        picture: '',
      }),
    );

    // Append req_data with other form fields
    formData.append(
      'req_data',
      JSON.stringify({
        ago: req.reqBody.ago,
        updated_at: req.reqBody.updated_at,
      }),
    );
    const res = await client.put<ResData>(
      `/ploc/edit_favorite_headshot/${req.id}`,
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

export const useDelFHS = createMutation({
  mutationFn: async (req: { id: number }) => {
    const res = await client.delete<ResData>(
      `/ploc/delete_favorite_headshot/${req.id}`,
    );
    return res.data;
  },
});
