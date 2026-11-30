import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Zap } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import { DELIVERY_ETA_MINUTES } from '@/features/home/brand/homeBrand';
import { colors } from '@/theme';

type Props = {
  /** "Home", "Work" … from the chosen address; leave out when none is chosen. */
  addressLabel?: string;
};

/**
 * Penpot "Delivery ETA": navy bolt, "Delivery in 30 minutes" and where it goes. The
 * design's "FREE delivery" pill is left out until delivery pricing exists.
 */
export function DeliveryEtaBanner({ addressLabel }: Props) {
  return (
    <View style={styles.banner}>
      <View style={styles.icon}>
        <Zap size={16} color={colors.textInverse} strokeWidth={2.2} absoluteStrokeWidth />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title} numberOfLines={1}>
          Delivery in {DELIVERY_ETA_MINUTES} minutes
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {addressLabel ? `Express delivery to ${addressLabel}` : 'Express delivery'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: colors.primaryTint,
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  copy: {
    flex: 1,
    marginLeft: 10,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 17,
    fontWeight: '800',
  },
  sub: {
    marginTop: 3,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '500',
  },
});
