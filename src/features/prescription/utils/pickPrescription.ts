import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';
import {
  launchCamera,
  launchImageLibrary,
  type ErrorCode,
  type ImagePickerResponse,
} from 'react-native-image-picker';

import type { PrescriptionSource } from '../components/PrescriptionSourceSheet';
import {
  checkPrescriptionFile,
  type PickedPrescription,
} from './prescriptionFile';

export type PickOutcome =
  | { status: 'picked'; file: PickedPrescription }
  | { status: 'cancelled' }
  | { status: 'error'; message: string };

const GENERIC_ERROR = 'Something went wrong. Please try again.';

// Long side capped at 2400 px: plenty for reading a prescription, and keeps phone
// photos well under the 5 MB limit.
const IMAGE_OPTIONS = {
  mediaType: 'photo',
  maxWidth: 2400,
  maxHeight: 2400,
  quality: 0.9,
} as const;

function imageErrorMessage(code: ErrorCode): string {
  switch (code) {
    case 'camera_unavailable':
      return "Your phone's camera isn't available right now.";
    case 'permission':
      return 'Pillfly needs permission to use your camera or photos. You can allow it in Settings.';
    default:
      return GENERIC_ERROR;
  }
}

function fromImageResponse(response: ImagePickerResponse): PickOutcome {
  if (response.didCancel) {
    return { status: 'cancelled' };
  }
  if (response.errorCode) {
    return { status: 'error', message: imageErrorMessage(response.errorCode) };
  }
  const asset = response.assets?.[0];
  if (!asset?.uri) {
    return { status: 'error', message: GENERIC_ERROR };
  }
  const check = checkPrescriptionFile({
    uri: asset.uri,
    name: asset.fileName,
    type: asset.type,
    size: asset.fileSize,
  });
  return check.ok
    ? { status: 'picked', file: check.file }
    : { status: 'error', message: check.message };
}

/** Open the camera, gallery or file browser and check what the user picked. */
export async function pickPrescription(
  source: PrescriptionSource,
): Promise<PickOutcome> {
  try {
    if (source === 'camera') {
      return fromImageResponse(
        await launchCamera({ ...IMAGE_OPTIONS, saveToPhotos: false }),
      );
    }
    if (source === 'gallery') {
      return fromImageResponse(
        await launchImageLibrary({ ...IMAGE_OPTIONS, selectionLimit: 1 }),
      );
    }

    const [document] = await pick({ type: [types.pdf] });
    if (!document) {
      return { status: 'cancelled' };
    }
    const check = checkPrescriptionFile({
      uri: document.uri,
      name: document.name,
      type: document.type,
      size: document.size,
    });
    return check.ok
      ? { status: 'picked', file: check.file }
      : { status: 'error', message: check.message };
  } catch (error) {
    if (
      isErrorWithCode(error) &&
      error.code === errorCodes.OPERATION_CANCELED
    ) {
      return { status: 'cancelled' };
    }
    return { status: 'error', message: GENERIC_ERROR };
  }
}
