import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import MapView, { PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import Svg, { Circle, Path } from 'react-native-svg';
import { ArrowLeft, LocateFixed, Search } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import { hasMapsKey, type Coordinates } from '@/features/location';
import { colors, shadows, withAlpha } from '@/theme';

/** Street level, about the span of the design's map. */
const STREET_DELTA = 0.006;
/** All of India, when nothing is known yet. */
const INDIA: Region = {
  latitude: 20.5937,
  longitude: 78.9629,
  latitudeDelta: 22,
  longitudeDelta: 22,
};

export type AddressMapHandle = {
  moveTo: (coords: Coordinates) => void;
};

type Props = {
  /** Design units are shifted by this so the layout matches under any status bar. */
  topOffset: number;
  height: number;
  initialCenter: Coordinates | null;
  /** The teal accuracy halo, shown while the pin is on a fresh GPS fix. */
  showAccuracy: boolean;
  locating: boolean;
  onBack: () => void;
  onPressSearch: () => void;
  onPressCurrentLocation: () => void;
  /** The user stopped dragging the map; the pin now points here. */
  onPinMoved: (coords: Coordinates) => void;
};

/** Penpot pin: navy drop with a white ring and a teal dot, tip at the bottom. */
function DeliveryPin() {
  return (
    <Svg width={40} height={52} viewBox="0 0 40 52">
      <Path
        d="M20 2C10.06 2 2 10.06 2 20c0 13.2 15.3 27.4 16.6 28.6a2 2 0 0 0 2.8 0C22.7 47.4 38 33.2 38 20 38 10.06 29.94 2 20 2Z"
        fill={colors.primary}
        stroke={colors.surface}
        strokeWidth={3}
      />
      <Circle cx={20.5} cy={19.5} r={7.5} fill={colors.surface} />
      <Circle cx={20.5} cy={19.5} r={4} fill={colors.accent} />
    </Svg>
  );
}

/**
 * Penpot "Map" in 10 – Add Address: Google map (when a Maps key is set) under a fixed
 * delivery pin with its tooltip, the back and search pills on top and "Use current
 * location" at the bottom right. The pin marks the map's centre.
 */
export const AddressMap = forwardRef<AddressMapHandle, Props>(function AddressMap(
  {
    topOffset,
    height,
    initialCenter,
    showAccuracy,
    locating,
    onBack,
    onPressSearch,
    onPressCurrentLocation,
    onPinMoved,
  },
  ref,
) {
  const mapRef = useRef<MapView>(null);
  // Design: pin tip at y 223 of the board, which the map's centre sits under.
  const pinTip = topOffset + 223;

  useImperativeHandle(ref, () => ({
    moveTo: coords =>
      mapRef.current?.animateToRegion(
        { ...coords, latitudeDelta: STREET_DELTA, longitudeDelta: STREET_DELTA },
        450,
      ),
  }));

  return (
    <View style={[styles.map, { height }]}>
      {hasMapsKey ? (
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          // The design's light map, even when the phone is in dark mode.
          userInterfaceStyle="light"
          style={[styles.mapView, { height: pinTip * 2 }]}
          initialRegion={
            initialCenter
              ? { ...initialCenter, latitudeDelta: STREET_DELTA, longitudeDelta: STREET_DELTA }
              : INDIA
          }
          toolbarEnabled={false}
          showsMyLocationButton={false}
          showsCompass={false}
          rotateEnabled={false}
          pitchEnabled={false}
          onRegionChangeComplete={(region, details) => {
            if (details?.isGesture) {
              onPinMoved({ latitude: region.latitude, longitude: region.longitude });
            }
          }}
        />
      ) : (
        <View style={[styles.mapView, styles.mapPlaceholder, { height: pinTip * 2 }]} />
      )}

      {showAccuracy ? (
        <View pointerEvents="none" style={[styles.halo, { top: pinTip - 75 }]}>
          <View style={styles.haloInner} />
        </View>
      ) : null}

      <View pointerEvents="none" style={[styles.tooltipWrap, { top: topOffset + 108 }]}>
        <View style={styles.tooltip}>
          <Text style={styles.tooltipTitle}>Order will be delivered here</Text>
          <Text style={styles.tooltipBody}>
            {hasMapsKey ? 'Move the pin to adjust' : 'Use your current location below'}
          </Text>
        </View>
        <View style={styles.tooltipPointer} />
      </View>

      <View pointerEvents="none" style={[styles.pin, { top: pinTip - 52 }]}>
        <DeliveryPin />
      </View>
      <View pointerEvents="none" style={[styles.pinShadow, { top: pinTip - 4 }]} />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={onBack}
        className="active:opacity-80"
        style={[styles.back, { top: topOffset + 52 }]}
      >
        <ArrowLeft size={20} color={colors.icon} strokeWidth={2.2} absoluteStrokeWidth />
      </Pressable>

      <Pressable
        accessibilityRole="search"
        accessibilityLabel="Search area, street, landmark"
        onPress={onPressSearch}
        className="active:opacity-90"
        style={[styles.search, { top: topOffset + 52 }]}
      >
        <Search size={18} color={colors.textSecondary} strokeWidth={2.2} absoluteStrokeWidth />
        <Text style={styles.searchText} numberOfLines={1}>
          Search area, street, landmark
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={onPressCurrentLocation}
        disabled={locating}
        className="active:opacity-80"
        style={[styles.locate, { top: topOffset + 262 }]}
      >
        {locating ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <LocateFixed size={18} color={colors.primary} strokeWidth={2.2} absoluteStrokeWidth />
        )}
        <Text style={styles.locateText}>Use current location</Text>
      </Pressable>
    </View>
  );
});

// Design (390 wide, status bar 44): back 44 at (16, 52), search 306 × 44 at x 68,
// tooltip 214 × 50 at y 108, pin 40 × 52 with its tip at 223, halo 150 / 84,
// "Use current location" 183 × 40 at (187, 262).
const styles = StyleSheet.create({
  map: {
    overflow: 'hidden',
    backgroundColor: '#EDF1F3',
  },
  mapView: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  mapPlaceholder: {
    backgroundColor: '#EDF1F3',
  },
  halo: {
    position: 'absolute',
    alignSelf: 'center',
    width: 150,
    height: 150,
    borderRadius: 75,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(colors.accent, 0.1),
  },
  haloInner: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: withAlpha(colors.accent, 0.16),
  },
  tooltipWrap: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
  },
  tooltip: {
    width: 214,
    paddingVertical: 8,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
  tooltipTitle: {
    color: colors.textInverse,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
  },
  tooltipBody: {
    marginTop: 4,
    color: withAlpha('#FFFFFF', 0.75),
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
  },
  tooltipPointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.primary,
  },
  pin: {
    position: 'absolute',
    alignSelf: 'center',
  },
  pinShadow: {
    position: 'absolute',
    alignSelf: 'center',
    width: 18,
    height: 7,
    borderRadius: 4,
    backgroundColor: withAlpha('#0B2442', 0.25),
  },
  back: {
    position: 'absolute',
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    boxShadow: shadows.raised,
  },
  search: {
    position: 'absolute',
    left: 68,
    right: 16,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: colors.surface,
    boxShadow: shadows.raised,
  },
  searchText: {
    flexShrink: 1,
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 17,
    fontWeight: '500',
  },
  locate: {
    position: 'absolute',
    right: 20,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 14,
    paddingRight: 16,
    borderRadius: 20,
    backgroundColor: colors.surface,
    boxShadow: shadows.raised,
  },
  locateText: {
    color: colors.primary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
});
