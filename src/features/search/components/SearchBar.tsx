import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ArrowLeft, Camera, Search, X } from 'lucide-react-native';

import { HEADER_HIT_SLOP } from '@/components/header/appHeader.constants';
import { Text, TextInput } from '@/components/ui/Text';

import { SEARCH_COLORS } from '../searchTheme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onBack: () => void;
  onClear?: () => void;
  onSubmit?: () => void;
  onPressCamera?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
};

/**
 * Penpot "06 – Search" top bar: round back button, then a bordered field with the search
 * icon, the query, a clear button while typing, and the prescription camera.
 */
export function SearchBar({
  value,
  onChangeText,
  onBack,
  onClear,
  onSubmit,
  onPressCamera,
  placeholder = 'Search for medicines',
  autoFocus = false,
}: Props) {
  const showClear = value.length > 0 && onClear != null;
  const isEmpty = value.length === 0;

  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={HEADER_HIT_SLOP}
        onPress={onBack}
        className="active:opacity-60"
        style={styles.back}
      >
        <ArrowLeft size={20} color={SEARCH_COLORS.ink} strokeWidth={2.2} />
      </Pressable>

      <View style={styles.field}>
        <Search size={20} color={SEARCH_COLORS.muted} strokeWidth={2.2} />
        <View style={styles.inputWrap}>
          {/* Android TextInput hints can first-layout as "..." on narrow screens;
              Text + numberOfLines ellipsizes correctly from the first paint. */}
          {isEmpty ? (
            <Text
              pointerEvents="none"
              numberOfLines={1}
              style={styles.placeholder}
            >
              {placeholder}
            </Text>
          ) : null}
          <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder=""
            returnKeyType="search"
            onSubmitEditing={onSubmit}
            autoCorrect={false}
            autoCapitalize="none"
            autoFocus={autoFocus}
            cursorColor={SEARCH_COLORS.blue}
            selectionColor="rgba(33, 85, 151, 0.25)"
            accessibilityLabel={placeholder}
            style={styles.input}
          />
        </View>
        {showClear ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            hitSlop={HEADER_HIT_SLOP}
            onPress={onClear}
            className="active:opacity-60"
            style={styles.clear}
          >
            <X size={18} color={SEARCH_COLORS.muted} strokeWidth={2.2} />
          </Pressable>
        ) : null}
        <View style={styles.divider} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Take a photo of your prescription"
          hitSlop={HEADER_HIT_SLOP}
          onPress={onPressCamera}
          disabled={!onPressCamera}
          className="active:opacity-60"
          style={styles.camera}
        >
          <Camera size={20} color={SEARCH_COLORS.blue} strokeWidth={2} />
        </Pressable>
      </View>
    </View>
  );
}

// Design (390 wide, status bar 44): back 40 at 10,61; field 56–370 × 46 at y 58.
const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 14,
    paddingBottom: 8,
    paddingLeft: 10,
    paddingRight: 20,
    backgroundColor: SEARCH_COLORS.page,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: {
    flex: 1,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: SEARCH_COLORS.fieldBorder,
    backgroundColor: SEARCH_COLORS.page,
  },
  inputWrap: {
    flex: 1,
    minWidth: 0,
    marginLeft: 10,
    justifyContent: 'center',
  },
  placeholder: {
    position: 'absolute',
    left: 0,
    right: 0,
    color: SEARCH_COLORS.placeholder,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '500',
  },
  input: {
    padding: 0,
    color: SEARCH_COLORS.ink,
    fontSize: 14,
    fontWeight: '500',
  },
  clear: {
    paddingHorizontal: 6,
  },
  divider: {
    width: 1,
    height: 22,
    marginLeft: 4,
    backgroundColor: SEARCH_COLORS.divider,
  },
  camera: {
    height: '100%',
    paddingLeft: 10,
    paddingRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
