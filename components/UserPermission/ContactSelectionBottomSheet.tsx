import React, { useCallback, useState, useEffect, useMemo } from 'react';
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import {
  View,
  TextInput,
  ActivityIndicator,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Text, TouchableOpacity_ } from '@/components/ui';
import { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types';

import Feather from '@expo/vector-icons/Feather';
import { colors } from '@/components/ui';
import * as Contacts from 'expo-contacts';
import { translate } from '@/lib';
import { FlatList as GestureFlatList } from 'react-native-gesture-handler';
import { parsePhoneNumberFromString } from 'libphonenumber-js/mobile';

interface ContactSelectionBottomSheetProps {
  bottomSheetModalRef: React.RefObject<BottomSheetModal>;
  onSelectContact: (contact: {
    phoneNumberPrefix: string | null;
    phoneNumber: string;
    firstName: string;
    lastName: string;
  }) => void;
}

type Contact = {
  id: string;
  name: string;
  phoneNumberWithPrefix: string;
  phoneNumber: string;
  phoneNumberPrefix: string | null;
  firstName: string;
  lastName: string;
  initials?: string;
  color?: string;
};

const ContactSelectionBottomSheet: React.FC<
  ContactSelectionBottomSheetProps
> = ({ bottomSheetModalRef, onSelectContact }) => {
  const [searchText, setSearchText] = useState('');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean>(false);

  const avatarColors = useMemo(() => [colors.grey[500]], []);

  const getRandomColor = useCallback(() => {
    return avatarColors[Math.floor(Math.random() * avatarColors.length)];
  }, [avatarColors]);

  const getInitials = useCallback((firstName: string, lastName: string) => {
    const first = firstName.charAt(0).toUpperCase();
    const last = lastName.charAt(0).toUpperCase();
    return first + (last || '');
  }, []);
  const pickPreferredPhoneNumber = useCallback(
    (
      phoneNumbers?: Array<{
        number?: string | null;
        label?: string | null;
      }> | null,
    ) => {
      if (!phoneNumbers || phoneNumbers.length === 0) return null;
      if (phoneNumbers.length === 1) return phoneNumbers[0]?.number ?? null;

      const isMobileLabel = (label?: string | null) => {
        if (!label) return false;
        const l = String(label).toLowerCase();
        return (
          l.includes('mobile') ||
          l.includes('cell') ||
          l.includes('iphone') ||
          /手(機|提)/i.test(label) ||
          /(流動|行動|移动)/i.test(label)
        );
      };

      const mobile = phoneNumbers.find(p => isMobileLabel(p?.label));
      return mobile?.number ?? phoneNumbers[0]?.number ?? null;
    },
    [],
  );

  const parsePhoneNumber = useCallback((raw: string) => {
    // default region is HK
    const defaultRegion = 'HK';

    if (!raw || raw.length === 0) {
      return { phoneNumberPrefix: '+852', phoneNumber: '' };
    }

    let input = raw.trim();

    // Strip tel: scheme
    if (input.toLowerCase().startsWith('tel:')) {
      input = input.slice(4);
    }

    // Normalize: 00 -> +
    input = input.replace(/^00/, '+');
    // Remove separators
    input = input.replace(/[()\-\s]/g, '');

    // Try libphonenumber-js first
    const parsed = parsePhoneNumberFromString(input, defaultRegion);
    if (parsed && (parsed.isPossible() || parsed.isValid())) {
      return {
        phoneNumberPrefix: `+${parsed.countryCallingCode}`,
        phoneNumber: parsed.nationalNumber,
        formattedInternational: parsed.formatInternational(),
        e164: parsed.number,
      } as {
        phoneNumberPrefix: string;
        phoneNumber: string;
        formattedInternational?: string;
        e164?: string;
      };
    }

    // Fallbacks aligned to HK usage
    const digitsOnly = input.replace(/\D/g, '');
    if (digitsOnly.startsWith('852') && digitsOnly.length > 3) {
      const national = digitsOnly.slice(3);
      return {
        phoneNumberPrefix: '+852',
        phoneNumber: national,
        formattedInternational: `+852 ${national}`,
        e164: `+852${national}`,
      };
    }
    if (digitsOnly.length <= 8) {
      return {
        phoneNumberPrefix: '+852',
        phoneNumber: digitsOnly,
        formattedInternational: `+852 ${digitsOnly}`,
        e164: `+852${digitsOnly}`,
      };
    }
    const national = digitsOnly.slice(-8);
    return {
      phoneNumberPrefix: '+852',
      phoneNumber: national,
      formattedInternational: `+852 ${national}`,
      e164: `+852${national}`,
    };
  }, []);

  const handleSearch = (text: string) => {
    setSearchText(text);
    if (!text.trim()) {
      setFilteredContacts(contacts);
      return;
    }

    const filtered = contacts.filter(
      contact =>
        contact.name.toLowerCase().includes(text.toLowerCase()) ||
        contact.phoneNumber.includes(text),
    );

    setFilteredContacts(filtered);
  };

  const loadContacts = useCallback(async () => {
    setLoading(true);
    try {
      const { status } = await Contacts.requestPermissionsAsync();

      setHasPermission(status === Contacts.PermissionStatus.GRANTED);

      if (status !== Contacts.PermissionStatus.GRANTED) {
        setLoading(false);
        return;
      }

      const { data } = await Contacts.getContactsAsync({
        fields: [
          Contacts.Fields.FirstName,
          Contacts.Fields.LastName,
          Contacts.Fields.PhoneNumbers,
        ],
      });

      if (data.length > 0) {
        const parsedContacts: Contact[] = data
          .filter(
            contact => contact.phoneNumbers && contact.phoneNumbers.length > 0,
          )
          .map(contact => {
            const selectedRaw = pickPreferredPhoneNumber(contact.phoneNumbers);
            if (!selectedRaw) return null;
            const phoneInfo = parsePhoneNumber(selectedRaw);

            const phoneNumberWithPrefix =
              (phoneInfo as { formattedInternational?: string })
                .formattedInternational ??
              (phoneInfo.phoneNumberPrefix
                ? `${phoneInfo.phoneNumberPrefix} ${phoneInfo.phoneNumber}`
                : phoneInfo.phoneNumber);

            const firstName = contact.firstName || '';
            const lastName = contact.lastName || '';
            const name =
              `${firstName} ${lastName}`.trim() ||
              translate('permission.contact.unknown');

            const item = {
              id: contact.id || `temp-${Date.now()}-${Math.random()}`,
              name: name,
              phoneNumberWithPrefix: phoneNumberWithPrefix,
              phoneNumber: phoneInfo.phoneNumber,
              phoneNumberPrefix: phoneInfo.phoneNumberPrefix,
              firstName: firstName,
              lastName: lastName,
              initials: getInitials(firstName || '', lastName || ''),
              color: getRandomColor(),
            };
            return item;
          })
          .filter(Boolean) as Contact[];

        setContacts(parsedContacts);
        setFilteredContacts(parsedContacts);
      }
    } catch (error) {
      console.error('Error loading contacts:', error);
      Alert.alert(
        translate('errors.title'),
        translate('permission.contact.error'),
      );
    } finally {
      setLoading(false);
    }
  }, [getRandomColor, parsePhoneNumber, getInitials, pickPreferredPhoneNumber]);

  useEffect(() => {
    void loadContacts();
  }, [loadContacts]);

  const handleSelectContact = (contact: Contact) => {
    onSelectContact({
      phoneNumberPrefix: contact.phoneNumberPrefix,
      phoneNumber: contact.phoneNumber,
      firstName: contact.firstName,
      lastName: contact.lastName,
    });
  };

  const renderBackdrop = useCallback(
    (
      props: React.JSX.IntrinsicAttributes & BottomSheetDefaultBackdropProps,
    ) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior="close"
      />
    ),
    [],
  );

  const renderContactItem = ({ item }: { item: Contact }) => (
    <TouchableOpacity_
      className="flex-row items-center px-4 py-3 border-b border-textColors-border"
      onPress={() => handleSelectContact(item)}>
      <View
        className="w-10 h-10 rounded-full items-center justify-center mr-3"
        style={{ backgroundColor: item.color }}>
        <Text className="text-white font-base_500">{item.initials}</Text>
      </View>
      <View className="flex-1">
        <Text className="text-textColors-primary font-base_500 text-base">
          {item.name}
        </Text>
        <Text className="text-textColors-secondary font-base_500 text-sm">
          {item.phoneNumberWithPrefix}
        </Text>
      </View>
    </TouchableOpacity_>
  );

  const returnEmptyText = () => {
    if (!hasPermission) {
      return translate('permission.contact.noPermission');
    } else if (searchText) {
      return translate('permission.contact.notFound');
    }
    return translate('permission.contact.empty');
  };

  return (
    <BottomSheetModal
      ref={bottomSheetModalRef}
      snapPoints={['80%']}
      index={0}
      backdropComponent={renderBackdrop}
      enablePanDownToClose={true}
      enableDynamicSizing={false}
      animationConfigs={{
        duration: 300,
      }}
      maxDynamicContentSize={Dimensions.get('window').height * 0.8}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        style={{ flex: 1, marginBottom: 50 }}>
        <BottomSheetView style={{ flex: 1 }}>
          {/* Header */}
          <View className="bg-white flex-row w-full items-center justify-center border-b border-textColors-border py-3">
            <TouchableOpacity_
              className="absolute left-4"
              onPress={() => bottomSheetModalRef.current?.dismiss()}>
              <Feather
                name="chevron-left"
                size={24}
                color={colors.primary[500]}
              />
              {/* <MaterialIcons name="chevron-left" size={24} color={colors.primary[500] /> */}
            </TouchableOpacity_>
            <Text className="font-base_500 text-base text-textColors-primary text-center">
              {translate('permission.contact.title')}
            </Text>
            <View className="absolute right-4" />
          </View>

          {/* Search Bar */}
          <View className="bg-white p-4">
            <View className="flex-row items-center bg-[#F3F2F1] px-3 py-2 rounded-lg">
              <Feather name="search" size={20} color="#9E9E9E" />
              <TextInput
                className="flex-1 ml-2 text-base"
                placeholder={translate('permission.contact.search')}
                autoCorrect={false}
                onChangeText={handleSearch}
                placeholderTextColor="#9E9E9E"
              />
            </View>
          </View>
          {/* Contact List */}
          {loading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color="#FF4049" />
              <Text className="mt-2 text-textColors-secondary">
                {translate('permission.contact.loading')}
              </Text>
            </View>
          ) : (
            <GestureFlatList
              data={filteredContacts}
              renderItem={renderContactItem}
              keyExtractor={item => item.id}
              ListEmptyComponent={
                <View className="flex-1 items-center justify-center p-8">
                  <Text className="text-textColors-secondary text-center">
                    {returnEmptyText()}
                  </Text>
                </View>
              }
              keyboardShouldPersistTaps="handled"
              scrollEnabled={true}
            />
          )}
        </BottomSheetView>
      </KeyboardAvoidingView>
    </BottomSheetModal>
  );
};

export default ContactSelectionBottomSheet;
