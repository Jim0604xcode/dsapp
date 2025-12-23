/* eslint-disable */
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { View } from '@/components/ui';
import { colors } from '@/components/ui';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { Text, TouchableOpacity, Dimensions } from 'react-native';
import FavoriteHeadshotListItem from '@/components/PersonalLifeOverviewChart/FavoriteHeadshotListItem';
import { useFHSEditFormViewModel } from '@/viewModels/favoriteHeadshotEditForm/favoriteHeadShotEditFormViewModels';
import { AgeGroup } from '@/utils/favoriteHeadShot';
import { useStoreState } from 'easy-peasy';
import { StoreModel } from '@/store';
import { useImageFullScreen } from '@/providers/ImageFullScreenProvider';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
const { width } = Dimensions.get('window');
const imageSize = (width - 130) / 3;

const FavoriteHeadshotReadOnly = () => {
  const birthday = useStoreState(
    (state: StoreModel) => state.deadUser.birthday,
  );
  const {
    FHSDefaultList,
    data,
    deadUserID,
    handleScroll,
    _isLoading,
    isLastPage,
    page,
    toggleState,
    toggleAllExpand,
    ageGroups,
    setAgeGroups,
    calculateAge,
    toggleExpand,
    findGroupIndexInAgoGroup,
  } = useFHSEditFormViewModel(true);
  const navigation = useNavigation();

  const { openImagePreview } = useImageFullScreen();

  const openFullScreen = (imageUri: string) => {
    openImagePreview({
      images: [imageUri],
      initialIndex: 0,
    });
  };

  // function ToggleIcon() {
  //   return <SvgImages.ToggleIcon width={30} height={30} key="ToggleIcon" />;
  // }
  // function CollageAllIcon() {
  //   return <SvgImages.CollapseAll width={30} height={30} key="CollapseAllIcon" />;
  // }
  // function ExpandAllIcon() {
  //   return <SvgImages.ExpandAll width={30} height={30} key="ExpandAllIcon" />;
  // }
  // set navigation header
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          showRightButtonPressAble={false}
          title={translate(
            'personalLifeOverviewChart.favorite_headshot.header',
          )}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <TouchableOpacity key="toggle" onPress={toggleAllExpand}>
              {toggleState && (
                // <Image source={Images.CollapseAllIcon} style={styles.icon} />
                <MaterialCommunityIcons
                  name="arrow-collapse-vertical"
                  size={24}
                  color={colors.primary[400]}
                />
              )}
              {!toggleState && (
                // <Image source={Images.ExpandAllIcon} style={styles.icon} />
                <MaterialIcons
                  name="expand"
                  size={24}
                  color={colors.primary[400]}
                />
              )}
            </TouchableOpacity>,
          ]}
        />
      ),
    });
  }, [navigation, toggleAllExpand]);

  const [userAgo, setUserAgo] = useState<number>(0);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  // get user age
  const getUserAge = useCallback(() => {
    if (birthday) {
      const age = calculateAge(birthday);
      setUserAgo(age);
      return age;
    } else {
      setUserAgo(18);
      return 18;
    }
  }, [birthday]);

  // initialize age groups data
  const initializeAgeGroups = useCallback(
    (userAge: number, imageData: any[] = []) => {
      const newData = [...FHSDefaultList];

      // set locked state
      if (userAge > 0) {
        const currentGroupIndex = findGroupIndexInAgoGroup(userAge);

        for (let i = 0; i < newData.length; i++) {
          if (i === currentGroupIndex) {
            newData[i].isExpanded = true; // current age group default expanded
            newData[i].isLocked = false;
          } else if (i > currentGroupIndex) {
            newData[i].isLocked = true; // future age group locked
          } else {
            newData[i].isLocked = false; // past age group unlocked
          }
        }
      }

      // fill image data
      for (const d of imageData) {
        const groupIndex = findGroupIndexInAgoGroup(d.ago);
        if (groupIndex >= 0 && groupIndex < newData.length) {
          for (let i = 0; i < newData[groupIndex].item.length; i++) {
            if (Number(newData[groupIndex].item[i].ago) === Number(d.ago)) {
              newData[groupIndex].item[i] = {
                favorite_headshot_id: d.favorite_headshot_id,
                picture: d.picture,
                ago: d.ago,
              };
            }
          }
        }
      }

      return newData;
    },
    [],
  );

  // initialize data
  useEffect(() => {
    const age = getUserAge();

    if (data && data.length > 0) {
      const initializedData = initializeAgeGroups(age, data);
      setAgeGroups(initializedData);
      setIsDataLoaded(true);
    } else if (!isDataLoaded) {
      // even if no data, initialize structure
      const initializedData = initializeAgeGroups(age, []);
      setAgeGroups(initializedData);
      setIsDataLoaded(true);
    }
  }, [data, getUserAge, initializeAgeGroups, isDataLoaded]);

  return (
    <>
      <View style={styles.container}>
        <ScrollView
          onScroll={handleScroll}
          scrollEventThrottle={16}
          contentContainerStyle={styles.scrollContainer}>
          <View style={styles.container}>
            <Text style={styles.title}>
              {translate('personalLifeOverviewChart.favorite_headshot.header')}
            </Text>

            {ageGroups
              .filter(obj => obj.page <= page)
              .map((item, index) => (
                <FavoriteHeadshotListItem
                  key={`age-group-${index}-${deadUserID}`}
                  item={item.item}
                  index={index}
                  range={item.range}
                  pid={0}
                  readOnly={true}
                  isExpanded={item.isExpanded}
                  isLocked={item.isLocked}
                  userAgo={userAgo}
                  toggleExpand={toggleExpand}
                  openFullScreen={openFullScreen}
                />
              ))}
          </View>

          {_isLoading && !isLastPage && (
            <View className="flex-row items-center p-[20px] justify-center">
              <ActivityIndicator size="large" color="#0000ff" />
            </View>
          )}
        </ScrollView>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.grey[50],
  },
  scrollContainer: {
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  fullScreenImage: {
    width: '90%',
    height: '70%',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
  },
  image: {
    width: imageSize,
    height: imageSize,
  },
  icon: {
    width: 24,
    height: 24,
  },
});

export default FavoriteHeadshotReadOnly;
