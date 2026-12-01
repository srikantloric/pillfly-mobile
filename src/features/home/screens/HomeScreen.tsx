import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Animated, useWindowDimensions, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Rocket } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { showDialog } from '@/components/feedback';
import { getAccessToken } from '@/features/auth/api/authSession';
import { AddressPickerSheet } from '@/features/address/components/AddressPickerSheet';
import { deleteCustomerAddress } from '@/features/address/api/address.api';
import { useAddressListStore } from '@/features/address/store/addressList.store';
import { isCustomerAddress, type CustomerAddress } from '@/features/address/types/address.types';
import { useCartStore, useCartSummary } from '@/features/cart';
import { HOME_CONTENT_TOP, HomeHeader } from '@/features/home/components/HomeHeader';
import { HomeCategorySection } from '@/features/home/components/HomeCategorySection';
import { HomeFooter } from '@/features/home/components/HomeFooter';
import { PrescriptionCard } from '@/features/home/components/PrescriptionCard';
import { HOME_OFFERS, type HomeOffer } from '@/features/home/offers/homeOffers';
import { OfferCarousel } from '@/features/home/offers/OfferCarousel';
import { HomeBackdrop } from '@/features/home/brand/HomeBackdrop';
import { HomeHero } from '@/features/home/brand/HomeHero';
import { HOME_PAGE_BACKGROUND } from '@/features/home/brand/homeBrand';
import { useCategories } from '@/features/category';
import { useAskLocationOnHome } from '@/features/location';
import { productLog } from '@/features/product/api/productLog';
import { getAppStackNavigation, navigateToSharedRoute } from '@/navigation/navigateShared';
import type { Category } from '@/types/category.types';
import type { MainTabParamList } from '@/types/navigation.types';
import { toCustomerMessage } from '@/utils/customerMessage';
import {
  SUPPORT_PHONE_DISPLAY,
  openSupportPhone,
  openSupportWhatsApp,
} from '@/utils/supportContact';

const WHATSAPP_ORDER_MESSAGE = "Hi Pillfly, I'd like to order medicines.";

import { homeScreenStyles } from './homeScreen.styles';

export function HomeScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList, 'Home'>>();
  const { lineCount } = useCartSummary();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const scrollY = useRef(new Animated.Value(0)).current;
  const deliveryAddress = useCartStore((state) => state.deliveryAddress);
  const selectedAddress = isCustomerAddress(deliveryAddress) ? deliveryAddress : null;
  const listStatus = useAddressListStore((state) => state.status);
  const addresses = useAddressListStore((state) => state.addresses);
  const listError = useAddressListStore((state) => state.error);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | undefined>();

  // First Home visit after login asks for location and sets it as the current location.
  useAskLocationOnHome();

  useFocusEffect(
    useCallback(() => {
      if (useAddressListStore.getState().status === 'idle' && getAccessToken()) {
        useAddressListStore.getState().load().catch(() => undefined);
      }
    }, []),
  );

  const onPressStore = useCallback(() => {
    productLog('medicines.press');
    getAppStackNavigation(navigation).navigate('Store');
  }, [navigation]);

  const onPressQuickPick = useCallback(
    (query: string) => {
      navigateToSharedRoute(navigation, 'Search', {
        screen: 'SearchResults',
        params: { query },
      });
    },
    [navigation],
  );

  const onPressUploadPrescription = useCallback(() => {
    getAppStackNavigation(navigation).navigate('UploadPrescription');
  }, [navigation]);

  const onPressWhatsApp = useCallback(() => {
    openSupportWhatsApp(WHATSAPP_ORDER_MESSAGE);
  }, []);

  // Header camera: same screen, straight into choosing camera / gallery / files.
  const onPressCamera = useCallback(() => {
    getAppStackNavigation(navigation).navigate('UploadPrescription', { openSource: true });
  }, [navigation]);

  const onPressOffer = useCallback(
    (offer: HomeOffer) => {
      switch (offer.action) {
        case 'shopVitamins':
          onPressQuickPick('vitamin');
          break;
        case 'shopStore':
          onPressStore();
          break;
        case 'bookLabTest':
          showDialog({
            tone: 'info',
            icon: Rocket,
            title: 'Coming soon',
            message: "Lab test booking is on its way. We'll let you know when it's ready.",
          });
          break;
      }
    },
    [onPressStore, onPressQuickPick],
  );

  const onPressLocation = useCallback(() => {
    setPickerOpen(true);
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
      void deleteCustomerAddress(address.id)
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

  const onCategoryPress = useCallback(
    (category: Category) => {
      getAppStackNavigation(navigation).navigate('CategoryProducts', {
        categoryId: category.id,
        categoryTitle: category.title,
      });
    },
    [navigation],
  );

  const onPressSeeAllCategories = useCallback(() => {
    navigation.navigate('Categories');
  }, [navigation]);

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
    retry: retryCategories,
  } = useCategories();

  const homeScrollContentStyle = useMemo(
    () => ({
      // The header floats over the page; start the content just below its search field.
      paddingTop: insets.top + HOME_CONTENT_TOP,
      paddingBottom: insets.bottom + 88,
    }),
    [insets.top, insets.bottom],
  );

  return (
    <View className="flex-1" style={{ backgroundColor: HOME_PAGE_BACKGROUND }}>
      <Animated.ScrollView
        className="flex-1"
        contentContainerStyle={homeScrollContentStyle}
        showsVerticalScrollIndicator={false}
        // Android: without this the page can come to rest a few dp past the top
        // (fling overshoot), pushing the whole layout down until the next scroll.
        overScrollMode="never"
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false },
        )}
      >
        <HomeBackdrop topInset={insets.top} width={windowWidth} />

        <HomeHero onPressShop={onPressStore} onPressQuickPick={onPressQuickPick} />

        <View style={homeScreenStyles.prescriptionCard}>
          <PrescriptionCard
            phoneDisplay={SUPPORT_PHONE_DISPLAY}
            onPressUpload={onPressUploadPrescription}
            onPressCall={openSupportPhone}
            onPressWhatsApp={onPressWhatsApp}
          />
        </View>

        <View style={homeScreenStyles.offers}>
          <OfferCarousel offers={HOME_OFFERS} onPressOffer={onPressOffer} />
        </View>

        <View style={homeScreenStyles.categories}>
          <HomeCategorySection
            width={windowWidth}
            categories={categories}
            loading={categoriesLoading}
            error={categoriesError}
            onRetry={retryCategories}
            onPressCategory={onCategoryPress}
            onPressSeeAll={onPressSeeAllCategories}
          />
        </View>

        <View style={homeScreenStyles.footer}>
          <HomeFooter />
        </View>
      </Animated.ScrollView>

      <HomeHeader
        scrollY={scrollY}
        insets={insets}
        navigation={navigation}
        cartBadgeCount={lineCount}
        onPressLocation={onPressLocation}
        onPressCamera={onPressCamera}
      />

      <AddressPickerSheet
        visible={pickerOpen}
        addresses={addresses}
        status={listStatus}
        error={listError}
        selectedId={selectedAddress?.id}
        deletingId={deletingId}
        onClose={() => setPickerOpen(false)}
        onRetry={() => void useAddressListStore.getState().retry()}
        onAdd={() => {
          setPickerOpen(false);
          getAppStackNavigation(navigation).navigate('AddressForm');
        }}
        onSelect={onSelectAddress}
        onEdit={(address) => {
          setPickerOpen(false);
          getAppStackNavigation(navigation).navigate('AddressForm', { addressId: address.id });
        }}
        onDelete={onDeleteAddress}
      />
    </View>
  );
}
