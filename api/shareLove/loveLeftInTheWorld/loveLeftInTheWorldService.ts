import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './loveLeftInTheWorldTypes';
export const useGetLoveLeftInTheWorld = (
  is_dead: boolean,
  deadUserID: string,
) =>
  createQuery({
    queryKey: ['loveLeftInTheWorld', 'is_dead', is_dead, deadUserID],
    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/llitw/get/love_left_in_the_world${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });
export const useGetLoveLeftInTheWorldById = (
  id: string,
  is_dead: boolean,
  deadUserID: string,
  rand: string,
) =>
  createQuery({
    queryKey: [
      'loveLeftInTheWorld',
      'byId',
      id,
      'is_dead',
      is_dead,
      deadUserID,
      rand,
    ],
    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/llitw/get/love_left_in_the_world/${id}${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
    enabled: id !== '0', // Disable query if id is '0'
  });

export const useCreateLoveLeftInTheWorld = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const res = await client.post<{ id: number }>(
      `/llitw/create/love_left_in_the_world`,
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

export const useEditLoveLeftInTheWorld = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;

    const res = await client.put<ResData>(
      `/llitw/edit/love_left_in_the_world/${req.id}`,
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
export const useDelLoveLeftInTheWorld = createMutation({
  mutationFn: async (req: { id: number }) => {
    const res = await client.delete<ResData>(
      `/llitw/del/love_left_in_the_world/${req.id}`,
    );
    return res.data;
  },
});
