import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import { Text } from '@/components/ui/Text';
import { useHorizontalPager } from '@/components/ui';

import type { HomeOffer } from './homeOffers';

// Penpot "Ad Banners": 318 × 148 cards, 12 apart, 20 from the screen edge.
const CARD_WIDTH = 318;
const CARD_GAP = 12;
const SIDE_PADDING = 20;

type Props = {
  offers: HomeOffer[];
  onPressOffer: (offer: HomeOffer) => void;
};

/** Swipeable offer banners with the next card peeking, plus page dots. */
export function OfferCarousel({ offers, onPressOffer }: Props) {
  const { activeIndex, step, onMomentumScrollEnd } = useHorizontalPager({
    slideWidth: CARD_WIDTH,
    itemGap: CARD_GAP,
    itemCount: offers.length,
  });

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        disableIntervalMomentum
        onMomentumScrollEnd={onMomentumScrollEnd}
        contentContainerStyle={styles.track}
      >
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} onPress={() => onPressOffer(offer)} />
        ))}
      </ScrollView>

      {offers.length > 1 ? (
        <View style={styles.dots}>
          {offers.map((offer, index) =>
            index === activeIndex ? (
              <LinearGradient
                key={offer.id}
                colors={['#1F4E96', '#57B3A0']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.dotActive}
              />
            ) : (
              <View key={offer.id} style={styles.dot} />
            ),
          )}
        </View>
      ) : null}
    </View>
  );
}

function OfferCard({ offer, onPress }: { offer: HomeOffer; onPress: () => void }) {
  const { art } = offer;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${offer.title}. ${offer.subtitle}. ${offer.ctaLabel}`}
      onPress={onPress}
      className="active:opacity-80"
      style={styles.card}
    >
      <LinearGradient
        colors={offer.colors}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.decoLarge} />
      <View style={styles.decoSmall} />

      {art.kind === 'products' ? (
        <>
          <View style={styles.spotlight} />
          <Image source={art.main} style={styles.mainImage} resizeMode="contain" />
          <View style={styles.secondaryCard}>
            <Image source={art.secondary} style={styles.secondaryImage} resizeMode="contain" />
          </View>
        </>
      ) : (
        <View style={styles.icon}>
          <art.Icon size={84} color="#FFFFFF" strokeWidth={1.6} absoluteStrokeWidth />
        </View>
      )}

      <View style={styles.copy}>
        <Text style={styles.eyebrow} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
          {offer.eyebrow}
        </Text>
        <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
          {offer.title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
          {offer.subtitle}
        </Text>
      </View>

      <View style={styles.cta}>
        <Text style={styles.ctaText}>{offer.ctaLabel}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    paddingHorizontal: SIDE_PADDING,
    gap: CARD_GAP,
  },
  card: {
    width: CARD_WIDTH,
    height: 148,
    borderRadius: 22,
    overflow: 'hidden',
  },
  decoLarge: {
    position: 'absolute',
    left: 180,
    top: -40,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  decoSmall: {
    position: 'absolute',
    left: 240,
    top: 80,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
  },
  spotlight: {
    position: 'absolute',
    left: 196,
    top: 22,
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: '#FFFFFF',
  },
  mainImage: {
    position: 'absolute',
    left: 210.5,
    top: 40,
    width: 75,
    height: 68,
  },
  secondaryCard: {
    position: 'absolute',
    left: 178,
    top: 84,
    width: 54,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryImage: {
    width: 40,
    height: 40,
  },
  icon: {
    position: 'absolute',
    left: 206,
    top: 34,
  },
  copy: {
    position: 'absolute',
    left: 18,
    top: 18,
    // Ends before the secondary product card (design x 178).
    width: 158,
  },
  eyebrow: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    marginTop: 4,
    color: '#FFFFFF',
    fontSize: 24,
    lineHeight: 29,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: 5,
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12.5,
    lineHeight: 15,
    fontWeight: '500',
  },
  cta: {
    position: 'absolute',
    left: 18,
    bottom: 21,
    height: 29,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
  },
  ctaText: {
    color: '#1F4E96',
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '700',
  },
  dots: {
    marginTop: 10,
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    gap: 6,
  },
  dotActive: {
    width: 20,
    height: 6,
    borderRadius: 3,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(31, 78, 150, 0.25)',
  },
});
