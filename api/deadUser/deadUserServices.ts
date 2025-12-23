import { createQuery } from 'react-query-kit';
import { client } from '../common';
import { ApiErrorResponseModel } from '../types';

export interface DeadUserPermission {
  LB: boolean;
  OP: boolean; // Should not be used(代發訃聞)
  LET: boolean;
  SB: boolean;
  HM: boolean;
  MTS: boolean;
  LS: boolean;
  FC: boolean;
  PE: boolean;
}

export const useGetDeadUserPermission = createQuery<
  DeadUserPermission,
  { deadUserID: string },
  ApiErrorResponseModel | Error
>({
  queryKey: ['deadUserPermission'],
  fetcher: async params => {
    const queryParams = new URLSearchParams();

    if (params.deadUserID) {
      queryParams.append('deaduserID', params.deadUserID);
    }

    const url = `/pa/get_dead_user_permission?${queryParams.toString()}`;

    const response = await client.get<DeadUserPermission>(url);
    return response.data;
  },
});
