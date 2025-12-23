import React, { useEffect, useMemo, useState } from 'react';
import { View, Image, StyleSheet, ScrollView } from 'react-native';
import { Text } from '@/components/ui/Text';
import { Images, SvgImages } from '@/assets/images';
import { BackgroundLinear } from '@/components/ui/BackgroundLinear';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getCategoryIcon } from '@/utils/postUtil';
import store from '@/store';

import { PostType } from '@/viewModels/createpost/type';
import { router } from 'expo-router';
import { TouchableOpacity_ } from '../ui';
import { getTimeBasedSubtitle } from '@/utils/feedback';
// import { Language } from '@/lib/i18n/resources';
import { translate } from '@/lib/i18n';
import { log } from '@/analysis/analytics';
import { authService } from '@/lib/auth/authgear';
import { toNumber } from 'lodash';
import { MAIN_IDS } from '@/constants/buttonId/main';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { formatLifePostTypesForUI } from '@/store/utils';
import { FilterLifePostTypeItem } from '@/store/user-model';

// Define types for the filter options
interface FilterLifePostType {
  id: string;
  label: string;
}
type DynamicPath =
  | '/(secretBase)/secretBase'
  | '/(post)/sayToYou'
  | '/(shareLove)/shareLove'
  | '/(finalChapter)/finalChapter'
  | '/(personalLifeOverviewChart)/personalLifeOverviewChart';
interface LifePlanData {
  id: string;
  label: string;
  icon: React.JSX.Element;
  path: DynamicPath;
}
export interface CategoryButtonProps {
  label: string;
  iconComponent?: React.ReactNode;
  onPress: () => void;
}

const CategoryButton: React.FC<CategoryButtonProps> = ({
  label,
  iconComponent,
  onPress,
}) => {
  return (
    <TouchableOpacity_ style={styles.categoryButton} onPress={onPress}>
      {iconComponent && (
        <View style={styles.iconContainer}>{iconComponent}</View>
      )}
      <Text className="text-sm font-base_500 text-textColors-primary">
        {label}
      </Text>
    </TouchableOpacity_>
  );
};

const renderLifePlanningRow = (
  data: LifePlanData[],
  handleLifePlanningPress: (path: DynamicPath) => void,
) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.categoriesRow}>
    {data.map((obj, k) => {
      return (
        <TouchableOpacity_
          key={k}
          style={styles.categoryButton}
          onPress={() => handleLifePlanningPress(obj.path)}>
          {obj.icon}
          <Text className="ms-[8px] text-sm font-base_500 text-textColors-primary">
            {obj.label}
          </Text>
        </TouchableOpacity_>
      );
    })}
  </ScrollView>
);
const renderCategoryRow = (
  categories: FilterLifePostType[],
  handleCategoryPress: (categoryId: string) => void,
) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.categoriesRow}>
    {categories.map(category => {
      const CategoryIcon = getCategoryIcon(category.id);
      return (
        <CategoryButton
          key={category.id}
          label={category.label}
          iconComponent={
            CategoryIcon ? <CategoryIcon width={20} height={20} /> : undefined
          }
          onPress={() => handleCategoryPress(category.id)}
        />
      );
    })}
  </ScrollView>
);

