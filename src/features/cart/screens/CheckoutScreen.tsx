import React, { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useNavigation, type NavigationProp, type ParamListBase } from "@react-navigation/native";
import { CircleCheck } from "lucide-react-native";
import RazorpayCheckout from "react-native-razorpay";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { AddressPickerSheet } from "@/features/address/components/AddressPickerSheet";
import { isCustomerAddress, type CustomerAddress } from "@/features/address/types/address.types";
import { createCustomerOrder, verifyOrderPayment } from "@/features/order/api/order.api";
import { toOrderItems } from "@/features/order/utils/orderItems";
import {
  buildRazorpayOptions,
  razorpayErrorMessage,
  toRazorpayVerifyInput,
} from "@/features/order/utils/razorpayCheckout";
import type { CreateOrderResponse, VerifyPaymentResponse } from "@/features/order/types/order.types";
import { navigateToOrdersTab } from "@/navigation/navigateShared";
import { colors } from "@/theme";

import {
  CartBillSummary,
  CartTrustNote,
  CheckoutHeader,
  CheckoutItemsCard,
  CheckoutPayFooter,
  CheckoutSectionHeader,
  DeliveryAddressCard,
} from "../components";
import { useAddressPicker } from "../hooks/useAddressPicker";
import { useCartSummary } from "../hooks/useCartSummary";
import { useCartStore } from "../store/cart.store";
import type { CartBill } from "../types/cart.types";
import { formatRupees } from "../utils/cartPricing";

const MISSING_ITEM_MESSAGE = "Each item needs a product, variant, SKU, and a quantity of at least 1.";

/** The server's subtotal and total, when they differ from what the cart worked out. */
function serverBill(order: CreateOrderResponse["order"]): CartBill {
  return {
    mrpTotal: order.subtotal,
    discountTotal: 0,
    discountedValue: order.subtotal,
    amountToPay: order.totalAmount,
    savingsTotal: 0,
  };
}

