import type { ImageSourcePropType } from 'react-native';
import { FlaskConical, Truck, type LucideIcon } from 'lucide-react-native';

export type HomeOfferAction = 'shopVitamins' | 'shopStore' | 'bookLabTest';

export type HomeOffer = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  /** Gradient from bottom-left to top-right. */
  colors: [string, string];
  art:
    | { kind: 'products'; main: ImageSourcePropType; secondary: ImageSourcePropType }
    | { kind: 'icon'; Icon: LucideIcon };
  action: HomeOfferAction;
};

/** Penpot "Ad Banners". */
export const HOME_OFFERS: HomeOffer[] = [
  {
    id: 'vitamins-15',
    eyebrow: 'LIMITED OFFER',
    title: '15% OFF',
    subtitle: 'On vitamins & supplements',
    ctaLabel: 'Shop Now',
    colors: ['#1F4E96', '#57B3A0'],
    art: {
      kind: 'products',
      main: require('@/assets/products/revital-shelcal.png'),
      secondary: require('@/assets/products/liveasy-karela-juice.png'),
    },
    action: 'shopVitamins',
  },
  {
    id: 'free-delivery',
    eyebrow: 'EVERY ORDER ABOVE $25',
    title: 'Free Delivery',
    subtitle: 'Same-day in 40+ cities',
    ctaLabel: 'Order Now',
    colors: ['#10263B', '#2F6FA6'],
    art: { kind: 'icon', Icon: Truck },
    action: 'shopStore',
  },
  {
    id: 'lab-tests',
    eyebrow: 'HOME SAMPLE PICKUP',
    title: 'Lab Tests',
    subtitle: 'Full body checkup from $29',
    ctaLabel: 'Book Now',
    colors: ['#2F6FA6', '#57B3A0'],
    art: { kind: 'icon', Icon: FlaskConical },
    action: 'bookLabTest',
  },
];
