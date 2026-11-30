import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronRight, FilePlus } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

/** Penpot "Prescription Row": "Attach a prescription" with an Upload link. */
export function AttachPrescriptionRow({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Attach a prescription. Only needed for Rx medicines."
      onPress={onPress}
      className="active:opacity-80"
      style={styles.row}
    >
      <View style={styles.icon}>
        <FilePlus size={20} color={colors.primary} strokeWidth={2} absoluteStrokeWidth />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>Attach a prescription</Text>
        <Text style={styles.sub}>Only needed for Rx medicines</Text>
      </View>
      <View style={styles.link}>
        <Text style={styles.linkText}>Upload</Text>
        <ChevronRight size={14} color={colors.primary} strokeWidth={2.6} absoluteStrokeWidth />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingLeft: 13,
    paddingRight: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryTint,
  },
  copy: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 17,
    fontWeight: '700',
  },
  sub: {
    marginTop: 3,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '500',
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  linkText: {
    color: colors.primary,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
});
