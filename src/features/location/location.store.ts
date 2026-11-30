import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { subscribeAuthTokens } from '@/features/auth/api/authSession';

import type { CurrentLocation } from './location.types';

type LocationState = {
  /** Where the phone was last found; shown on Home until a saved address is picked. */
  current: CurrentLocation | null;
  /** The permission prompt was already shown in this login, so Home doesn't ask again. */
  askedThisLogin: boolean;
  setCurrent: (current: CurrentLocation | null) => void;
  markAsked: () => void;
};

export const useLocationStore = create<LocationState>()(
  persist(
    set => ({
      current: null,
      askedThisLogin: false,
      setCurrent: current => set({ current }),
      markAsked: () => set({ askedThisLogin: true }),
    }),
    {
      name: 'pillfly-location',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({ current: state.current, askedThisLogin: state.askedThisLogin }),
    },
  ),
);

// A new login asks again and forgets the last user's location.
subscribeAuthTokens(tokens => {
  if (!tokens) {
    useLocationStore.setState({ current: null, askedThisLogin: false });
  }
});
