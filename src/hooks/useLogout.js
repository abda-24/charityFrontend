import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from './useAuth';
import notify from '../utils/notify';
import { PATHS } from '../constants/routes';

/**
 * Coordinates the logout flow: opens the confirmation modal, calls
 * `logout()` on the AuthContext (which clears localStorage + resets user
 * state), shows a goodbye toast, and redirects home. The brief `signingOut`
 * state lets the confirm button render a spinner instead of letting the
 * user double-click.
 *
 * @param {{ redirectTo?: string }} [opts]
 * @returns {{
 *   confirmOpen: boolean,
 *   signingOut: boolean,
 *   requestLogout: () => void,
 *   cancelLogout: () => void,
 *   confirmLogout: () => Promise<void>,
 * }}
 */
export const useLogout = ({ redirectTo = PATHS.HOME } = {}) => {
  const { t } = useTranslation();
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const requestLogout = useCallback(() => {
    if (!user) return;
    setConfirmOpen(true);
  }, [user]);

  const cancelLogout = useCallback(() => {
    if (signingOut) return;
    setConfirmOpen(false);
  }, [signingOut]);

  const confirmLogout = useCallback(async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      // Tiny await so the spinner is perceivable and any pending writes flush.
      await Promise.resolve();
      logout();
      notify.success(t('logout.success'));
      navigate(redirectTo, { replace: true });
    } finally {
      setSigningOut(false);
      setConfirmOpen(false);
    }
  }, [signingOut, logout, navigate, redirectTo]);

  return { confirmOpen, signingOut, requestLogout, cancelLogout, confirmLogout };
};
