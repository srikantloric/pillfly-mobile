import { NativeModules } from 'react-native';

import type { Coordinates } from './location.types';

type NativePosition = { latitude: number; longitude: number; accuracy?: number };

type PillflyLocation = {
  getCurrentPosition: (highAccuracy: boolean, timeoutMs: number) => Promise<NativePosition>;
};

// android/app/src/main/java/com/pillfly/PillflyLocationModule.kt: Google Play's one-shot
// fused location (GPS + Wi-Fi + cell). Permission is asked by locationPermission.ts.
const nativeLocation = NativeModules.PillflyLocation as PillflyLocation | undefined;

export type PositionFailure = 'permission' | 'unavailable' | 'timeout';

export class PositionError extends Error {
  constructor(readonly reason: PositionFailure, message: string) {
    super(message);
    this.name = 'PositionError';
  }
}

function toPositionError(error: unknown): PositionError {
  const code = (error as { code?: string } | null)?.code;
  const message = error instanceof Error ? error.message : 'Location request failed.';
  if (code === 'permission' || code === 'timeout') {
    return new PositionError(code, message);
  }
  return new PositionError('unavailable', message);
}

async function requestPosition(highAccuracy: boolean, timeoutMs: number): Promise<NativePosition> {
  if (!nativeLocation) {
    throw new PositionError('unavailable', 'Location is not available in this build.');
  }
  try {
    return await nativeLocation.getCurrentPosition(highAccuracy, timeoutMs);
  } catch (error) {
    throw toPositionError(error);
  }
}

/**
 * One location fix: precise first, then a quicker approximate one if that times out.
 * Rejects with a PositionError when location is off, denied or can't be found.
 */
export async function getCurrentPosition(): Promise<{ coords: Coordinates; accuracy?: number }> {
  let position: NativePosition;
  try {
    position = await requestPosition(true, 12000);
  } catch (error) {
    if (!(error instanceof PositionError) || error.reason !== 'timeout') {
      throw error;
    }
    position = await requestPosition(false, 10000);
  }
  return {
    coords: { latitude: position.latitude, longitude: position.longitude },
    accuracy: position.accuracy,
  };
}

export function positionErrorMessage(error: unknown): string {
  if (error instanceof PositionError) {
    if (error.reason === 'permission') {
      return 'Allow location access to use your current location.';
    }
    if (error.reason === 'timeout') {
      return "Couldn't find your location in time. Try again.";
    }
    return 'Turn on location on your phone and try again.';
  }
  return "Couldn't find your location. Try again.";
}
