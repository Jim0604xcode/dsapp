import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './trustTypes';
export const useGetTrust = (deadUserID: string | undefined) =>
  createQuery({
    queryKey: ['trust', deadUserID ? deadUserID : 'self'],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/llitw/get/trust${deadUserID ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

export const useCreateTrust = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;
    const res = await client.post<{ id: number }>(
      `/llitw/create/trust`,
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

export const useEditTrust = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;
    const res = await client.put<ResData>(
      `/llitw/edit/trust/${req.id}`,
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
