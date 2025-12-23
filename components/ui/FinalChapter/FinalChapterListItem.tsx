import React from 'react';
import { View, Text, TouchableOpacity_ } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import { ResData as PCResData } from '@/api/finalChapter/palliativeCare/palliativeCareTypes';
import { ResData as MPResData } from '@/api/finalChapter/medicalPreference/medicalPreferenceTypes';
import { ResData as EPOAResData } from '@/api/finalChapter/enduringPowerOfAttorney/enduringPowerOfAttorneyTypes';
import { ResData as CResData } from '@/api/finalChapter/coffin/coffinTypes';
import { ResData as CPResData } from '@/api/finalChapter/ceremonyPreference/ceremonyPreferenceTypes';
import { ResData as FResData } from '@/api/finalChapter/funeral/funeralTypes';
import { ResData as AResData } from '@/api/finalChapter/ashes/ashesTypes';
import { useRouter } from 'expo-router';
import styles from '@/constants/cssBase';
import { FINAL_CHAPTER_IDS } from '@/constants/buttonId/lifePlanning/finalChapter';
import HyperLinkDetect from '@/components/HyperLinkDetect';
type DynamicPath =
  | '/(finalChapter)/palliativeCare'
  | '/(finalChapter)/medicalPreference'
  | '/(finalChapter)/enduringPowerOfAttorney'
  | '/(finalChapter)/ceremonyPreference'
  | '/(finalChapter)/coffin'
  | '/(finalChapter)/funeral'
  | '/(finalChapter)/ashes'; // Explicitly define allowed paths

const FinalChapterListItem: React.FC<{
  readonly: boolean;
  existContactAgency: boolean;
  routePath?: DynamicPath;
  item:
    | PCResData
    | MPResData
    | EPOAResData
    | CResData
    | CPResData
    | FResData
    | AResData;
  header: string;
  form_field1: string;
  form_field1_lable?: string;
  form_field2: string;
  form_field3: string;
  form_field4?: string;
}> = ({
  readonly,
  existContactAgency,
  routePath,
  header,
  item,
  form_field1,
  form_field1_lable = '-',
  form_field2,
  form_field3,
  form_field4,
}) => {
  const router = useRouter();

  const analysisScreenMap: Record<DynamicPath, string> = {
    '/(finalChapter)/ashes': FINAL_CHAPTER_IDS.NAV_ASHES_DISPOSAL,
    '/(finalChapter)/palliativeCare': FINAL_CHAPTER_IDS.NAV_PALLIATIVE_CARE,
    '/(finalChapter)/medicalPreference':
      FINAL_CHAPTER_IDS.NAV_MEDICAL_PREFERENCE,
    '/(finalChapter)/enduringPowerOfAttorney':
      FINAL_CHAPTER_IDS.NAV_ENDURING_POWER_OF_ATTORNEY,
    '/(finalChapter)/ceremonyPreference':
      FINAL_CHAPTER_IDS.NAV_CEREMONY_PREFERENCE,
    '/(finalChapter)/coffin': FINAL_CHAPTER_IDS.NAV_COFFIN,
    '/(finalChapter)/funeral': FINAL_CHAPTER_IDS.NAV_FUNERAL,
  };
  return (
    <>
      <View className="rounded-[8px] mb-[16px]" style={styles.bg_s}>
        <View className="flex-row items-center justify-between border-b-2 border-textColors-border py-[12px] px-[16px]">
          <View className="w-10/12">
            <HyperLinkDetect
              content={
                <Text className="font-bold_700 text-lg" style={styles.tx_p}>
                  {header}
                </Text>
              }
            />
          </View>

          <View className="ms-auto">
            {!readonly && (
              <TouchableOpacity_
                eventId={analysisScreenMap[routePath as DynamicPath]}
                onPress={() => {
                  router.push({
                    pathname: routePath as DynamicPath, // 动态路由
                  });
                }}>
                <Ionicons
                  name="chevron-forward"
                  className="mt-[4px]"
                  size={20}
                  color="#B8B1AF"
                />
              </TouchableOpacity_>
            )}
          </View>
        </View>

        <View className="flex-row items-center justify-between py-[12px] px-[16px]">
          <View className="w-[100%] rounded-[8px] p-[12px]" style={styles.bg_p}>
            <HyperLinkDetect
              content={
                <>
                  <Text className="font-base_500 text-sm" style={styles.tx_s}>
                    {form_field1}: {form_field1_lable}
                  </Text>
                  {existContactAgency && 'contact_organization' in item && (
                    <Text className="font-base_500 text-sm" style={styles.tx_s}>
                      {form_field4}: {item.contact_organization || '-'}
                    </Text>
                  )}
                  <Text className="font-base_500 text-sm" style={styles.tx_s}>
                    {form_field2}: {item.notes || '-'}
                  </Text>
                  <Text className="font-base_500 text-sm" style={styles.tx_s}>
                    {form_field3}: {item.updated_at || '-'}
                  </Text>
                </>
              }
            />
          </View>
        </View>
      </View>
    </>
  );
};

export default React.memo(FinalChapterListItem);
