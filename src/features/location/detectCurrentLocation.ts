import { getCurrentPosition } from './currentPosition';
import { reverseGeocode } from './googleMaps';
import { useLocationStore } from './location.store';
import type { CurrentLocation } from './location.types';
import { hasMapsKey } from './locationConfig';

/**
 * Finds the phone (GPS) and, when a Maps key is set, its address; saves it as the
 * current location. The address lookup failing doesn't fail the whole call.
 */
export async function detectCurrentLocation(): Promise<CurrentLocation> {
  const { coords, accuracy } = await getCurrentPosition();
  let address: CurrentLocation['address'] = null;
  if (hasMapsKey) {
    address = await reverseGeocode(coords).catch(() => null);
  }
  const current: CurrentLocation = { coords, accuracy, address, updatedAt: Date.now() };
  useLocationStore.getState().setCurrent(current);
  return current;
}

/** "Chidoba Nagar, Pune" for headers; undefined until an address is known. */
export function shortPlaceName(current: CurrentLocation | null): string | undefined {
  const address = current?.address;
  if (!address) {
    return undefined;
  }
  const parts = [address.area ?? address.locality, address.city].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : address.formatted;
}
