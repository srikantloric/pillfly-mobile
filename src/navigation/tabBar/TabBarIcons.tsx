import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

/**
 * Bottom-nav icons from the Penpot library ("<Tab> / Nav Icon / <Tab>", variants
 * Default and Active). Inactive: grey outline. Active: brand blue fill with a teal accent.
 */

export const TAB_ICON_COLORS = {
  active: '#215597',
  accent: '#56B0A2',
  inactive: '#7A8A97',
} as const;

const STROKE = 1.8;
const C = TAB_ICON_COLORS;

type TabIconProps = { focused: boolean; size?: number };

const outline = {
  fill: 'none',
  stroke: C.inactive,
  strokeWidth: STROKE,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

const HOUSE =
  'M4 10.4C4 9.8 4.28 9.23 4.76 8.85L10.76 4.13C11.49 3.56 12.51 3.56 13.24 4.13L19.24 8.85C19.72 9.23 20 9.8 20 10.4L20 19C20 20.1 19.1 21 18 21L14.5 21L14.5 16.5C14.5 15.12 13.38 14 12 14C10.62 14 9.5 15.12 9.5 16.5L9.5 21L6 21C4.9 21 4 20.1 4 19Z';
const HOUSE_DOOR =
  'M9.6 21L9.6 16.6C9.6 15.27 10.67 14.2 12 14.2C13.33 14.2 14.4 15.27 14.4 16.6L14.4 21Z';

const BAG =
  'M5.6 8.2L18.4 8.2C18.68 8.2 18.95 8.32 19.15 8.53C19.34 8.74 19.43 9.02 19.4 9.3L18.5 19.1C18.45 20.17 17.57 21 16.5 21L7.5 21C6.43 21 5.55 20.17 5.5 19.1L4.6 9.3C4.57 9.02 4.66 8.74 4.85 8.53C5.05 8.32 5.32 8.2 5.6 8.2Z';
const BAG_HANDLE = 'M9 8.2L9 7C9 5.34 10.34 4 12 4C13.66 4 15 5.34 15 7L15 8.2';
const BAG_CHECK = 'M9.5 13.5L11.2 15.2L14.5 11.8';

const PERSON_BODY =
  'M4.6 20.2C5.3 16.6 8.3 14.1 12 14.1C15.7 14.1 18.7 16.6 19.4 20.2';
const PERSON_BODY_FILLED =
  'M4.4 20.1C5.1 16.3 8.2 13.8 12 13.8C15.8 13.8 18.9 16.3 19.6 20.1C19.63 20.33 19.56 20.56 19.4 20.73C19.25 20.9 19.03 21 18.8 21L5.2 21C4.97 21 4.75 20.9 4.6 20.73C4.44 20.56 4.37 20.33 4.4 20.1Z';

// Categories grid: three squares and a short pill (top right).
const GRID_CELLS = [
  { x: 3.8, y: 3.8, width: 7, height: 7, accent: false },
  { x: 12.36, y: 3.06, width: 9, height: 4.4, accent: true },
  { x: 3.8, y: 13.2, width: 7, height: 7, accent: false },
  { x: 13.2, y: 13.2, width: 7, height: 7, accent: false },
];

export function HomeTabIcon({ focused, size = 24 }: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {focused ? (
        <>
          <Path d={HOUSE} fill={C.active} />
          <Path d={HOUSE_DOOR} fill={C.accent} />
        </>
      ) : (
        <Path d={HOUSE} {...outline} />
      )}
    </Svg>
  );
}

export function CategoriesTabIcon({ focused, size = 24 }: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {GRID_CELLS.map(({ accent, ...cell }) => (
        <Rect
          key={`${cell.x}-${cell.y}`}
          {...cell}
          rx={2.2}
          {...(focused ? { fill: accent ? C.accent : C.active } : outline)}
        />
      ))}
    </Svg>
  );
}

export function OrdersTabIcon({ focused, size = 24 }: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {focused ? (
        <>
          <Path d={BAG} fill={C.active} />
          <Path d={BAG_HANDLE} {...outline} stroke={C.accent} strokeWidth={2} />
          <Path d={BAG_CHECK} {...outline} stroke="#FFFFFF" strokeWidth={2} />
        </>
      ) : (
        <>
          <Path d={BAG} {...outline} />
          <Path d={BAG_HANDLE} {...outline} />
          <Path d={BAG_CHECK} {...outline} />
        </>
      )}
    </Svg>
  );
}

export function AccountTabIcon({ focused, size = 24 }: TabIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {focused ? (
        <>
          <Circle cx={12} cy={8} r={4} fill={C.accent} />
          <Path d={PERSON_BODY_FILLED} fill={C.active} />
        </>
      ) : (
        <>
          <Circle cx={12} cy={8} r={3.8} {...outline} />
          <Path d={PERSON_BODY} {...outline} />
        </>
      )}
    </Svg>
  );
}
