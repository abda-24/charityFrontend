// Four actors. ROLES.VOLUNTEER is kept as an alias of USER for back-compat
// with any existing imports — donors and volunteers are the same actor.
export const ROLES = Object.freeze({
  ADMIN: 'admin',
  USER: 'user',
  VOLUNTEER: 'user',
  BENEFICIARY: 'beneficiary',
  ORGANIZATION: 'organization',
});

// Backend sometimes returns role as a numeric enum, sometimes as a string,
// sometimes capitalized. normalizeRole funnels every shape into one of the
// ROLES values above so the rest of the app only has to deal with one form.
const NUMERIC_ROLE_MAP = {
  0: ROLES.ADMIN,
  1: ROLES.USER,
  2: ROLES.BENEFICIARY,
  3: ROLES.ORGANIZATION,
};

export const normalizeRole = (raw) => {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') return NUMERIC_ROLE_MAP[raw] ?? null;
  const lower = String(raw).trim().toLowerCase();
  if (NUMERIC_ROLE_MAP[lower] !== undefined) return NUMERIC_ROLE_MAP[lower];
  if (Object.values(ROLES).includes(lower)) return lower;
  return null;
};

export const ROLE_TO_NUMERIC = {
  [ROLES.ADMIN]: 0,
  [ROLES.USER]: 1,
  [ROLES.BENEFICIARY]: 2,
  [ROLES.ORGANIZATION]: 3,
};

export const ROLE_LABELS_AR = {
  [ROLES.ADMIN]: 'مدير',
  [ROLES.USER]: 'مستخدم',
  [ROLES.BENEFICIARY]: 'مستفيد',
  [ROLES.ORGANIZATION]: 'منظمة',
};

export const ROLE_LABELS_EN = {
  [ROLES.ADMIN]: 'Admin',
  [ROLES.USER]: 'User',
  [ROLES.BENEFICIARY]: 'Beneficiary',
  [ROLES.ORGANIZATION]: 'Organization',
};

export const HOME_FOR_ROLE = {
  [ROLES.ADMIN]: '/admin',
  [ROLES.USER]: '/user',
  [ROLES.BENEFICIARY]: '/beneficiary',
  [ROLES.ORGANIZATION]: '/organization',
};

export const homeForRole = (role) => HOME_FOR_ROLE[normalizeRole(role)] ?? '/';
