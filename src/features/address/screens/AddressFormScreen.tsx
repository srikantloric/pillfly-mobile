import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { BriefcaseBusiness, Check, House, MapPin, Pencil } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { toast } from "@/components/feedback";
import { useStatusBarStyle } from "@/components/header/useStatusBarStyle";
import { Text } from "@/components/ui/Text";
import { useAuth } from "@/features/auth";
import { normalizeIndianMobile } from "@/features/auth/utils/phoneValidation";
import { useCartStore } from "@/features/cart/store/cart.store";
import {
  detectCurrentLocation,
  geocodeAddress,
  hasLocationPermission,
  hasMapsKey,
  positionErrorMessage,
  requestLocationPermission,
  reverseGeocode,
  useLocationStore,
  type Coordinates,
  type PlaceAddress,
} from "@/features/location";
import { RequestError } from "@/services/api/requestError";
import { colors, shadows } from "@/theme";
import { toCustomerMessage } from "@/utils/customerMessage";

import {
  createCustomerAddress,
  getCustomerAddress,
  updateCustomerAddress,
} from "../api/address.api";
import { AddressMap, type AddressMapHandle } from "../components/AddressMap";
import { OutlinedField } from "../components/OutlinedField";
import { PlaceSearchOverlay } from "../components/PlaceSearchOverlay";
import { useAddressListStore } from "../store/addressList.store";
import type { AddressLabel } from "../types/address.types";
import {
  addressToFormValues,
  emptyAddressForm,
  receiverInitials,
  toAddressInput,
  validateAddressForm,
  type AddressFormErrors,
  type AddressFormValues,
} from "../utils/addressForm";

type AddressFormParamList = {
  AddressForm: { addressId?: string } | undefined;
};

type Props = NativeStackScreenProps<AddressFormParamList, "AddressForm">;

type PinSource = "gps" | "pin" | "search" | "saved";
type Pin = { coords: Coordinates; source: PinSource; accuracy?: number };

const ADDRESS_TYPES: { label: AddressLabel; text: string; Icon: typeof House }[] = [
  { label: "HOME", text: "Home", Icon: House },
  { label: "WORK", text: "Work", Icon: BriefcaseBusiness },
  { label: "OTHER", text: "Other", Icon: MapPin },
];

function formErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof RequestError) {
    return toCustomerMessage(error);
  }
  if (typeof error === "object" && error !== null && ("response" in error || "request" in error)) {
    return toCustomerMessage(error);
  }
  return fallback;
}

function mobileDigits(phone: string | undefined): string {
  const normalized = normalizeIndianMobile(phone ?? "");
  return normalized.ok ? normalized.mobile : "";
}

