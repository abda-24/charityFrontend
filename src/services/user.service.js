import api from '../api/client';

const unwrap = (res) => res.data;

/**
 * @typedef {Object} UserProfile
 * @property {string} id
 * @property {string} fullName
 * @property {string} email
 * @property {string} phoneNumber
 * @property {string} role
 * @property {string} status
 * @property {string | null} profilePictureUrl
 */

/**
 * @typedef {Object} UpdateProfilePayload
 * @property {string} [fullName]
 * @property {string} [phoneNumber]
 * @property {File}   [profileImage]
 */

/**
 * @typedef {Object} ChangePasswordPayload
 * @property {string} currentPassword
 * @property {string} newPassword
 */

const toFormData = ({ fullName, phoneNumber, profileImage } = {}) => {
  const fd = new FormData();
  if (fullName !== undefined && fullName !== null) fd.append('FullName', fullName);
  if (phoneNumber !== undefined && phoneNumber !== null) fd.append('PhoneNumber', phoneNumber);
  if (profileImage instanceof File) fd.append('ProfileImage', profileImage);
  return fd;
};

const normalizeProfile = (raw) => {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: raw.id ?? raw.Id ?? '',
    fullName: raw.fullName ?? raw.FullName ?? '',
    email: raw.email ?? raw.Email ?? '',
    phoneNumber: raw.phoneNumber ?? raw.PhoneNumber ?? '',
    role: raw.role ?? raw.Role ?? '',
    status: raw.status ?? raw.Status ?? '',
    profilePictureUrl: raw.profilePictureUrl ?? raw.ProfilePictureUrl ?? null,
  };
};

const userService = {
  /** @returns {Promise<UserProfile>} */
  getProfile: () => api.get('/api/Users/profile').then(unwrap).then(normalizeProfile),

  /**
   * @param {UpdateProfilePayload | FormData} payload
   */
  updateProfile: (payload) => {
    const body = payload instanceof FormData ? payload : toFormData(payload);
    return api
      .put('/api/Users/profile', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(unwrap);
  },

  /** @param {ChangePasswordPayload} payload */
  changePassword: ({ currentPassword, newPassword }) =>
    api
      .post('/api/Users/change-password', {
        CurrentPassword: currentPassword,
        NewPassword: newPassword,
      })
      .then(unwrap),
};

export { normalizeProfile, toFormData };
export default userService;
