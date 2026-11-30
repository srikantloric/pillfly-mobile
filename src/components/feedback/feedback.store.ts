import type { LucideIcon } from 'lucide-react-native';
import { create } from 'zustand';

/**
 * In-app replacements for React Native's Alert.alert and native toasts, from Penpot
 * "🧩 Dialogs & Toasts". Call these from anywhere (screens, hooks, plain utils); the one
 * <FeedbackHost /> in App.tsx draws them.
 */

/** primary: navy question · danger: red, for destructive confirms · info: teal notice · error: something failed. */
export type DialogTone = 'primary' | 'danger' | 'info' | 'error';

/** cancel: outlined · default: navy · destructive: red. */
export type DialogActionStyle = 'default' | 'cancel' | 'destructive';

export type DialogAction = {
  label: string;
  style?: DialogActionStyle;
  onPress?: () => void;
};

export type DialogOptions = {
  title: string;
  message?: string;
  tone?: DialogTone;
  /** Shown in the tinted circle; each tone has a default. */
  icon?: LucideIcon;
  /** Left to right (or top to bottom past two); cancel-style actions go first. Defaults to "Got it". */
  actions?: DialogAction[];
  /** Back button and a tap outside close it, running the cancel action if there is one. Default true. */
  dismissable?: boolean;
};

export type ConfirmOptions = Omit<DialogOptions, 'actions'> & {
  confirmLabel: string;
  cancelLabel?: string;
  /** Red confirm button for actions that can't be taken back. */
  destructive?: boolean;
};

export type ToastTone = 'success' | 'error' | 'info';

export type ToastOptions = {
  message: string;
  tone?: ToastTone;
  /** Short uppercase action on the right, e.g. UNDO or RETRY. */
  action?: { label: string; onPress: () => void };
  /** Default 3 s, or 5 s with an action. */
  durationMs?: number;
};

const DEFAULT_ACTIONS: DialogAction[] = [{ label: 'Got it' }];

/** Cancel-style actions first, as in the design ("Cancel" left of "Log out"). */
export function orderDialogActions(actions: DialogAction[] | undefined): DialogAction[] {
  const list = actions && actions.length > 0 ? actions : DEFAULT_ACTIONS;
  return [
    ...list.filter(action => action.style === 'cancel'),
    ...list.filter(action => action.style !== 'cancel'),
  ];
}

export type QueuedDialog = DialogOptions & { id: number };
export type ShownToast = ToastOptions & { id: number };

type FeedbackState = {
  /** The first one is on screen; the rest wait their turn. */
  dialogs: QueuedDialog[];
  toast: ShownToast | null;
};

export const useFeedbackStore = create<FeedbackState>(() => ({
  dialogs: [],
  toast: null,
}));

let nextId = 1;

export function showDialog(options: DialogOptions): void {
  const dialog = { ...options, id: nextId++ };
  useFeedbackStore.setState(state => ({ dialogs: [...state.dialogs, dialog] }));
}

/** Removes a dialog without running any of its actions. */
export function closeDialog(id: number): void {
  useFeedbackStore.setState(state => ({
    dialogs: state.dialogs.filter(dialog => dialog.id !== id),
  }));
}

/** Two-button question; resolves true for the confirm button, false for cancel or dismiss. */
export function confirmDialog({
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  tone = destructive ? 'danger' : 'primary',
  ...rest
}: ConfirmOptions): Promise<boolean> {
  return new Promise(resolve => {
    showDialog({
      ...rest,
      tone,
      actions: [
        { label: cancelLabel, style: 'cancel', onPress: () => resolve(false) },
        {
          label: confirmLabel,
          style: destructive ? 'destructive' : 'default',
          onPress: () => resolve(true),
        },
      ],
    });
  });
}

/** Replaces any toast already showing. */
export function showToast(options: ToastOptions): void {
  useFeedbackStore.setState({ toast: { ...options, id: nextId++ } });
}

export function hideToast(id?: number): void {
  useFeedbackStore.setState(state =>
    id == null || state.toast?.id === id ? { toast: null } : state,
  );
}

export const toast = {
  show: showToast,
  success: (message: string, action?: ToastOptions['action']) =>
    showToast({ message, tone: 'success', action }),
  error: (message: string, action?: ToastOptions['action']) =>
    showToast({ message, tone: 'error', action }),
  info: (message: string, action?: ToastOptions['action']) =>
    showToast({ message, tone: 'info', action }),
};
