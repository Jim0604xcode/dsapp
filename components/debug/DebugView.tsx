// TODO: Remove DEBUG_MODE after MVP finish 90%
/* eslint-disable */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useRouter } from 'expo-router';
import { translate } from '@/lib';
import { Text, TouchableOpacity_, View } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import SCREENS from '@/constants/screens';
import { useThemeConfig } from '@/hooks/useThemeColor';
export function DebugView() {
  const { userInfo } = useAuth();
  const router = useRouter();
  const colorTheme = useThemeConfig();

  const navigateToUserPermission = () => {
    router.push({
      pathname: SCREENS.USER_PERMISSION,
      params: {
        // view: 'select',
        view: 'manage',
      },
    });
    // router.push(SCREENS.USER_PERMISSION, {
    //   params: {
    //     view: PostType.SAY_TO_YOU,
    //   },
    // });
  };

  const navigateToUserPermissionSelect = () => {
    router.push({
      pathname: SCREENS.USER_PERMISSION,
      params: {
        view: 'select',
        // view: 'manage',
      },
    });
    // router.push(SCREENS.USER_PERMISSION, {
    //   params: {
    //     view: PostType.SAY_TO_YOU,
    //   },
    // });
  };

  return (
    <>
      <View style={{ backgroundColor: 'red' }}>
        <TouchableOpacity_ onPress={cb}>
          <Text>health check</Text>
        </TouchableOpacity_>
        <TouchableOpacity_ onPress={navigateToUserPermission}>
          <Text>使用者權限設置 - 管理組別</Text>
        </TouchableOpacity_>
        <TouchableOpacity_ onPress={navigateToUserPermissionSelect}>
          <Text>使用者權限設置 - Mutil select</Text>
        </TouchableOpacity_>
        <Link href="/(personalLifeOverviewChart)/describeYourselfTenSentencesReadOnly">
          <Text>describeYourselfTenSentencesReadOnly</Text>
        </Link>
        <Link href="/(finalChapter)/finalChapter">
          <Text>Final Chapter</Text>
        </Link>
        <Link href="/(shareLove)/userInheritor">
          <Text>{translate('shareLove.user_inheritor.header')}</Text>
        </Link>
        <Link href="/(shareLove)/passAwayInfo">
          <Text>{translate('shareLove.pass_away_info.header')}</Text>
        </Link>
        <Link href="/(shareLove)/userTestament">
          <Text>{translate('shareLove.user_testament.header')}</Text>
        </Link>
        <Link href="/(shareLove)/phoneBeneficiaries">
          <Text>{translate('shareLove.phone_beneficiaries.header')}</Text>
        </Link>
        <Link href="/(shareLove)/insuranceBeneficiaries">
          <Text>{translate('shareLove.insurance_beneficiaries.header')}</Text>
        </Link>
        <Link href="/(shareLove)/goodsDonor">
          <Text>{translate('shareLove.goods_donor.header')}</Text>
        </Link>
        <Link href="/(shareLove)/organsDonor">
          <Text>{translate('shareLove.organs_donor.header')}</Text>
        </Link>
        <Link href="/(shareLove)/loveLeftInTheWorld">
          <Text>{translate('shareLove.love_left_in_the_world.header')}</Text>
        </Link>
        <Link href="/(shareLove)/inheritorWaitingForm">
          <Text>{'New page for inheritor waiting Form'}</Text>
        </Link>

        <Link href="/(secretBase)/bankAccount">
          <Text>{'BankAccount'}</Text>
        </Link>
        <Link href="/(secretBase)/property">
          <Text>{'Property'}</Text>
        </Link>
        <Link href="/(secretBase)/safetyDepositBox">
          <Text>{'safetyDepositBox'}</Text>
        </Link>
        <Link href="/(secretBase)/confidentialEvent">
          <Text>{'confidentialEvent'}</Text>
        </Link>

        <Link href="/(secretBase)/auth">
          <Text>{'SecretBase Auth'}</Text>
        </Link>
      </View>
    </>
  );
}
