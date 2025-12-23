import { useState, useCallback, useEffect } from 'react';
import { TabRoute, TabType } from './types';
import { log } from '@/analysis/analytics';
import { MY_LIFE_MOMENTS_IDS } from '@/constants/buttonId/myLifeMoments';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { translate } from '@/lib';

export const useLifeFlowViewModel = () => {
  // Tab state
  const [activeTabId, setActiveTabId] = useState<
    'life_moment' | 'life_trajectory'
  >(TabType.LIFE_MOMENT);
  // const tabs = filterDefaults.tabs;
  const { language } = useLanguage();
  useEffect(() => {
    setTabs([
      {
        key: TabType.LIFE_MOMENT,
        title: translate('post.lifeFlow.filter.lifeMomentTab'),
      },
      {
        key: TabType.LIFE_TRACK,
        title: translate('post.lifeFlow.filter.lifeTrackTab'),
      },
    ]);
  }, [language]);
  // 動態生成 tabs，隨著 language 變化重新計算 title
  const [tabs, setTabs] = useState<TabRoute[]>([]);
  // Handle tab change with memoization
  const handleTabChange = useCallback(
    (index: number) => {
      const newTabId = tabs[index]?.key as 'life_moment' | 'life_trajectory';
      if (newTabId) {
        setActiveTabId(newTabId);
      }
      if (newTabId === 'life_moment') {
        log(MY_LIFE_MOMENTS_IDS.TAB_CHANGE_LIFE_MOMENT);
      } else if (newTabId === 'life_trajectory') {
        log(MY_LIFE_MOMENTS_IDS.TAB_CHANGE_LIFE_TRACK);
      }
    },
    [tabs],
  );

  return {
    activeTabId,
    tabs,
    handleTabChange,
  };
};
