import { useActionSheet } from '@expo/react-native-action-sheet';
import { translate } from '@/lib/i18n';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import type { Language } from '@/lib/i18n/resources';
import { useEditLanguage } from '@/api/setting/pushNotification/pushNotificationService';

type LanguageOption = { label: string; value: Language };

interface Props {
  title?: string;
  languageOptions?: LanguageOption[];
}

export function useLanguageSelector({
  title = translate('common.language.title'),
  languageOptions = [
    { label: translate('common.language.en'), value: 'en' },
    { label: translate('common.language.zh_hk'), value: 'zh_hk' },
    { label: translate('common.language.zh_hans'), value: 'zh_hans' },
  ],
}: Props = {}) {
  const { language, setLanguage } = useLanguage(); // 直接從 Context 拿
  const { showActionSheetWithOptions } = useActionSheet();
  const editLanguage = useEditLanguage();
  const showLanguageSelector = () => {
    const options = [
      ...languageOptions.map(o => o.label),
      translate('common.button.cancel'),
    ];
    const cancelIdx = options.length - 1;

    showActionSheetWithOptions(
      { options, cancelButtonIndex: cancelIdx, title },
      selectedIdx => {
        if (selectedIdx !== undefined && selectedIdx !== cancelIdx) {
          const selected = languageOptions[selectedIdx];
          if (selected?.value) {
            // 若需要先呼叫後端 API，請在這裡 mutate
            setLanguage(selected.value);
            editLanguage.mutate(
              { language: selected.value },
              {
                onError: error =>
                  console.error('Failed to update language', error),
              },
            );
          }
        }
      },
    );
  };

  return { language, showLanguageSelector };
}
