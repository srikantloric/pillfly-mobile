import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { NavigationProp, ParamListBase } from '@react-navigation/native';
import {
  FileText,
  Headset,
  LogOut,
  Rocket,
  ShieldCheck,
  User,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { showDialog } from '@/components/feedback';
import {
  BrandHeader,
  useBrandHeaderScroll,
  useSharedHeaderNavigation,
} from '@/components/header';
import { Text } from '@/components/ui/Text';
import { normalizeIndianMobile, useAuth } from '@/features/auth';
import { getAccessToken } from '@/features/auth/api/authSession';
import { AddressPickerSheet } from '@/features/address/components/AddressPickerSheet';
import { deleteCustomerAddress } from '@/features/address/api/address.api';
import { useAddressListStore } from '@/features/address/store/addressList.store';
import {
  isCustomerAddress,
  type CustomerAddress,
} from '@/features/address/types/address.types';
import { useCartStore } from '@/features/cart/store/cart.store';
import { useCartSummary } from '@/features/cart';
import { TAB_BAR_HEIGHT } from '@/navigation/tabBar/PillflyTabBar';
import {
  getAppStackNavigation,
  navigateToOrdersTab,
} from '@/navigation/navigateShared';
import type { ProfileStackParamList } from '@/types/navigation.types';
import { toCustomerMessage } from '@/utils/customerMessage';

import { ACCOUNT_APP_VERSION, ACCOUNT_COLORS } from '../account.theme';
import { AccountMenuRow } from '../components/AccountMenuRow';
import { AccountSavingsCard } from '../components/AccountSavingsCard';
import {
  ACCOUNT_SHORTCUT_STYLE,
  AccountShortcutTiles,
  type AccountShortcut,
} from '../components/AccountShortcutTiles';
import { HelpContactSheet } from '../components/HelpContactSheet';
import { useAccountSummary } from '../hooks/useAccountSummary';
import { formatActiveOrders } from '../utils/accountSummary';

type Props = NativeStackScreenProps<ProfileStackParamList, 'ProfileMain'>;

function formatProfilePhone(phoneNumber: string | undefined): string {
  if (!phoneNumber) {
    return '';
  }
  const normalized = normalizeIndianMobile(phoneNumber);
  if (!normalized.ok) {
    return phoneNumber;
  }
  return `+91 ${normalized.mobile.slice(0, 5)} ${normalized.mobile.slice(5)}`;
}

function showComingSoon(title: string, message: string) {
  showDialog({ tone: 'info', icon: Rocket, title, message });
}

/** Penpot "03 – Account". */
export function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { onPressSearch, onPressCart } = useSharedHeaderNavigation(
    navigation as unknown as NavigationProp<ParamListBase>,
  );
  const { user, signOut, isSubmitting } = useAuth();
  const { lineCount } = useCartSummary();
  const summary = useAccountSummary();
  const { onHeaderLayout, statusBarCover } = useBrandHeaderScroll();
  const deliveryAddress = useCartStore(state => state.deliveryAddress);
  const selectedAddress = isCustomerAddress(deliveryAddress)
    ? deliveryAddress
    : null;
  const listStatus = useAddressListStore(state => state.status);
  const addresses = useAddressListStore(state => state.addresses);
  const listError = useAddressListStore(state => state.error);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | undefined>();

  useFocusEffect(
    useCallback(() => {
      if (
        useAddressListStore.getState().status === 'idle' &&
        getAccessToken()
      ) {
        useAddressListStore
          .getState()
          .load()
          .catch(() => undefined);
      }
    }, []),
  );

  const phone = formatProfilePhone(user?.phoneNumber);
  const name = user?.name?.trim();

  const openOrders = useCallback(() => {
    navigateToOrdersTab(navigation, { screen: 'OrdersList' });
  }, [navigation]);

  const onPressEdit = useCallback(() => {
    showComingSoon(
      'Edit profile',
      'Adding your name and email will be available soon.',
    );
  }, []);

  const onSelectAddress = useCallback((address: CustomerAddress) => {
    useCartStore.getState().setDeliveryAddress(address);
    setPickerOpen(false);
  }, []);

  const onDeleteAddress = useCallback(
    function remove(address: CustomerAddress) {
      if (deletingId) {
        return;
      }
      setDeletingId(address.id);
      deleteCustomerAddress(address.id)
        .then(() => {
          useAddressListStore.getState().remove(address.id);
          if (useCartStore.getState().deliveryAddress?.id === address.id) {
            useCartStore.getState().setDeliveryAddress(null);
          }
        })
        .catch((error: unknown) => {
          showDialog({
            tone: 'error',
            title: "Couldn't delete address",
            message: toCustomerMessage(error),
            actions: [
              { label: 'Cancel', style: 'cancel' },
              { label: 'Try again', onPress: () => remove(address) },
            ],
          });
        })
        .finally(() => {
          setDeletingId(undefined);
        });
    },
    [deletingId],
  );

  const onPressLogout = useCallback(() => {
    if (isSubmitting) {
      return;
    }
    showDialog({
      tone: 'danger',
      icon: LogOut,
      title: 'Log out of Pillfly?',
      message: "You'll need your mobile number and an OTP to sign in again.",
      actions: [
        { label: 'Cancel', style: 'cancel' },
        {
          label: 'Log out',
          style: 'destructive',
          onPress: () => signOut().catch(() => undefined),
        },
      ],
    });
  }, [isSubmitting, signOut]);

  const activeOrders = summary?.activeOrders ?? 0;
  const shortcuts: AccountShortcut[] = [
    {
      key: 'orders',
      label: 'My Orders',
      subtitle:
        activeOrders > 0 ? formatActiveOrders(activeOrders) : 'Track & reorder',
      count: activeOrders,
      onPress: openOrders,
      ...ACCOUNT_SHORTCUT_STYLE.orders,
    },
    {
      key: 'patients',
      label: 'Patients',
      subtitle: 'Your family',
      onPress: () =>
        showComingSoon(
          'Patients',
          'Saving family members for orders will be available soon.',
        ),
      ...ACCOUNT_SHORTCUT_STYLE.patients,
    },
    {
      key: 'addresses',
      label: 'Addresses',
      subtitle: 'Saved places',
      onPress: () => setPickerOpen(true),
      ...ACCOUNT_SHORTCUT_STYLE.addresses,
    },
  ];

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        bounces={false}
        contentContainerStyle={{
          paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24,
        }}
      >
        <BrandHeader
          onLayout={onHeaderLayout}
          title="Account"
          cartCount={lineCount}
          onPressSearch={onPressSearch}
          onPressCart={onPressCart}
        >
          <View style={styles.profile}>
            <View style={styles.avatar}>
              <User
                size={26}
                color={ACCOUNT_COLORS.brandBlue}
                strokeWidth={2}
              />
            </View>
            <View style={styles.identity}>
              <Text style={styles.primary} numberOfLines={1}>
                {name || phone || 'Your account'}
              </Text>
              {name ? (
                <Text style={styles.secondary} numberOfLines={1}>
                  {phone}
                </Text>
              ) : (
                <Pressable
                  onPress={onPressEdit}
                  hitSlop={6}
                  accessibilityRole="button"
                >
                  <Text style={styles.addDetails} numberOfLines={1}>
                    Add your name & email
                  </Text>
                </Pressable>
              )}
            </View>
            <Pressable
              onPress={onPressEdit}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Edit profile"
              className="active:opacity-70"
              style={styles.edit}
            >
              <Text style={styles.editText}>Edit</Text>
            </Pressable>
          </View>
        </BrandHeader>

        <View style={styles.section}>
          <AccountSavingsCard
            savings={summary?.savings ?? null}
            onPress={openOrders}
          />
        </View>

        <View style={[styles.section, styles.tiles]}>
          <AccountShortcutTiles items={shortcuts} />
        </View>

        <Text style={styles.sectionLabel}>MORE</Text>
        <AccountMenuRow
          title="My Prescriptions"
          Icon={FileText}
          divider
          onPress={() =>
            getAppStackNavigation(navigation).navigate('UploadPrescription')
          }
        />
        <AccountMenuRow
          title="Help & Support"
          Icon={Headset}
          divider
          onPress={() => setHelpOpen(true)}
        />
        <AccountMenuRow
          title="Terms & Policies"
          Icon={ShieldCheck}
          onPress={() =>
            showComingSoon(
              'Terms & Policies',
              'Our terms and privacy policy will be available here soon.',
            )
          }
        />

        <Pressable
          onPress={onPressLogout}
          disabled={isSubmitting}
          accessibilityRole="button"
          accessibilityLabel="Log out"
          className="active:opacity-75"
          style={styles.logout}
        >
          <LogOut size={18} color={ACCOUNT_COLORS.logout} strokeWidth={2.2} />
          <Text style={styles.logoutText}>Log out</Text>
        </Pressable>

        <Text style={styles.version}>
          Pillfly · Version {ACCOUNT_APP_VERSION}
        </Text>
      </ScrollView>
      {statusBarCover}

      <AddressPickerSheet
        visible={pickerOpen}
        addresses={addresses}
        status={listStatus}
        error={listError}
        selectedId={selectedAddress?.id}
        deletingId={deletingId}
        onClose={() => setPickerOpen(false)}
        onRetry={() => {
          useAddressListStore
            .getState()
            .retry()
            .catch(() => undefined);
        }}
        onAdd={() => {
          setPickerOpen(false);
          navigation.navigate('AddressForm');
        }}
        onSelect={onSelectAddress}
        onEdit={address => {
          setPickerOpen(false);
          navigation.navigate('AddressForm', { addressId: address.id });
        }}
        onDelete={onDeleteAddress}
      />

      <HelpContactSheet visible={helpOpen} onClose={() => setHelpOpen(false)} />
    </View>
  );
}

