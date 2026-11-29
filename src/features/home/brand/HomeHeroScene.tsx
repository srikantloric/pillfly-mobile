import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  View,
  type ImageSourcePropType,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, {
  Defs,
  Ellipse,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

import { HOME_DESIGN, HOME_HERO_SCENE } from './homeBrand';

type Props = {
  width: number;
  /** Run the cloud and fly-trail loops (false: everything holds its design pose). */
  animate: boolean;
};

type Layer = {
  image: ImageSourcePropType;
  x: number;
  y: number;
  width: number;
  height: number;
};

const SPARKLE_PATH =
  'M5 0C5.5 3 7 4.5 10 5C7 5.5 5.5 7 5 10C4.5 7 3 5.5 0 5C3 4.5 4.5 3 5 0Z';

// Cloud drift, in design units. Periods differ and aren't multiples of each other, so the
// layers never visibly sync up; near clouds move further and faster than far ones (parallax).
const CLOUD_MOTION = {
  distant: { dx: -10, dy: 2, durationX: 9000, durationY: 6500, delay: 0 },
  back: { dx: 8, dy: -1.5, durationX: 7000, durationY: 5300, delay: 400 },
  front: { dx: -12, dy: 2.5, durationX: 5200, durationY: 3700, delay: 0 },
} as const;

// Fly trail: each streak slides away from the kit and fades, then starts again.
const STREAK_DURATION = 1600;
const STREAK_STAGGER = 530;
// Progress at which a streak sits exactly at its design pose (full opacity, no offset).
const STREAK_REST = 0.25;

/** 0 → 1 → 0 forever on a sine ease, starting after `delay`. Holds still when `animate` is off. */
function useSway(animate: boolean, duration: number, delay: number) {
  const value = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animate) {
      return undefined;
    }
    const easing = Easing.inOut(Easing.sin);
    const animation = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(
        Animated.sequence([
          Animated.timing(value, {
            toValue: 1,
            duration,
            easing,
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration,
            easing,
            useNativeDriver: true,
          }),
        ]),
      ),
    ]);
    animation.start();
    return () => animation.stop();
  }, [animate, delay, duration, value]);

  return value;
}

function DriftingCloud({
  layer,
  scale,
  animate,
  motion,
}: {
  layer: Layer;
  scale: number;
  animate: boolean;
  motion: {
    dx: number;
    dy: number;
    durationX: number;
    durationY: number;
    delay: number;
  };
}) {
  const swayX = useSway(animate, motion.durationX, motion.delay);
  const swayY = useSway(animate, motion.durationY, motion.delay / 2);
  const transform = useMemo(
    () => [
      {
        translateX: swayX.interpolate({
          inputRange: [0, 1],
          outputRange: [0, motion.dx * scale],
        }),
      },
      {
        translateY: swayY.interpolate({
          inputRange: [0, 1],
          outputRange: [0, motion.dy * scale],
        }),
      },
    ],
    [motion.dx, motion.dy, scale, swayX, swayY],
  );

  return (
    <Animated.Image
      source={layer.image}
      resizeMode="stretch"
      style={[styles.layer, layerBox(layer, scale), { transform }]}
    />
  );
}

function SpeedLine({
  line,
  index,
  scale,
  animate,
}: {
  line: (typeof HOME_HERO_SCENE.speedLines)[number];
  index: number;
  scale: number;
  animate: boolean;
}) {
  const progress = useRef(new Animated.Value(STREAK_REST)).current;

  useEffect(() => {
    if (!animate) {
      progress.setValue(STREAK_REST);
      return undefined;
    }
    progress.setValue(0);
    const animation = Animated.sequence([
      Animated.delay(index * STREAK_STAGGER),
      Animated.loop(
        Animated.timing(progress, {
          toValue: 1,
          duration: STREAK_DURATION,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ),
    ]);
    animation.start();
    return () => {
      animation.stop();
      progress.setValue(STREAK_REST);
    };
  }, [animate, index, progress]);

  const animatedStyle = useMemo(
    () => ({
      opacity: progress.interpolate({
        inputRange: [0, STREAK_REST, 0.7, 1],
        outputRange: [0, 1, 0.85, 0],
      }),
      transform: [
        // Along the streak, away from the kit (the view is already tilted).
        {
          translateX: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [6 * scale, -18 * scale],
          }),
        },
        {
          scaleX: progress.interpolate({
            inputRange: [0, STREAK_REST, 1],
            outputRange: [0.75, 1, 1.12],
          }),
        },
      ],
    }),
    [progress, scale],
  );

  const height = 3 * scale;
  return (
    <View
      style={[
        styles.layer,
        {
          left: (line.cx - line.width / 2) * scale,
          top: line.cy * scale - height / 2,
          width: line.width * scale,
          height,
          transform: [{ rotate: `${HOME_HERO_SCENE.speedLineAngle}deg` }],
        },
      ]}
    >
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.streakOrigin, animatedStyle]}
      >
        <LinearGradient
          colors={[
            'rgba(255, 255, 255, 0)',
            `rgba(255, 255, 255, ${line.opacity})`,
          ]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[StyleSheet.absoluteFill, { borderRadius: height / 2 }]}
        />
      </Animated.View>
    </View>
  );
}

