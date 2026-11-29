import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Camera,
  CircleCheck,
  FileText,
  ImageIcon,
  Info,
  Lock,
  X,
  type LucideIcon,
} from 'lucide-react-native';

import { Text } from '@/components/ui/Text';

import { PRESCRIPTION_COLORS as C } from '../prescription.theme';

export type PrescriptionSource = 'camera' | 'gallery' | 'files';

type Props = {
  visible: boolean;
  onClose: () => void;
  onPickSource: (source: PrescriptionSource) => void;
};

const SOURCES: {
  id: PrescriptionSource;
  label: string;
  hint: string;
  Icon: LucideIcon;
}[] = [
  { id: 'camera', label: 'Camera', hint: 'Take a photo', Icon: Camera },
  { id: 'gallery', label: 'Gallery', hint: 'Pick an image', Icon: ImageIcon },
  { id: 'files', label: 'Files', hint: 'Upload PDF', Icon: FileText },
];

const KEEP_IN_MIND = [
  'Valid prescription with doctor, patient, date and medicines',
  'JPG, PNG, PDF, WebP or HEIC files',
  'File size under 5 MB',
];

const OPEN_MS = 260;
const CLOSE_MS = 200;
// Starting offset for the slide-in; the sheet is never taller than this.
const SHEET_TRAVEL = 600;

/**
 * "Choose source" bottom sheet (Penpot "02 – Upload Prescription · Choose Source"):
 * camera, gallery or files, plus what makes an upload valid.
 */
export function PrescriptionSourceSheet({
  visible,
  onClose,
  onPickSource,
}: Props) {
  const insets = useSafeAreaInsets();
  const progress = useRef(new Animated.Value(0)).current;
  // Keep the modal mounted while the close animation plays.
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(progress, {
        toValue: 1,
        duration: OPEN_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else if (mounted) {
      Animated.timing(progress, {
        toValue: 0,
        duration: CLOSE_MS,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          setMounted(false);
        }
      });
    }
  }, [mounted, progress, visible]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [SHEET_TRAVEL, 0],
  });

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.scrim, { opacity: progress }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          { paddingBottom: insets.bottom + 18, transform: [{ translateY }] },
        ]}
      >
        <View style={styles.grabber} />

        <View style={styles.header}>
          <Text style={styles.title}>
            Upload a clear photo of your prescription
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={8}
            onPress={onClose}
            className="active:opacity-70"
            style={styles.close}
          >
            <X size={16} color={C.ink} strokeWidth={1.9} absoluteStrokeWidth />
          </Pressable>
        </View>

        <View style={styles.sources}>
          {SOURCES.map(({ id, label, hint, Icon }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`${label}: ${hint}`}
              onPress={() => onPickSource(id)}
              className="active:opacity-80"
              style={styles.source}
            >
              <View style={styles.sourceIcon}>
                <Icon
                  size={22}
                  color={C.brandBlue}
                  strokeWidth={1.9}
                  absoluteStrokeWidth
                />
              </View>
              <Text style={styles.sourceLabel}>{label}</Text>
              <Text style={styles.sourceHint}>{hint}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.keepInMind}>
          <View style={styles.keepInMindHeader}>
            <Info
              size={16}
              color={C.link}
              strokeWidth={1.9}
              absoluteStrokeWidth
            />
            <Text style={styles.keepInMindTitle}>Please keep in mind</Text>
          </View>
          {KEEP_IN_MIND.map(item => (
            <View key={item} style={styles.keepInMindItem}>
              <View style={styles.checkIcon}>
                <CircleCheck
                  size={15}
                  color={C.success}
                  strokeWidth={1.9}
                  absoluteStrokeWidth
                />
              </View>
              <Text style={styles.keepInMindText}>{item}</Text>
            </View>
          ))}
        </View>

        <View style={styles.privacy}>
          <Lock
            size={13}
            color={C.muted}
            strokeWidth={1.9}
            absoluteStrokeWidth
          />
          <Text style={styles.privacyText}>
            Your prescription stays private and encrypted
          </Text>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: C.scrim,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    backgroundColor: C.surface,
    boxShadow: '0px -8px 30px rgba(11, 36, 66, 0.18)',
  },
  grabber: {
    alignSelf: 'center',
    marginTop: 10,
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.grabber,
  },
  header: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  title: {
    flex: 1,
    color: C.ink,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
  },
  close: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.chip,
  },
  sources: {
    marginTop: 17,
    flexDirection: 'row',
    gap: 10,
  },
  source: {
    flex: 1,
    minHeight: 118,
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 14,
    paddingHorizontal: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(33, 85, 151, 0.18)',
    backgroundColor: 'rgba(230, 238, 248, 0.6)',
  },
  sourceIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.surface,
    boxShadow: '0px 3px 10px rgba(11, 36, 66, 0.08)',
  },
  sourceLabel: {
    marginTop: 8,
    color: C.brandBlue,
    fontSize: 14,
    lineHeight: 17,
    fontWeight: '800',
  },
  sourceHint: {
    marginTop: 3,
    color: C.muted,
    fontSize: 10.5,
    lineHeight: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  keepInMind: {
    marginTop: 20,
    padding: 14,
    paddingBottom: 18,
    borderRadius: 16,
    backgroundColor: C.page,
    gap: 10,
  },
  keepInMindHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  keepInMindTitle: {
    color: C.ink,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '800',
  },
  keepInMindItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  checkIcon: {
    paddingTop: 1,
  },
  keepInMindText: {
    flex: 1,
    color: C.ink,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  privacy: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  privacyText: {
    color: C.muted,
    fontSize: 11.5,
    lineHeight: 14,
    fontWeight: '500',
  },
});
