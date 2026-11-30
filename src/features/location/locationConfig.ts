import { NativeModules } from 'react-native';

type PillflyConfig = {
  mapsApiKey?: string;
  packageName?: string;
  signingCertSha1?: string;
};

function readConfig(): PillflyConfig {
  const module = NativeModules.PillflyConfig as
    | (PillflyConfig & { getConstants?: () => PillflyConfig })
    | undefined;
  return module?.getConstants?.() ?? module ?? {};
}

const config = readConfig();

/**
 * Google Maps / Geocoding / Places key, from MAPS_API_KEY in android/local.properties
 * (see android/app/build.gradle). Empty until it is set and the app is rebuilt.
 */
export const MAPS_API_KEY = (config.mapsApiKey ?? '').trim();

export const hasMapsKey = MAPS_API_KEY.length > 0;

/**
 * Headers Google web APIs check when the key is restricted to this Android app
 * (package name + signing-certificate SHA-1).
 */
export function googleAppHeaders(): Record<string, string> {
  const headers: Record<string, string> = {};
  if (config.packageName) {
    headers['X-Android-Package'] = config.packageName;
  }
  if (config.signingCertSha1) {
    headers['X-Android-Cert'] = config.signingCertSha1;
  }
  return headers;
}
