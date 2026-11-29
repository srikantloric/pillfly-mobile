import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Calendar,
  CircleHelp,
  Eye,
  Lock,
  Phone,
  Pill,
  Stethoscope,
  Truck,
  Upload,
  User,
  type LucideIcon,
} from 'lucide-react-native';

import { useStatusBarStyle } from '@/components/header/useStatusBarStyle';
import { Text } from '@/components/ui/Text';
import { HelpContactSheet } from '@/features/profile/components';
import type { AppStackParamList } from '@/types/navigation.types';
import {
  SUPPORT_PHONE_DISPLAY,
  openSupportPhone,
} from '@/utils/supportContact';

import {
  PrescriptionSourceSheet,
  type PrescriptionSource,
} from '../components/PrescriptionSourceSheet';
import { SelectedPrescriptionCard } from '../components/SelectedPrescriptionCard';
import { pickPrescription } from '../utils/pickPrescription';
import type { PickedPrescription } from '../utils/prescriptionFile';
import {
  PRESCRIPTION_COLORS as C,
  PRESCRIPTION_GRADIENT,
} from '../prescription.theme';

const APP_BAR_HEIGHT = 56;

const FORMATS = ['JPG', 'PNG', 'PDF', 'HEIC'];
const MAX_SIZE_LABEL = 'Max 5 MB';

const VALID_CHECKS: { label: string; Icon: LucideIcon }[] = [
  { label: 'Doctor name & signature', Icon: Stethoscope },
  { label: 'Patient name & age', Icon: User },
  { label: 'Date of prescription', Icon: Calendar },
  { label: 'Medicines & dosage', Icon: Pill },
];

type Step = {
  title: string;
  detail: string;
  Icon: LucideIcon;
  tag?: string;
  primary?: boolean;
};

const NEXT_STEPS: Step[] = [
  {
    title: 'Upload your prescription',
    detail: 'Takes less than 30 seconds',
    Icon: Upload,
    primary: true,
  },
  {
    title: 'Pharmacist call',
    detail: 'A licensed pharmacist confirms your medicines',
    Icon: Phone,
    tag: 'Free',
  },
  {
    title: 'Delivered to your door',
    detail: 'Genuine medicines in as fast as 30 min',
    Icon: Truck,
  },
];

// Let the source sheet finish closing before the camera / picker opens on top.
const SHEET_CLOSE_DELAY_MS = 250;

/**
 * Penpot "02 – Upload Prescription": explains what a valid prescription shows and
 * what happens after upload; the dashed zone opens the camera / gallery / files sheet.
 */
