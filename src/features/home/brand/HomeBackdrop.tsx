import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Ellipse } from 'react-native-svg';

import { HOME_BACKDROP, HOME_DESIGN, HOME_PAGE_BACKGROUND } from './homeBrand';

type Props = {
  /** Device status bar height; the design assumes 44. */
  topInset: number;
  width: number;
};

const FADE_COLORS = ['rgba(238, 245, 245, 0)', HOME_PAGE_BACKGROUND];

// Tall enough to cover any fling overshoot or pull-down bounce at the top of the page.
const OVERSCROLL_CAP_HEIGHT = 1000;

/** `a` mixed towards `b` by `t` (0–1); both '#RRGGBB'. */
function mixHex(a: string, b: string, t: number): string {
  const channels = [1, 3, 5].map(start => {
    const ca = parseInt(a.slice(start, start + 2), 16);
    const cb = parseInt(b.slice(start, start + 2), 16);
    return Math.round(ca + (cb - ca) * t)
      .toString(16)
      .padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

/**
 * Colours along the backdrop's top edge, left to right. The gradient runs from the
 * bottom-left corner to the top-right one, so the top edge spans gradient positions t0…1.
 */
function topEdgeGradient(width: number, height: number) {
  const { colors, locations } = HOME_BACKDROP.gradient;
  const t0 = (height * height) / (width * width + height * height);
  const edgeColors: string[] = [];
  const edgeLocations: number[] = [];
  for (let i = 0; i < locations.length - 1; i++) {
    if (t0 >= locations[i] && t0 <= locations[i + 1]) {
      const f = (t0 - locations[i]) / (locations[i + 1] - locations[i]);
      edgeColors.push(mixHex(colors[i], colors[i + 1], f));
      edgeLocations.push(0);
      break;
    }
  }
  locations.forEach((location, i) => {
    if (location > t0) {
      edgeColors.push(colors[i]);
      edgeLocations.push((location - t0) / (1 - t0));
    }
  });
  return { colors: edgeColors, locations: edgeLocations };
}

/**
 * Brand gradient + decoration painted behind the Home header and hero.
 * Place it as the first child of the scroll content so it scrolls with the page.
 */
export function HomeBackdrop({ topInset, width }: Props) {
  const scale = width / HOME_DESIGN.width;
  // Shift design coordinates so content below the status bar lines up on any device.
  const shift = topInset - HOME_DESIGN.statusBarHeight * scale;
  const height = Math.round(HOME_BACKDROP.height * scale + shift);
  const { gradient, fade, watermark, circles } = HOME_BACKDROP;
  const cap = topEdgeGradient(width, height);

  return (
    <>
      {/*
        Above the top of the page: hidden normally, it shows only when a fling overshoots
        or a bounce pulls the page past the top, so that gap is brand colour, not a white bar.
      */}
      <LinearGradient
        pointerEvents="none"
        colors={cap.colors}
        locations={cap.locations}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.overscrollCap, { width }]}
      />

      <View pointerEvents="none" style={[styles.container, { width, height }]}>
        <LinearGradient
          colors={[...gradient.colors]}
          locations={[...gradient.locations]}
          start={gradient.start}
          end={gradient.end}
          style={StyleSheet.absoluteFill}
        />

        {/* Pinned to the bottom so no sliver of the raw gradient shows under it. */}
        <LinearGradient
          colors={FADE_COLORS}
          style={[styles.fade, { top: fade.y * scale + shift }]}
        />

        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          {circles.map(circle => (
            <Ellipse
              key={`${circle.x}-${circle.y}`}
              cx={(circle.x + circle.size / 2) * scale}
              cy={(circle.y + circle.size / 2) * scale + shift}
              rx={(circle.size / 2) * scale}
              ry={(circle.size / 2) * scale}
              fill="#FFFFFF"
              fillOpacity={circle.opacity}
            />
          ))}
        </Svg>

        <Image
          source={watermark.image}
          resizeMode="contain"
          style={[
            styles.watermark,
            {
              left: watermark.x * scale,
              top: watermark.y * scale + shift,
              width: watermark.width * scale,
              height: watermark.height * scale,
              opacity: watermark.opacity,
            },
          ]}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  overscrollCap: {
    position: 'absolute',
    left: 0,
    top: -OVERSCROLL_CAP_HEIGHT,
    height: OVERSCROLL_CAP_HEIGHT,
  },
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  watermark: {
    position: 'absolute',
  },
});
