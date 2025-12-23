import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Keyboard, TextInput } from 'react-native';
import {
  getStorageSearchHistory,
  setStorageSearchHistory,
} from '../../lib/storage';
import { PostSearchText } from './types';
import { log } from '@/analysis/analytics';
import { SEARCH_IDS } from '@/constants/buttonId/search';

type SearchItem = { id: string; text: string; timestamp: number };

export function useLifeFlowSearchViewModel(initFocusedSearchState: boolean) {
  const [searchHistory, setSearchHistory] = useState<SearchItem[]>([]);
  const [searchText, setSearchText] = useState<PostSearchText>('');
  const [isFocusedSearch, setIsFocusedSearch] = useState(
    initFocusedSearchState,
  );
  const searchInputRef = useRef<TextInput>(null);

  useEffect(() => {
    (() => {
      try {
        const historyData = getStorageSearchHistory();
        if (historyData) setSearchHistory(historyData);
      } catch (error) {
        console.error('Failed to load search history:', error);
      }
    })();
  }, []);

  const saveSearchHistory = (history: SearchItem[]) => {
    try {
      setStorageSearchHistory(history);
    } catch (error) {
      console.error('Failed to save search history:', error);
    }
  };

  const addSearchItem = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      const existingIndex = searchHistory.findIndex(
        item => item.text.toLowerCase() === text.toLowerCase(),
      );
      const newItem: SearchItem = {
        id: Date.now().toString(),
        text,
        timestamp: Date.now(),
      };
      let updatedHistory;
      if (existingIndex !== -1) {
        updatedHistory = [...searchHistory];
        updatedHistory.splice(existingIndex, 1);
        updatedHistory.unshift(newItem);
      } else {
        updatedHistory = [newItem, ...searchHistory.slice(0, 9)];
      }
      setSearchHistory(updatedHistory);
      saveSearchHistory(updatedHistory);
    },
    [searchHistory],
  );

  const clearAllHistory = () => {
    setSearchHistory([]);
    saveSearchHistory([]);
  };

  const removeSearchItem = (id: string) => {
    const updatedHistory = searchHistory.filter(item => item.id !== id);
    setSearchHistory(updatedHistory);
    saveSearchHistory(updatedHistory);
  };

  const handleSearch = useCallback(() => {
    if (searchText?.trim()) {
      addSearchItem(searchText);
      setIsFocusedSearch(false);
      Keyboard.dismiss();
    }
  }, [searchText, addSearchItem]);

  const handleHistoryItemPress = (text: string) => {
    log(SEARCH_IDS.CLICK_SEARCH_HISTORY);
    setSearchText(text);
    setIsFocusedSearch(false);
    handleSearch();
  };

  const isShowSearchView = useMemo(() => {
    return isFocusedSearch;
  }, [isFocusedSearch]);

  return {
    searchHistory,
    searchText,
    setSearchText,
    isFocusedSearch,
    setIsFocusedSearch,
    searchInputRef,
    handleSearch,
    handleHistoryItemPress,
    addSearchItem,
    clearAllHistory,
    removeSearchItem,
    isShowSearchView,
  };
}
