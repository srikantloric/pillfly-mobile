import { StyleSheet } from 'react-native';

// Vertical spacing between Home sections, from the Penpot "Universal 2" board.
export const homeScreenStyles = StyleSheet.create({
  // Hero ends at 436, prescription card starts at 454.
  prescriptionCard: {
    marginTop: 18,
  },
  // Prescription card ends at 582, ad banners start at 602.
  offers: {
    marginTop: 20,
  },
  // Ad banners end at 768, "Shop by category" starts at 788.
  categories: {
    marginTop: 20,
  },
  // Category grid ends at 1350, footer starts at 1386.
  footer: {
    marginTop: 36,
  },
});
