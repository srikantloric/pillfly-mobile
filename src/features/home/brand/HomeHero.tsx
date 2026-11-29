import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { ArrowRight } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import { HomeHeroScene } from './HomeHeroScene';
import { HOME_HERO } from './homeBrand';
import { useAmbientMotion } from './useAmbientMotion';

type Props = {
  onPressShop: () => void;
  onPressQuickPick: (query: string) => void;
};

const c = HOME_HERO.colors;

/**
 * Offer hero (Penpot "01 – Home · Universal 2" › "Promo / V12 Winged Medicine · Refined",
 * 390 × 260): express tag, offer and CTA on the left over an animated sky with the
 * winged medicine kit, quick picks along the bottom. No background of its own; it sits
 * on the brand backdrop.
 */
export function HomeHero({ onPressShop, onPressQuickPick }: Props) {
  const { width } = useWindowDimensions();
  const animate = useAmbientMotion();

  return (
    <View style={styles.container}>
      <HomeHeroScene width={width} animate={animate} />

      <View style={styles.copy}>
        <View style={styles.tag}>
          <Image
            source={HOME_HERO.tagLogo}
            style={styles.tagLogo}
            resizeMode="contain"
          />
          {/* Fixed size: the tag must stay clear of the sparkle beside it. */}
          <Text
            style={styles.tagText}
            numberOfLines={1}
            maxFontSizeMultiplier={1}
          >
            {HOME_HERO.tagLabel}
          </Text>
        </View>

        <Text style={styles.headline} maxFontSizeMultiplier={1}>
          <Text style={styles.kicker}>{HOME_HERO.kicker}</Text>
          {` ${HOME_HERO.headline}`}
        </Text>
        <Text style={styles.subline}>{HOME_HERO.subline}</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={HOME_HERO.ctaLabel}
          onPress={onPressShop}
          className="active:opacity-80"
          style={styles.cta}
        >
          <Text style={styles.ctaText} numberOfLines={1}>
            {HOME_HERO.ctaLabel}
          </Text>
          <View style={styles.ctaIcon}>
            <ArrowRight
              size={15}
              color="#FFFFFF"
              strokeWidth={2}
              absoluteStrokeWidth
            />
          </View>
        </Pressable>

        <Text style={styles.coupon}>
          {HOME_HERO.coupon.prefix}
          <Text style={styles.couponCode}>{HOME_HERO.coupon.code}</Text>
          {HOME_HERO.coupon.suffix}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.picksScroller}
        contentContainerStyle={styles.picks}
      >
        {HOME_HERO.quickPicks.map(pick => (
          <Pressable
            key={pick.label}
            accessibilityRole="button"
            accessibilityLabel={`Shop ${pick.label}`}
            onPress={() => onPressQuickPick(pick.query)}
            className="active:opacity-80"
            style={styles.pick}
          >
            <View style={styles.pickThumb}>
              <Image
                source={pick.image}
                style={styles.pickImage}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.pickText} numberOfLines={1}>
              {pick.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

// Room for the chips' drop shadow inside the horizontal scroller (which clips).
const PICK_SHADOW_ROOM = 14;

// Vertical rhythm from the design (hero top = board y 190): tag 22, headline 52,
// subline 94, CTA 140, coupon 188, quick picks 212–254, hero bottom 260.
const styles = StyleSheet.create({
  container: {
    paddingBottom: 6,
  },
  copy: {
    paddingTop: 22,
    paddingLeft: 20,
    alignItems: 'flex-start',
  },
  tag: {
    height: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 6,
    paddingRight: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.tagBorder,
    backgroundColor: c.tagBackground,
  },
  tagLogo: {
    width: 14,
    height: 14,
  },
  tagText: {
    color: c.text,
    fontSize: 9.5,
    lineHeight: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  headline: {
    marginTop: 8,
    color: c.text,
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '800',
  },
  kicker: {
    color: c.textMuted,
    fontSize: 18,
  },
  subline: {
    marginTop: 6,
    color: c.textSoft,
    fontSize: 13.5,
    lineHeight: 17.5,
    fontWeight: '600',
  },
  cta: {
    marginTop: 10,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 16,
    paddingRight: 4,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    boxShadow: '0px 6px 14px rgba(11, 36, 66, 0.18)',
  },
  ctaText: {
    color: c.accent,
    fontSize: 13.5,
    lineHeight: 17,
    fontWeight: '700',
  },
  ctaIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.ctaIconBackground,
  },
  coupon: {
    marginTop: 8,
    color: c.textFaint,
    fontSize: 11.5,
    lineHeight: 14,
    fontWeight: '500',
  },
  couponCode: {
    color: c.text,
    fontWeight: '800',
  },
  picksScroller: {
    marginTop: 10 - PICK_SHADOW_ROOM / 2,
    marginBottom: -PICK_SHADOW_ROOM,
  },
  picks: {
    paddingHorizontal: 20,
    paddingTop: PICK_SHADOW_ROOM / 2,
    paddingBottom: PICK_SHADOW_ROOM,
    gap: 10,
  },
  pick: {
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 4,
    paddingRight: 14,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: c.pickBorder,
    backgroundColor: '#FFFFFF',
    boxShadow: '0px 4px 12px rgba(11, 36, 66, 0.12)',
  },
  pickThumb: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: c.thumbBackground,
  },
  pickImage: {
    width: 28,
    height: 26,
  },
  pickText: {
    color: c.ink,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
});
