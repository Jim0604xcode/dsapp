import { PostTypesResponse } from '@/api/posts/postTypeService';
import { Language } from '@/lib/i18n/resources';
import { LifePostTypeItem } from './user-model';

export const formatLifePostTypesForUI = (
  data?: PostTypesResponse,
  language: Language = 'zh_hk',
): LifePostTypeItem[] => {
  if (data && Object.keys(data).length > 0) {
    let nameField = 'zh_hk_type_name';
    let descField = 'zh_hk_type_description';
    switch (language) {
      case 'zh_hk':
        nameField = 'zh_hk_type_name';
        descField = 'zh_hk_type_description';
        break;
      case 'en':
        nameField = 'en_type_name';
        descField = 'en_type_description';
        break;
      case 'zh_hans':
        nameField = 'zh_hans_type_name';
        descField = 'zh_hans_type_description';
        break;
    }

    // Get default types (all default types are available for life moments)
    const defaultItemsType: LifePostTypeItem[] = data.default_types.map(
      type => ({
        id: type.type_code,
        label: type[nameField as keyof typeof type],
        description: type[descField as keyof typeof type],
        categoryName: 'default', // Add a default category name
        items: [], // Initialize items as an empty array
        isCustomItemsType: false,
      }),
    );
    const customItemsType = data.custom_types.map(type => ({
      id: type.id.toString(),
      label: type.type_name,
      description: type.type_description,
      isCustomItemsType: true,
    }));

    return [...defaultItemsType, ...customItemsType];
  } else {
    return [];
  }
};
