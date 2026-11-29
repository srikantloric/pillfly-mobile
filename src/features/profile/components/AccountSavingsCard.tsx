import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import { ACCOUNT_COLORS } from '../account.theme';
import { formatRupees } from '../utils/accountSummary';

type Props = {
  /** Rupees saved so far; `null` while unknown. */
  savings: number | null;
  onPress: () => void;
};

type Copy = { title: string; amount?: string; subtitle: string };

function copyFor(savings: number | null): Copy {
  if (savings === null) {
    return {
      title: 'Your Pillfly savings',
      subtitle: 'See what you save on every order',
    };
  }
  if (savings <= 0) {
    return {
      title: 'Save on every order',
      subtitle: 'Your savings will add up here',
    };
  }
  return {
    title: "You've saved ",
    amount: formatRupees(savings),
    subtitle: 'on your Pillfly orders so far',
  };
}

/** Penpot "Savings": mint card with a ₹ coin, the total saved (amount in teal) and an arrow. */
export function AccountSavingsCard({ savings, onPress }: Props) {
  const { title, amount, subtitle } = copyFor(savings);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}${amount ?? ''}, ${subtitle}`}
      accessibilityHint="Opens your orders"
      className="active:opacity-80"
      style={styles.card}
    >
      {/* Decorative circles, clipped by the card. */}
      <View style={[styles.accent, styles.accentLarge]} />
      <View style={[styles.accent, styles.accentSmall]} />

      <View style={styles.coin}>
        <Text style={styles.coinText}>₹</Text>
      </View>
      <View style={styles.copy}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
          {amount ? <Text style={styles.amount}>{amount}</Text> : null}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <View style={styles.arrow}>
        <ArrowRight size={16} color={ACCOUNT_COLORS.green} strokeWidth={2.4} />
      </View>
    </Pressable>
  );
}

// Design (card 350 × 68): coin at 16,15; text at 66; arrow at 302,18; accents at
// 262,-46 (132) and 300,30 (72).
const styles = StyleSheet.create({
  card: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 16,
    paddingVertical: 14,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: ACCOUNT_COLORS.savingsFill,
  },
  accent: {
    position: 'absolute',
    borderRadius: 999,
  },
  accentLarge: {
    right: -44,
    top: -46,
    width: 132,
    height: 132,
    backgroundColor: 'rgba(86, 176, 162, 0.12)',
  },
  accentSmall: {
    right: -22,
    top: 30,
    width: 72,
    height: 72,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  coin: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ACCOUNT_COLORS.brandTeal,
  },
  coinText: {
    color: ACCOUNT_COLORS.white,
    fontSize: 17,
    lineHeight: 21,
    fontWeight: '800',
  },
  copy: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
  },
  title: {
    color: ACCOUNT_COLORS.ink,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '800',
  },
  amount: {
    color: ACCOUNT_COLORS.green,
  },
  subtitle: {
    marginTop: 3,
    color: ACCOUNT_COLORS.muted,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '500',
  },
  arrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ACCOUNT_COLORS.white,
  },
});
