import Clipboard from '@react-native-clipboard/clipboard';

import { toast } from '@/components/feedback';

export async function copyToClipboard(
  text: string,
  successMessage = 'Copied to clipboard',
): Promise<boolean> {
  const value = text.trim();
  if (!value) {
    return false;
  }

  try {
    Clipboard.setString(value);
    toast.success(successMessage);
    return true;
  } catch {
    toast.error("Couldn't copy. Try again.");
    return false;
  }
}
