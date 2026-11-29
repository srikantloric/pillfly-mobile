import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  Easing,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Path, Rect } from 'react-native-svg';
import { Clock, Pencil, RotateCw, ShieldCheck, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text, TextInput } from '@/components/ui/Text';

import { useAuth } from '../hooks/useAuth';
import { useKeyboardTop } from '../hooks/useKeyboardTop';
import { usePressed } from '../hooks/usePressed';
import {
  LOGIN_COLORS,
  LOGIN_ERROR_RING,
  LOGIN_FOCUS_RING,
  LOGIN_ICON_TINT,
  OTP_LENGTH,
  OTP_RESEND_SECONDS,
} from '../loginDesign';
import { formatMobileForDisplay } from '../utils/phoneValidation';
import { AuthGradientButton } from './AuthGradientButton';

const OPEN_MS = 280;
const CLOSE_MS = 220;
// Far enough to hide the sheet before it has been measured.
const DEFAULT_SHEET_HEIGHT = 720;

type Props = {
  visible: boolean;
  mobile: string;
  onClose: () => void;
  /** "Edit": go back to the number field. */
  onEditNumber: () => void;
};

/** Phone with "…" on its screen (Penpot "icon / phoneOtp"). */
function PhoneCodeIcon() {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      <Rect
        x={5}
        y={2}
        width={14}
        height={20}
        rx={2.3}
        stroke={LOGIN_COLORS.brandBlue}
        strokeWidth={1.75}
      />
      <Path
        d="M12 18h.01M9 9.5h.01M12 9.5h.01M15 9.5h.01"
        stroke={LOGIN_COLORS.brandBlue}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Seconds left until `seconds` after the latest `runKey` change; holds while inactive. */
function useCountdown(seconds: number, runKey: number, active: boolean): number {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (!active) {
      return undefined;
    }
    const endsAt = Date.now() + seconds * 1000;
    setLeft(seconds);
    const id = setInterval(() => {
      const next = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setLeft(next);
      if (next === 0) {
        clearInterval(id);
      }
    }, 250);
    return () => clearInterval(id);
  }, [active, runKey, seconds]);

  return left;
}

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** Blinking bar in the box the next digit goes into. */
function Caret() {
  const blink = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(blink, { toValue: 0, duration: 80, delay: 450, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1, duration: 80, delay: 450, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [blink]);

  return <Animated.View style={[styles.caret, { opacity: blink }]} />;
}

/**
 * Penpot "00 – Login · OTP": sheet over a dark scrim asking for the 6-digit code. Drawn
 * inside the login screen rather than as a Modal so the keyboard maths match the screen.
 * Typing the sixth digit verifies straight away; "Verify & Continue" retries.
 */
export function OtpBottomSheet({ visible, mobile, onClose, onEditNumber }: Props) {
  const insets = useSafeAreaInsets();
  const { isSubmitting, authError, verifyOtp, resendOtp, clearAuthError } = useAuth();

  const [mounted, setMounted] = useState(visible);
  const [otp, setOtp] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const [resendKey, setResendKey] = useState(0);
  const [closePressed, closePress] = usePressed();
  const [editPressed, editPress] = usePressed();
  const [resendPressed, resendPress] = usePressed();
  const [sheetHeight, setSheetHeight] = useState(DEFAULT_SHEET_HEIGHT);

  const containerHeightRef = useRef(0);
  const keyboardTopRef = useRef<number | null>(null);
  const inputRef = useRef<TextInput>(null);
  const progress = useRef(new Animated.Value(0)).current;
  const keyboardLift = useRef(new Animated.Value(0)).current;

  const secondsLeft = useCountdown(OTP_RESEND_SECONDS, resendKey, visible);
  const error = localError ?? authError;

  useEffect(() => {
    if (!visible) {
      return;
    }
    setMounted(true);
    setOtp('');
    setLocalError(null);
    setResendKey(key => key + 1);
    Animated.timing(progress, {
      toValue: 1,
      duration: OPEN_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        inputRef.current?.focus();
      }
    });
  }, [progress, visible]);

  useEffect(() => {
    if (visible || !mounted) {
      return;
    }
    inputRef.current?.blur();
    Animated.timing(progress, {
      toValue: 0,
      duration: CLOSE_MS,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setMounted(false);
      }
    });
  }, [mounted, progress, visible]);

  // Re-run when the keyboard moves and once the container has been measured: the
  // keyboard can report in before the first layout.
  const applyKeyboardLift = useCallback(
    (duration: number) => {
      const containerHeight = containerHeightRef.current;
      const keyboardTop = keyboardTopRef.current;
      // The sheet's bottom padding already clears the navigation bar, which the keyboard covers.
      const lift =
        keyboardTop === null || !containerHeight
          ? 0
          : Math.max(0, containerHeight - keyboardTop - insets.bottom);
      Animated.timing(keyboardLift, {
        toValue: -lift,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    },
    [insets.bottom, keyboardLift],
  );

  useKeyboardTop((keyboardTop, duration) => {
    keyboardTopRef.current = keyboardTop;
    applyKeyboardLift(duration);
  }, mounted);

  // After Back hides the keyboard on Android the input stays focused, and focus() on a
  // focused input does nothing; blur first so the keyboard comes back.
  const showKeyboard = useCallback(() => {
    const input = inputRef.current;
    if (!input) {
      return;
    }
    if (input.isFocused() && !Keyboard.isVisible()) {
      input.blur();
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      input.focus();
    }
  }, []);

  const handleClose = useCallback(() => {
    if (isSubmitting) {
      return;
    }
    clearAuthError();
    onClose();
  }, [clearAuthError, isSubmitting, onClose]);

  const handleEdit = useCallback(() => {
    if (isSubmitting) {
      return;
    }
    onEditNumber();
  }, [isSubmitting, onEditNumber]);

  useEffect(() => {
    if (!visible) {
      return undefined;
    }
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleClose();
      return true;
    });
    return () => subscription.remove();
  }, [handleClose, visible]);

  const verify = useCallback(
    async (code: string) => {
      try {
        await verifyOtp(code);
        // Signed in: the app switches to the home screen.
      } catch {
        setOtp('');
        showKeyboard();
      }
    },
    [showKeyboard, verifyOtp],
  );

  const handleChangeOtp = useCallback(
    (value: string) => {
      const next = value.replace(/\D/g, '').slice(0, OTP_LENGTH);
      setOtp(next);
      setLocalError(null);
      if (authError) {
        clearAuthError();
      }
      if (next.length === OTP_LENGTH && !isSubmitting) {
        verify(next);
      }
    },
    [authError, clearAuthError, isSubmitting, verify],
  );

  const handleVerifyPress = useCallback(() => {
    if (otp.length < OTP_LENGTH) {
      setLocalError('Enter the 6-digit code');
      showKeyboard();
      return;
    }
    verify(otp);
  }, [otp, showKeyboard, verify]);

  const handleResend = useCallback(async () => {
    setOtp('');
    setLocalError(null);
    try {
      await resendOtp();
      setResendKey(key => key + 1);
    } catch {
      // authError is shown under the boxes
    }
    showKeyboard();
  }, [resendOtp, showKeyboard]);

  const sheetTransform = useMemo(
    () => [
      {
        translateY: Animated.add(
          progress.interpolate({ inputRange: [0, 1], outputRange: [sheetHeight + 24, 0] }),
          keyboardLift,
        ),
      },
    ],
    [keyboardLift, progress, sheetHeight],
  );

  if (!mounted) {
    return null;
  }

  const activeIndex = Math.min(otp.length, OTP_LENGTH - 1);

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={visible ? 'auto' : 'none'}
      accessibilityViewIsModal
      onLayout={event => {
        containerHeightRef.current = event.nativeEvent.layout.height;
        applyKeyboardLift(0);
      }}
    >
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, { opacity: progress }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
        />
      </Animated.View>

      <Animated.View
        onLayout={event => setSheetHeight(event.nativeEvent.layout.height)}
        style={[
          styles.sheet,
          { paddingBottom: Math.max(insets.bottom, 12) + 16, transform: sheetTransform },
        ]}
      >
        <View style={styles.grabber} />

        <View style={styles.headerRow}>
          <LinearGradient
            colors={LOGIN_ICON_TINT}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={styles.icon}
          >
            <PhoneCodeIcon />
          </LinearGradient>
          <Pressable
            onPress={handleClose}
            {...closePress}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Close"
            style={[styles.close, closePressed && styles.closePressed]}
          >
            <X size={16} color={LOGIN_COLORS.muted} strokeWidth={2.2} />
          </Pressable>
        </View>

        <View style={styles.body}>
          <Text style={styles.title} accessibilityRole="header">
            Verify your number
          </Text>
          <Text style={styles.subtitle}>Enter the 6-digit code we sent to</Text>
          <View style={styles.numberRow}>
            <Text style={styles.number}>{formatMobileForDisplay(mobile)}</Text>
            <Pressable
              onPress={handleEdit}
              {...editPress}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Edit mobile number"
              style={[styles.edit, editPressed && styles.editPressed]}
            >
              <Pencil size={11} color={LOGIN_COLORS.teal} strokeWidth={2.4} />
              <Text style={styles.editLabel}>Edit</Text>
            </Pressable>
          </View>
        </View>

        <Pressable onPress={showKeyboard} accessible={false} style={styles.boxes}>
          {Array.from({ length: OTP_LENGTH }, (_, index) => {
            const digit = otp[index] ?? '';
            const active = focused && index === activeIndex;
            return (
              <View
                key={index}
                style={[
                  styles.box,
                  active && styles.boxActive,
                  error ? styles.boxError : null,
                  active && { boxShadow: error ? LOGIN_ERROR_RING : LOGIN_FOCUS_RING },
                ]}
              >
                {digit ? (
                  <Text style={styles.digit}>{digit}</Text>
                ) : active ? (
                  <Caret />
                ) : null}
              </View>
            );
          })}

          <TextInput
            ref={inputRef}
            value={otp}
            onChangeText={handleChangeOtp}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
            maxLength={OTP_LENGTH}
            editable={!isSubmitting}
            caretHidden
            accessibilityLabel="6-digit code"
            style={styles.hiddenInput}
          />
        </Pressable>

        {error ? (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}

        <View style={styles.resendRow}>
          {secondsLeft > 0 ? (
            <>
              <Clock size={14} color={LOGIN_COLORS.muted} strokeWidth={2.2} />
              <Text style={styles.resendText}>
                Resend OTP in <Text style={styles.resendStrong}>{formatClock(secondsLeft)}</Text>
              </Text>
            </>
          ) : (
            <Pressable
              onPress={handleResend}
              {...resendPress}
              disabled={isSubmitting}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Resend OTP"
              style={[styles.resendButton, resendPressed && styles.resendPressed]}
            >
              <RotateCw size={14} color={LOGIN_COLORS.brandBlue} strokeWidth={2.2} />
              <Text style={styles.resendText}>
                Didn't get it? <Text style={styles.resendStrong}>Resend OTP</Text>
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.cta}>
          <AuthGradientButton label="Verify & Continue" onPress={handleVerifyPress} busy={isSubmitting} />
        </View>

        <View style={styles.secureNote}>
          <ShieldCheck size={14} color={LOGIN_COLORS.brandTeal} strokeWidth={2.2} />
          <Text style={styles.secureText}>Your number is safe with us. We never share it.</Text>
        </View>
      </Animated.View>
    </View>
  );
}

