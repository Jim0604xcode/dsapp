/* eslint-disable */
import store from '@/store';
import { client } from '@/api/common';
import { formatLifePostTypesForUI } from '@/store/utils';
import { PostTypesResponse } from '@/api/posts/postTypeService';
import { getStorageLanguage } from '@/lib/storage';
import { translate } from '@/lib';
import { useEffect } from 'react'; // Import useEffect for the component
import { useEditLanguage } from '@/api/setting/pushNotification/pushNotificationService';
import { Language } from '@/lib/i18n/resources';
// import { useMessage } from '@/constants/messageContext';
/**
 * Fetches post types from the API and updates the store
 * @param language The language to use for the response (default: 'zh_hk')
 */

const _editLanguage = async (
  editLanguage: ReturnType<typeof useEditLanguage>,
  language: Language | null,
): Promise<void> => {
  try {
    if (language) {
      editLanguage.mutate(
        {
          language,
        },
        {
          onError: error => {
            console.error('Error updating language:', error);
          },
        },
      );
    }
  } catch (error) {
    console.error('Failed to edit language:', error);
    throw error;
  }
};
export const fetchAndStorePostTypes = async (): Promise<void> => {
  const language = getStorageLanguage() || 'zh_hk';
  try {
    // Fetch life moment types
    const lifeMomentResponse = await client.get<PostTypesResponse>(
      '/posts/get/get_all_post_types?is_life_trajectory=false&is_life_moment=true',
    );
    const lifeMomentData = lifeMomentResponse.data;

    store.getActions().user.setLifeMomentTypesObj(lifeMomentData);

    const lifeMomentTypeObj = formatLifePostTypesForUI(
      lifeMomentData,
      language,
    );

    if (lifeMomentTypeObj) {
      store.getActions().user.setLifeMomentTypes({
        categoryName: translate('common.initializationService.lifeMoment'),
        items: lifeMomentTypeObj,
      });
    }

    // Fetch life trajectory types
    const lifeTrajectoryResponse = await client.get<PostTypesResponse>(
      '/posts/get/get_all_post_types?is_life_trajectory=true&is_life_moment=false',
    );

    const lifeTrajectoryData = lifeTrajectoryResponse.data;
    store.getActions().user.setLifeTrajectoryTypesObj(lifeTrajectoryData);

    const lifeTrajectoryTypeObj = formatLifePostTypesForUI(
      lifeTrajectoryData,
      language,
    );

    if (lifeTrajectoryTypeObj) {
      store.getActions().user.setLifeTrajectoryTypes({
        categoryName: translate('common.initializationService.lifeTrajectory'),
        items: lifeTrajectoryTypeObj,
      });
    }
  } catch (error) {
    console.error('Failed to fetch post types:', error);
    throw error;
  }
};

/**
 * React Hook to initialize application data after user login
 * Must be called inside a React component
 */
export const useInitializeAppData = (): {
  initialize: () => Promise<void>;
} => {
  const editLanguage = useEditLanguage();
  const language = getStorageLanguage();
  const initialize = async (): Promise<void> => {
    try {
      await Promise.all([
        _editLanguage(editLanguage, language),
        fetchAndStorePostTypes(),
      ]);

      return;
    } catch (error) {
      console.error('Failed to initialize app data:', error);
      throw error;
    }
  };

  return { initialize };
};

/**
 * Component example to use the initializeAppData Hook
 */
export const AppInitializer: React.FC = () => {
  const { initialize } = useInitializeAppData();

  useEffect(() => {
    initialize().catch(error => console.error('Initialization failed:', error));
  }, [initialize]);

  return null; // Or render something if needed
};
