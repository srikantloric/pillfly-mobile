/* eslint-disable no-restricted-imports -- the one module allowed to use React Native's Text/TextInput directly */
import React, { forwardRef } from 'react';
import {
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  type TextInputProps,
  type TextProps,
} from 'react-native';

import { APP_FONT_FAMILY } from '@/theme/typography';

/**
 * Drop-in replacements for React Native's Text and TextInput that apply the app font.
 * Same props and refs; `className`, `style` and font weights work as before.
 * Import these instead of the react-native versions (enforced by ESLint).
 */
export const Text = forwardRef<RNText, TextProps>(function Text({ style, ...props }, ref) {
  return <RNText ref={ref} {...props} style={[styles.appFont, style]} />;
});
export type Text = RNText;

export const TextInput = forwardRef<RNTextInput, TextInputProps>(function TextInput(
  { style, ...props },
  ref,
) {
  return <RNTextInput ref={ref} {...props} style={[styles.appFont, style]} />;
});
export type TextInput = RNTextInput;

const styles = StyleSheet.create({
  appFont: { fontFamily: APP_FONT_FAMILY },
});
