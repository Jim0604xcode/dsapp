import { FHSFormState } from '@/viewModels/favoriteHeadshotEditForm/favoriteHeadShotEditFormModel';
import {
  useGetFHS,
  useCreateFHS,
  useEditFHS,
  useDelFHS,
} from '@/api/personalLifeOverviewChart/favoriteHeadshot/favoriteHeadshotService';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLoading } from '@/constants/loadingContext';
import { useMessage } from '@/constants/messageContext';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { translate } from '@/lib';
import { downloadFile, compressFile } from '@/lib/compressor';
import {
  Keyboard,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { log } from '@/analysis/analytics';
import { LIFE_SUMMARY_IDS } from '@/constants/buttonId/lifePlanning/lifeSummary';
import { AgeGroup } from '@/utils/favoriteHeadShot';
import { useLanguage } from '@/lib/i18n/LanguageContext';
export const useFHSEditFormViewModel = (is_dead: boolean) => {
  const initFHSDefaultList = useMemo(
    () => [
      {
        range: '1-6 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 1,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 2,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 3,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 4,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 5,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 6,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 1,
      },
      {
        range: '7-12 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 7,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 8,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 9,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 10,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 11,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 12,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 2,
      },
      {
        range: '13-18 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 13,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 14,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 15,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 16,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 17,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 18,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 3,
      },
      {
        range: '19-24 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 19,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 20,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 21,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 22,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 23,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 24,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 4,
      },
      {
        range: '25-30 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 25,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 26,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 27,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 28,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 29,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 30,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 5,
      },
      {
        range: '31-36 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 31,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 32,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 33,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 34,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 35,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 36,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 6,
      },
      {
        range: '37-42 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 37,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 38,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 39,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 40,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 41,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 42,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 7,
      },
      {
        range: '43-48 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 43,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 44,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 45,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 46,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 47,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 48,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 8,
      },
      {
        range: '49-54 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 49,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 50,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 51,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 52,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 53,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 54,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 9,
      },
      {
        range: '55-60 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 55,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 56,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 57,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 58,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 59,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 60,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 10,
      },
      {
        range: '61-66 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 61,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 62,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 63,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 64,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 65,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 66,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 11,
      },
      {
        range: '67-72 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 67,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 68,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 69,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 70,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 71,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 72,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 12,
      },
      {
        range: '73-78 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 73,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 74,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 75,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 76,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 77,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 78,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 13,
      },
      {
        range: '79-84 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 79,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 80,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 81,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 82,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 83,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 84,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 14,
      },
      {
        range: '85-90 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 85,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 86,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 87,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 88,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 89,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 90,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 15,
      },
      {
        range: '91-96 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 91,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 92,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 93,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 94,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 95,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 96,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 16,
      },
      {
        range: '97-102 ' + translate('common.ageUnit'),
        item: [
          {
            picture: '', // 替換為實際遠端 URL
            ago: 97,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 98,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 99,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 100,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 101,
          },
          {
            picture: '', // 替換為實際遠端 URL
            ago: 102,
          },
        ],
        isExpanded: false,
        isLocked: false,
        page: 17,
      },
    ],
    [],
  );
  const [FHSDefaultList, setFHSDefaultList] = useState<AgeGroup[]>([]);
  const { language } = useLanguage();
  useEffect(() => {
    setFHSDefaultList(initFHSDefaultList);
  }, [language, setFHSDefaultList, initFHSDefaultList]);
  const deadUserID = useStoreState(
    (state: StoreModel) => state.deadUser.deadUserID,
  );

  const { data, isLoading, error, refetch } = useGetFHS(
    is_dead,
    is_dead ? deadUserID : 'self',
  )();

  const createFHS = useCreateFHS();
  const editFHS = useEditFHS();
  const deleteFHS = useDelFHS();
  const { setLoading } = useLoading();
  const { showMessage } = useMessage();
  useEffect(() => {
    if (error) {
      showMessage('error', translate('errors.unknownError.message'));
      console.error('Error:', JSON.stringify(error));
    }
    if (isLoading) {
      setLoading(true); // 開始加載
    }
    if (!isLoading) {
      setLoading(false); // 開始加載
    }
  }, [isLoading, error, setLoading, showMessage]);
  // const handleDeleteFHS = useCallback((id:number)=>{

  // },[])
  const handleDeleteFHS = useCallback(
    (id: number) => {
      setLoading(true); // 開始加載
      // delete
      deleteFHS.mutate(
        { id: id },
        {
          onSuccess: () => {
            // 獲取當前的 bank 數據

            void refetch().then(() => {
              setLoading(false); // 停止加載
              showMessage(
                'success',
                translate('favoriteHeadShot.deleteSuccess'),
              );
            });
          },

          onError: error => {
            console.error('Error:', error);
            void refetch().then(() => {
              setLoading(false); // 停止加載
              showMessage('error', translate('favoriteHeadShot.deleteFailed'));
            });
          },
        },
      );
    },
    [deleteFHS, refetch, setLoading, showMessage],
  );
  // const submitForm = useCallback((data: FHSFormState)=>{

  // },[])
  const submitForm = useCallback(
    async (data: FHSFormState) => {
      //TODO Dateformat is not align backend valiador
      Keyboard.dismiss();
      setLoading(true); // 開始加載
      if (data.id) {
        log(LIFE_SUMMARY_IDS.MY_FAVORITE_HEADSHOT.OPTIONS.EDIT);
        // edit form
        const downloadFileUrl = (await downloadFile(data.picture)) as string;
        const compressFileResult = await compressFile(downloadFileUrl, 'image');
        if (compressFileResult.success) {
          data.picture = compressFileResult.compressedPath as string;
        }

        editFHS.mutate(
          { reqBody: { ...data }, id: data.id },
          {
            onSuccess: () => {
              void refetch().then(() => {
                setLoading(false); // 停止加載
                showMessage(
                  'success',
                  translate('favoriteHeadShot.updateSuccess'),
                );
              });
            },

            onError: error => {
              console.error('Error:', error);

              void refetch().then(() => {
                setLoading(false); // 停止加載
                showMessage(
                  'error',
                  translate('favoriteHeadShot.updateFailed'),
                );
              });
            },
          },
        );
      }
      if (!data.id) {
        log(LIFE_SUMMARY_IDS.MY_FAVORITE_HEADSHOT.OPTIONS.ADD);
        // submit form
        const compressFileResult = await compressFile(data.picture, 'image');
        if (compressFileResult.success) {
          data.picture = compressFileResult.compressedPath as string;
        }
        createFHS.mutate(
          { reqBody: { ...data } },
          {
            onSuccess: () => {
              // 獲取當前的 bank 數據
              void refetch().then(() => {
                setLoading(false); // 停止加載
                showMessage(
                  'success',
                  translate('favoriteHeadShot.submitSuccess'),
                );
              });
            },

            onError: error => {
              console.error('Error:', error);
              void refetch().then(() => {
                setLoading(false); // 停止加載
                showMessage(
                  'error',
                  translate('favoriteHeadShot.submitFailed'),
                );
              });
            },
          },
        );
      }
    },
    [createFHS, editFHS, refetch, setLoading, showMessage],
  );
  const [ageGroups, setAgeGroups] = useState<AgeGroup[]>(FHSDefaultList);
  useEffect(() => {
    setAgeGroups(FHSDefaultList);
  }, [FHSDefaultList, setAgeGroups]);
  const [toggleState, setToggleState] = useState(false);
  const [page, setPage] = useState(17);
  const [isLastPage, setIsLastPage] = useState(false);
  const [_isLoading, setIsLoading] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null); // Store timer reference
  // const _toggleAllExpand = () => {

  //     toggleAllExpand();
  // };
  const toggleAllExpand = useCallback(() => {
    const countFalseState = [...ageGroups].filter(
      obj => obj.isExpanded === false,
    ).length;
    const countTrueState = [...ageGroups].filter(
      obj => obj.isExpanded === true,
    ).length;

    setToggleState(oldState => {
      let newState;
      if (countFalseState === 0) {
        newState = false;
      } else if (countTrueState === 0) {
        newState = true;
      } else {
        newState = !oldState;
      }

      const updatedGroups = [...ageGroups].map(obj => {
        obj.isExpanded = newState;
        return obj;
      });

      if (newState) {
        setPage(2);
        setIsLastPage(false);
      } else {
        setPage(17);
        setIsLastPage(false);
      }

      setAgeGroups(updatedGroups);
      return newState;
    });
  }, [ageGroups]);

  // 處理滾動事件
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 100; // 距離底部多少像素時觸發
    const isCloseToBottom =
      layoutMeasurement.height + contentOffset.y >=
      contentSize.height - paddingToBottom;

    if (isCloseToBottom && !isLoading) {
      setIsLoading(true);

      timerRef.current = setTimeout(() => {
        setPage(prevPage => {
          if (prevPage + 1 >= ageGroups.length + 1) {
            setIsLoading(false);
            setIsLastPage(true);
          } else {
            setIsLoading(false);
          }
          return prevPage + 1;
        });
      }, 1000);
    }
  };
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current); // Clear the timeout on cleanup
      }
    };
  }, []);
  const calculateAge = (birthdate: string): number => {
    const birthDate = new Date(birthdate);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  };
  const toggleExpand = useCallback(
    (index: number) => {
      const updatedGroups = [...ageGroups];
      updatedGroups[index].isExpanded = !updatedGroups[index].isExpanded;
      setAgeGroups(updatedGroups);
    },
    [ageGroups],
  );

  const findGroupIndexInAgoGroup = (ago: number) => {
    return Math.floor((ago - 1) / 6);
  };
  return {
    FHSDefaultList,
    data,
    submitForm,
    handleDeleteFHS,
    refetch,
    deadUserID,
    toggleAllExpand,
    toggleState,
    page,
    handleScroll,
    isLastPage,
    _isLoading,
    ageGroups,
    setAgeGroups,
    calculateAge,
    toggleExpand,
    findGroupIndexInAgoGroup,
  };
};
