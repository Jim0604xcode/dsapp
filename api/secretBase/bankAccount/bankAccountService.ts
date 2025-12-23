/* eslint-disable */
import { createMutation, createQuery } from 'react-query-kit';
import { client, queryClient } from '../../common';
import type { ReqParams, ResData } from './bankAccountTypes';
export const useGetBankAcc = (is_dead: boolean, deadUserID: string) =>
  createQuery({
    queryKey: ['bank', 'is_dead', is_dead, deadUserID],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/sb/get_bank_account${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

export const useGetBankAccById = (
  id: string,
  is_dead: boolean,
  deadUserID: string,
  rand: string,
) =>
  createQuery({
    queryKey: ['bank', 'byId', id, , 'is_dead', is_dead, deadUserID, rand],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/sb/get_bank_account_by_id/${id}${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
    enabled: id !== '0', // Disable query if id is '0'
  });

export const useCreateBankAcc = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const res = await client.post<{ id: number }>(
      `/sb/create_bank_account`,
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

export const useEditBankAcc = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;

    const res = await client.put<ResData>(
      `/sb/edit_bank_account/${req.id}`,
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

export const useDelBankAcc = createMutation({
  mutationFn: async (req: { id: number }) => {
    const res = await client.delete<ResData>(
      `/sb/delete_bank_account/${req.id}`,
    );
    return res.data;
  },
});