export function CheckoutScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const insets = useSafeAreaInsets();
  const items = useCartStore((state) => state.items);
  const deliveryAddress = useCartStore((state) => state.deliveryAddress);
  const selectedAddress = isCustomerAddress(deliveryAddress) ? deliveryAddress : null;
  const { resolvedLines, bill, isResolving, persistHydrated, hasPersistedItems, retryResolve } =
    useCartSummary();
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<CreateOrderResponse | null>(null);
  const [paid, setPaid] = useState<VerifyPaymentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { open: openAddressPicker, sheetProps: addressSheetProps } = useAddressPicker({
    onAddAddress: useCallback(() => navigation.navigate("AddressForm"), [navigation]),
    onEditAddress: useCallback(
      (address: CustomerAddress) => navigation.navigate("AddressForm", { addressId: address.id }),
      [navigation],
    ),
  });

  const orderItems = toOrderItems(items);
  const waiting = !persistHydrated || isResolving;
  const canPay =
    !submitting &&
    paid == null &&
    (created != null || (selectedAddress != null && orderItems != null && !waiting));

  // Once the order exists the server's numbers are what Razorpay charges.
  const serverDiffers =
    created != null && bill != null && Math.abs(created.order.totalAmount - bill.amountToPay) >= 0.01;
  const shownBill = created && (serverDiffers || !bill) ? serverBill(created.order) : bill;
  const displayTotal = created?.order.totalAmount ?? bill?.amountToPay;

  useEffect(() => {
    if (!paid) {
      return;
    }

    useCartStore.setState({ items: [] });
  }, [paid]);

  const onBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const onContinue = useCallback(() => {
    const address = selectedAddress;
    const itemsForOrder = orderItems;
    if (submitting || paid || (!created && (!address || !itemsForOrder))) {
      return;
    }

    setSubmitting(true);
    setError(null);

    let placeOrder: Promise<CreateOrderResponse>;
    if (created) {
      placeOrder = Promise.resolve(created);
    } else if (address && itemsForOrder) {
      placeOrder = createCustomerOrder({
        addressId: address.id,
        items: itemsForOrder,
      }).then((result) => {
        setCreated(result);
        return result;
      });
    } else {
      setSubmitting(false);
      return;
    }

    placeOrder
      .then((order) => {
        const options = buildRazorpayOptions(
          order.payment,
          address
            ? { name: address.recipientName, contact: address.phoneNumber }
            : undefined,
        );
        if (!options) {
          throw new Error("Payment is not configured.");
        }

        return RazorpayCheckout.open(options).then((data) => ({ order, data }));
      })
      .then(({ order, data }) => {
        const input = toRazorpayVerifyInput(data);
        if (!input) {
          throw new Error("Payment details are incomplete.");
        }

        return verifyOrderPayment(order.order.id, input);
      })
      .then((result) => {
        setPaid(result);
      })
      .catch((caught: unknown) => {
        setError(razorpayErrorMessage(caught));
      })
      .finally(() => {
        setSubmitting(false);
      });
  }, [created, orderItems, paid, selectedAddress, submitting]);

  if (paid) {
    return (
      <View style={[styles.page, styles.done, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.doneIcon}>
          <CircleCheck size={36} color={colors.textSuccess} strokeWidth={2.2} absoluteStrokeWidth />
        </View>
        <Text style={styles.doneTitle} accessibilityRole="header">
          Payment confirmed
        </Text>
        <Text style={styles.doneBody}>Order {paid.order.id}</Text>
        <Text style={styles.doneTotal}>{formatRupees(paid.order.totalAmount)}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            navigateToOrdersTab(navigation, {
              screen: "OrderDetail",
              params: { orderId: paid.order.id },
            })
          }
          className="active:opacity-90"
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>View order</Text>
        </Pressable>
      </View>
    );
  }

  if (!persistHydrated || (hasPersistedItems && resolvedLines.length === 0 && isResolving)) {
    return (
      <View style={styles.page}>
        <CheckoutHeader current="Review" onPressBack={onBack} />
        <View style={styles.message}>
          <Text style={styles.messageTitle}>Loading checkout</Text>
        </View>
      </View>
    );
  }

  if (resolvedLines.length === 0) {
    return (
      <View style={styles.page}>
        <CheckoutHeader current="Review" onPressBack={onBack} />
        <View style={styles.message}>
          <Text style={styles.messageTitle}>
            {hasPersistedItems ? "Unable to load cart items" : "Your cart is empty"}
          </Text>
          {hasPersistedItems ? (
            <Pressable
              accessibilityRole="button"
              onPress={retryResolve}
              className="active:opacity-90"
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>Retry</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  const busyLabel = submitting
    ? created
      ? "Processing payment…"
      : "Creating order…"
    : undefined;

  return (
    <View style={styles.page}>
      <CheckoutHeader current="Review" onPressBack={onBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <CheckoutSectionHeader
            title="Delivery"
            // The order is tied to its address once created, so it can't change after that.
            action={created ? undefined : selectedAddress ? "Change" : "Add"}
            onAction={openAddressPicker}
          />
          <DeliveryAddressCard address={selectedAddress} />
        </View>

        <View>
          <CheckoutSectionHeader
            title={`Items (${resolvedLines.length})`}
            action="Edit cart"
            onAction={onBack}
          />
          <CheckoutItemsCard lines={resolvedLines} />
        </View>

        {shownBill ? (
          <CartBillSummary
            bill={shownBill}
            itemTotalLabel={shownBill === bill ? undefined : "Item total"}
          />
        ) : null}

        {!waiting && orderItems == null ? (
          <Text style={styles.problem}>{MISSING_ITEM_MESSAGE}</Text>
        ) : null}
        {error ? <Text style={styles.problem}>{error}</Text> : null}

        <View style={styles.trust}>
          <CartTrustNote kind="checkout" />
        </View>
      </ScrollView>

      <CheckoutPayFooter
        total={displayTotal}
        savings={shownBill === bill && bill ? bill.savingsTotal : 0}
        busyLabel={busyLabel}
        disabled={!canPay}
        onPay={onContinue}
      />

      <AddressPickerSheet {...addressSheetProps} />
    </View>
  );
}

// Design "08 – Checkout": content 16 under the header, sections 24 apart, trust line 18
// under the bill.
const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    gap: 24,
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  trust: {
    marginTop: -6,
  },
  problem: {
    marginTop: -12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    overflow: "hidden",
    color: colors.textDanger,
    backgroundColor: colors.dangerTint,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
  message: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  messageTitle: {
    textAlign: "center",
    color: colors.textPrimary,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: "800",
  },
  done: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    backgroundColor: colors.surface,
  },
  doneIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accentTint,
  },
  doneTitle: {
    marginTop: 20,
    textAlign: "center",
    color: colors.textPrimary,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  doneBody: {
    marginTop: 6,
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "500",
  },
  doneTotal: {
    marginTop: 10,
    color: colors.textPrimary,
    fontSize: 20,
    lineHeight: 24,
    fontWeight: "800",
  },
  primaryButton: {
    marginTop: 24,
    height: 52,
    minWidth: 180,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  primaryButtonText: {
    color: colors.textInverse,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: "700",
  },
});
