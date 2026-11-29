import React, { useCallback, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BRAND_HEADER_GRADIENT } from './BrandHeader';
import { useStatusBarStyle } from './useStatusBarStyle';

// Until the header has been measured; close to its real height on phones.
const FALLBACK_HEADER_HEIGHT = 220;

/**
 * For screens whose `BrandHeader` scrolls with the page. Keeps a strip of the header's
 * gradient fixed behind the status bar, so the light status bar icons always sit on
 * brand colour, never on the page scrolling up under them. The strip draws the header's
 * full gradient clipped to the status bar, so at the top it is invisible.
 *
 * Pass `onHeaderLayout` to `BrandHeader` and render `statusBarCover` after the scroll view.
 */
export function useBrandHeaderScroll() {
  const insets = useSafeAreaInsets();
  const [headerHeight, setHeaderHeight] = useState(FALLBACK_HEADER_HEIGHT);
  useStatusBarStyle('light-content');

  const onHeaderLayout = useCallback((event: LayoutChangeEvent) => {
    setHeaderHeight(event.nativeEvent.layout.height);
  }, []);

  const statusBarCover = (
    <View pointerEvents="none" style={[styles.cover, { height: insets.top }]}>
      <LinearGradient
        colors={BRAND_HEADER_GRADIENT.colors}
        locations={BRAND_HEADER_GRADIENT.locations}
        start={BRAND_HEADER_GRADIENT.start}
        end={BRAND_HEADER_GRADIENT.end}
        style={{ height: headerHeight }}
      />
    </View>
  );

  return { onHeaderLayout, statusBarCover };
}

const styles = StyleSheet.create({
  cover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
});
