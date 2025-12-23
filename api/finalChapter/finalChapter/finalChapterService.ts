/* eslint-disable */
import { createQuery } from 'react-query-kit';
import { client } from '../../common';
import type { ResData } from './finalChapterTypes';

export const useGetFinalChapter = (is_dead: boolean, deadUserID: string) =>
  createQuery({
    queryKey: ['finalChapter', 'is_dead', is_dead, deadUserID],
    fetcher: async () => {
      const res = await client.get<ResData>(
        `/finalChapter/get_final_chapter${is_dead ? '?deaduserID=' + deadUserID : ''}`,
      );
      return res.data;
    },
  });
