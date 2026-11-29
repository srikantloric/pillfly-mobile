import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { ShieldCheck } from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Stop, Text as SvgText } from 'react-native-svg';

import { Text } from '@/components/ui/Text';
import { APP_FONT_FAMILY } from '@/theme/typography';

const TRUST_BADGES = ['Licensed pharmacy', '100% genuine', 'Secure payments'];

/** Penpot "Footer": logo, gradient wordmark, tagline, trust badges. */
export function HomeFooter() {
  return (
    <View style={styles.footer}>
      <Image
        source={require('@/assets/brand/pillfly-logo-blue.png')}
        style={styles.logo}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />

      {/* Gradient text needs SVG; React Native text can't take a gradient fill. */}
      <Svg width={90} height={30} accessibilityLabel="Pillfly">
        <Defs>
          <LinearGradient id="pillflyWordmark" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#1F4E96" />
            <Stop offset="1" stopColor="#57B3A0" />
          </LinearGradient>
        </Defs>
        <SvgText
          x={45}
          y={24}
          textAnchor="middle"
          fill="url(#pillflyWordmark)"
          fontSize={24}
          fontWeight="800"
          fontFamily={APP_FONT_FAMILY}
        >
          Pillfly
        </SvgText>
      </Svg>

      <Text style={styles.tagline}>Genuine medicines. Honest prices.</Text>

      <View style={styles.trust}>
        {TRUST_BADGES.map((label) => (
          <View key={label} style={styles.badge}>
            <ShieldCheck size={13} color="#57B3A0" strokeWidth={2} absoluteStrokeWidth />
            <Text style={styles.badgeText}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 4,
    paddingBottom: 8,
    paddingHorizontal: 20,
  },
  logo: {
    width: 50,
    height: 56,
  },
  tagline: {
    color: '#6E7F8D',
    fontSize: 13.5,
    lineHeight: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  trust: {
    paddingTop: 6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 12,
    rowGap: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badgeText: {
    color: '#6E7F8D',
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
});
