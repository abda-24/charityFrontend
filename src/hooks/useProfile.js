import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import userService from '../services/user.service';
import { useAuth } from './useAuth';
import { extractErrorMessage } from '../api/client';
import { resolveAvatarUrl } from '../utils/userImage';

const emptyProfile = {
  id: '',
  fullName: '',
  email: '',
  phoneNumber: '',
  role: '',
  status: '',
  profilePictureUrl: null,
};

/**
 * Loads and edits the authenticated user's profile.
 *
 *   const {
 *     profile, draft, setField, isDirty,
 *     loading, saving, error,
 *     save, reset, changePassword,
 *   } = useProfile();
 */
export const useProfile = () => {
  const { user, updateUser } = useAuth();
  const { t } = useTranslation();

  const [profile, setProfile] = useState(emptyProfile);
  const [draft, setDraft] = useState({ fullName: '', phoneNumber: '', avatarFile: null, avatarPreview: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const applyServerProfile = useCallback((p) => {
    setProfile(p);
    setDraft({
      fullName: p.fullName ?? '',
      phoneNumber: p.phoneNumber ?? '',
      avatarFile: null,
      avatarPreview: null,
    });
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const p = await userService.getProfile();
      if (p) applyServerProfile(p);
      return p;
    } catch (err) {
      setError(extractErrorMessage(err, t('profile.errors.loadFailed')));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [applyServerProfile]);

  useEffect(() => {
    // Defer the fetch's setState calls out of the effect body — matches the
    // pattern in useApi and keeps `react-hooks/set-state-in-effect` happy.
    Promise.resolve().then(() => refresh().catch(() => {}));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setField = useCallback((name, value) => {
    setDraft((prev) => ({ ...prev, [name]: value }));
  }, []);

  const setAvatar = useCallback((file, previewUrl) => {
    setDraft((prev) => ({ ...prev, avatarFile: file, avatarPreview: previewUrl }));
  }, []);

  const reset = useCallback(() => {
    setDraft({
      fullName: profile.fullName ?? '',
      phoneNumber: profile.phoneNumber ?? '',
      avatarFile: null,
      avatarPreview: null,
    });
  }, [profile]);

  const isDirty = useMemo(() => {
    if (draft.avatarFile) return true;
    if ((draft.fullName ?? '').trim() !== (profile.fullName ?? '').trim()) return true;
    if ((draft.phoneNumber ?? '').trim() !== (profile.phoneNumber ?? '').trim()) return true;
    return false;
  }, [draft, profile]);

  const save = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = {};
      const trimmedName = (draft.fullName ?? '').trim();
      const trimmedPhone = (draft.phoneNumber ?? '').trim();
      if (trimmedName !== (profile.fullName ?? '').trim()) payload.fullName = trimmedName;
      if (trimmedPhone !== (profile.phoneNumber ?? '').trim()) payload.phoneNumber = trimmedPhone;
      if (draft.avatarFile) payload.profileImage = draft.avatarFile;

      await userService.updateProfile(payload);

      // Re-fetch so we get the server-resolved (absolute) avatar URL & any normalization.
      const refreshed = await userService.getProfile();
      if (refreshed) applyServerProfile(refreshed);

      // Keep AuthContext (sidebar/header) in sync.
      updateUser?.({
        fullName: refreshed?.fullName ?? trimmedName,
        phoneNumber: refreshed?.phoneNumber ?? trimmedPhone,
        profileImage: resolveAvatarUrl(refreshed?.profilePictureUrl) ?? user?.profileImage,
      });

      return refreshed;
    } catch (err) {
      const msg = extractErrorMessage(err, t('profile.errors.saveFailed'));
      setError(msg);
      throw new Error(msg, { cause: err });
    } finally {
      setSaving(false);
    }
  }, [draft, profile, applyServerProfile, updateUser, user]);

  const changePassword = useCallback(async ({ currentPassword, newPassword }) => {
    try {
      return await userService.changePassword({ currentPassword, newPassword });
    } catch (err) {
      throw new Error(extractErrorMessage(err, t('profile.errors.changePasswordFailed')), { cause: err });
    }
  }, []);

  return {
    profile,
    draft,
    isDirty,
    loading,
    saving,
    error,
    setField,
    setAvatar,
    reset,
    refresh,
    save,
    changePassword,
  };
};

export default useProfile;
