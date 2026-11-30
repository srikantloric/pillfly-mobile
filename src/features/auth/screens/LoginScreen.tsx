import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CircleAlert, Lock, Rocket } from 'lucide-react-native';

import { showDialog } from '@/components/feedback';
import { useStatusBarStyle } from '@/components/header/useStatusBarStyle';
import { Text, type TextInput } from '@/components/ui/Text';
import { HelpContactSheet } from '@/features/profile/components';
import type { AuthStackParamList } from '@/types/navigation.types';

import { AuthGradientButton } from '../components/AuthGradientButton';
import { LoginBackdrop } from '../components/LoginBackdrop';
import { LoginTopBar } from '../components/LoginTopBar';
import { LoginTrustStrip } from '../components/LoginTrustStrip';
import { OtpBottomSheet } from '../components/OtpBottomSheet';
import { PhoneNumberField } from '../components/PhoneNumberField';
import { useAuth } from '../hooks/useAuth';
import { useKeyboardTop } from '../hooks/useKeyboardTop';
import { LOGIN_ART, LOGIN_COLORS, LOGIN_DESIGN } from '../loginDesign';

// Space kept between the "Get OTP" button and the keyboard.
const KEYBOARD_GAP = 16;
// On short screens the form may start as high as this (design units), keeping the
// winged kit's top half in view; the kit moves up with it by at most MAX_KIT_LIFT.
const MIN_FORM_TOP = 150;
const MAX_KIT_LIFT = 30;
// Minimum gap above the terms line; it grows to pin the line to the bottom.
const LEGAL_GAP = 16;
// Lets the OTP sheet slide away before the number field takes the keyboard.
const EDIT_FOCUS_DELAY_MS = 260;

type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'LoginScreen'>;

// Browsing without an account needs a guest mode the app doesn't have yet.
function showSkipComingSoon() {
  Keyboard.dismiss();
  showDialog({
    tone: 'info',
    icon: Rocket,
    title: 'Coming soon',
    message:
      "Browsing without an account isn't ready yet. Log in with your mobile number to continue.",
  });
}

/**
 * Penpot "00 – Login": brand sky with the winged kit, then a white form on the clouds.
 * When the keyboard opens, the clouds and form rise over the kit so "Get OTP" stays
 * in view. The 6-digit code is asked for in `OtpBottomSheet`.
 */
