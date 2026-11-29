import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { FilePlus, Phone, Upload } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

type Props = {
  phoneDisplay: string;
  onPressUpload: () => void;
  onPressCall: () => void;
  onPressWhatsApp: () => void;
};

const WHATSAPP_GREEN = '#25D366';
const ROUND_BUTTON_HIT_SLOP = 6;

/** Penpot "Prescription Card": add a prescription, or order by phone or WhatsApp. */
export function PrescriptionCard({
  phoneDisplay,
  onPressUpload,
  onPressCall,
  onPressWhatsApp,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.rxTile}>
          <FilePlus
            size={24}
            color="#1F4E96"
            strokeWidth={1.8}
            absoluteStrokeWidth
          />
        </View>
        <View style={styles.titles}>
          {/* Shrink slightly instead of truncating when the system font size is large. */}
          <Text
            style={styles.title}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
          >
            Add a prescription
          </Text>
          <Text
            style={styles.subtitle}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
          >
            to place your order
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Upload a prescription"
          onPress={onPressUpload}
          className="active:opacity-80"
          style={styles.upload}
        >
          <Upload
            size={24}
            color="#2F6FA6"
            strokeWidth={1.8}
            absoluteStrokeWidth
          />
          <Text style={styles.uploadText}>Upload</Text>
        </Pressable>
      </View>

      <View style={styles.divider} />

      <View style={styles.bottom}>
        <Text style={styles.callText}>
          Or order on <Text style={styles.callNumber}>{phoneDisplay}</Text>
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Call ${phoneDisplay} to order`}
          hitSlop={ROUND_BUTTON_HIT_SLOP}
          onPress={onPressCall}
          className="active:opacity-80"
          style={[styles.roundButton, styles.callButton]}
        >
          <Phone
            size={22}
            color="#2F6B99"
            strokeWidth={1.8}
            absoluteStrokeWidth
          />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Order on WhatsApp"
          hitSlop={ROUND_BUTTON_HIT_SLOP}
          onPress={onPressWhatsApp}
          className="active:opacity-80"
          style={[styles.roundButton, styles.whatsAppButton]}
        >
          <Ionicons name="logo-whatsapp" size={22} color={WHATSAPP_GREEN} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    boxShadow: '0px 6px 18px rgba(31, 78, 150, 0.07)',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 14,
    paddingBottom: 14,
    paddingLeft: 14,
    paddingRight: 17,
  },
  rxTile: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(87, 179, 160, 0.35)',
    backgroundColor: '#E2F2EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    color: '#10263B',
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 4,
    color: '#6E7F8D',
    fontSize: 12.5,
    lineHeight: 15,
  },
  upload: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(47, 111, 166, 0.5)',
    backgroundColor: '#E6EEF8',
  },
  uploadText: {
    color: '#2F6FA6',
    fontSize: 14,
    lineHeight: 17,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#DDE8EA',
  },
  bottom: {
    minHeight: 51,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 14,
    paddingVertical: 6,
  },
  callText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    marginRight: 8,
    color: '#6E7F8D',
    fontSize: 13,
    lineHeight: 16,
  },
  callNumber: {
    color: '#10263B',
    fontWeight: '700',
  },
  roundButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  callButton: {
    borderColor: 'rgba(47, 107, 153, 0.5)',
  },
  whatsAppButton: {
    marginLeft: 8,
    borderColor: 'rgba(37, 211, 102, 0.55)',
  },
});
