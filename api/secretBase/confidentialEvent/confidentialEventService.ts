import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './confidentialEventTypes';
export const useGetConfidentialEvent = (is_dead: boolean, deadUserID: string) =>
  createQuery({
    queryKey: ['confidentialEvent', 'is_dead', is_dead, deadUserID],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/sb/get_confidential_event${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });

export const useGetConfidentialEventById = (
  id: string,
  is_dead: boolean,
  deadUserID: string,
  rand: string,
) =>
  createQuery({
    queryKey: [
      'confidentialEvent',
      'byId',
      id,
      'is_dead',
      is_dead,
      deadUserID,
      rand,
    ],

    fetcher: async () => {
      const res = await client.get<Array<ResData>>(
        `/sb/get_confidential_event/${id}${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
    enabled: id !== '0', // Disable query if id is '0'
  });

export const useCreateConfidentialEvent = createMutation({
  mutationFn: async (req: Omit<ReqParams, 'id'>) => {
    delete req.reqBody.id;

    const res = await client.post<{ id: number }>(
      `/sb/create_confidential_event`,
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

export const useEditConfidentialEvent = createMutation({
  mutationFn: async (req: ReqParams) => {
    delete req.reqBody.id;

    const res = await client.put<ResData>(
      `/sb/edit_confidential_event/${req.id}`,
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

export const useDelConfidentialEvent = createMutation({
  mutationFn: async (req: { id: number }) => {
    const res = await client.delete<ResData>(
      `/sb/delete_confidential_event/${req.id}`,
    );
    return res.data;
  },
});
