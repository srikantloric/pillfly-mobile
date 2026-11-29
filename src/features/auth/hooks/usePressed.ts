import { useMemo, useState } from 'react';

/**
 * Pressed state for a Pressable, for pressed styles. NativeWind's Pressable wrapper
 * drops `style={({ pressed }) => …}` functions, so styles must be plain values.
 */
export function usePressed() {
  const [pressed, setPressed] = useState(false);
  const handlers = useMemo(
    () => ({
      onPressIn: () => setPressed(true),
      onPressOut: () => setPressed(false),
    }),
    [],
  );
  return [pressed, handlers] as const;
}
