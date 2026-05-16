import i18n from '../i18n/i18n.js';

// Egyptian mobile numbers: 010 / 011 / 012 / 015 prefixes, total 11 digits.
// Accept with or without +20 / 0020 country prefix, and incidental spaces/dashes.
const stripPhone = (raw = '') => String(raw).replace(/[\s-]/g, '');

export const isValidEgyptianPhone = (raw) => {
  const v = stripPhone(raw);
  if (!v) return false;
  const local = v.startsWith('+20')
    ? v.slice(3)
    : v.startsWith('0020')
    ? v.slice(4)
    : v.startsWith('20') && v.length === 12
    ? v.slice(2)
    : v;
  return /^01[0125]\d{8}$/.test(local);
};

export const isValidFullName = (raw = '') => {
  const v = String(raw).trim();
  if (v.length < 3 || v.length > 60) return false;
  // Arabic letters, Latin letters, spaces, common name marks.
  return /^[\p{Script=Arabic}A-Za-z\s.'-]+$/u.test(v);
};

export const passwordStrength = (raw = '') => {
  const v = String(raw);
  let score = 0;
  if (v.length >= 8) score += 1;
  if (v.length >= 12) score += 1;
  if (/[A-Z]/.test(v)) score += 1;
  if (/[a-z]/.test(v)) score += 1;
  if (/\d/.test(v)) score += 1;
  if (/[^A-Za-z0-9]/.test(v)) score += 1;
  return Math.min(score, 5);
};

export const validateProfileForm = ({ fullName, phoneNumber }) => {
  const errors = {};
  if (!isValidFullName(fullName)) {
    errors.fullName = i18n.t('profile.validation.nameLength');
  }
  if (phoneNumber && !isValidEgyptianPhone(phoneNumber)) {
    errors.phoneNumber = i18n.t('profile.validation.phoneInvalid');
  }
  return errors;
};

export const validatePasswordForm = ({ currentPassword, newPassword, confirmPassword }) => {
  const errors = {};
  if (!currentPassword) {
    errors.currentPassword = i18n.t('profile.validation.currentPasswordRequired');
  }
  if (!newPassword || newPassword.length < 8) {
    errors.newPassword = i18n.t('profile.validation.newPasswordMin');
  } else if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
    errors.newPassword = i18n.t('profile.validation.newPasswordChars');
  } else if (newPassword === currentPassword) {
    errors.newPassword = i18n.t('profile.validation.newPasswordSame');
  }
  if (newPassword !== confirmPassword) {
    errors.confirmPassword = i18n.t('profile.validation.passwordMatch');
  }
  return errors;
};

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

export const validateAvatarFile = (file) => {
  if (!(file instanceof File)) return i18n.t('profile.validation.invalidFile');
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return i18n.t('profile.validation.unsupportedFormat');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return i18n.t('profile.validation.fileTooLarge');
  }
  return null;
};

export const AVATAR_LIMITS = {
  types: ALLOWED_IMAGE_TYPES,
  maxBytes: MAX_IMAGE_BYTES,
};
