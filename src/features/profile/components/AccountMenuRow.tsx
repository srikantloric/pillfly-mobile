import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import { ACCOUNT_COLORS } from '../account.theme';

type Props = {
  title: string;
  Icon: LucideIcon;
  onPress: () => void;
  /** Thin rule under the row, inset to the text. */
  divider?: boolean;
};

/** Penpot "Row · …" under "MORE": icon, title, chevron. */
export function AccountMenuRow({ title, Icon, onPress, divider = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      className="active:bg-[#F4F7F9]"
      style={styles.row}
    >
      <Icon size={22} color={ACCOUNT_COLORS.brandBlue} strokeWidth={2} />
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <ChevronRight size={18} color={ACCOUNT_COLORS.chevron} strokeWidth={2.4} />
      {divider ? <View style={styles.divider} /> : null}
    </Pressable>
  );
}

// Design (row 390 × 60): icon at x 20, title at x 56, chevron at x 352, rule from x 56.
const styles = StyleSheet.create({
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    flex: 1,
    marginLeft: 14,
    marginRight: 12,
    color: ACCOUNT_COLORS.ink,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '600',
  },
  divider: {
    position: 'absolute',
    left: 56,
    right: 20,
    bottom: 0,
    height: 1,
    backgroundColor: ACCOUNT_COLORS.divider,
  },
});