export const HomeHeader: React.FC = () => {
  const { language } = useLanguage();
  // const lang = i18n.language as Language;
  function ShareLoveIcon() {
    return (
      <SvgImages.ShareLoveIcon width={15} height={15} key="ShareLoveIcon" />
    );
  }
  function FinalChapterIcon() {
    return (
      <SvgImages.FinalChapterIcon
        width={15}
        height={15}
        key="FinalChapterIcon"
      />
    );
  }
  function LifeSummaryIcon() {
    return (
      <SvgImages.LifeSummaryIcon width={15} height={15} key="LifeSummaryIcon" />
    );
  }
  function EnvIcon() {
    return <SvgImages.EnvIcon width={15} height={15} key="EnvIcon" />;
  }
  function KeyIcon() {
    return <SvgImages.KeyIcon width={15} height={15} key="KeyIcon" />;
  }

  const [lifePlanData, setLifePlanData] = useState<LifePlanData[]>([]);
  const [momentFilterOptions, setMomentFilterOption] =
    useState<FilterLifePostTypeItem>();
  useEffect(() => {
    setLifePlanData([
      {
        id: '1',
        path: '/(shareLove)/shareLove',
        label: translate('setting.profile.lifePlanTitle5'),
        icon: ShareLoveIcon(),
      },
      {
        id: '2',
        path: '/(finalChapter)/finalChapter',
        label: translate('setting.profile.lifePlanTitle6'),
        icon: FinalChapterIcon(),
      },
      {
        id: '3',
        path: '/(personalLifeOverviewChart)/personalLifeOverviewChart',
        label: translate('setting.profile.lifePlanTitle4'),
        icon: LifeSummaryIcon(),
      },
      {
        id: '4',
        path: '/(post)/sayToYou',
        label: translate('setting.profile.lifePlanTitle3'),
        icon: EnvIcon(),
      },
      {
        id: '5',
        path: '/(secretBase)/secretBase',
        label: translate('setting.profile.lifePlanTitle1'),
        icon: KeyIcon(),
      },
    ]);
    const lifeMomentData =
      store.getState().user.lifeMomentTypesObjFilterOptions;

    if (lifeMomentData) {
      const lifeMomentTypeObj = formatLifePostTypesForUI(
        lifeMomentData,
        language,
      );

      setMomentFilterOption({
        categoryName: translate('common.initializationService.lifeMoment'),
        items: lifeMomentTypeObj,
      });
    }
  }, [language, setLifePlanData, setMomentFilterOption]);
  const subtitle = useMemo(() => getTimeBasedSubtitle(language), [language]);
  const insets = useSafeAreaInsets();

  const handleLifePlanningPress = (path: DynamicPath) => {
    router.push({
      pathname: path,
    });
  };
  const handleCategoryPress = (categoryId: string) => {
    // if toNumber === NaN, id is default type
    if (isNaN(toNumber(categoryId))) {
      log(`${MAIN_IDS.CREATE_POST}_${categoryId}`);
    } else {
      log(`${MAIN_IDS.CREATE_POST}_custom`);
    }
    router.push({
      pathname: '/(post)/createPost',
      params: {
        postType: PostType.LIFE_MOMENT,
        subType: categoryId,
      },
    });
  };

  const { firstRowCategories, secondRowCategories } = useMemo(() => {
    if (!momentFilterOptions)
      return { firstRowCategories: [], secondRowCategories: [] };
    // const halfLength = Math.ceil(momentFilterOptions.items.length / 2);
    return {
      firstRowCategories: momentFilterOptions.items,
      secondRowCategories: lifePlanData,
    };
  }, [momentFilterOptions, lifePlanData]);

  return (
    <BackgroundLinear
      theme="DEFAULT"
      style={{
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        paddingTop: insets.top,
        paddingBottom: 20,
        overflow: 'hidden',
      }}>
      <View style={styles.overlay}>
        <BackgroundLinear
          colors={['rgba(255,255,255,1)', 'rgba(255,255,255,0)']}
          locations={[0.4, 1]}>
          <Image
            source={Images.HomeHeader}
            style={styles.headerImage}
            resizeMode="cover"
          />
        </BackgroundLinear>
      </View>

      <View style={styles.headerTop}>
        <Image source={Images.AppLogo} style={styles.logo} resizeMode="cover" />
      </View>

      <View style={styles.textContainer}>
        <Text className="text-lg font-base_500 text-textColors-secondary">
          {/* TODO: Should be use userInfo, but it's not working after update profile */}
          {`Hi, ${authService.currentUserInfo?.givenName}`}
        </Text>
        <Text className="text-2xl font-base_500 text-textColors-secondary">
          {subtitle}
        </Text>
      </View>

      <View style={styles.categoriesContainer}>
        {firstRowCategories &&
          renderCategoryRow(firstRowCategories, handleCategoryPress)}
        {renderLifePlanningRow(secondRowCategories, handleLifePlanningPress)}
      </View>
    </BackgroundLinear>
  );
};

const styles = StyleSheet.create({
  headerTop: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  headerImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  overlay: {
    position: 'absolute',

    opacity: 0.4, // adjust for blend effect
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0, // Place behind other content
  },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 42,
  },
  textContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  greeting: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 8,
    color: 'rgba(0, 0, 0, 0.6)',
  },
  subtitle: {
    fontSize: 24,
    fontWeight: '500',
    color: 'rgba(0, 0, 0, 0.6)',
    lineHeight: 32,
  },
  categoriesContainer: {
    // paddingTop: 92,
    gap: 12,
  },
  categoriesRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
  },
  categoryButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 100,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: 'rgba(0, 0, 0, 0.08)',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    shadowOpacity: 1,
    elevation: 2,
  },
  iconContainer: {
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(0, 0, 0, 0.84)',
  },
});

export default HomeHeader;
