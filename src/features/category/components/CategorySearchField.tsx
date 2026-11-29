import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Camera, Search } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

type Props = {
  onPressSearch: () => void;
  /** Camera: upload a prescription. */
  onPressCamera: () => void;
};

/** Penpot "Search Field" (white, on the gradient header): opens search; the camera uploads a prescription. */
export function CategorySearchField({ onPressSearch, onPressCamera }: Props) {
  return (
    <View style={styles.field}>
      <Pressable
        onPress={onPressSearch}
        accessibilityRole="search"
        accessibilityLabel="Search categories or medicines"
        className="active:opacity-70"
        style={styles.search}
      >
        <Search size={20} color="#6E7F8D" strokeWidth={2.2} />
        <Text style={styles.placeholder} numberOfLines={1}>
          Search categories or medicines
        </Text>
      </Pressable>
      <View style={styles.divider} />
      <Pressable
        onPress={onPressCamera}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Upload a prescription"
        className="active:opacity-60"
        style={styles.camera}
      >
        <Camera size={20} color="#215597" strokeWidth={2} />
      </Pressable>
    </View>
  );
}

// Design (350 × 48): search icon at 14, text at 44, divider at 302, camera at 316.
const styles = StyleSheet.create({
  field: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
  },
  search: {
    flex: 1,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 12,
  },
  placeholder: {
    flex: 1,
    marginLeft: 10,
    color: '#8C9AA6',
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '500',
  },
  divider: {
    width: 1,
    height: 22,
    backgroundColor: '#DCE5EA',
  },
  camera: {
    height: '100%',
    paddingLeft: 13,
    paddingRight: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
