import React, { forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { Text, TextInput } from '@/components/ui/Text';
import { colors } from '@/theme';

type Props = Omit<TextInputProps, 'style' | 'placeholder'> & {
  label: string;
  required?: boolean;
  error?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Penpot "Field · House / Floor / Landmark": a 56-tall outlined box whose label sits inside
 * as a placeholder, then moves up (navy while focused) once there's text or focus.
 */
export const OutlinedField = forwardRef<TextInput, Props>(function OutlinedField(
  { label, required = false, error, style, value, onFocus, onBlur, ...input },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const inputRef = React.useRef<TextInput | null>(null);
  const raised = focused || Boolean(value);
  const labelText = required ? `${label} *` : label;

  return (
    <View style={style}>
      <Pressable
        onPress={() => inputRef.current?.focus()}
        style={[
          styles.box,
          focused && styles.boxFocused,
          error ? styles.boxError : null,
        ]}
      >
        {raised ? (
          <Text
            style={[styles.label, focused && styles.labelFocused, error ? styles.labelError : null]}
            numberOfLines={1}
          >
            {labelText}
          </Text>
        ) : null}
        <TextInput
          ref={node => {
            inputRef.current = node;
            if (typeof ref === 'function') {
              ref(node);
            } else if (ref) {
              ref.current = node;
            }
          }}
          {...input}
          value={value}
          placeholder={raised ? undefined : labelText}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={labelText}
          onFocus={event => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={event => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, !raised && styles.inputPlaceholder]}
        />
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
});

// Design: 56 tall, radius 16, label 11/600 at y 8, value 15/600 at y 26.
const styles = StyleSheet.create({
  box: {
    minHeight: 56,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  boxFocused: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    paddingHorizontal: 13.5,
  },
  boxError: {
    borderColor: colors.danger,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
  labelFocused: {
    color: colors.primary,
  },
  labelError: {
    color: colors.danger,
  },
  input: {
    marginTop: 2,
    paddingVertical: 0,
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  inputPlaceholder: {
    marginTop: 0,
    fontSize: 14,
    fontWeight: '500',
  },
  error: {
    marginTop: 4,
    marginLeft: 4,
    color: colors.textDanger,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
});
