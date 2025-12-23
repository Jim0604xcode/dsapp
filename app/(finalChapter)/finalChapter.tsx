/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { useGetFinalChapter } from '@/api/finalChapter/finalChapter/finalChapterService';
import { ScrollView } from 'react-native';
import { Text, View, colors } from '@/components/ui';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { CustomHeader } from '@/components/ui/CustomHeader';
import { translate } from '@/lib';
import { ResData as PCResData } from '@/api/finalChapter/palliativeCare/palliativeCareTypes';
import { ResData as MPResData } from '@/api/finalChapter/medicalPreference/medicalPreferenceTypes';
import { ResData as EPOAResData } from '@/api/finalChapter/enduringPowerOfAttorney/enduringPowerOfAttorneyTypes';
import { ResData as AResData } from '@/api/finalChapter/ashes/ashesTypes';
import { ResData as FResData } from '@/api/finalChapter/funeral/funeralTypes';
import { ResData as CResData } from '@/api/finalChapter/coffin/coffinTypes';
import { ResData as CPResData } from '@/api/finalChapter/ceremonyPreference/ceremonyPreferenceTypes';

import {
  PCDidArrangeType,
  ADidArrangeType,
  CDidArrangeType,
  CPDidArrangeType,
  EPOADidArrangeType,
  FDidArrangeType,
  MPDidArrangeType,
} from '@/api/finalChapter/finalChapter/finalChapterTypes';
import FinalChapterListItem from '@/components/ui/FinalChapter/FinalChapterListItem';
import { formatterDDMMYYYY } from '@/utils/moment';
import { LinearGradient } from 'expo-linear-gradient';
import styles from '@/constants/cssBase';
import { ConditionalAdMobBannerView } from '@/components/AdMobBanner';
import PartnerBanner from '@/components/AdPartner/PartnerBanner';
const FinalChapter = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const { data } = useGetFinalChapter(false, 'self')();
  const [PCData, setPCData] = useState<PCResData>({
    did_arrange: PCDidArrangeType.NOT_YET,
    contact_organization: '',
    notes: '',
    updated_at: '',
  });
  const [MPData, setMPData] = useState<MPResData>({
    did_arrange: MPDidArrangeType.NOT_YET,
    notes: '',
    updated_at: '',
  });
  const [EPOAData, setEPOAData] = useState<EPOAResData>({
    did_arrange: EPOADidArrangeType.NOT_YET,
    notes: '',
    updated_at: '',
  });
  const [aData, setAData] = useState<AResData>({
    did_arrange: ADidArrangeType.NOT_YET,
    notes: '',
    updated_at: '',
    custom: '',
  });
  const [fData, setFData] = useState<FResData>({
    did_arrange: FDidArrangeType.NOT_YET,
    notes: '',
    updated_at: '',
    custom: '',
  });
  const [cData, setCData] = useState<CResData>({
    did_arrange: CDidArrangeType.NOT_YET,
    notes: '',
    updated_at: '',
    custom: '',
  });
  const [cPData, setCPData] = useState<CPResData>({
    did_arrange: CPDidArrangeType.NOT_YET,
    notes: '',
    updated_at: '',
    custom: '',
  });

  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      if (data.pc_count > 0) {
        setPCData(obj => {
          let newObj = { ...obj };
          newObj.did_arrange = data.pc_did_arrange;
          newObj.contact_organization = data.pc_contact_organization;
          newObj.notes = data.pc_notes;
          newObj.updated_at = formatterDDMMYYYY(data.pc_updated_at);
          return newObj;
        });
      }
      if (data.mp_count > 0) {
        setMPData(obj => {
          let newObj = { ...obj };
          newObj.did_arrange = data.mp_did_arrange;
          newObj.notes = data.mp_notes;
          newObj.updated_at = formatterDDMMYYYY(data.mp_updated_at);
          return newObj;
        });
      }
      if (data.epoa_count > 0) {
        setEPOAData(obj => {
          let newObj = { ...obj };
          newObj.did_arrange = data.epoa_did_arrange;
          newObj.notes = data.epoa_notes;
          newObj.updated_at = formatterDDMMYYYY(data.epoa_updated_at);
          return newObj;
        });
      }
      if (data.a_count > 0) {
        setAData(obj => {
          let newObj = { ...obj };
          newObj.did_arrange = data.a_did_arrange;
          newObj.notes = data.a_notes;
          newObj.updated_at = formatterDDMMYYYY(data.a_updated_at);
          newObj.custom = data.a_custom;
          return newObj;
        });
      }
      if (data.f_count > 0) {
        setFData(obj => {
          let newObj = { ...obj };
          newObj.did_arrange = data.f_did_arrange;
          newObj.notes = data.f_notes;
          newObj.updated_at = formatterDDMMYYYY(data.f_updated_at);
          newObj.custom = data.f_custom;
          return newObj;
        });
      }
      if (data.c_count > 0) {
        setCData(obj => {
          let newObj = { ...obj };
          newObj.did_arrange = data.c_did_arrange;
          newObj.notes = data.c_notes;
          newObj.updated_at = formatterDDMMYYYY(data.c_updated_at);
          newObj.custom = data.c_custom;
          return newObj;
        });
      }
      if (data.cp_count > 0) {
        setCPData(obj => {
          let newObj = { ...obj };
          newObj.did_arrange = data.cp_did_arrange;
          newObj.notes = data.cp_notes;
          newObj.updated_at = formatterDDMMYYYY(data.cp_updated_at);
          newObj.custom = data.cp_custom;
          return newObj;
        });
      }
    }
  }, [data]);
  // 在 useEffect 中設置 header 選項
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      header: () => (
        <CustomHeader
          // onBackPress={() => {
          //   router.replace({
          //     pathname: '/(tabs)/profile', // 动态路由
          //   });
          // }}
          title={translate('finalChapter.main.header')} // 自定義標題
          titleAlignment="left"
          showBackButton={true}
        />
      ),
    });
  }, [navigation, router]);

  const getCPDataField1Label = (v: CPDidArrangeType) => {
    if (v === CPDidArrangeType.BUDDHISM)
      return translate('finalChapter.ceremonyPreference.select1');
    if (v === CPDidArrangeType.CHRISTIANITY)
      return translate('finalChapter.ceremonyPreference.select2');
    if (v === CPDidArrangeType.TAOISM)
      return translate('finalChapter.ceremonyPreference.select3');
    if (v === CPDidArrangeType.NOT_YET)
      return translate('finalChapter.ceremonyPreference.select4');
  };

  const getCDataField1Label = (v: CDidArrangeType) => {
    if (v === CDidArrangeType.CHINESE)
      return translate('finalChapter.coffin.select1');
    if (v === CDidArrangeType.WEST)
      return translate('finalChapter.coffin.select2');
    if (v === CDidArrangeType.EF)
      return translate('finalChapter.coffin.select3');
    if (v === CDidArrangeType.NOT_YET)
      return translate('finalChapter.coffin.select4');
  };

  const getFDataField1Label = (v: FDidArrangeType) => {
    if (v === FDidArrangeType.CREMATION)
      return translate('finalChapter.funeral.select1');
    if (v === FDidArrangeType.BURIAL)
      return translate('finalChapter.funeral.select2');
  };

  const getADataField1Label = (v: ADidArrangeType) => {
    if (v === ADidArrangeType.CB)
      return translate('finalChapter.ashes.select1');
    if (v === ADidArrangeType.SAITGOR)
      return translate('finalChapter.ashes.select2');
    if (v === ADidArrangeType.SAOTS)
      return translate('finalChapter.ashes.select3');
    if (v === ADidArrangeType.CR)
      return translate('finalChapter.ashes.select4');
  };

  const getPCDataField1Label = (
    did_arrange:
      | PCDidArrangeType
      | MPDidArrangeType
      | EPOADidArrangeType
      | CPDidArrangeType
      | CDidArrangeType
      | FDidArrangeType
      | ADidArrangeType,
    type: 'PC' | 'MP' | 'EPOA' | 'CP' | 'C' | 'F' | 'A',
    custom?: string,
  ) => {
    if (did_arrange === 'AGREE') {
      return translate('finalChapter.arrange.AGREE');
    }
    if (did_arrange === 'NOT_AGREE') {
      return translate('finalChapter.arrange.NOT_AGREE');
    }
    if (did_arrange === 'DID') {
      return translate('finalChapter.arrange.DID');
    }
    if (did_arrange === 'NOT_DID') {
      return translate('finalChapter.arrange.NOT_DID');
    }
    if (did_arrange === 'NOT_YET') {
      return translate('finalChapter.arrange.NOT_YET');
    }

    if (did_arrange === 'CUSTOM') {
      return custom;
    }
    // CP: 佛教、道教、基督教、未決定、自訂選項
    // C: 中國式、未決定、自訂選項
    // F: 火化、未決定、自訂選項
    // A: 撒骨灰、未決定、自訂選項
    switch (type) {
      case 'CP':
        return getCPDataField1Label(did_arrange as CPDidArrangeType);
      case 'C':
        return getCDataField1Label(did_arrange as CDidArrangeType);
      case 'F':
        return getFDataField1Label(did_arrange as FDidArrangeType);
      case 'A':
        return getADataField1Label(did_arrange as ADidArrangeType);
    }
  };

  const getCoffinLabel = (did_arrange: CDidArrangeType) => {
    // if (did_arrange === CDidArrangeType.AGREE) {
    //   return translate('finalChapter.arrange.AGREE');
    // }
    return 'getCoffinLabel';
  };

  const getAshesLabel = (did_arrange: ADidArrangeType) => {
    // if (did_arrange === ADidArrangeType.AGREE) {
    //   return translate('finalChapter.arrange.AGREE');
    // }
    return 'getAshesLabel';
  };

  return (
    <>
      <View style={styles.bg_p}>
        <ScrollView className="py-[16px] mb-[140px]">
          <View className="mb-[12px]">
            <LinearGradient
              colors={[colors.bgLGLeft, colors.bgLGRight]}
              style={{
                borderRadius: 6,
                marginTop: 5,
                paddingTop: 2,
                paddingBottom: 2,
                paddingStart: 6,
                paddingEnd: 6,
              }}>
              <Text className="font-base_500 text-sm" style={styles.tx_s}>
                {translate('finalChapter.main.caption')}
              </Text>
            </LinearGradient>
          </View>
          <View className="px-[16px]">
            <FinalChapterListItem
              readonly={false}
              existContactAgency={true}
              routePath={'/(finalChapter)/palliativeCare'}
              item={PCData}
              header={translate('finalChapter.palliativeCare.header')}
              form_field1={translate('finalChapter.palliativeCare.form_field1')}
              form_field1_lable={getPCDataField1Label(PCData.did_arrange, 'PC')}
              form_field2={translate('finalChapter.palliativeCare.form_field2')}
              form_field3={translate('finalChapter.palliativeCare.form_field3')}
              form_field4={translate('finalChapter.palliativeCare.form_field4')}
            />
            <FinalChapterListItem
              readonly={false}
              existContactAgency={false}
              routePath={'/(finalChapter)/medicalPreference'}
              item={MPData}
              header={translate('finalChapter.medicalPreference.header')}
              form_field1={translate(
                'finalChapter.medicalPreference.form_field1',
              )}
              form_field1_lable={getPCDataField1Label(MPData.did_arrange, 'MP')}
              form_field2={translate(
                'finalChapter.medicalPreference.form_field2',
              )}
              form_field3={translate(
                'finalChapter.medicalPreference.form_field3',
              )}
            />
            <FinalChapterListItem
              readonly={false}
              existContactAgency={false}
              routePath={'/(finalChapter)/enduringPowerOfAttorney'}
              item={EPOAData}
              header={translate('finalChapter.enduringPowerOfAttorney.header')}
              form_field1={translate(
                'finalChapter.enduringPowerOfAttorney.form_field1',
              )}
              form_field1_lable={getPCDataField1Label(
                EPOAData.did_arrange,
                'EPOA',
              )}
              form_field2={translate(
                'finalChapter.enduringPowerOfAttorney.form_field2',
              )}
              form_field3={translate(
                'finalChapter.enduringPowerOfAttorney.form_field3',
              )}
            />
            <FinalChapterListItem
              readonly={false}
              existContactAgency={false}
              routePath={'/(finalChapter)/ceremonyPreference'}
              item={cPData}
              header={translate('finalChapter.ceremonyPreference.header')}
              form_field1={translate(
                'finalChapter.ceremonyPreference.form_field1',
              )}
              form_field1_lable={getPCDataField1Label(
                cPData.did_arrange,
                'CP',
                cPData.custom,
              )}
              form_field2={translate(
                'finalChapter.ceremonyPreference.form_field2',
              )}
              form_field3={translate(
                'finalChapter.ceremonyPreference.form_field3',
              )}
            />
            <FinalChapterListItem
              readonly={false}
              existContactAgency={false}
              routePath={'/(finalChapter)/coffin'}
              item={cData}
              header={translate('finalChapter.coffin.header')}
              form_field1={translate('finalChapter.coffin.form_field1')}
              form_field1_lable={getPCDataField1Label(
                cData.did_arrange,
                'C',
                cData.custom,
              )}
              form_field2={translate('finalChapter.coffin.form_field2')}
              form_field3={translate('finalChapter.coffin.form_field3')}
            />
            <FinalChapterListItem
              readonly={false}
              existContactAgency={false}
              routePath={'/(finalChapter)/funeral'}
              item={fData}
              header={translate('finalChapter.funeral.header')}
              form_field1={translate('finalChapter.funeral.form_field1')}
              form_field1_lable={getPCDataField1Label(
                fData.did_arrange,
                'F',
                fData.custom,
              )}
              form_field2={translate('finalChapter.funeral.form_field2')}
              form_field3={translate('finalChapter.funeral.form_field3')}
            />
            <FinalChapterListItem
              readonly={false}
              existContactAgency={false}
              routePath={'/(finalChapter)/ashes'}
              item={aData}
              header={translate('finalChapter.ashes.header')}
              form_field1={translate('finalChapter.ashes.form_field1')}
              form_field1_lable={getPCDataField1Label(
                aData.did_arrange,
                'A',
                aData.custom,
              )}
              form_field2={translate('finalChapter.ashes.form_field2')}
              form_field3={translate('finalChapter.ashes.form_field3')}
            />
          </View>

          {/* <ConditionalAdMobBannerView /> */}
          <PartnerBanner bannerAt="finalChapter_section_a" />
          <PartnerBanner bannerAt="finalChapter_section_b" />
        </ScrollView>
      </View>
    </>
  );
};

export default FinalChapter;
