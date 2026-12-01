import { PermissionsAndroid, Platform } from 'react-native';

export type LocationPermission = 'granted' | 'denied' | 'blocked';

const FINE = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
const COARSE = PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION;

export async function hasLocationPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return false;
  }
  const [fine, coarse] = await Promise.all([
    PermissionsAndroid.check(FINE),
    PermissionsAndroid.check(COARSE),
  ]);
  return fine || coarse;
}

/**
 * Shows Android's location prompt (precise or approximate). "blocked" means the user
 * chose "Don't allow" enough times that Android won't ask again; only Settings can
 * turn it on.
 */
export async function requestLocationPermission(): Promise<LocationPermission> {
  if (Platform.OS !== 'android') {
    return 'denied';
  }
  const result = await PermissionsAndroid.requestMultiple([FINE, COARSE]);
  const values = [result[FINE], result[COARSE]];
  if (values.includes(PermissionsAndroid.RESULTS.GRANTED)) {
    return 'granted';
  }
  return values.includes(PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) ? 'blocked' : 'denied';
}
