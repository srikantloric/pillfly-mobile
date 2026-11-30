import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import { getAccessToken } from '@/features/auth/api/authSession';

import { detectCurrentLocation } from './detectCurrentLocation';
import { useLocationStore } from './location.store';
import { hasLocationPermission, requestLocationPermission } from './locationPermission';

/** Let the Home screen settle before Android's prompt slides in. */
const ASK_DELAY_MS = 700;
/** Refresh a granted location this often while Home is visited. */
const REFRESH_AFTER_MS = 30 * 60 * 1000;

/**
 * On the first Home visit after login, asks for location; once allowed, finds the phone
 * and sets it as the current location. Later visits refresh it quietly if it's stale.
 */
export function useAskLocationOnHome(): void {
  useFocusEffect(
    useCallback(() => {
      if (!getAccessToken()) {
        return undefined;
      }

      let cancelled = false;
      const timer = setTimeout(() => {
        const { askedThisLogin, current } = useLocationStore.getState();

        if (!askedThisLogin) {
          useLocationStore.getState().markAsked();
          requestLocationPermission()
            .then(permission => {
              if (permission === 'granted' && !cancelled) {
                return detectCurrentLocation();
              }
              return undefined;
            })
            .catch(() => undefined);
          return;
        }

        const stale = !current || Date.now() - current.updatedAt > REFRESH_AFTER_MS;
        if (stale) {
          hasLocationPermission()
            .then(granted => (granted && !cancelled ? detectCurrentLocation() : undefined))
            .catch(() => undefined);
        }
      }, ASK_DELAY_MS);

      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }, []),
  );
}
