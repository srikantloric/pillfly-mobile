import { useEffect, useRef } from 'react';
import { Dimensions, Keyboard, Platform, type KeyboardEvent } from 'react-native';

const DEFAULT_DURATION = 250;

function keyboardTopOf({ screenY, height }: { screenY: number; height: number }): number {
  return screenY > 0 ? screenY : Dimensions.get('window').height - height;
}

/**
 * Calls `onChange(keyboardTop, duration)` when the keyboard opens (or straight away if
 * it is already open) and `onChange(null, duration)` when it closes. `keyboardTop` is the keyboard's top edge in window
 * coordinates, the same space `measureInWindow` reports in: the app draws edge to edge,
 * so the window is the whole screen.
 *
 * iOS uses the "will" events so callers can animate in step with the keyboard.
 */
export function useKeyboardTop(
  onChange: (keyboardTop: number | null, duration: number) => void,
  enabled = true,
): void {
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const isIOS = Platform.OS === 'ios';
    const durationOf = (event: KeyboardEvent) =>
      isIOS && event.duration ? event.duration : DEFAULT_DURATION;

    const showSub = Keyboard.addListener(
      isIOS ? 'keyboardWillShow' : 'keyboardDidShow',
      event => onChangeRef.current(keyboardTopOf(event.endCoordinates), durationOf(event)),
    );
    // Already open (focus moved between inputs, or listening just started): no show
    // event will come, so report where it is now.
    const metrics = Keyboard.metrics();
    if (Keyboard.isVisible() && metrics) {
      onChangeRef.current(keyboardTopOf(metrics), DEFAULT_DURATION);
    }
    const hideSub = Keyboard.addListener(
      isIOS ? 'keyboardWillHide' : 'keyboardDidHide',
      event => onChangeRef.current(null, durationOf(event)),
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [enabled]);
}
