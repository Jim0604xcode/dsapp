/* eslint-disable */
import { createMutation, createQuery } from 'react-query-kit';
import { client, queryClient } from '../../common';
import type { ReqParams, ResData } from './safetyDepositBoxTypes';
export const useGetSafetyDepositBox = (is_dead: boolean, deadUserID: string) =>
  createQuery({
    queryKey: ['safetyDepositBox', 'is_dead', is_dead, deadUserID],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/sb/get_safety_deposit_box${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

export const useGetSafetyDepositBoxById = (
  id: string,
  is_dead: boolean,
  deadUserID: string,
  rand: string,
) =>
  createQuery({
    queryKey: [
      'safetyDepositBox',
      'byId',
      id,
      'is_dead',
      is_dead,
      deadUserID,
      rand,
    ],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/sb/get_safety_deposit_box/${id}${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
    enabled: id !== '0', // Disable query if id is '0'
  });

export const useCreateSafetyDepositBox = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const res = await client.post<{ id: number }>(
      `/sb/create_safety_deposit_box`,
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

export const useEditSafetyDepositBox = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;

    const res = await client.put<ResData>(
      `/sb/edit_safety_deposit_box/${req.id}`,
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

export const useDelSafetyDepositBox = createMutation({
  mutationFn: async (req: { id: number }) => {
    const res = await client.delete<ResData>(
      `/sb/delete_safety_deposit_box/${req.id}`,
    );
    return res.data;
  },
});