export function UploadPrescriptionScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const route = useRoute<RouteProp<AppStackParamList, 'UploadPrescription'>>();
  const insets = useSafeAreaInsets();
  const [sourceOpen, setSourceOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [picked, setPicked] = useState<PickedPrescription | null>(null);
  const picking = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useStatusBarStyle('dark-content');

  // Opened from the Home camera button: go straight to choosing a source.
  const openSourceOnArrival = route.params?.openSource === true;
  useEffect(() => {
    if (openSourceOnArrival) {
      setSourceOpen(true);
    }
  }, [openSourceOnArrival]);

  const onPickSource = useCallback((source: PrescriptionSource) => {
    setSourceOpen(false);
    if (picking.current) {
      return;
    }
    picking.current = true;
    setTimeout(() => {
      pickPrescription(source)
        .then(outcome => {
          if (!mounted.current) {
            return;
          }
          if (outcome.status === 'picked') {
            setPicked(outcome.file);
          } else if (outcome.status === 'error') {
            // Android: let Back and a tap outside dismiss it.
            Alert.alert(
              "Couldn't use that file",
              outcome.message,
              [{ text: 'OK' }],
              {
                cancelable: true,
              },
            );
          }
        })
        .finally(() => {
          picking.current = false;
        });
    }, SHEET_CLOSE_DELAY_MS);
  }, []);

  const onSubmit = useCallback(() => {
    // Picking and checks are done; there is no prescription upload API yet.
    Alert.alert(
      'Upload coming soon',
      `Sending prescriptions from the app isn't live yet. Call us on ${SUPPORT_PHONE_DISPLAY} and a pharmacist will take your order.`,
      [
        { text: 'Call us', onPress: openSupportPhone },
        { text: 'OK', style: 'cancel' },
      ],
      { cancelable: true },
    );
  }, []);

  const onViewSample = useCallback(() => {
    Alert.alert(
      'What a valid prescription shows',
      "The doctor's name and signature, the patient's name and age, the date, and each medicine with its dosage. A sample image is coming soon.",
      [{ text: 'OK' }],
      { cancelable: true },
    );
  }, []);

  return (
    <View style={styles.screen}>
      <View style={[styles.appBar, { paddingTop: insets.top }]}>
        <View style={styles.appBarRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={10}
            onPress={navigation.goBack}
            className="active:opacity-70"
            style={styles.appBarIcon}
          >
            <ArrowLeft
              size={22}
              color={C.ink}
              strokeWidth={1.9}
              absoluteStrokeWidth
            />
          </Pressable>
          <Text style={styles.appBarTitle} numberOfLines={1}>
            Upload Prescription
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Help"
            hitSlop={10}
            onPress={() => setHelpOpen(true)}
            className="active:opacity-70"
            style={styles.appBarIcon}
          >
            <CircleHelp
              size={21}
              color={C.muted}
              strokeWidth={1.9}
              absoluteStrokeWidth
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 22 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>
          Upload your prescription to start ordering
        </Text>
        <Text style={styles.helper}>
          Make sure it’s valid and clearly shows the doctor, patient and
          medicine details.
        </Text>

        {picked ? (
          <SelectedPrescriptionCard
            file={picked}
            onChange={() => setSourceOpen(true)}
            onRemove={() => setPicked(null)}
            onSubmit={onSubmit}
          />
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Upload prescription: take a photo, pick from gallery or add a PDF"
            onPress={() => setSourceOpen(true)}
            className="active:opacity-90"
            style={styles.zone}
          >
            <LinearGradient
              colors={['rgba(226, 242, 238, 0.7)', 'rgba(255, 255, 255, 0)']}
              style={styles.zoneTint}
            />
            <View style={styles.zoneIconShadow}>
              <LinearGradient
                {...PRESCRIPTION_GRADIENT}
                style={styles.zoneIcon}
              >
                <Upload
                  size={26}
                  color="#FFFFFF"
                  strokeWidth={2.2}
                  absoluteStrokeWidth
                />
              </LinearGradient>
            </View>
            <Text style={styles.zoneTitle}>Upload prescription</Text>
            <Text style={styles.zoneHint}>
              Take a photo, pick from gallery or add a PDF
            </Text>
            <View style={styles.formats}>
              {FORMATS.map(format => (
                <View key={format} style={styles.format}>
                  <Text style={styles.formatText}>{format}</Text>
                </View>
              ))}
              <View style={[styles.format, styles.formatLimit]}>
                <Text style={[styles.formatText, styles.formatLimitText]}>
                  {MAX_SIZE_LABEL}
                </Text>
              </View>
            </View>
          </Pressable>
        )}

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>
            What a valid prescription shows
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View sample prescription"
            hitSlop={8}
            onPress={onViewSample}
            className="active:opacity-70"
            style={styles.viewSample}
          >
            <Eye
              size={15}
              color={C.link}
              strokeWidth={1.9}
              absoluteStrokeWidth
            />
            <Text style={styles.viewSampleText}>View sample</Text>
          </Pressable>
        </View>

        <View style={styles.checks}>
          {VALID_CHECKS.map(({ label, Icon }) => (
            <View key={label} style={styles.check}>
              <View style={styles.checkIcon}>
                <Icon
                  size={17}
                  color={C.mintIcon}
                  strokeWidth={1.9}
                  absoluteStrokeWidth
                />
              </View>
              <Text style={styles.checkText}>{label}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.sectionTitle, styles.nextTitle]}>
          What happens next
        </Text>
        <View style={styles.steps}>
          {NEXT_STEPS.map((step, index) => {
            const last = index === NEXT_STEPS.length - 1;
            return (
              <View
                key={step.title}
                style={[styles.step, !last && styles.stepWithConnector]}
              >
                <View style={styles.stepRail}>
                  {step.primary ? (
                    <LinearGradient
                      {...PRESCRIPTION_GRADIENT}
                      style={styles.stepIcon}
                    >
                      <step.Icon
                        size={18}
                        color="#FFFFFF"
                        strokeWidth={1.9}
                        absoluteStrokeWidth
                      />
                    </LinearGradient>
                  ) : (
                    <View style={[styles.stepIcon, styles.stepIconQuiet]}>
                      <step.Icon
                        size={18}
                        color={C.brandBlue}
                        strokeWidth={1.9}
                        absoluteStrokeWidth
                      />
                    </View>
                  )}
                  {last ? null : <View style={styles.connector} />}
                </View>
                <View style={[styles.stepBody, !last && styles.stepBodySpaced]}>
                  <View style={styles.stepTitleRow}>
                    <Text style={styles.stepTitle}>{step.title}</Text>
                    {step.tag ? (
                      <View style={styles.tag}>
                        <Text style={styles.tagText}>{step.tag}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.stepDetail}>{step.detail}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.privacy}>
          <Lock
            size={13}
            color={C.muted}
            strokeWidth={1.9}
            absoluteStrokeWidth
          />
          <Text style={styles.privacyText}>
            Only our licensed pharmacists can see your prescription
          </Text>
        </View>
      </ScrollView>

      <PrescriptionSourceSheet
        visible={sourceOpen}
        onClose={() => setSourceOpen(false)}
        onPickSource={onPickSource}
      />
      <HelpContactSheet visible={helpOpen} onClose={() => setHelpOpen(false)} />
    </View>
  );
}

// Layout from the design (390 wide): heading 122, helper 180, zone 238–414, valid
// prescription section 438, cards 470–596, next steps 624, card 656–860, privacy 876.
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.page,
  },
  appBar: {
    zIndex: 1,
    backgroundColor: C.surface,
    boxShadow: '0px 2px 10px rgba(11, 36, 66, 0.05)',
  },
  appBarRow: {
    height: APP_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 19,
  },
  appBarIcon: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appBarTitle: {
    flex: 1,
    marginLeft: 12,
    color: C.ink,
    fontSize: 17,
    lineHeight: 21,
    fontWeight: '700',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: 22,
    paddingHorizontal: 20,
  },
  heading: {
    color: C.ink,
    fontSize: 21,
    lineHeight: 26,
    fontWeight: '800',
  },
  helper: {
    marginTop: 5,
    color: C.muted,
    fontSize: 13.5,
    lineHeight: 19.5,
    fontWeight: '500',
  },
  zone: {
    marginTop: 18,
    alignItems: 'center',
    paddingTop: 22,
    paddingBottom: 14,
    paddingHorizontal: 12,
    borderRadius: 22,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(86, 176, 162, 0.7)',
    backgroundColor: C.surface,
    overflow: 'hidden',
  },
  zoneTint: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  zoneIconShadow: {
    borderRadius: 30,
    boxShadow: '0px 8px 16px rgba(33, 85, 151, 0.35)',
  },
  zoneIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoneTitle: {
    marginTop: 12,
    color: C.brandBlue,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '800',
  },
  zoneHint: {
    marginTop: 4,
    color: C.muted,
    fontSize: 12.5,
    lineHeight: 15,
    fontWeight: '500',
    textAlign: 'center',
  },
  formats: {
    marginTop: 11,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  format: {
    height: 18,
    paddingHorizontal: 7,
    borderRadius: 8,
    justifyContent: 'center',
    backgroundColor: C.chip,
  },
  formatText: {
    color: C.muted,
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '700',
  },
  formatLimit: {
    backgroundColor: C.blueTint,
  },
  formatLimitText: {
    color: C.brandBlue,
  },
  sectionRow: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    flexShrink: 1,
    color: C.ink,
    fontSize: 15.5,
    lineHeight: 19,
    fontWeight: '800',
  },
  viewSample: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewSampleText: {
    color: C.link,
    fontSize: 12.5,
    lineHeight: 15,
    fontWeight: '700',
  },
  checks: {
    marginTop: 13,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  check: {
    // Two columns with a 10 gap.
    flexBasis: '48%',
    flexGrow: 1,
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.cardBorder,
    backgroundColor: C.surface,
  },
  checkIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.mint,
  },
  checkText: {
    flex: 1,
    color: C.ink,
    fontSize: 12,
    lineHeight: 15.5,
    fontWeight: '700',
  },
  nextTitle: {
    marginTop: 28,
  },
  steps: {
    marginTop: 13,
    paddingTop: 18,
    paddingBottom: 24,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.cardBorder,
    backgroundColor: C.surface,
  },
  step: {
    flexDirection: 'row',
    gap: 12,
  },
  stepWithConnector: {
    minHeight: 62,
  },
  stepRail: {
    width: 38,
    alignItems: 'center',
  },
  stepIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIconQuiet: {
    backgroundColor: C.blueTint,
  },
  connector: {
    flex: 1,
    minHeight: 24,
    width: 1.5,
    backgroundColor: C.connector,
  },
  stepBody: {
    flex: 1,
    paddingTop: 1,
  },
  // Room before the next step when the text runs long (large font sizes).
  stepBodySpaced: {
    paddingBottom: 10,
  },
  stepTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  stepTitle: {
    flex: 1,
    color: C.ink,
    fontSize: 14,
    lineHeight: 17,
    fontWeight: '700',
  },
  tag: {
    height: 18,
    paddingHorizontal: 8,
    borderRadius: 10,
    justifyContent: 'center',
    backgroundColor: C.successTint,
  },
  tagText: {
    color: C.success,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '800',
  },
  stepDetail: {
    marginTop: 3,
    color: C.muted,
    fontSize: 11.5,
    lineHeight: 15.5,
    fontWeight: '500',
  },
  privacy: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  privacyText: {
    flexShrink: 1,
    textAlign: 'center',
    color: C.muted,
    fontSize: 11.5,
    lineHeight: 14,
    fontWeight: '500',
  },
});
