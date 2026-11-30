import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const MAX_RECENT = 8;

type RecentSearchesState = {
  /** Newest first. */
  terms: string[];
  add: (term: string) => void;
  clear: () => void;
};

/** Puts `term` first, drops a case-insensitive duplicate and keeps the newest `max`. */
export function withRecentTerm(
  terms: readonly string[],
  term: string,
  max = MAX_RECENT,
): string[] {
  const clean = term.trim().replace(/\s+/g, ' ');
  if (!clean) {
    return [...terms];
  }
  const key = clean.toLowerCase();
  return [
    clean,
    ...terms.filter(existing => existing.toLowerCase() !== key),
  ].slice(0, max);
}

/** Searches the customer ran on this phone, for the "Recent searches" chips. */
export const useRecentSearchesStore = create<RecentSearchesState>()(
  persist(
    set => ({
      terms: [],
      add: term => set(state => ({ terms: withRecentTerm(state.terms, term) })),
      clear: () => set({ terms: [] }),
    }),
    {
      name: 'pillfly-recent-searches',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({ terms: state.terms }),
    },
  ),
);
