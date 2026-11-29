import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

/**
 * Whether decorative, looping animations should run: only while the screen is
 * focused, and never when the user has asked the OS to reduce motion.
 */
export function useAmbientMotion(): boolean {
  const isFocused = useIsFocused();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(enabled => {
        if (mounted) {
          setReduceMotion(enabled);
        }
      })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion,
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return isFocused && !reduceMotion;
}
