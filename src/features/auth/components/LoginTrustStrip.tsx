import React from 'react';
import { StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { BadgeCheck, Cross, ShieldCheck, type LucideIcon } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import { LOGIN_COLORS, LOGIN_ICON_TINT } from '../loginDesign';

const ITEMS: { label: string; Icon: LucideIcon }[] = [
  { label: '100% genuine\nmedicines', Icon: BadgeCheck },
  { label: 'Licensed\npharmacy', Icon: Cross },
  { label: 'Safe & secure\nlogin', Icon: ShieldCheck },
];

/** Penpot "Trust Strip": three reasons to trust Pillfly, split by thin rules. */
export function LoginTrustStrip() {
  return (
    <View style={styles.strip}>
      {ITEMS.map(({ label, Icon }, index) => (
        <React.Fragment key={label}>
          {index > 0 ? <View style={styles.separator} /> : null}
          <View
            style={styles.item}
            accessible
            accessibilityLabel={label.replace('\n', ' ')}
          >
            <LinearGradient
              colors={LOGIN_ICON_TINT}
              start={{ x: 0, y: 1 }}
              end={{ x: 1, y: 0 }}
              style={styles.icon}
            >
              <Icon size={16} color={LOGIN_COLORS.brandBlue} strokeWidth={2} />
            </LinearGradient>
            <Text style={styles.label}>{label}</Text>
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    minHeight: 90,
    flexDirection: 'row',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: LOGIN_COLORS.trustBorder,
    backgroundColor: LOGIN_COLORS.trustFill,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 10,
    paddingHorizontal: 6,
  },
  icon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: 7,
    color: LOGIN_COLORS.ink,
    fontSize: 11.5,
    lineHeight: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  separator: {
    width: 1,
    height: 36,
    alignSelf: 'center',
    backgroundColor: LOGIN_COLORS.trustDivider,
  },
});
