import { useEffect } from 'react';
import { useBeforeUnload, useBlocker } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * Guards a form against accidental navigation when it has unsaved changes.
 *
 *   const { blocker } = useUnsavedChanges(isDirty, { message });
 *   {blocker?.state === 'blocked' && <ConfirmLeaveModal blocker={blocker} />}
 */
export const useUnsavedChanges = (isDirty, { message } = {}) => {
  const { t } = useTranslation();
  const resolvedMessage = message ?? t('confirmLeave.message');

  useBeforeUnload(
    (event) => {
      if (!isDirty) return;
      event.preventDefault();
      event.returnValue = resolvedMessage;
      return resolvedMessage;
    },
  );

  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    return isDirty && currentLocation.pathname !== nextLocation.pathname;
  });

  useEffect(() => {
    if (!isDirty && blocker?.state === 'blocked') {
      blocker.reset?.();
    }
  }, [isDirty, blocker]);

  return { blocker, message: resolvedMessage };
};

export default useUnsavedChanges;
