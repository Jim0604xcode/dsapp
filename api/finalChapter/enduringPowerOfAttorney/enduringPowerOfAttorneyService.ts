/* eslint-disable */
import { createMutation, createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ReqParams, ResData } from './enduringPowerOfAttorneyTypes';

export const useGetEnduringPowerOfAttorney = () =>
  createQuery({
    queryKey: ['enduringPowerOfAttorney'],
    fetcher: async () => {
      const res = await client.get<ResData>(
        `/finalChapter/get_enduring_power_of_attorney`,
      );
      return res.data;
    },
  });

export const useCreateEnduringPowerOfAttorney = createMutation({
  mutationFn: async (req: ReqParams) => {
    const res = await client.post<{ id: number }>(
      `/finalChapter/create_enduring_power_of_attorney`,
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
