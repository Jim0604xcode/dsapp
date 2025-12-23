/* eslint-disable */
import { createMutation, createQuery } from 'react-query-kit';
import { client, queryClient } from '../../common';
import type { ReqParams, ResData } from './pushNotificationTypes';
import { getUniqueId } from '@/lib/pushNotification';
import { Language } from '@/lib/i18n/resources';
export const useGetPushNotification = createQuery({
  queryKey: ['pushNotification'],
  fetcher: async () => {
    const device_uuid = await getUniqueId();
    const res = await client.get<ResData>(
      `/setting/get_push_notification/${device_uuid}`,
    );
    return res.data;
  },
});

export const useRegisterPushNotificationToken = createMutation({
  mutationFn: async (req: ReqParams) => {
    const res = await client.post<{ id: number }>(
      `/setting/register_push_notification_token`,
      req.reqBody,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );
    return res.data;
  },
  onSuccess: (res, req) => {
    // 獲取當前的 bank 數據
    const oldData =
      queryClient.getQueryData<ResData>(['pushNotification']) || {};
    // 更新對應的 bank account
    const newData = { ...oldData, ...req.reqBody };
    // 更新緩存
    queryClient.setQueryData(['pushNotification'], newData);
    queryClient.invalidateQueries({ queryKey: ['pushNotification'] });
  },
});

export const useEditLanguage = createMutation({
  mutationFn: async (reqBody: { language: Language }) => {
    const res = await client.put(`/auth/editLanguage`, reqBody, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return res.data;
  },
});