// Design (390 wide, sheet from y 396): grabber 10, icon 28, title 96, OTP boxes 192,
// resend 268, button 310, note 386.
const styles = StyleSheet.create({
  scrim: {
    backgroundColor: LOGIN_COLORS.scrim,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: LOGIN_COLORS.white,
    boxShadow: '0px -8px 28px rgba(11, 36, 66, 0.18)',
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    marginTop: 10,
    borderRadius: 3,
    backgroundColor: LOGIN_COLORS.divider,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: 13,
    paddingHorizontal: 24,
  },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  close: {
    width: 32,
    height: 32,
    marginTop: -4,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: LOGIN_COLORS.closeFill,
  },
  closePressed: {
    backgroundColor: LOGIN_COLORS.divider,
  },
  body: {
    marginTop: 16,
    paddingHorizontal: 24,
  },
  title: {
    color: LOGIN_COLORS.ink,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 5,
    color: LOGIN_COLORS.muted,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '500',
  },
  numberRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  number: {
    marginRight: 10,
    color: LOGIN_COLORS.ink,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '700',
  },
  edit: {
    height: 22,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
    paddingRight: 10,
    borderRadius: 11,
    backgroundColor: LOGIN_COLORS.mint,
  },
  editPressed: {
    backgroundColor: '#CDE9E2',
  },
  editLabel: {
    marginLeft: 4,
    color: LOGIN_COLORS.teal,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
  },
  boxes: {
    marginTop: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    gap: 10,
  },
  box: {
    flex: 1,
    maxWidth: 58,
    height: 58,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: LOGIN_COLORS.fieldBorder,
    backgroundColor: LOGIN_COLORS.otpBox,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: {
    borderWidth: 2,
    borderColor: LOGIN_COLORS.teal,
    backgroundColor: LOGIN_COLORS.white,
  },
  boxError: {
    borderColor: LOGIN_COLORS.error,
  },
  digit: {
    color: LOGIN_COLORS.ink,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '800',
  },
  caret: {
    width: 2,
    height: 24,
    borderRadius: 1,
    backgroundColor: LOGIN_COLORS.brandBlue,
  },
  // Receives the typing; the boxes show it. Tiny so its own text never shows through.
  hiddenInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 1,
    height: 1,
    opacity: 0,
    color: 'transparent',
  },
  error: {
    marginTop: 12,
    paddingHorizontal: 24,
    color: LOGIN_COLORS.error,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '600',
  },
  resendRow: {
    marginTop: 18,
    minHeight: 20,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resendPressed: {
    opacity: 0.6,
  },
  resendText: {
    color: LOGIN_COLORS.muted,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '500',
  },
  resendStrong: {
    color: LOGIN_COLORS.brandBlue,
    fontWeight: '700',
  },
  cta: {
    marginTop: 22,
    paddingHorizontal: 24,
  },
  secureNote: {
    marginTop: 20,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  secureText: {
    flexShrink: 1,
    color: LOGIN_COLORS.muted,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '500',
  },
});
