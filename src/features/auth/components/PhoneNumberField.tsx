import React, { forwardRef, useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronDown, Smartphone } from 'lucide-react-native';

import { showDialog } from '@/components/feedback';
import { Text, TextInput } from '@/components/ui/Text';

import {
  LOGIN_COLORS,
  LOGIN_ERROR_RING,
  LOGIN_FOCUS_RING,
} from '../loginDesign';
import { formatMobileForInput, mobileDigitsFromInput } from '../utils/phoneValidation';

type Props = {
  /** The 10 (or fewer) digits typed so far. */
  digits: string;
  onChangeDigits: (digits: string) => void;
  onSubmit: () => void;
  invalid?: boolean;
  editable?: boolean;
};

/** Indian tricolour, drawn rather than shipped as an image ("Flag · IN"). */
function IndiaFlag() {
  return (
    <View style={styles.flag}>
      <View style={[styles.flagBand, styles.flagSaffron]} />
      <View style={styles.flagBand}>
        <View style={styles.chakra} />
      </View>
      <View style={[styles.flagBand, styles.flagGreen]} />
    </View>
  );
}

function showCountryInfo() {
  showDialog({
    tone: 'info',
    icon: Smartphone,
    title: 'Indian numbers only',
    message: 'Pillfly works with Indian (+91) mobile numbers for now.',
  });
}

/**
 * Penpot "Phone Input": outlined box with a notched "Mobile number" label, the +91
 * country block and the number, grouped 5 + 5 as it's typed.
 */
export const PhoneNumberField = forwardRef<TextInput, Props>(function PhoneNumberField(
  { digits, onChangeDigits, onSubmit, invalid = false, editable = true },
  ref,
) {
  const [focused, setFocused] = useState(false);

  const handleChangeText = useCallback(
    (text: string) => onChangeDigits(mobileDigitsFromInput(text, digits)),
    [digits, onChangeDigits],
  );

  const accent = invalid ? LOGIN_COLORS.error : focused ? LOGIN_COLORS.teal : null;

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.box,
          accent
            ? { borderColor: accent, boxShadow: invalid ? LOGIN_ERROR_RING : LOGIN_FOCUS_RING }
            : null,
        ]}
      >
        <Pressable
          onPress={showCountryInfo}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel="Country code +91, India"
          style={styles.country}
        >
          <IndiaFlag />
          <Text style={styles.code}>+91</Text>
          <ChevronDown size={14} color={LOGIN_COLORS.muted} strokeWidth={2.4} />
        </Pressable>
        <View style={styles.divider} />
        <TextInput
          ref={ref}
          value={formatMobileForInput(digits)}
          onChangeText={handleChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={onSubmit}
          editable={editable}
          placeholder="Enter mobile number"
          placeholderTextColor={LOGIN_COLORS.placeholder}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel-national"
          returnKeyType="done"
          cursorColor={LOGIN_COLORS.brandBlue}
          selectionColor="rgba(33, 85, 151, 0.25)"
          accessibilityLabel="Mobile number"
          style={styles.input}
        />
      </View>

      {/* Sits on the border; its white background cuts the notch. */}
      <View pointerEvents="none" style={styles.labelNotch}>
        <Text
          style={[
            styles.label,
            { color: invalid ? LOGIN_COLORS.error : focused ? LOGIN_COLORS.teal : LOGIN_COLORS.muted },
          ]}
        >
          Mobile number
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    paddingTop: 8,
  },
  box: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: LOGIN_COLORS.fieldBorder,
    backgroundColor: LOGIN_COLORS.white,
  },
  country: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
  },
  flag: {
    width: 22,
    height: 16,
    borderRadius: 3,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0, 0, 0, 0.12)',
    backgroundColor: LOGIN_COLORS.white,
  },
  flagBand: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagSaffron: {
    backgroundColor: '#FF9933',
  },
  flagGreen: {
    backgroundColor: '#138808',
  },
  chakra: {
    width: 4.4,
    height: 4.4,
    borderRadius: 2.2,
    borderWidth: 0.8,
    borderColor: '#0A3A8C',
  },
  code: {
    marginLeft: 8,
    marginRight: 6,
    color: LOGIN_COLORS.ink,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 26,
    marginLeft: 10,
    marginRight: 13,
    backgroundColor: LOGIN_COLORS.divider,
  },
  input: {
    flex: 1,
    height: '100%',
    paddingVertical: 0,
    color: LOGIN_COLORS.ink,
    fontSize: 16,
    fontWeight: '500',
  },
  labelNotch: {
    position: 'absolute',
    top: 0,
    left: 12,
    paddingHorizontal: 4,
    backgroundColor: LOGIN_COLORS.white,
  },
  label: {
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
  },
});
