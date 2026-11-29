import {
  MAX_PRESCRIPTION_BYTES,
  UNSUPPORTED_TYPE_MESSAGE,
  checkPrescriptionFile,
  describePrescriptionFile,
  formatFileSize,
} from '../utils/prescriptionFile';

describe('checkPrescriptionFile', () => {
  it('accepts a JPG photo and marks it as an image', () => {
    const result = checkPrescriptionFile({
      uri: 'file:///cache/rx.jpg',
      name: 'rx.jpg',
      type: 'image/jpeg',
      size: 800_000,
    });
    expect(result).toEqual({
      ok: true,
      file: {
        uri: 'file:///cache/rx.jpg',
        name: 'rx.jpg',
        mimeType: 'image/jpeg',
        size: 800_000,
        kind: 'image',
      },
    });
  });

  it('accepts a PDF and marks it as a pdf', () => {
    const result = checkPrescriptionFile({
      uri: 'content://docs/12',
      name: 'Prescription.pdf',
      type: 'application/pdf',
      size: 1_200_000,
    });
    expect(result.ok && result.file.kind).toBe('pdf');
  });

  it('falls back to the file extension when the type is missing or generic', () => {
    expect(
      checkPrescriptionFile({
        uri: 'file:///a.heic',
        name: 'a.heic',
        type: null,
        size: 10,
      }).ok,
    ).toBe(true);
    const generic = checkPrescriptionFile({
      uri: 'content://x',
      name: 'scan.PDF',
      type: 'application/octet-stream',
      size: 10,
    });
    expect(generic.ok && generic.file.mimeType).toBe('application/pdf');
  });

  it('normalises image/jpg to image/jpeg', () => {
    const result = checkPrescriptionFile({
      uri: 'file:///b',
      name: 'b',
      type: 'image/jpg',
      size: 5,
    });
    expect(result.ok && result.file.mimeType).toBe('image/jpeg');
  });

  it('rejects unsupported types', () => {
    expect(
      checkPrescriptionFile({
        uri: 'file:///c.docx',
        name: 'c.docx',
        type: null,
        size: 5,
      }),
    ).toEqual({ ok: false, message: UNSUPPORTED_TYPE_MESSAGE });
  });

  it('rejects files over 5 MB and says how big they are', () => {
    const result = checkPrescriptionFile({
      uri: 'file:///big.jpg',
      name: 'big.jpg',
      type: 'image/jpeg',
      size: MAX_PRESCRIPTION_BYTES + 1,
    });
    expect(result).toEqual({
      ok: false,
      message: 'This file is 5.0 MB. Please choose one under 5 MB.',
    });
  });

  it('allows exactly 5 MB and unknown sizes', () => {
    const base = { uri: 'file:///d.png', name: 'd.png', type: 'image/png' };
    expect(
      checkPrescriptionFile({ ...base, size: MAX_PRESCRIPTION_BYTES }).ok,
    ).toBe(true);
    const unknown = checkPrescriptionFile({ ...base, size: null });
    expect(unknown.ok && unknown.file.size).toBe(0);
  });

  it('uses the last part of the uri when the name is missing', () => {
    const result = checkPrescriptionFile({
      uri: 'file:///cache/IMG%2001.png',
      type: 'image/png',
      size: 1,
    });
    expect(result.ok && result.file.name).toBe('IMG 01.png');
  });
});

describe('formatting', () => {
  it('formats sizes in KB and MB', () => {
    expect(formatFileSize(200)).toBe('1 KB');
    expect(formatFileSize(840 * 1024)).toBe('840 KB');
    expect(formatFileSize(1.25 * 1024 * 1024)).toBe('1.3 MB');
  });

  it('describes a file by type label and size', () => {
    const base = { uri: 'u', name: 'n', kind: 'pdf' as const };
    expect(
      describePrescriptionFile({
        ...base,
        mimeType: 'application/pdf',
        size: 2 * 1024 * 1024,
      }),
    ).toBe('PDF · 2.0 MB');
    expect(
      describePrescriptionFile({ ...base, mimeType: 'image/heic', size: 0 }),
    ).toBe('HEIC');
  });
});
