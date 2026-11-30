import React, { useCallback, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { NavigationProp, ParamListBase } from "@react-navigation/native";
import { Rocket } from "lucide-react-native";

import { showDialog } from "@/components/feedback";
import { Text } from "@/components/ui/Text";
import { AddressPickerSheet } from "@/features/address/components/AddressPickerSheet";
import { SelectedAddressBar } from "@/features/address/components/SelectedAddressBar";
import { useAddressListStore } from "@/features/address/store/addressList.store";
import { isCustomerAddress, type CustomerAddress } from "@/features/address/types/address.types";
import { addressLabelText } from "@/features/address/utils/addressSelection";
import type { Product } from "@/features/product/types/product";
import {
  getAppStackNavigation,
  navigateToOrdersTab,
  navigateToSharedRoute,
} from "@/navigation/navigateShared";
import { colors } from "@/theme";
import type { CartStackParamList } from "@/types/navigation.types";

import {
  AttachPrescriptionRow,
  CartBillSummary,
  CartEmptyState,
  CartFooter,
  CartHeader,
  CartItemsCard,
  CartTrustNote,
  DeliveryEtaBanner,
} from "../components";
import { useAddressPicker } from "../hooks/useAddressPicker";
import { useCartActions } from "../hooks/useCartActions";
import { useCartSummary } from "../hooks/useCartSummary";
import { useCartStore } from "../store/cart.store";
import type { ResolvedCartLine } from "../types/cart.types";

const FALLBACK_FOOTER_SCROLL_PADDING = 112;
const FALLBACK_ADDRESS_SCROLL_PADDING = 188;

type Props = NativeStackScreenProps<CartStackParamList, "CartMain">;

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export function CartScreen({ navigation }: Props) {
  const scrollRef = useRef<ScrollView>(null);
  const billOffsetRef = useRef(0);

  const deliveryAddress = useCartStore((state) => state.deliveryAddress);
  const selectedAddress = isCustomerAddress(deliveryAddress) ? deliveryAddress : null;
  const listStatus = useAddressListStore((state) => state.status);
  const addresses = useAddressListStore((state) => state.addresses);
  const listError = useAddressListStore((state) => state.error);
  const [stickyFooterHeight, setStickyFooterHeight] = useState(0);

  const { open: openAddressPicker, sheetProps: addressSheetProps } = useAddressPicker({
    onAddAddress: useCallback(() => navigation.navigate("AddressForm"), [navigation]),
    onEditAddress: useCallback(
      (address: CustomerAddress) => navigation.navigate("AddressForm", { addressId: address.id }),
      [navigation],
    ),
  });

  const { removeFromCart, setQuantity } = useCartActions();
  const { resolvedLines, bill, hasPersistedItems, isResolving, persistHydrated, retryResolve } =
    useCartSummary();

  const onPressBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const onPressSearch = useCallback(() => {
    const parent = navigation.getParent<NavigationProp<ParamListBase>>();
    navigateToSharedRoute(parent ?? navigation, "Search");
  }, [navigation]);

  const onPressSaveForLater = useCallback(() => {
    showDialog({
      tone: "info",
      icon: Rocket,
      title: "Coming soon",
      message: "Save for later is on its way. We'll let you know when it's ready.",
    });
  }, []);

  const onUploadPrescription = useCallback(() => {
    getAppStackNavigation(navigation).navigate("UploadPrescription");
  }, [navigation]);

  const onOpenProduct = useCallback(
    (product: Product) => {
      getAppStackNavigation(navigation).navigate("ProductDetail", { productId: product.id });
    },
    [navigation],
  );

  const onViewAllOrders = useCallback(() => {
    navigateToOrdersTab(navigation, { screen: "OrdersList" });
  }, [navigation]);

  const onPressViewBill = useCallback(() => {
    scrollRef.current?.scrollTo({ y: Math.max(0, billOffsetRef.current - 12), animated: true });
  }, []);

  const savedAddressesReady = listStatus === "ready" && addresses.length > 0;
  const noSavedAddresses = listStatus === "ready" && addresses.length === 0;
  const waitingForAddresses = !selectedAddress && (listStatus === "idle" || listStatus === "loading");
  const primaryLabel = selectedAddress
    ? "Proceed to Pay"
    : savedAddressesReady
      ? "Select address"
      : waitingForAddresses
        ? "Loading addresses…"
        : listStatus === "error"
          ? "Select address"
          : "Add delivery address";

  const onPressPrimary = useCallback(() => {
    if (selectedAddress) {
      navigation.navigate("Checkout");
      return;
    }

    if (listStatus !== "ready") {
      return;
    }

    if (addresses.length > 0) {
      openAddressPicker();
      return;
    }

    navigation.navigate("AddressForm");
  }, [addresses.length, listStatus, navigation, openAddressPicker, selectedAddress]);

  const onRemoveLine = useCallback(
    (line: ResolvedCartLine) => removeFromCart(line.productId, line.variantId),
    [removeFromCart],
  );

  const onChangeQuantity = useCallback(
    (line: ResolvedCartLine, quantity: number) =>
      setQuantity(line.productId, quantity, line.variantId),
    [setQuantity],
  );

  const onStickyFooterLayout = useCallback((height: number) => {
    const next = Math.ceil(height);
    if (next <= 0) {
      return;
    }
    setStickyFooterHeight((current) => (current === next ? current : next));
  }, []);

  const scrollPaddingBottom =
    (stickyFooterHeight > 0
      ? stickyFooterHeight
      : selectedAddress
        ? FALLBACK_ADDRESS_SCROLL_PADDING
        : FALLBACK_FOOTER_SCROLL_PADDING) + 16;

  if (!persistHydrated || (hasPersistedItems && resolvedLines.length === 0 && isResolving)) {
    return (
      <View style={styles.page}>
        <CartHeader onPressBack={onPressBack} onPressSearch={onPressSearch} />
        <View style={styles.message}>
          <Text style={styles.messageTitle}>Loading cart</Text>
          <Text style={styles.messageBody}>Restoring your items and current prices.</Text>
        </View>
      </View>
    );
  }

  if (resolvedLines.length === 0) {
    if (hasPersistedItems) {
      return (
        <View style={styles.page}>
          <CartHeader onPressBack={onPressBack} onPressSearch={onPressSearch} />
          <View style={styles.message}>
            <Text style={styles.messageTitle}>Unable to load cart items</Text>
            <Text style={styles.messageBody}>Check your connection and try again.</Text>
            <Pressable
              accessibilityRole="button"
              onPress={retryResolve}
              className="active:opacity-90"
              style={styles.retry}
            >
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        </View>
      );
    }

    return (
      <View style={[styles.page, styles.emptyPage]}>
        <CartHeader onPressBack={onPressBack} onPressSearch={onPressSearch} />
        <CartEmptyState
          onSearch={onPressSearch}
          onUploadPrescription={onUploadPrescription}
          onOpenProduct={onOpenProduct}
          onViewAllOrders={onViewAllOrders}
        />
      </View>
    );
  }

  const unitCount = resolvedLines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <View style={styles.page}>
      <CartHeader
        subtitle={`${plural(resolvedLines.length, "item")} · ${plural(unitCount, "unit")}`}
        onPressBack={onPressBack}
        onPressSearch={onPressSearch}
        onPressSaveForLater={onPressSaveForLater}
      />

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: scrollPaddingBottom }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <DeliveryEtaBanner
          addressLabel={selectedAddress ? addressLabelText(selectedAddress.label) : undefined}
        />

        <CartItemsCard
          lines={resolvedLines}
          onAddMore={onPressSearch}
          onRemove={onRemoveLine}
          onChangeQuantity={onChangeQuantity}
        />

        <AttachPrescriptionRow onPress={onUploadPrescription} />

        {bill ? (
          <View
            onLayout={(event) => {
              billOffsetRef.current = event.nativeEvent.layout.y;
            }}
          >
            <CartBillSummary bill={bill} />
          </View>
        ) : null}

        <View style={styles.trust}>
          <CartTrustNote />
        </View>
      </ScrollView>

      {bill ? (
        <View
          style={styles.sticky}
          onLayout={(event) => onStickyFooterLayout(event.nativeEvent.layout.height)}
        >
          {selectedAddress ? (
            <SelectedAddressBar address={selectedAddress} onPressChange={openAddressPicker} />
          ) : null}
          {listStatus === "error" ? (
            <View style={styles.addressError}>
              <Text style={styles.addressErrorText}>
                {listError ?? "Unable to load addresses."}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retry loading addresses"
                onPress={addressSheetProps.onRetry}
                hitSlop={8}
              >
                <Text style={styles.addressErrorAction}>Retry</Text>
              </Pressable>
            </View>
          ) : null}
          <CartFooter
            totalAmount={bill.amountToPay}
            primaryLabel={primaryLabel}
            primaryDisabled={!selectedAddress && !savedAddressesReady && !noSavedAddresses}
            onPressViewBill={onPressViewBill}
            onPressPrimary={onPressPrimary}
          />
        </View>
      ) : null}

      <AddressPickerSheet {...addressSheetProps} />
    </View>
  );
}

// Design "07 – Cart": cards 20 from the edges and 12 apart, trust line 16 under the bill.
const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.background,
  },
  emptyPage: {
    backgroundColor: colors.surface,
  },
  scroll: {
    flex: 1,
  },
  content: {
    gap: 12,
    paddingTop: 12,
    paddingHorizontal: 20,
  },
  trust: {
    marginTop: 4,
  },
  sticky: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  addressError: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  addressErrorText: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 16,
  },
  addressErrorAction: {
    color: colors.primary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: "700",
  },
  message: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  messageTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: "800",
  },
  messageBody: {
    marginTop: 8,
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
  },
  retry: {
    marginTop: 16,
    height: 48,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  retryText: {
    color: colors.textInverse,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: "700",
  },
});