function displayPhone(phone: string): string {
  const digits = mobileDigits(phone);
  return digits ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` : phone;
}

/** "Chidoba Nagar, Baner" from the map's place. */
function areaLine(place: PlaceAddress): string {
  return [place.area, place.locality].filter(Boolean).join(", ");
}

/** Copies a looked-up place into the form, keeping fields Google didn't return. */
function withPlace(values: AddressFormValues, place: PlaceAddress): AddressFormValues {
  return {
    ...values,
    area: areaLine(place) || values.area,
    city: place.city ?? values.city,
    state: place.state ?? values.state,
    postalCode: place.postalCode ?? values.postalCode,
  };
}

/** Penpot "10 – Add Address" (also edits a saved address). */
export function AddressFormScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  useStatusBarStyle("dark-content");
  const addressId = route.params?.addressId;
  const isEdit = Boolean(addressId);
  const { user } = useAuth();
  const myName = user?.name?.trim() ?? "";
  const myPhone = mobileDigits(user?.phoneNumber);

  // The current location from Home, read once so the map starts there.
  const [startLocation] = useState(() => (isEdit ? null : useLocationStore.getState().current));
  const mapRef = useRef<AddressMapHandle>(null);
  const lookupId = useRef(0);

  const [values, setValues] = useState<AddressFormValues>(() => {
    const base = { ...emptyAddressForm(), recipientName: myName, phoneNumber: myPhone };
    return startLocation?.address ? withPlace(base, startLocation.address) : base;
  });
  const [errors, setErrors] = useState<AddressFormErrors>({});
  const [place, setPlace] = useState<PlaceAddress | null>(startLocation?.address ?? null);
  const [pin, setPin] = useState<Pin | null>(
    startLocation
      ? { coords: startLocation.coords, source: "gps", accuracy: startLocation.accuracy }
      : null,
  );
  const [manualPlace, setManualPlace] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);
  const [locating, setLocating] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [forMyself, setForMyself] = useState(!isEdit);
  const [editingReceiver, setEditingReceiver] = useState(false);
  const [loadingAddress, setLoadingAddress] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  const setField = useCallback((field: keyof AddressFormValues, value: string) => {
    setValues(current => ({ ...current, [field]: value }));
    setErrors(current => (current[field] ? { ...current, [field]: undefined } : current));
  }, []);

  const applyPlace = useCallback((found: PlaceAddress) => {
    setPlace(found);
    setManualPlace(false);
    setValues(current => withPlace(current, found));
    setErrors(current => ({ ...current, postalCode: undefined, city: undefined, state: undefined }));
  }, []);

  const lookUp = useCallback(
    (coords: Coordinates) => {
      if (!hasMapsKey) {
        return;
      }
      const id = ++lookupId.current;
      setLookingUp(true);
      reverseGeocode(coords)
        .then(found => {
          if (id === lookupId.current && found) {
            applyPlace(found);
          }
        })
        .catch(() => undefined)
        .finally(() => {
          if (id === lookupId.current) {
            setLookingUp(false);
          }
        });
    },
    [applyPlace],
  );

  const locateMe = useCallback(
    async (quiet = false) => {
      setLocating(true);
      try {
        let granted = await hasLocationPermission();
        if (!granted && !quiet) {
          granted = (await requestLocationPermission()) === "granted";
        }
        if (!granted) {
          if (!quiet) {
            toast.error("Allow location access to use your current location.");
          }
          return;
        }
        const found = await detectCurrentLocation();
        setPin({ coords: found.coords, source: "gps", accuracy: found.accuracy });
        mapRef.current?.moveTo(found.coords);
        if (found.address) {
          applyPlace(found.address);
        }
      } catch (error) {
        if (!quiet) {
          toast.error(positionErrorMessage(error));
        }
      } finally {
        setLocating(false);
      }
    },
    [applyPlace],
  );

  // A new address with no location yet: find the phone if location is already allowed.
  useEffect(() => {
    if (!isEdit && !startLocation) {
      locateMe(true).catch(() => undefined);
    }
  }, [isEdit, startLocation, locateMe]);

  // Editing: load the saved address and put the pin roughly on it.
  useEffect(() => {
    if (!addressId) {
      return;
    }
    let cancelled = false;
    getCustomerAddress(addressId)
      .then(address => {
        if (cancelled) {
          return;
        }
        const loaded = addressToFormValues(address);
        setValues(loaded);
        setForMyself(Boolean(myPhone) && mobileDigits(address.phoneNumber) === myPhone);
        setPlace({
          area: loaded.area || undefined,
          city: loaded.city,
          state: loaded.state,
          postalCode: loaded.postalCode,
        });
        if (hasMapsKey) {
          const query = [loaded.area, loaded.city, loaded.state, loaded.postalCode]
            .filter(Boolean)
            .join(", ");
          geocodeAddress(query)
            .then(coords => {
              if (coords && !cancelled) {
                setPin({ coords, source: "saved" });
                mapRef.current?.moveTo(coords);
              }
            })
            .catch(() => undefined);
        }
      })
      .catch(error => {
        if (!cancelled) {
          toast.error(formErrorMessage(error, "Couldn't load this address."));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingAddress(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [addressId, myPhone]);

  // Back closes the search first.
  useEffect(() => {
    if (!searchOpen) {
      return undefined;
    }
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      setSearchOpen(false);
      return true;
    });
    return () => subscription.remove();
  }, [searchOpen]);

  const onPinMoved = useCallback(
    (coords: Coordinates) => {
      setPin({ coords, source: "pin" });
      lookUp(coords);
    },
    [lookUp],
  );

  const onPickPlace = useCallback(
    (coords: Coordinates) => {
      setSearchOpen(false);
      setPin({ coords, source: "search" });
      mapRef.current?.moveTo(coords);
      lookUp(coords);
    },
    [lookUp],
  );

  const toggleForMyself = () => {
    const next = !forMyself;
    setForMyself(next);
    setEditingReceiver(false);
    setValues(current => ({
      ...current,
      recipientName: next ? myName : "",
      phoneNumber: next ? myPhone : "",
    }));
    setErrors(current => ({ ...current, recipientName: undefined, phoneNumber: undefined }));
  };

  const onSave = async () => {
    if (submitting) {
      return;
    }
    const found = validateAddressForm(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      if (found.postalCode || found.city || found.state) {
        setManualPlace(true);
      }
      if (found.recipientName || found.phoneNumber) {
        setEditingReceiver(true);
      }
      toast.error("Fill in the highlighted details.");
      return;
    }

    setSubmitting(true);
    try {
      const input = toAddressInput(values);
      const saved = addressId
        ? await updateCustomerAddress(addressId, input)
        : await createCustomerAddress(input);
      useAddressListStore.getState().upsert(saved);
      const selected = useCartStore.getState().deliveryAddress;
      if (!addressId || selected?.id === saved.id) {
        useCartStore.getState().setDeliveryAddress(saved);
      }
      toast.success(addressId ? "Address updated" : "Address saved");
      navigation.goBack();
    } catch (error) {
      toast.error(formErrorMessage(error, "Couldn't save this address. Try again."));
    } finally {
      setSubmitting(false);
    }
  };

  const topOffset = insets.top - 44;
  const autoFilled =
    !manualPlace &&
    Boolean(place?.postalCode && place.city && place.state) &&
    values.postalCode === place?.postalCode &&
    values.city === place?.city &&
    values.state === place?.state;
  const areaTitle = place?.area ?? place?.locality ?? (values.area || "Set your delivery location");
  const areaSubtitle = lookingUp
    ? "Finding the address…"
    : [place?.area ? place.locality : undefined, values.city, values.state]
        .filter(Boolean)
        .join(", ") || "Move the pin or use your current location";
  const showReceiverCard =
    forMyself && !editingReceiver && Boolean(values.recipientName.trim()) && Boolean(mobileDigits(values.phoneNumber));

  return (
    <View style={styles.page}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <AddressMap
          ref={mapRef}
          topOffset={topOffset}
          height={topOffset + 346}
          initialCenter={pin?.coords ?? null}
          showAccuracy={pin?.source === "gps"}
          locating={locating}
          onBack={() => navigation.goBack()}
          onPressSearch={() => setSearchOpen(true)}
          onPressCurrentLocation={() => {
            locateMe().catch(() => undefined);
          }}
          onPinMoved={onPinMoved}
        />

        <View style={styles.sheet}>
          <View style={styles.grabber} />

          {pin?.source === "gps" && pin.accuracy != null ? (
            <View style={styles.detected}>
              <View style={styles.liveDot} />
              <Text style={styles.detectedText}>
                Location detected · {Math.max(1, Math.round(pin.accuracy))} m accuracy
              </Text>
            </View>
          ) : null}

          <View style={styles.areaRow}>
            <View style={styles.areaIcon}>
              <MapPin size={22} color={colors.primary} strokeWidth={2} absoluteStrokeWidth />
            </View>
            <View style={styles.areaCopy}>
              <Text style={styles.areaTitle} numberOfLines={1}>
                {areaTitle}
              </Text>
              <Text style={styles.areaSubtitle} numberOfLines={1}>
                {areaSubtitle}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change location"
              onPress={() => setSearchOpen(true)}
              hitSlop={10}
              className="active:opacity-60"
            >
              <Text style={styles.link}>Change</Text>
            </Pressable>
          </View>

          {autoFilled && place ? (
            <View style={styles.autoRow}>
              {[
                ["PIN", place.postalCode],
                ["City", place.city],
                ["State", place.state],
              ].map(([name, value]) => (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  accessibilityLabel={`${name} ${value}. Edit`}
                  onPress={() => setManualPlace(true)}
                  className="active:opacity-70"
                  style={styles.autoChip}
                >
                  <Check size={12} color={colors.textSuccess} strokeWidth={3} absoluteStrokeWidth />
                  <Text style={styles.autoName}>{name}</Text>
                  <Text style={styles.autoValue} numberOfLines={1}>
                    {value}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <View style={styles.placeFields}>
              <OutlinedField
                label="PIN code"
                required
                value={values.postalCode}
                onChangeText={text => setField("postalCode", text.replace(/\D/g, "").slice(0, 6))}
                keyboardType="number-pad"
                maxLength={6}
                error={errors.postalCode}
                style={styles.pinField}
              />
              <OutlinedField
                label="City"
                required
                value={values.city}
                onChangeText={text => setField("city", text)}
                error={errors.city}
                style={styles.flexField}
              />
              <OutlinedField
                label="State"
                required
                value={values.state}
                onChangeText={text => setField("state", text)}
                error={errors.state}
                style={styles.fullField}
              />
            </View>
          )}

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Complete your address</Text>
          <OutlinedField
            label="House / flat no. & building"
            required
            value={values.addressLine1}
            onChangeText={text => setField("addressLine1", text)}
            error={errors.addressLine1}
            autoCapitalize="words"
            style={styles.fieldGap}
          />
          <View style={styles.fieldRow}>
            <OutlinedField
              label="Floor"
              value={values.floor}
              onChangeText={text => setField("floor", text)}
              style={styles.floorField}
            />
            <OutlinedField
              label="Landmark (optional)"
              value={values.landmark}
              onChangeText={text => setField("landmark", text)}
              autoCapitalize="words"
              style={styles.flexField}
            />
          </View>

          <Text style={styles.saveAs}>Save as</Text>
          <View style={styles.types} accessibilityRole="radiogroup">
            {ADDRESS_TYPES.map(({ label, text, Icon }) => {
              const selected = values.label === label;
              return (
                <Pressable
                  key={label}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  onPress={() => setValues(current => ({ ...current, label }))}
                  className="active:opacity-80"
                  style={[styles.type, selected && styles.typeSelected]}
                >
                  <Icon
                    size={15}
                    color={selected ? colors.textInverse : colors.icon}
                    strokeWidth={2.2}
                    absoluteStrokeWidth
                  />
                  <Text style={[styles.typeText, selected && styles.typeTextSelected]}>{text}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.receiverHeader}>
            <Text style={[styles.sectionTitle, styles.receiverTitle]}>Receiver details</Text>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: forMyself }}
              onPress={toggleForMyself}
              hitSlop={8}
              style={styles.myself}
            >
              <View style={[styles.checkbox, forMyself && styles.checkboxOn]}>
                {forMyself ? (
                  <Check size={12} color={colors.textInverse} strokeWidth={3.2} absoluteStrokeWidth />
                ) : null}
              </View>
              <Text style={styles.myselfText}>Ordering for myself</Text>
            </Pressable>
          </View>

          {showReceiverCard ? (
            <View style={styles.receiverCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {receiverInitials(values.recipientName, values.phoneNumber)}
                </Text>
              </View>
              <View style={styles.receiverCopy}>
                <Text style={styles.receiverName} numberOfLines={1}>
                  {values.recipientName}
                </Text>
                <Text style={styles.receiverPhone}>{displayPhone(values.phoneNumber)}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Edit receiver"
                onPress={() => setEditingReceiver(true)}
                className="active:opacity-70"
                style={styles.editReceiver}
              >
                <Pencil size={15} color={colors.primary} strokeWidth={2.2} absoluteStrokeWidth />
              </Pressable>
            </View>
          ) : (
            <View style={styles.receiverFields}>
              <OutlinedField
                label="Receiver's name"
                required
                value={values.recipientName}
                onChangeText={text => setField("recipientName", text)}
                error={errors.recipientName}
                autoCapitalize="words"
              />
              <OutlinedField
                label="Mobile number"
                required
                value={values.phoneNumber}
                onChangeText={text => setField("phoneNumber", text.replace(/[^\d+ ]/g, ""))}
                keyboardType="phone-pad"
                maxLength={14}
                error={errors.phoneNumber}
              />
            </View>
          )}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: submitting || loadingAddress, busy: submitting }}
          disabled={submitting || loadingAddress}
          onPress={() => {
            onSave().catch(() => undefined);
          }}
          className="active:opacity-90"
          style={[styles.save, (submitting || loadingAddress) && styles.saveDisabled]}
        >
          {submitting ? <ActivityIndicator size="small" color={colors.textInverse} /> : null}
          <Text style={styles.saveText}>{isEdit ? "Update address" : "Save address"}</Text>
        </Pressable>
      </View>

      {loadingAddress ? (
        <View style={styles.loading} pointerEvents="none">
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : null}

      {searchOpen ? (
        <PlaceSearchOverlay
          near={pin?.coords}
          onClose={() => setSearchOpen(false)}
          onPick={onPickPlace}
        />
      ) : null}
    </View>
  );
}

// Design "10 – Add Address": sheet from y 318 over the map (radius 28); 20 gutters;
// chips 30 tall; fields 56 tall, 12 apart; type pills 38 tall; footer button 54.
const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  sheet: {
    marginTop: -28,
    paddingTop: 10,
    paddingHorizontal: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.surface,
    boxShadow: "0px -6px 20px 0px rgba(11, 36, 66, 0.08)",
  },
  grabber: {
    alignSelf: "center",
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.borderStrong,
  },
  detected: {
    alignSelf: "flex-start",
    height: 24,
    marginTop: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: colors.accentTint,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.textSuccess,
  },
  detectedText: {
    color: colors.textSuccess,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "700",
  },
  areaRow: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  areaIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primaryTint,
  },
  areaCopy: {
    flex: 1,
  },
  areaTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  areaSubtitle: {
    marginTop: 4,
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: "500",
  },
  link: {
    color: colors.primary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: "700",
  },
  autoRow: {
    marginTop: 14,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  autoChip: {
    height: 30,
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  autoName: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "600",
  },
  autoValue: {
    flexShrink: 1,
    color: colors.textPrimary,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: "700",
  },
  placeFields: {
    marginTop: 14,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  pinField: {
    width: 130,
  },
  fullField: {
    width: "100%",
  },
  divider: {
    marginTop: 16,
    height: 1,
    backgroundColor: colors.divider,
  },
  sectionTitle: {
    marginTop: 16,
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  fieldGap: {
    marginTop: 14,
  },
  fieldRow: {
    marginTop: 12,
    flexDirection: "row",
    gap: 10,
  },
  floorField: {
    width: 110,
  },
  flexField: {
    flex: 1,
  },
  saveAs: {
    marginTop: 18,
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: "700",
  },
  types: {
    marginTop: 8,
    flexDirection: "row",
    gap: 8,
  },
  type: {
    height: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  typeSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  typeText: {
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: "700",
  },
  typeTextSelected: {
    color: colors.textInverse,
  },
  receiverHeader: {
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  receiverTitle: {
    marginTop: 0,
  },
  myself: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  checkboxOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  myselfText: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: "600",
  },
  receiverCard: {
    marginTop: 12,
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundSubtle,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  avatarText: {
    color: colors.textInverse,
    fontSize: 14,
    lineHeight: 17,
    fontWeight: "800",
  },
  receiverCopy: {
    flex: 1,
  },
  receiverName: {
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 17,
    fontWeight: "700",
  },
  receiverPhone: {
    marginTop: 4,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: "500",
  },
  editReceiver: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  receiverFields: {
    marginTop: 12,
    gap: 12,
  },
  footer: {
    paddingTop: 14,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  save: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 16,
    backgroundColor: colors.primary,
    boxShadow: shadows.raised,
  },
  saveDisabled: {
    opacity: 0.6,
  },
  saveText: {
    color: colors.textInverse,
    fontSize: 15,
    lineHeight: 18,
    fontWeight: "700",
  },
  loading: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});
