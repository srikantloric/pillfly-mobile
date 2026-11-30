import React from 'react';
import { Heart } from 'lucide-react-native';

import {
  HeaderIconButton,
  HeaderSearchButton,
  SubPageHeader,
} from '@/components/header/SubPageHeader';
import { colors } from '@/theme';

/** Wishlist isn't built yet, so the heart from the design stays hidden. */
const SHOW_CART_SAVE_FOR_LATER = false;

type Props = {
  /** "3 items · 4 units" under the title; leave out for the empty cart. */
  subtitle?: string;
  onPressBack: () => void;
  onPressSearch: () => void;
  onPressSaveForLater?: () => void;
};

/** Penpot "07 – Cart" header: back, "My Cart" with a count line, search (and heart). */
export function CartHeader({
  subtitle,
  onPressBack,
  onPressSearch,
  onPressSaveForLater,
}: Props) {
  return (
    <SubPageHeader
      title="My Cart"
      subtitle={subtitle}
      onPressBack={onPressBack}
      actions={
        <>
          <HeaderSearchButton onPress={onPressSearch} />
          {SHOW_CART_SAVE_FOR_LATER && onPressSaveForLater ? (
            <HeaderIconButton label="Saved for later" onPress={onPressSaveForLater}>
              <Heart size={22} color={colors.icon} strokeWidth={2.1} absoluteStrokeWidth />
            </HeaderIconButton>
          ) : null}
        </>
      }
    />
  );
}
