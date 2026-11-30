import {
  closeDialog,
  confirmDialog,
  hideToast,
  orderDialogActions,
  showDialog,
  showToast,
  toast,
  useFeedbackStore,
} from '../feedback.store';

beforeEach(() => {
  useFeedbackStore.setState({ dialogs: [], toast: null });
});

describe('dialogs', () => {
  it('queues dialogs and shows the first', () => {
    showDialog({ title: 'First' });
    showDialog({ title: 'Second' });

    const [first, second] = useFeedbackStore.getState().dialogs;
    expect(first.title).toBe('First');
    expect(second.title).toBe('Second');

    closeDialog(first.id);
    expect(useFeedbackStore.getState().dialogs.map(dialog => dialog.title)).toEqual(['Second']);
  });

  it('resolves confirmDialog with the button that was pressed', async () => {
    const answer = confirmDialog({ title: 'Log out?', confirmLabel: 'Log out', destructive: true });
    const dialog = useFeedbackStore.getState().dialogs[0];

    expect(dialog.tone).toBe('danger');
    expect(dialog.actions?.map(action => [action.label, action.style])).toEqual([
      ['Cancel', 'cancel'],
      ['Log out', 'destructive'],
    ]);

    dialog.actions?.[1].onPress?.();
    await expect(answer).resolves.toBe(true);
  });

  it('resolves false when cancelled', async () => {
    const answer = confirmDialog({ title: 'Request a refund?', confirmLabel: 'Request' });
    const dialog = useFeedbackStore.getState().dialogs[0];

    expect(dialog.tone).toBe('primary');
    dialog.actions?.[0].onPress?.();
    await expect(answer).resolves.toBe(false);
  });

  it('puts cancel-style actions first and defaults to "Got it"', () => {
    expect(
      orderDialogActions([
        { label: 'Try again' },
        { label: 'Cancel', style: 'cancel' },
      ]).map(action => action.label),
    ).toEqual(['Cancel', 'Try again']);
    expect(orderDialogActions(undefined).map(action => action.label)).toEqual(['Got it']);
  });
});

describe('toasts', () => {
  it('replaces the toast that is showing', () => {
    toast.success('Coupon code copied');
    toast.error("Couldn't share. Try again.");

    expect(useFeedbackStore.getState().toast).toMatchObject({
      message: "Couldn't share. Try again.",
      tone: 'error',
    });
  });

  it('only hides the toast it was asked to hide', () => {
    showToast({ message: 'First' });
    const first = useFeedbackStore.getState().toast!;
    showToast({ message: 'Second' });

    hideToast(first.id);
    expect(useFeedbackStore.getState().toast?.message).toBe('Second');

    hideToast();
    expect(useFeedbackStore.getState().toast).toBeNull();
  });
});
