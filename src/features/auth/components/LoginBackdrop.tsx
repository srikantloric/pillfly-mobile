import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';

import { useAmbientMotion } from '@/features/home/brand/useAmbientMotion';

import { LOGIN_ART, LOGIN_DESIGN, LOGIN_GRADIENT, SPARKLE_PATH } from '../loginDesign';

type Props = {
  width: number;
  /** Device status bar height; the design assumes 44. */
  topInset: number;
  /** Moves the winged kit up on short screens, where the form starts higher. */
  kitLift?: number;
};

// The kit bobs gently, like it's hovering; sparkles twinkle out of step with each other.
const KIT_FLOAT = { distance: 5, duration: 3200 };
const TWINKLE_DURATIONS = [1900, 2300, 2100, 2600, 1700];

/** 0 → 1 → 0 forever on a sine ease, after `delay`. Rests at 0 when `animate` is off. */
function useLoop(animate: boolean, duration: number, delay = 0) {
  const value = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animate) {
      value.setValue(0);
      return undefined;
    }
    const easing = Easing.inOut(Easing.sin);
    const animation = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(
        Animated.sequence([
          Animated.timing(value, { toValue: 1, duration, easing, useNativeDriver: true }),
          Animated.timing(value, { toValue: 0, duration, easing, useNativeDriver: true }),
        ]),
      ),
    ]);
    animation.start();
    return () => {
      animation.stop();
      value.setValue(0);
    };
  }, [animate, delay, duration, value]);

  return value;
}

function Sparkle({
  sparkle,
  index,
  scale,
  shift,
  animate,
}: {
  sparkle: (typeof LOGIN_ART.sparkles)[number];
  index: number;
  scale: number;
  shift: number;
  animate: boolean;
}) {
  const twinkle = useLoop(animate, TWINKLE_DURATIONS[index % TWINKLE_DURATIONS.length], index * 380);
  const size = sparkle.size * scale;
  const style = useMemo(
    () => ({
      opacity: twinkle.interpolate({ inputRange: [0, 1], outputRange: [1, 0.35] }),
      transform: [{ scale: twinkle.interpolate({ inputRange: [0, 1], outputRange: [1, 0.75] }) }],
    }),
    [twinkle],
  );

  return (
    <Animated.View
      style={[
        styles.layer,
        { left: sparkle.x * scale, top: sparkle.y * scale + shift, width: size, height: size },
        style,
      ]}
    >
      <Svg width={size} height={size} viewBox="0 0 10 10">
        <Path d={SPARKLE_PATH} fill="#FFFFFF" fillOpacity={sparkle.opacity} />
      </Svg>
    </Animated.View>
  );
}

/**
 * The sky behind the login form ("Brand Theme BG" + "Brand Decor"): brand gradient,
 * logo watermark, soft light, the winged medicine kit and sparkles. The cloud band is
 * part of the form so it can rise over the kit with the keyboard.
 */
export function LoginBackdrop({ width, topInset, kitLift = 0 }: Props) {
  const animate = useAmbientMotion();
  const scale = width / LOGIN_DESIGN.width;
  // Shift design coordinates so content below the status bar lines up on any device.
  const shift = topInset - LOGIN_DESIGN.statusBarHeight * scale;
  const height = Math.round(LOGIN_ART.backdropHeight * scale + shift);
  const { watermark, circles, glow, kit, sparkles } = LOGIN_ART;

  const float = useLoop(animate, KIT_FLOAT.duration);
  const kitStyle = useMemo(
    () => ({
      transform: [
        {
          translateY: float.interpolate({
            inputRange: [0, 1],
            outputRange: [0, -KIT_FLOAT.distance * scale],
          }),
        },
      ],
    }),
    [float, scale],
  );

  // Blurred shapes in the design; radial fades give the same soft edge.
  const glowRx = (glow.width / 2 + 24) * scale;
  const glowRy = (glow.height / 2 + 24) * scale;

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.container, { width, height }]}
    >
      <LinearGradient
        colors={[...LOGIN_GRADIENT.colors]}
        locations={[...LOGIN_GRADIENT.locations]}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />

      <Image
        source={watermark.image}
        resizeMode="contain"
        style={[
          styles.layer,
          {
            left: watermark.x * scale,
            top: watermark.y * scale + shift,
            width: watermark.width * scale,
            height: watermark.height * scale,
            opacity: watermark.opacity,
          },
        ]}
      />

      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          {circles.map((circle, i) => (
            <RadialGradient key={circle.x} id={`loginCircle${i}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={circle.opacity} />
              <Stop offset="0.75" stopColor="#FFFFFF" stopOpacity={circle.opacity} />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
            </RadialGradient>
          ))}
          <RadialGradient id="loginGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={glow.opacity} />
            <Stop offset="0.55" stopColor="#FFFFFF" stopOpacity={glow.opacity * 0.7} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {circles.map((circle, i) => (
          <Ellipse
            key={circle.x}
            cx={(circle.x + circle.size / 2) * scale}
            cy={(circle.y + circle.size / 2) * scale + shift}
            rx={(circle.size / 2 + 14) * scale}
            ry={(circle.size / 2 + 14) * scale}
            fill={`url(#loginCircle${i})`}
          />
        ))}
        <Ellipse
          cx={(glow.x + glow.width / 2) * scale}
          cy={(glow.y + glow.height / 2) * scale + shift - kitLift}
          rx={glowRx}
          ry={glowRy}
          fill="url(#loginGlow)"
        />
      </Svg>

      <Animated.Image
        source={kit.image}
        resizeMode="contain"
        style={[
          styles.layer,
          {
            left: kit.x * scale,
            top: kit.y * scale + shift - kitLift,
            width: kit.width * scale,
            height: kit.height * scale,
          },
          kitStyle,
        ]}
      />

      {sparkles.map((sparkle, index) => (
        <Sparkle
          key={`${sparkle.x}-${sparkle.y}`}
          sparkle={sparkle}
          index={index}
          scale={scale}
          shift={shift}
          animate={animate}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
  layer: {
    position: 'absolute',
  },
});
