/** Upload limit shown on the screen ("Max 5 MB"). */
export const MAX_PRESCRIPTION_BYTES = 5 * 1024 * 1024;

export type PrescriptionKind = 'image' | 'pdf';

/** A prescription the user picked and that passed the type and size checks. */
export type PickedPrescription = {
  uri: string;
  name: string;
  mimeType: string;
  /** Bytes; 0 when the picker couldn't tell. */
  size: number;
  kind: PrescriptionKind;
};

/** What the camera, gallery or document picker hands back. */
export type RawPickedFile = {
  uri: string;
  name?: string | null;
  type?: string | null;
  size?: number | null;
};

export type PrescriptionCheck =
  | { ok: true; file: PickedPrescription }
  | { ok: false; message: string };

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
  pdf: 'application/pdf',
};

const ALLOWED_MIME_TYPES = new Set(Object.values(MIME_BY_EXTENSION));

const LABEL_BY_MIME: Record<string, string> = {
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
  'image/heic': 'HEIC',
  'image/heif': 'HEIC',
  'application/pdf': 'PDF',
};

export const UNSUPPORTED_TYPE_MESSAGE =
  'Please choose a JPG, PNG, PDF, WebP or HEIC file.';

function extensionOf(name: string): string | undefined {
  const match = /\.([a-z0-9]+)$/i.exec(name);
  return match ? match[1].toLowerCase() : undefined;
}

function normaliseMime(type: string | null | undefined): string | undefined {
  const mime = type?.trim().toLowerCase();
  if (!mime) {
    return undefined;
  }
  return mime === 'image/jpg' ? 'image/jpeg' : mime;
}

function nameFromUri(uri: string): string {
  const last = uri.split(/[/\\]/).pop();
  return last ? decodeURIComponent(last) : 'prescription';
}

/** Type and size checks from the design: JPG, PNG, PDF, WebP or HEIC, under 5 MB. */
export function checkPrescriptionFile(raw: RawPickedFile): PrescriptionCheck {
  const name = raw.name?.trim() || nameFromUri(raw.uri);
  const extension = extensionOf(name);
  const fromType = normaliseMime(raw.type);
  const mimeType =
    fromType && ALLOWED_MIME_TYPES.has(fromType)
      ? fromType
      : extension
      ? MIME_BY_EXTENSION[extension]
      : undefined;

  if (!mimeType) {
    return { ok: false, message: UNSUPPORTED_TYPE_MESSAGE };
  }

  const size = raw.size != null && raw.size > 0 ? raw.size : 0;
  if (size > MAX_PRESCRIPTION_BYTES) {
    return {
      ok: false,
      message: `This file is ${formatFileSize(
        size,
      )}. Please choose one under 5 MB.`,
    };
  }

  return {
    ok: true,
    file: {
      uri: raw.uri,
      name,
      mimeType,
      size,
      kind: mimeType === 'application/pdf' ? 'pdf' : 'image',
    },
  };
}

/** "840 KB", "1.2 MB". */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** "PDF · 1.2 MB" (size left out when unknown). */
export function describePrescriptionFile(file: PickedPrescription): string {
  const label = LABEL_BY_MIME[file.mimeType] ?? 'File';
  return file.size > 0 ? `${label} · ${formatFileSize(file.size)}` : label;
}
