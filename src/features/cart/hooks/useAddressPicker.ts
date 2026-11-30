import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";

import { showDialog } from "@/components/feedback";
import { getAccessToken } from "@/features/auth/api/authSession";
import { deleteCustomerAddress } from "@/features/address/api/address.api";
import { useAddressListStore } from "@/features/address/store/addressList.store";
import { isCustomerAddress, type CustomerAddress } from "@/features/address/types/address.types";
import { toCustomerMessage } from "@/utils/customerMessage";

import { useCartStore } from "../store/cart.store";

type Options = {
  onAddAddress: () => void;
  onEditAddress: (address: CustomerAddress) => void;
};

/**
 * The delivery-address picker shared by the cart and checkout: loads saved addresses when
 * the screen comes into focus, and handles choosing, editing and deleting them. Spread
 * `sheetProps` into `AddressPickerSheet`.
 */
export function useAddressPicker({ onAddAddress, onEditAddress }: Options) {
  const addresses = useAddressListStore((state) => state.addresses);
  const status = useAddressListStore((state) => state.status);
  const error = useAddressListStore((state) => state.error);
  const deliveryAddress = useCartStore((state) => state.deliveryAddress);
  const selectedId = isCustomerAddress(deliveryAddress) ? deliveryAddress.id : undefined;
  const [visible, setVisible] = useState(false);
  const [deletingId, setDeletingId] = useState<string | undefined>();

  useFocusEffect(
    useCallback(() => {
      if (useAddressListStore.getState().status === "idle" && getAccessToken()) {
        useAddressListStore.getState().load().catch(() => undefined);
      }
    }, []),
  );

  const open = useCallback(() => setVisible(true), []);
  const onClose = useCallback(() => setVisible(false), []);

  const onRetry = useCallback(() => {
    useAddressListStore.getState().retry().catch(() => undefined);
  }, []);

  const onSelect = useCallback((address: CustomerAddress) => {
    useCartStore.getState().setDeliveryAddress(address);
    setVisible(false);
  }, []);

  const onAdd = useCallback(() => {
    setVisible(false);
    onAddAddress();
  }, [onAddAddress]);

  const onEdit = useCallback(
    (address: CustomerAddress) => {
      setVisible(false);
      onEditAddress(address);
    },
    [onEditAddress],
  );

  const onDelete = useCallback(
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
        .catch((caught: unknown) => {
          showDialog({
            tone: "error",
            title: "Couldn't delete address",
            message: toCustomerMessage(caught),
            actions: [
              { label: "Cancel", style: "cancel" },
              { label: "Try again", onPress: () => remove(address) },
            ],
          });
        })
        .finally(() => {
          setDeletingId(undefined);
        });
    },
    [deletingId],
  );

  return {
    open,
    sheetProps: {
      visible,
      addresses,
      status,
      error,
      selectedId,
      deletingId,
      onClose,
      onRetry,
      onAdd,
      onSelect,
      onEdit,
      onDelete,
    },
  };
}
