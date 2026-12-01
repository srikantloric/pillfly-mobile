export type Coordinates = {
  latitude: number;
  longitude: number;
};

/** What Google's geocoder knows about a point, in the pieces the address form needs. */
export type PlaceAddress = {
  /** Smallest named place, e.g. "Chidoba Nagar". */
  area?: string;
  /** The neighbourhood around it, e.g. "Baner". */
  locality?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  /** Google's one-line address. */
  formatted?: string;
};

export type CurrentLocation = {
  coords: Coordinates;
  /** Metres, from the phone's GPS. */
  accuracy?: number;
  /** Null when the address lookup failed or no Maps key is set. */
  address: PlaceAddress | null;
  updatedAt: number;
};
