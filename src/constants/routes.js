export const PATHS = Object.freeze({
  HOME: '/',
  LOGIN: '/login',

  PROFILE: '/profile',

  CAMPAIGNS: '/campaigns',
  CAMPAIGN_DETAIL: '/campaigns/:id',

  USER: '/user',
  USER_VOLUNTEER: '/user/volunteer',
  USER_DONOR: '/user/donor',
  USER_HISTORY: '/user/history',

  ADMIN: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_CREATE_ORG: '/admin/create-org',
  ADMIN_REQUESTS: '/admin/requests',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_TRANSACTIONS: '/admin/transactions',
  ADMIN_VOLUNTEERS: '/admin/volunteers',

  BENEFICIARY: '/beneficiary',
  BENEFICIARY_HISTORY: '/beneficiary/history',

  ORGANIZATION: '/organization',
  ORGANIZATION_HISTORY: '/organization/history',
});

export const campaignDetailPath = (id) => `/campaigns/${id}`;
