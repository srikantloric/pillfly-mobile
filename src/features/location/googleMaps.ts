import { googleAppHeaders, MAPS_API_KEY } from './locationConfig';
import type { Coordinates, PlaceAddress } from './location.types';

const GEOCODE_URL = 'https://maps.googleapis.com/maps/api/geocode/json';
const PLACES_URL = 'https://places.googleapis.com/v1';
const TIMEOUT_MS = 10000;

export class GoogleMapsError extends Error {
  constructor(readonly status: string, message?: string) {
    super(message ?? `Google Maps request failed (${status})`);
    this.name = 'GoogleMapsError';
  }
}

type AddressComponent = { long_name: string; short_name: string; types: string[] };

async function fetchJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  if (!MAPS_API_KEY) {
    throw new GoogleMapsError('NO_KEY', 'No Google Maps key is set.');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: { ...googleAppHeaders(), ...(init.headers as Record<string, string>) },
    });
    const body = (await response.json()) as T;
    if (!response.ok) {
      const message = (body as { error?: { message?: string } }).error?.message;
      throw new GoogleMapsError(String(response.status), message);
    }
    return body;
  } finally {
    clearTimeout(timer);
  }
}

/** Picks the parts of a Google geocoder result that an Indian address form needs. */
export function parseAddressComponents(
  components: readonly AddressComponent[],
  formatted?: string,
): PlaceAddress {
  const find = (...types: string[]) =>
    types
      .map(type => components.find(component => component.types.includes(type))?.long_name)
      .find(Boolean);

  const sublocality = find('sublocality_level_1', 'sublocality');
  const area =
    find('sublocality_level_3', 'sublocality_level_2', 'neighborhood', 'premise', 'route') ??
    sublocality;
  const city = find('locality', 'administrative_area_level_3', 'administrative_area_level_2');

  return {
    area,
    locality: sublocality && sublocality !== area ? sublocality : undefined,
    city,
    state: find('administrative_area_level_1'),
    postalCode: find('postal_code'),
    formatted,
  };
}

type GeocodeResponse = {
  status: string;
  error_message?: string;
  results: { address_components: AddressComponent[]; formatted_address: string; geometry: { location: { lat: number; lng: number } } }[];
};

function checkGeocode(body: GeocodeResponse): GeocodeResponse['results'] {
  if (body.status === 'OK') {
    return body.results;
  }
  if (body.status === 'ZERO_RESULTS') {
    return [];
  }
  throw new GoogleMapsError(body.status, body.error_message);
}

/** The address at a point, or null when Google has none. */
export async function reverseGeocode(coords: Coordinates): Promise<PlaceAddress | null> {
  const url = `${GEOCODE_URL}?latlng=${coords.latitude},${coords.longitude}&language=en&region=in&key=${MAPS_API_KEY}`;
  const [first] = checkGeocode(await fetchJson<GeocodeResponse>(url));
  return first ? parseAddressComponents(first.address_components, first.formatted_address) : null;
}

/** Where an address is, to place the map pin when editing a saved address. */
export async function geocodeAddress(query: string): Promise<Coordinates | null> {
  const url = `${GEOCODE_URL}?address=${encodeURIComponent(query)}&components=country:IN&key=${MAPS_API_KEY}`;
  const [first] = checkGeocode(await fetchJson<GeocodeResponse>(url));
  return first
    ? { latitude: first.geometry.location.lat, longitude: first.geometry.location.lng }
    : null;
}

export type PlaceSuggestion = {
  placeId: string;
  title: string;
  subtitle?: string;
};

type AutocompleteResponse = {
  suggestions?: {
    placePrediction?: {
      placeId: string;
      text?: { text: string };
      structuredFormat?: { mainText?: { text: string }; secondaryText?: { text: string } };
    };
  }[];
};

/** Places (New) autocomplete in India, nudged towards `near`. */
export async function searchPlaces(
  input: string,
  sessionToken: string,
  near?: Coordinates,
): Promise<PlaceSuggestion[]> {
  const body = await fetchJson<AutocompleteResponse>(`${PLACES_URL}/places:autocomplete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': MAPS_API_KEY },
    body: JSON.stringify({
      input,
      sessionToken,
      includedRegionCodes: ['in'],
      ...(near ? { locationBias: { circle: { center: near, radius: 30000 } } } : {}),
    }),
  });
  return (body.suggestions ?? []).flatMap(({ placePrediction: place }) =>
    place
      ? [
          {
            placeId: place.placeId,
            title: place.structuredFormat?.mainText?.text ?? place.text?.text ?? '',
            subtitle: place.structuredFormat?.secondaryText?.text,
          },
        ]
      : [],
  );
}

/** A suggestion's position; ends the autocomplete session. */
export async function placeLocation(placeId: string, sessionToken: string): Promise<Coordinates> {
  const body = await fetchJson<{ location: Coordinates }>(
    `${PLACES_URL}/places/${encodeURIComponent(placeId)}?sessionToken=${encodeURIComponent(sessionToken)}`,
    { headers: { 'X-Goog-Api-Key': MAPS_API_KEY, 'X-Goog-FieldMask': 'location' } },
  );
  return body.location;
}

/** A fresh id that groups one search's autocomplete calls for Places billing. */
export function newPlacesSession(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