function layerBox(layer: Omit<Layer, 'image'>, scale: number) {
  return {
    left: layer.x * scale,
    top: layer.y * scale,
    width: layer.width * scale,
    height: layer.height * scale,
  };
}

/**
 * Sky behind the hero copy (Penpot "Promo / V12 Winged Medicine · Refined"): drifting
 * clouds, a glow, the winged medicine kit and its fly trail. Anchored to the hero's
 * bottom so the clouds stay behind the quick picks whatever the text size.
 */
export function HomeHeroScene({ width, animate }: Props) {
  const scale = width / HOME_DESIGN.width;
  const { glow, haze, kit, sparkles, speedLines } = HOME_HERO_SCENE;
  const hazeColor = (alpha: number) => `rgba(${haze.color}, ${alpha})`;

  return (
    <View
      pointerEvents="none"
      style={[styles.scene, { width, height: HOME_HERO_SCENE.height * scale }]}
    >
      <DriftingCloud
        layer={HOME_HERO_SCENE.distantCloud}
        scale={scale}
        animate={animate}
        motion={CLOUD_MOTION.distant}
      />

      <Svg
        width={glow.r * 2 * scale}
        height={glow.r * 2 * scale}
        style={[
          styles.layer,
          { left: (glow.cx - glow.r) * scale, top: (glow.cy - glow.r) * scale },
        ]}
      >
        <Defs>
          <RadialGradient id="homeHeroGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={glow.opacity} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse
          cx={glow.r * scale}
          cy={glow.r * scale}
          rx={glow.r * scale}
          ry={glow.r * scale}
          fill="url(#homeHeroGlow)"
        />
      </Svg>

      <LinearGradient
        colors={[hazeColor(0), hazeColor(0.35), hazeColor(0)]}
        locations={[0, 0.55, 0.88]}
        style={[
          styles.haze,
          { top: haze.y * scale, height: haze.height * scale },
        ]}
      />

      {speedLines.map((line, index) => (
        <SpeedLine
          key={line.cy}
          line={line}
          index={index}
          scale={scale}
          animate={animate}
        />
      ))}

      <DriftingCloud
        layer={HOME_HERO_SCENE.backClouds}
        scale={scale}
        animate={animate}
        motion={CLOUD_MOTION.back}
      />

      <Image
        source={kit.image}
        resizeMode="contain"
        style={[styles.layer, layerBox(kit, scale)]}
      />

      <DriftingCloud
        layer={HOME_HERO_SCENE.frontClouds}
        scale={scale}
        animate={animate}
        motion={CLOUD_MOTION.front}
      />

      {sparkles.map(sparkle => (
        <Svg
          key={sparkle.x}
          width={sparkle.size * scale}
          height={sparkle.size * scale}
          viewBox="0 0 10 10"
          style={[
            styles.layer,
            { left: sparkle.x * scale, top: sparkle.y * scale },
          ]}
        >
          <Path d={SPARKLE_PATH} fill="#FFFFFF" fillOpacity={sparkle.opacity} />
        </Svg>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  scene: {
    position: 'absolute',
    left: 0,
    bottom: 0,
  },
  layer: {
    position: 'absolute',
  },
  haze: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  streakOrigin: {
    // Stretch from the end nearest the kit.
    transformOrigin: 'right',
  },
});