function LoginScreen(_props: LoginScreenProps) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  useStatusBarStyle('light-content');
  const { sendOtp, isSubmitting, authError, clearAuthError, otpChallenge } = useAuth();

  const [digits, setDigits] = useState('');
  const [otpVisible, setOtpVisible] = useState(false);
  const [helpVisible, setHelpVisible] = useState(false);
  const [screenHeight, setScreenHeight] = useState(0);
  const [formHeight, setFormHeight] = useState(0);
  const [legalHeight, setLegalHeight] = useState(0);

  const phoneRef = useRef<TextInput>(null);
  const editFocusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lift = useRef(new Animated.Value(0)).current;
  // Where "Get OTP" sits inside the scrolling form, for the keyboard lift.
  const layout = useRef({ formSectionY: 0, ctaY: 0, ctaHeight: 0, scrollY: 0 });

  const scale = width / LOGIN_DESIGN.width;
  const shift = insets.top - LOGIN_DESIGN.statusBarHeight * scale;
  const { clouds } = LOGIN_ART;
  const designFormTop = clouds.y * scale + shift;
  const minFormTop = MIN_FORM_TOP * scale + shift;
  const measured = screenHeight > 0 && formHeight > 0 && legalHeight > 0;
  const formTop = measured
    ? Math.max(
        minFormTop,
        Math.min(designFormTop, screenHeight - (formHeight + LEGAL_GAP + legalHeight)),
      )
    : designFormTop;
  const kitLift = Math.min(MAX_KIT_LIFT * scale, designFormTop - formTop);

  const phoneError = otpVisible ? null : authError;

  useEffect(
    () => () => {
      if (editFocusTimer.current) {
        clearTimeout(editFocusTimer.current);
      }
    },
    [],
  );

  const animateLift = useCallback(
    (to: number, duration: number) => {
      Animated.timing(lift, {
        toValue: -to,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    },
    [lift],
  );

  useKeyboardTop((keyboardTop, duration) => {
    if (keyboardTop === null) {
      animateLift(0, duration);
      return;
    }
    const { formSectionY, ctaY, ctaHeight, scrollY } = layout.current;
    const ctaBottom = formTop + formSectionY + ctaY + ctaHeight - scrollY;
    animateLift(Math.max(0, ctaBottom + KEYBOARD_GAP - keyboardTop), duration);
  }, !otpVisible);

  const handlePhoneChange = useCallback(
    (next: string) => {
      setDigits(next);
      if (authError) {
        clearAuthError();
      }
    },
    [authError, clearAuthError],
  );

  const handleGetOtp = useCallback(async () => {
    if (isSubmitting) {
      return;
    }
    Keyboard.dismiss();
    try {
      await sendOtp(digits);
      animateLift(0, 200);
      setOtpVisible(true);
    } catch {
      // authError is shown under the field
    }
  }, [animateLift, digits, isSubmitting, sendOtp]);

  const handleCloseOtp = useCallback(() => setOtpVisible(false), []);

  const handleEditNumber = useCallback(() => {
    clearAuthError();
    setOtpVisible(false);
    editFocusTimer.current = setTimeout(() => phoneRef.current?.focus(), EDIT_FOCUS_DELAY_MS);
  }, [clearAuthError]);

  return (
    <View
      style={styles.screen}
      onLayout={event => setScreenHeight(event.nativeEvent.layout.height)}
    >
      <View
        style={StyleSheet.absoluteFill}
        accessibilityElementsHidden={otpVisible}
        importantForAccessibility={otpVisible ? 'no-hide-descendants' : 'auto'}
      >
        <LoginBackdrop width={width} topInset={insets.top} kitLift={kitLift} />
        {/* Tapping the sky closes the keyboard. */}
        <Pressable style={StyleSheet.absoluteFill} onPress={Keyboard.dismiss} accessible={false} />
        <LoginTopBar
          top={insets.top + 12}
          onPressHelp={() => setHelpVisible(true)}
          onPressSkip={showSkipComingSoon}
        />

        <Animated.View style={[styles.sheet, { top: formTop, transform: [{ translateY: lift }] }]}>
          <ScrollView
            bounces={false}
            overScrollMode="never"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={event => {
              layout.current.scrollY = event.nativeEvent.contentOffset.y;
            }}
            contentContainerStyle={styles.sheetContent}
          >
            <View onLayout={event => setFormHeight(event.nativeEvent.layout.height)}>
              <Image
                source={clouds.image}
                resizeMode="stretch"
                style={{ width, height: clouds.height * scale }}
                accessible={false}
              />
              <View
                style={[styles.form, { marginTop: -clouds.formOverlap * scale }]}
                onLayout={event => {
                  layout.current.formSectionY = event.nativeEvent.layout.y;
                }}
              >
                <Text style={styles.title} accessibilityRole="header">
                  Login or Sign up
                </Text>
                <Text style={styles.subtitle}>Genuine medicines, delivered in 30 minutes</Text>

                <View style={styles.field}>
                  <PhoneNumberField
                    ref={phoneRef}
                    digits={digits}
                    onChangeDigits={handlePhoneChange}
                    onSubmit={handleGetOtp}
                    invalid={Boolean(phoneError)}
                    editable={!isSubmitting}
                  />
                </View>

                {phoneError ? (
                  <View style={styles.hint}>
                    <CircleAlert size={13} color={LOGIN_COLORS.error} strokeWidth={2.2} />
                    <Text
                      style={[styles.hintText, styles.hintError]}
                      accessibilityLiveRegion="polite"
                    >
                      {phoneError}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.hint}>
                    <Lock size={13} color={LOGIN_COLORS.muted} strokeWidth={2.2} />
                    <Text style={styles.hintText}>We'll send a 6-digit OTP by SMS to verify</Text>
                  </View>
                )}

                <View
                  style={styles.cta}
                  onLayout={event => {
                    layout.current.ctaY = event.nativeEvent.layout.y;
                    layout.current.ctaHeight = event.nativeEvent.layout.height;
                  }}
                >
                  <AuthGradientButton
                    label="Get OTP"
                    onPress={handleGetOtp}
                    busy={isSubmitting && !otpVisible}
                  />
                </View>

                <View style={styles.trust}>
                  <LoginTrustStrip />
                </View>
              </View>
            </View>

            <View style={styles.legalGap} />
            <View
              style={[styles.legal, { paddingBottom: Math.max(insets.bottom, 12) + 14 }]}
              onLayout={event => setLegalHeight(event.nativeEvent.layout.height)}
            >
              <Text style={styles.legalText}>
                {/* Non-breaking spaces keep each link on one line. */}
                By continuing, you agree to our{' '}
                <Text style={styles.legalLink}>{'Terms\u00A0of\u00A0Service'}</Text> and{' '}
                <Text style={styles.legalLink}>{'Privacy\u00A0Policy'}</Text>
              </Text>
            </View>
          </ScrollView>
        </Animated.View>
      </View>

      <OtpBottomSheet
        visible={otpVisible}
        mobile={otpChallenge?.mobile ?? digits}
        onClose={handleCloseOtp}
        onEditNumber={handleEditNumber}
      />
      <HelpContactSheet visible={helpVisible} onClose={() => setHelpVisible(false)} />
    </View>
  );
}

// Design (390 × 844): title 404, field label 488, field 496, hint 566, button 598,
// trust strip 676, terms 782.
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: LOGIN_COLORS.white,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheetContent: {
    flexGrow: 1,
  },
  form: {
    paddingHorizontal: 24,
    backgroundColor: LOGIN_COLORS.white,
  },
  title: {
    color: LOGIN_COLORS.ink,
    fontSize: 24,
    lineHeight: 29,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 7,
    color: LOGIN_COLORS.muted,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  field: {
    marginTop: 27,
  },
  hint: {
    marginTop: 12,
    minHeight: 18,
    paddingLeft: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hintText: {
    flexShrink: 1,
    color: LOGIN_COLORS.muted,
    fontSize: 12.5,
    lineHeight: 15,
    fontWeight: '500',
  },
  hintError: {
    color: LOGIN_COLORS.error,
    fontWeight: '600',
  },
  cta: {
    marginTop: 14,
  },
  trust: {
    marginTop: 22,
  },
  legalGap: {
    flexGrow: 1,
    minHeight: LEGAL_GAP,
    backgroundColor: LOGIN_COLORS.white,
  },
  legal: {
    paddingHorizontal: 50,
    alignItems: 'center',
    backgroundColor: LOGIN_COLORS.white,
  },
  legalText: {
    color: LOGIN_COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
    textAlign: 'center',
  },
  legalLink: {
    color: LOGIN_COLORS.brandBlue,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});

export default LoginScreen;
