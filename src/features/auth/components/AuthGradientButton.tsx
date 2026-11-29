import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { ArrowRight } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import { usePressed } from '../hooks/usePressed';
import { LOGIN_COLORS, LOGIN_GRADIENT } from '../loginDesign';

type Props = {
  label: string;
  onPress: () => void;
  /** Shows a spinner and ignores presses. */
  busy?: boolean;
};

/** Penpot "CTA · Get OTP" / "CTA · Verify": brand gradient, label centred, arrow on the right. */
export function AuthGradientButton({ label, onPress, busy = false }: Props) {
  const [pressed, pressHandlers] = usePressed();
  return (
    <Pressable
      onPress={onPress}
      {...pressHandlers}
      disabled={busy}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy, disabled: busy }}
      style={[styles.button, pressed && !busy && styles.pressed]}
    >
      <LinearGradient
        colors={[...LOGIN_GRADIENT.colors]}
        locations={[...LOGIN_GRADIENT.locations]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.fill}
      >
        {busy ? (
          <ActivityIndicator color={LOGIN_COLORS.white} />
        ) : (
          <Text style={styles.label} numberOfLines={1}>
            {label}
          </Text>
        )}
        <View style={styles.arrow}>
          <ArrowRight size={18} color={LOGIN_COLORS.white} strokeWidth={2.4} />
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    borderRadius: 16,
    boxShadow: '0px 10px 22px rgba(33, 85, 151, 0.28)',
  },
  pressed: {
    transform: [{ scale: 0.985 }],
  },
  fill: {
    flex: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 56,
  },
  label: {
    color: LOGIN_COLORS.white,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
  },
  arrow: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
