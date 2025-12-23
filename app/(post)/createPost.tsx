import React, { useCallback, useEffect } from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import PostCreateSelectBottomSheet from '@/components/PostCreate/TypeSelection/PostCreateSelectBottomSheet';
import { useCreatePostViewModel } from '@/viewModels/createpost/createPostViewModel';
import { colors, TouchableOpacity_, useModal } from '@/components/ui';
import { BackgroundLinear } from '@/components/ui/BackgroundLinear';
import { getComponentByKey } from '@/viewModels/createpost/componentMapping';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { EDIT_LIFE_MOMENT_IDS } from '@/constants/buttonId/editLifeMoment';
import { log } from '@/analysis/analytics';
import { isCustomType } from '@/utils/postUtil';
import { FormStatus, PostType } from '@/viewModels/createpost/type';
import { MaterialIcons } from '@expo/vector-icons';

const CreatePost: React.FC = () => {
  const {
    isLoading,
    formModel,
    control,
    errors,
    watch,
    setValue,
    getValues,
    register,
    handleSubmit,
    onSubmit,
    onSave,
    getHeaderInfo,
    navigation,
    getNavigationTitle,
    onBackPress,
    postType,
    subType,
    trigger,
    formStatus,
    handleSubTypeSelect,
  } = useCreatePostViewModel();
  const postCreateSelectBottomSheetRef = useModal();
  const setNavigationOption = useCallback(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          title={getNavigationTitle}
          titleAlignment="left"
          showBackButton={true}
          rightComponents={[
            <Text key="next" className="text-primary-500 font-medium">
              {translate('post.createPost.next')}
            </Text>,
          ]}
          showRightButtonPressAble={true}
          onBackPress={onBackPress}
          onRightPress={() => {
            const _isCustomType = isCustomType(subType, postType);
            const loggedSubType = _isCustomType ? 'custom_post_type' : subType;
            const loggedFormStatus =
              formStatus === FormStatus.EDITING ? 'edit' : 'create';
            const logNextEventBtn =
              EDIT_LIFE_MOMENT_IDS.NEXT +
              '_' +
              loggedFormStatus +
              '_' +
              loggedSubType;
            log(logNextEventBtn);
            void handleSubmit(onSubmit)();
          }}
        />
      ),
    });
  }, [
    navigation,
    handleSubmit,
    onSubmit,
    getNavigationTitle,
    onBackPress,
    formStatus,
    subType,
    postType,
  ]);

  useEffect(() => {
    setNavigationOption();
  }, [setNavigationOption]);

  // Render form sections
  const renderFormSections = () => {
    return formModel.sections.map((section, sectionIndex) => (
      <View
        key={`section-${sectionIndex}`}
        className="mx-4 my-4 p-4 bg-white rounded-2xl shadow-sm">
        {section.sectionTitle && (
          <Text className="text-lg font-bold mb-4 text-gray-800">
            {section.sectionTitle}
          </Text>
        )}
        {section.components.map((componentKey, componentIndex) => {
          const Component = getComponentByKey(componentKey);
          if (!Component) return null;

          return (
            <Component
              key={`component-${sectionIndex}-${componentIndex}`}
              control={control}
              errors={errors}
              watch={watch}
              setValue={setValue}
              getValues={getValues}
              register={register}
              postType={postType}
              trigger={trigger}
            />
          );
        })}
      </View>
    ));
  };

  // Render header
  const renderHeader = () => {
    const headerInfo = getHeaderInfo();
    const title = headerInfo?.title;
    const description = headerInfo?.description;

    return (
      <View className="flex-col items-start px-4 py-3 space-y-2">
        {title && (
          <View className="flex-row items-center">
            <Text className="text-textColors-primary font-bold_700 text-lg me-[5px]">
              {title}
            </Text>

            <TouchableOpacity_
              onPress={() => {
                postCreateSelectBottomSheetRef.present();
              }}>
              <MaterialIcons name="edit" size={25} color={colors.grey[700]} />
            </TouchableOpacity_>
          </View>
        )}
        {description && (
          <BackgroundLinear
            theme="HIGHLIGHT"
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={{
              borderRadius: 6,
              paddingVertical: 2,
              paddingHorizontal: 6,
            }}>
            <Text className="text-sm font-base_500 text-textColors-secondary">
              {description}
            </Text>
          </BackgroundLinear>
        )}
      </View>
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color={colors.primary[500]} />
        <Text className="mt-4 text-base text-gray-600">
          {translate('post.createPost.loading')}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      <KeyboardAwareScrollView
        bottomOffset={62}
        keyboardShouldPersistTaps="handled">
        {renderHeader()}
        {renderFormSections()}
        <PostCreateSelectBottomSheet
          bottomSheetModalRef={postCreateSelectBottomSheetRef.ref}
          dismiss={postCreateSelectBottomSheetRef.dismiss}
          entryPoint={
            postType === PostType.LIFE_MOMENT
              ? 'createPost_type_life_moment'
              : postType === PostType.LIFE_TRACK
                ? 'createPost_type_life_track'
                : ''
          }
          changeSubType={handleSubTypeSelect}
        />
      </KeyboardAwareScrollView>

      <TouchableOpacity_
        className="absolute top-2 right-4 bg-primary-500/70 rounded-full p-2 shadow-lg"
        // className="absolute bottom-10 right-4 bg-primary-500/70 rounded-full p-2 shadow-lg"
        onPress={() => {
          void onSave();
        }}>
        <MaterialIcons name="save" size={20} color="white" />
      </TouchableOpacity_>
    </View>
  );
};
export default CreatePost;
