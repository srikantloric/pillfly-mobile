import { useCallback, useEffect, useState } from 'react';
import { Animated, StatusBar, type StatusBarStyle } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

/**
 * Sets the status bar icon style while the calling screen is focused.
 *
 * The app draws edge-to-edge, so the status bar is transparent and each header
 * paints the area behind it (`paddingTop: insets.top`). Headers only need to pick
 * icons that contrast with their background: `light-content` on dark headers,
 * `dark-content` on light ones.
 *
 * A focus effect is used instead of `<StatusBar barStyle>` because tab screens stay
 * mounted; with plain `<StatusBar>` elements the last mounted screen wins, not the
 * visible one.
 */
export function useStatusBarStyle(barStyle: StatusBarStyle) {
  useFocusEffect(
    useCallback(() => {
      const entry = StatusBar.pushStackEntry({ barStyle, animated: true });
      return () => StatusBar.popStackEntry(entry);
    }, [barStyle]),
  );
}

/**
 * For headers whose background changes on scroll (for example dark to light):
 * switches the icon style once `scrollY` passes `threshold`.
 */
export function useScrollStatusBarStyle(
  scrollY: Animated.Value,
  threshold: number,
  beforeThreshold: StatusBarStyle,
  afterThreshold: StatusBarStyle,
) {
  const [barStyle, setBarStyle] = useState<StatusBarStyle>(beforeThreshold);

  useEffect(() => {
    const id = scrollY.addListener(({ value }) => {
      setBarStyle(value > threshold ? afterThreshold : beforeThreshold);
    });
    return () => scrollY.removeListener(id);
  }, [scrollY, threshold, beforeThreshold, afterThreshold]);

  useStatusBarStyle(barStyle);
}
