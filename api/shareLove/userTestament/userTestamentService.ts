import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './userTestamentTypes';
export const useGetTestament = (deadUserID: string | undefined) =>
  createQuery({
    queryKey: ['testaments', deadUserID ? deadUserID : 'self'],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/llitw/get/user_testament${deadUserID ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

export const useCreateTestament = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;
    const res = await client.post<{ id: number }>(
      `/llitw/create/user_testament`,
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

export const useEditTestament = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;
    const res = await client.put<ResData>(
      `/llitw/edit/user_testament/${req.id}`,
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