// Design (390 × 862): gradient header to y 196 with the profile at 120–178, savings 212,
// tiles 300–404, "MORE" 432, rows from 454 (60 each), log out 654, version 726.
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: ACCOUNT_COLORS.page,
  },
  profile: {
    marginTop: 16,
    marginBottom: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ACCOUNT_COLORS.white,
  },
  identity: {
    flex: 1,
    marginLeft: 14,
    marginRight: 12,
  },
  primary: {
    color: ACCOUNT_COLORS.white,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  secondary: {
    marginTop: 6,
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '600',
  },
  addDetails: {
    marginTop: 6,
    color: ACCOUNT_COLORS.mintText,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '600',
  },
  edit: {
    height: 32,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  editText: {
    color: ACCOUNT_COLORS.white,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
  section: {
    marginTop: 16,
    paddingHorizontal: 20,
  },
  tiles: {
    marginTop: 20,
  },
  sectionLabel: {
    marginTop: 28,
    marginBottom: 7,
    paddingHorizontal: 20,
    color: ACCOUNT_COLORS.muted,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
    letterSpacing: 1,
  },
  logout: {
    marginTop: 20,
    marginHorizontal: 20,
    minHeight: 52,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: ACCOUNT_COLORS.logoutFill,
  },
  logoutText: {
    color: ACCOUNT_COLORS.logout,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '700',
  },
  version: {
    marginTop: 20,
    textAlign: 'center',
    color: ACCOUNT_COLORS.version,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '600',
  },
});
