import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { ChevronRight, Headset } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import { usePressed } from '../hooks/usePressed';
import { LOGIN_ART, LOGIN_COLORS } from '../loginDesign';

type Props = {
  /** Distance from the top of the screen. */
  top: number;
  onPressHelp: () => void;
  onPressSkip: () => void;
};

/**
 * Logo and wordmark on the left; on the right, the frosted round "Help" button and the
 * "Skip" pill (Penpot "Help" / "Skip").
 */
export function LoginTopBar({ top, onPressHelp, onPressSkip }: Props) {
  const [helpPressed, helpPress] = usePressed();
  const [skipPressed, skipPress] = usePressed();

  return (
    <View style={[styles.bar, { top }]}>
      <View
        style={styles.brand}
        accessible
        accessibilityRole="header"
        accessibilityLabel="Pillfly"
      >
        <Image source={LOGIN_ART.logo} style={styles.logo} resizeMode="contain" />
        <Text style={styles.wordmark}>Pillfly</Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={onPressHelp}
          {...helpPress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Help"
          accessibilityHint="Call or WhatsApp Pillfly support"
          style={[styles.chip, styles.help, helpPressed && styles.chipPressed]}
        >
          <Headset size={16} color={LOGIN_COLORS.white} strokeWidth={2} />
        </Pressable>

        <Pressable
          onPress={onPressSkip}
          {...skipPress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Skip"
          accessibilityHint="Continue without logging in"
          style={[styles.chip, styles.skip, skipPressed && styles.chipPressed]}
        >
          <Text style={styles.skipLabel}>Skip</Text>
          <ChevronRight size={14} color={LOGIN_COLORS.white} strokeWidth={2.6} />
        </Pressable>
      </View>
    </View>
  );
}

// Design (390 wide): Help 254–286, Skip 294–366, both 32 tall at y 56.
const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 24,
    right: 24,
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 27,
    height: 28,
  },
  wordmark: {
    marginLeft: 5,
    color: LOGIN_COLORS.white,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.26)',
  },
  help: {
    width: 32,
  },
  skip: {
    flexDirection: 'row',
    paddingLeft: 15,
    paddingRight: 13,
    gap: 2,
  },
  skipLabel: {
    color: LOGIN_COLORS.white,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
});
