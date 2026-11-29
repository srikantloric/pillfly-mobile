import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { CircleCheck, FileText, X } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import {
  PRESCRIPTION_COLORS as C,
  PRESCRIPTION_GRADIENT,
} from '../prescription.theme';
import {
  describePrescriptionFile,
  type PickedPrescription,
} from '../utils/prescriptionFile';

type Props = {
  file: PickedPrescription;
  onChange: () => void;
  onRemove: () => void;
  onSubmit: () => void;
};

/**
 * Replaces the dashed upload zone once a prescription is picked: a preview of
 * the file, change / remove, and the submit button.
 */
export function SelectedPrescriptionCard({
  file,
  onChange,
  onRemove,
  onSubmit,
}: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        {file.kind === 'image' ? (
          <Image
            source={{ uri: file.uri }}
            style={styles.thumb}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.thumb, styles.pdfThumb]}>
            <FileText
              size={26}
              color={C.brandBlue}
              strokeWidth={1.9}
              absoluteStrokeWidth
            />
            <Text style={styles.pdfLabel}>PDF</Text>
          </View>
        )}

        <View style={styles.details}>
          <View style={styles.readyRow}>
            <CircleCheck
              size={14}
              color={C.success}
              strokeWidth={2}
              absoluteStrokeWidth
            />
            <Text style={styles.ready}>Ready to upload</Text>
          </View>
          <Text style={styles.name} numberOfLines={1} ellipsizeMode="middle">
            {file.name}
          </Text>
          <Text style={styles.meta}>{describePrescriptionFile(file)}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choose a different prescription"
            hitSlop={8}
            onPress={onChange}
            className="active:opacity-70"
            style={styles.change}
          >
            <Text style={styles.changeText}>Change</Text>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Remove prescription"
          hitSlop={8}
          onPress={onRemove}
          className="active:opacity-70"
          style={styles.remove}
        >
          <X size={16} color={C.ink} strokeWidth={1.9} absoluteStrokeWidth />
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Submit prescription"
        onPress={onSubmit}
        className="active:opacity-90"
        style={styles.submitShadow}
      >
        <LinearGradient {...PRESCRIPTION_GRADIENT} style={styles.submit}>
          <Text style={styles.submitText}>Submit prescription</Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const THUMB = 72;

const styles = StyleSheet.create({
  wrap: {
    marginTop: 18,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: 'rgba(86, 176, 162, 0.7)',
    backgroundColor: C.surface,
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: 14,
    backgroundColor: C.chip,
  },
  pdfThumb: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    backgroundColor: C.blueTint,
  },
  pdfLabel: {
    color: C.brandBlue,
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '800',
  },
  details: {
    flex: 1,
    minWidth: 0,
  },
  readyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  ready: {
    color: C.success,
    fontSize: 11.5,
    lineHeight: 14,
    fontWeight: '700',
  },
  name: {
    marginTop: 4,
    color: C.ink,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
  },
  meta: {
    marginTop: 2,
    color: C.muted,
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '500',
  },
  change: {
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  changeText: {
    color: C.link,
    fontSize: 12.5,
    lineHeight: 15,
    fontWeight: '700',
  },
  remove: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.chip,
  },
  submitShadow: {
    borderRadius: 16,
    boxShadow: '0px 8px 16px rgba(33, 85, 151, 0.25)',
  },
  submit: {
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '800',
  },
});
