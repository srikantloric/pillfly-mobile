import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { ArrowLeft, MapPin, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text, TextInput } from '@/components/ui/Text';
import {
  hasMapsKey,
  newPlacesSession,
  placeLocation,
  searchPlaces,
  type Coordinates,
  type PlaceSuggestion,
} from '@/features/location';
import { colors } from '@/theme';

const DEBOUNCE_MS = 300;

type Props = {
  near?: Coordinates;
  onClose: () => void;
  /** A suggestion was picked; the map should move here. */
  onPick: (coords: Coordinates) => void;
};

/** Full-screen place search behind the map's "Search area, street, landmark" pill. */
export function PlaceSearchOverlay({ near, onClose, onPick }: Props) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlaceSuggestion[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const session = useRef(newPlacesSession());
  const latest = useRef(0);

  useEffect(() => {
    const text = query.trim();
    if (!hasMapsKey || text.length < 3) {
      setResults([]);
      setStatus('idle');
      return undefined;
    }
    const id = ++latest.current;
    setStatus('loading');
    const timer = setTimeout(() => {
      searchPlaces(text, session.current, near)
        .then(found => {
          if (id === latest.current) {
            setResults(found);
            setStatus('idle');
          }
        })
        .catch(() => {
          if (id === latest.current) {
            setStatus('error');
          }
        });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [near, query]);

  // Close the keyboard first, or Android hands focus to the next field on the form.
  const close = () => {
    Keyboard.dismiss();
    onClose();
  };

  const pick = (suggestion: PlaceSuggestion) => {
    Keyboard.dismiss();
    setStatus('loading');
    placeLocation(suggestion.placeId, session.current)
      .then(coords => {
        session.current = newPlacesSession();
        onPick(coords);
      })
      .catch(() => setStatus('error'));
  };

  const hint = !hasMapsKey
    ? "Search isn't available yet. Use your current location or fill in the address below."
    : status === 'error'
      ? "Couldn't search right now. Check your connection and try again."
      : query.trim().length < 3
        ? 'Type at least 3 letters of an area, street or landmark.'
        : status === 'idle' && results.length === 0
          ? 'No places found. Try a nearby landmark.'
          : null;

  return (
    <View style={[styles.overlay, { paddingTop: insets.top + 8 }]}>
      <View style={styles.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close search"
          onPress={close}
          hitSlop={8}
          style={styles.iconButton}
        >
          <ArrowLeft size={20} color={colors.icon} strokeWidth={2.2} absoluteStrokeWidth />
        </Pressable>
        <TextInput
          autoFocus
          value={query}
          onChangeText={setQuery}
          placeholder="Search area, street, landmark"
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          style={styles.input}
        />
        {status === 'loading' ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : query ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => setQuery('')}
            hitSlop={8}
            style={styles.iconButton}
          >
            <X size={18} color={colors.textSecondary} strokeWidth={2.2} absoluteStrokeWidth />
          </Pressable>
        ) : null}
      </View>

      <FlatList
        data={results}
        keyExtractor={item => item.placeId}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={hint ? <Text style={styles.hint}>{hint}</Text> : null}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => pick(item)}
            className="active:opacity-70"
            style={styles.row}
          >
            <View style={styles.rowIcon}>
              <MapPin size={18} color={colors.primary} strokeWidth={2} absoluteStrokeWidth />
            </View>
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle} numberOfLines={1}>
                {item.title}
              </Text>
              {item.subtitle ? (
                <Text style={styles.rowSubtitle} numberOfLines={1}>
                  {item.subtitle}
                </Text>
              ) : null}
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.surface,
  },
  bar: {
    height: 48,
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 6,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    paddingVertical: 0,
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  hint: {
    marginHorizontal: 20,
    marginTop: 16,
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryTint,
  },
  rowCopy: {
    flex: 1,
  },
  rowTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
  },
  rowSubtitle: {
    marginTop: 2,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '500',
  },
});
